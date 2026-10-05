import { useCallback, useEffect, useRef, useState, type Ref } from "react";
import type { InferenceSession } from "onnxruntime-web";
import wasmUrl from "onnxruntime-web/ort-wasm-simd-threaded.wasm?url";
import { playgroundContent } from "../content/site";

const NOISE_DIM = 100;
const IMAGE_SIDE = 28;
const IMAGE_SIZE = IMAGE_SIDE * IMAGE_SIDE;

interface LatentPair {
  first: Float32Array;
  second: Float32Array;
  direction: Float32Array;
}

type Runtime = typeof import("onnxruntime-web/wasm");

function normalRandom(): number {
  const first = Math.max(Math.random(), Number.EPSILON);
  const second = Math.random();
  return Math.sqrt(-2 * Math.log(first)) * Math.cos(2 * Math.PI * second);
}

function makeLatentPair(): LatentPair {
  const first = Float32Array.from({ length: NOISE_DIM }, normalRandom);
  const second = Float32Array.from({ length: NOISE_DIM }, normalRandom);
  const direction = Float32Array.from({ length: NOISE_DIM }, () => normalRandom() * 0.2);
  return { first, second, direction };
}

function interpolateLatent(
  pair: LatentPair,
  interpolation: number,
  direction: number,
): Float32Array {
  const noise = new Float32Array(NOISE_DIM);
  const offset = (direction - 50) / 25;
  for (let index = 0; index < NOISE_DIM; index += 1) {
    const first = pair.first[index] ?? 0;
    const second = pair.second[index] ?? 0;
    noise[index] =
      first * (1 - interpolation) + second * interpolation + (pair.direction[index] ?? 0) * offset;
  }
  return noise;
}

function parseColor(value: string): readonly [number, number, number] | null {
  const match = /^#([0-9a-f]{6})$/i.exec(value.trim());
  if (!match?.[1]) return null;
  const number = Number.parseInt(match[1], 16);
  return [(number >> 16) & 255, (number >> 8) & 255, number & 255];
}

function drawDigit(canvas: HTMLCanvasElement, pixels: Float32Array): boolean {
  if (pixels.length !== IMAGE_SIZE) return false;
  const context = canvas.getContext("2d");
  if (!context) return false;
  const styles = getComputedStyle(canvas);
  const ink = parseColor(styles.getPropertyValue("--ink"));
  const paper = parseColor(styles.getPropertyValue("--paper"));
  if (!ink || !paper) return false;

  const image = context.createImageData(IMAGE_SIDE, IMAGE_SIDE);
  for (let index = 0; index < IMAGE_SIZE; index += 1) {
    const intensity = Math.max(0, Math.min(1, ((pixels[index] ?? 0) + 1) / 2));
    const offset = index * 4;
    image.data[offset] = Math.round(ink[0] * (1 - intensity) + paper[0] * intensity);
    image.data[offset + 1] = Math.round(ink[1] * (1 - intensity) + paper[1] * intensity);
    image.data[offset + 2] = Math.round(ink[2] * (1 - intensity) + paper[2] * intensity);
    image.data[offset + 3] = 255;
  }
  context.putImageData(image, 0, 0);
  return true;
}

interface DigitCanvasProps {
  pixels: Float32Array | null;
  label: string;
  className: string;
  canvasRef?: Ref<HTMLCanvasElement>;
  onCanvasError: () => void;
}

function DigitCanvas({ pixels, label, className, canvasRef, onCanvasError }: DigitCanvasProps) {
  const ownRef = useRef<HTMLCanvasElement>(null);
  const ref = canvasRef ?? ownRef;

  useEffect(() => {
    if (pixels && ref && "current" in ref && ref.current && !drawDigit(ref.current, pixels)) {
      onCanvasError();
    }
  }, [onCanvasError, pixels, ref]);

  return (
    <canvas
      aria-label={label}
      className={className}
      height={IMAGE_SIDE}
      ref={ref}
      role="img"
      width={IMAGE_SIDE}
    />
  );
}

function createInput(
  runtime: Runtime,
  session: InferenceSession,
  noise: Float32Array,
  batchSize: number,
) {
  const inputName = session.inputNames[0];
  if (!inputName) throw new Error(playgroundContent.digitRunError);
  return { [inputName]: new runtime.Tensor("float32", noise, [batchSize, NOISE_DIM, 1, 1]) };
}

function readImages(
  runtime: Runtime,
  session: InferenceSession,
  outputs: Awaited<ReturnType<InferenceSession["run"]>>,
  batchSize: number,
): Float32Array[] {
  const outputName = session.outputNames[0];
  const output = outputName ? outputs[outputName] : undefined;
  if (
    !(output instanceof runtime.Tensor) ||
    output.type !== "float32" ||
    !(output.data instanceof Float32Array) ||
    output.dims.length !== 4 ||
    output.dims[0] !== batchSize ||
    output.dims[1] !== 1 ||
    output.dims[2] !== IMAGE_SIDE ||
    output.dims[3] !== IMAGE_SIDE ||
    output.data.length !== batchSize * IMAGE_SIZE
  ) {
    throw new Error(playgroundContent.digitRunError);
  }

  const data = output.data;
  return Array.from({ length: batchSize }, (_, index) =>
    data.slice(index * IMAGE_SIZE, (index + 1) * IMAGE_SIZE),
  );
}

async function runBatch(
  runtime: Runtime,
  session: InferenceSession,
  noise: Float32Array,
  batchSize: number,
): Promise<Float32Array[]> {
  const outputs = await session.run(createInput(runtime, session, noise, batchSize));
  return readImages(runtime, session, outputs, batchSize);
}

export default function DigitMaker() {
  const sessionRef = useRef<InferenceSession | null>(null);
  const runtimeRef = useRef<Runtime | null>(null);
  const requestRef = useRef(0);
  const singleCanvasRef = useRef<HTMLCanvasElement>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [noise, setNoise] = useState<Float32Array | null>(null);
  const [latentPair, setLatentPair] = useState<LatentPair | null>(null);
  const [interpolation, setInterpolation] = useState(0);
  const [direction, setDirection] = useState(50);
  const [singleImage, setSingleImage] = useState<Float32Array | null>(null);
  const [gridImages, setGridImages] = useState<Float32Array[] | null>(null);
  const [displayMode, setDisplayMode] = useState<"single" | "grid">("single");
  const [gridLoading, setGridLoading] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    let createdSession: InferenceSession | null = null;
    sessionRef.current = null;
    runtimeRef.current = null;

    const load = async () => {
      const response = await fetch(`${import.meta.env.BASE_URL}models/g.onnx`, {
        signal: controller.signal,
      });
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error(playgroundContent.digitModelMissing);
        }
        throw new Error(`${playgroundContent.digitLoadError} (${response.status})`);
      }
      if (response.headers.get("content-type")?.includes("text/html")) {
        throw new Error(playgroundContent.digitModelMissing);
      }
      const model = await response.arrayBuffer();
      if (model.byteLength === 0) throw new Error(playgroundContent.digitLoadError);
      const runtime = await import("onnxruntime-web/wasm");
      runtime.env.wasm.wasmPaths = { wasm: wasmUrl };
      runtime.env.wasm.numThreads = 1;
      createdSession = await runtime.InferenceSession.create(model, {
        executionProviders: ["wasm"],
        graphOptimizationLevel: "all",
      });
      if (cancelled) {
        await createdSession.release();
        return;
      }

      sessionRef.current = createdSession;
      runtimeRef.current = runtime;
      const pair = makeLatentPair();
      setLatentPair(pair);
      setNoise(pair.first);
      setInterpolation(0);
      setDirection(50);
      setLoadState("ready");
    };

    void load().catch((cause: unknown) => {
      if (!cancelled && !(cause instanceof DOMException && cause.name === "AbortError")) {
        setError(cause instanceof Error ? cause.message : playgroundContent.digitRuntimeError);
        setLoadState("error");
      }
    });

    return () => {
      cancelled = true;
      controller.abort();
      requestRef.current += 1;
      const activeSession = sessionRef.current;
      sessionRef.current = null;
      runtimeRef.current = null;
      if (activeSession) void activeSession.release();
    };
  }, [loadAttempt]);

  useEffect(() => {
    const currentNoise = noise;
    const session = sessionRef.current;
    const runtime = runtimeRef.current;
    if (!currentNoise || !session || !runtime || displayMode !== "single") return;

    let active = true;
    const requestId = ++requestRef.current;
    void runBatch(runtime, session, currentNoise, 1)
      .then((images) => {
        if (active && requestRef.current === requestId) {
          setSingleImage(images[0] ?? null);
          setError(null);
        }
      })
      .catch((cause: unknown) => {
        if (active && requestRef.current === requestId) {
          setError(
            cause instanceof Error
              ? `${playgroundContent.digitRunError} ${cause.message}`
              : playgroundContent.digitRunError,
          );
        }
      });

    return () => {
      active = false;
    };
  }, [displayMode, noise]);

  const handleCanvasError = useCallback(() => {
    setError(playgroundContent.canvasError);
  }, []);

  const changeLatent = (nextInterpolation: number, nextDirection: number) => {
    if (!latentPair) return;
    setInterpolation(nextInterpolation);
    setDirection(nextDirection);
    setNoise(interpolateLatent(latentPair, nextInterpolation / 100, nextDirection));
  };

  const rollDice = () => {
    const pair = makeLatentPair();
    setLatentPair(pair);
    setInterpolation(0);
    setDirection(50);
    setDisplayMode("single");
    setGridImages(null);
    setError(null);
    setNoise(pair.first);
  };

  const makeGrid = async () => {
    const session = sessionRef.current;
    const runtime = runtimeRef.current;
    if (!session || !runtime) return;
    const id = ++requestRef.current;
    const noiseBatch = Float32Array.from({ length: 16 * NOISE_DIM }, normalRandom);
    setDisplayMode("grid");
    setGridImages(null);
    setGridLoading(true);
    setError(null);

    try {
      const images = await runBatch(runtime, session, noiseBatch, 16);
      if (requestRef.current === id) setGridImages(images);
    } catch (cause: unknown) {
      if (requestRef.current === id) {
        setError(
          cause instanceof Error
            ? `${playgroundContent.digitRunError} ${cause.message}`
            : playgroundContent.digitRunError,
        );
      }
    } finally {
      if (requestRef.current === id) setGridLoading(false);
    }
  };

  const downloadPng = () => {
    const canvas = singleCanvasRef.current;
    if (!canvas || !singleImage) {
      setError(playgroundContent.downloadError);
      return;
    }
    canvas.toBlob((blob) => {
      if (!blob) {
        setError(playgroundContent.downloadError);
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = playgroundContent.downloadFilename;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/png");
  };

  const ready = loadState === "ready";
  const noiseForStrip = displayMode === "grid" ? null : noise;

  return (
    <section className="digit-maker" aria-labelledby="digit-maker-title">
      <div className="digit-maker-heading">
        <div>
          <p className="chapter-number">{playgroundContent.digitChapterLabel}</p>
          <h2 id="digit-maker-title">{playgroundContent.digitTitle}</h2>
          <p>{playgroundContent.digitIntro}</p>
        </div>
        <span className="digit-model-stamp" aria-hidden="true">
          {playgroundContent.digitModelStamp}
        </span>
      </div>

      {loadState === "loading" && (
        <p className="digit-status" role="status">
          {playgroundContent.digitLoading}
        </p>
      )}
      {loadState === "error" && (
        <div className="digit-error-panel">
          <p role="alert">{error ?? playgroundContent.digitLoadError}</p>
          <button
            className="control-button"
            onClick={() => {
              setError(null);
              setLoadState("loading");
              setLoadAttempt((attempt) => attempt + 1);
            }}
            type="button"
          >
            {playgroundContent.retryLoadButton}
          </button>
        </div>
      )}

      {ready && (
        <>
          <p className="digit-status" role="status">
            {playgroundContent.digitReady}
          </p>
          <div className="digit-workspace">
            <div className="digit-controls">
              <div className="latent-control">
                <label htmlFor="latent-interpolation">
                  <span>{playgroundContent.interpolationLabel}</span>
                  <output htmlFor="latent-interpolation">{interpolation}%</output>
                </label>
                <input
                  disabled={displayMode === "grid"}
                  id="latent-interpolation"
                  max="100"
                  min="0"
                  onChange={(event) => changeLatent(Number(event.currentTarget.value), direction)}
                  type="range"
                  value={interpolation}
                />
                <p>
                  {playgroundContent.interpolationStart} <span aria-hidden="true">↔</span>{" "}
                  {playgroundContent.interpolationEnd}
                </p>
              </div>

              <div className="latent-control">
                <label htmlFor="latent-direction">
                  <span>{playgroundContent.directionLabel}</span>
                  <output htmlFor="latent-direction">{direction}%</output>
                </label>
                <input
                  disabled={displayMode === "grid"}
                  id="latent-direction"
                  max="100"
                  min="0"
                  onChange={(event) =>
                    changeLatent(interpolation, Number(event.currentTarget.value))
                  }
                  type="range"
                  value={direction}
                />
              </div>

              <p className="latent-note">{playgroundContent.latentNote}</p>
              <div className="digit-action-buttons">
                <button className="control-button control-primary" onClick={rollDice} type="button">
                  {playgroundContent.rollButton}
                </button>
                {displayMode === "single" ? (
                  <button
                    className="control-button"
                    disabled={gridLoading}
                    onClick={() => void makeGrid()}
                    type="button"
                  >
                    {playgroundContent.gridButton}
                  </button>
                ) : (
                  <button
                    className="control-button"
                    disabled={gridLoading}
                    onClick={() => {
                      setDisplayMode("single");
                      setGridImages(null);
                    }}
                    type="button"
                  >
                    {playgroundContent.singleButton}
                  </button>
                )}
                {displayMode === "single" && (
                  <button
                    className="control-button digit-download"
                    disabled={!singleImage}
                    onClick={downloadPng}
                    type="button"
                  >
                    {playgroundContent.downloadButton}
                  </button>
                )}
              </div>
            </div>

            <div className={`digit-output-area${displayMode === "grid" ? " is-grid" : ""}`}>
              {displayMode === "single" ? (
                <>
                  <div className="digit-output-row">
                    <figure className="digit-output-figure">
                      <DigitCanvas
                        canvasRef={singleCanvasRef}
                        className="digit-output-canvas"
                        label={playgroundContent.generatedDigitLabel}
                        onCanvasError={handleCanvasError}
                        pixels={singleImage}
                      />
                      <figcaption>{playgroundContent.generatedDigitLabel}</figcaption>
                    </figure>
                    {noiseForStrip && (
                      <div className="noise-strip-wrap">
                        <p>{playgroundContent.noiseStripLabel}</p>
                        <div
                          className="noise-strip"
                          role="img"
                          aria-label={`${playgroundContent.noiseStripLabel}. ${playgroundContent.noiseDirectionPositive} and ${playgroundContent.noiseDirectionNegative}.`}
                        >
                          {Array.from(noiseForStrip, (value, index) => (
                            <span
                              className={`noise-cell${value >= 0 ? " is-positive" : " is-negative"}`}
                              key={index}
                              style={{ opacity: 0.3 + Math.min(Math.abs(value) / 3, 1) * 0.7 }}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  <p className="digit-output-note">{playgroundContent.outputNote}</p>
                </>
              ) : gridLoading ? (
                <p className="digit-status" role="status">
                  {playgroundContent.gridLoading}
                </p>
              ) : (
                <div
                  className="digit-grid"
                  role="group"
                  aria-label={playgroundContent.generatedGridLabel}
                >
                  {gridImages?.map((pixels, index) => (
                    <DigitCanvas
                      className="digit-grid-canvas"
                      key={index}
                      label={`${playgroundContent.generatedGridLabel}, ${index + 1}`}
                      onCanvasError={handleCanvasError}
                      pixels={pixels}
                    />
                  ))}
                </div>
              )}
              {error && (
                <p className="digit-error" role="alert">
                  {error}
                </p>
              )}
            </div>
          </div>
          <p className="offline-note">{playgroundContent.offlineCacheStatus}</p>
        </>
      )}
    </section>
  );
}
