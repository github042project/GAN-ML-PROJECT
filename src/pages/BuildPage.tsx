import { useEffect, useRef, useState } from "react";
import { buildContent } from "../content/site";

interface LossPoint {
  epoch: number;
  generator: number;
  discriminator: number;
}

interface LossData {
  source: "illustrative" | "trained";
  epochs: LossPoint[];
}

interface SampleIndex {
  epochs: number[];
}

interface TrainingArtifacts {
  losses: LossData;
  samples: SampleIndex;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseLossData(value: unknown): LossData {
  if (
    !isRecord(value) ||
    (value.source !== "illustrative" && value.source !== "trained") ||
    !Array.isArray(value.epochs)
  ) {
    throw new Error(buildContent.invalidLossData);
  }

  const epochs: LossPoint[] = [];
  for (const point of value.epochs) {
    if (
      !isRecord(point) ||
      typeof point.epoch !== "number" ||
      !Number.isInteger(point.epoch) ||
      point.epoch < 1 ||
      typeof point.generator !== "number" ||
      !Number.isFinite(point.generator) ||
      typeof point.discriminator !== "number" ||
      !Number.isFinite(point.discriminator)
    ) {
      throw new Error(buildContent.invalidLossData);
    }
    epochs.push({
      epoch: point.epoch,
      generator: point.generator,
      discriminator: point.discriminator,
    });
  }

  if (epochs.length === 0) throw new Error(buildContent.invalidLossData);
  return { source: value.source, epochs };
}

function parseSampleIndex(value: unknown): SampleIndex {
  if (!isRecord(value) || !Array.isArray(value.epochs)) {
    throw new Error(buildContent.invalidSampleData);
  }
  const epochs = value.epochs;
  if (
    !epochs.every(
      (epoch): epoch is number => typeof epoch === "number" && Number.isInteger(epoch) && epoch > 0,
    )
  ) {
    throw new Error(buildContent.invalidSampleData);
  }
  return { epochs };
}

async function readJson(response: Response): Promise<unknown> {
  if (!response.ok) {
    throw new Error(`${buildContent.dataLoadError} (${response.status})`);
  }
  const text = await response.text();
  const value: unknown = JSON.parse(text);
  return value;
}

function drawLossChart(canvas: HTMLCanvasElement, points: readonly LossPoint[]): boolean {
  const bounds = canvas.getBoundingClientRect();
  if (bounds.width === 0 || bounds.height === 0) return true;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.round(bounds.width * scale);
  const height = Math.round(bounds.height * scale);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }

  const context = canvas.getContext("2d");
  if (!context) return false;
  context.setTransform(scale, 0, 0, scale, 0, 0);
  context.clearRect(0, 0, bounds.width, bounds.height);

  const styles = getComputedStyle(canvas);
  const ink = styles.getPropertyValue("--ink").trim();
  const peach = styles.getPropertyValue("--peach").trim();
  const sky = styles.getPropertyValue("--sky").trim();
  const mono = styles.getPropertyValue("--mono").trim() || "monospace";
  const left = 44;
  const right = bounds.width - 17;
  const top = 18;
  const bottom = bounds.height - 34;
  const plotWidth = right - left;
  const plotHeight = bottom - top;
  const maxLoss = Math.max(
    1,
    ...points.map((point) => Math.max(point.generator, point.discriminator)),
  );

  context.strokeStyle = ink;
  context.globalAlpha = 0.18;
  context.lineWidth = 1;
  for (let line = 0; line <= 4; line += 1) {
    const y = top + (plotHeight * line) / 4;
    context.beginPath();
    context.moveTo(left, y);
    context.lineTo(right, y);
    context.stroke();
  }
  context.globalAlpha = 1;

  const drawSeries = (key: "generator" | "discriminator", color: string) => {
    context.strokeStyle = color;
    context.lineWidth = 3;
    context.beginPath();
    points.forEach((point, index) => {
      const x =
        points.length === 1
          ? left + plotWidth / 2
          : left + (index / (points.length - 1)) * plotWidth;
      const y = bottom - (point[key] / maxLoss) * plotHeight;
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.stroke();
  };

  drawSeries("generator", peach);
  drawSeries("discriminator", sky);

  context.fillStyle = ink;
  context.font = `10px ${mono}`;
  context.textAlign = "left";
  context.fillText(buildContent.lossAxisLabel, 7, top + 5);
  context.fillText(`${maxLoss.toFixed(1)}`, 7, top + 19);
  context.fillText("0", 20, bottom);
  context.textAlign = "center";
  context.fillText(`${buildContent.epochAxisLabel} 1`, left, bounds.height - 8);
  context.fillText(
    `${buildContent.epochAxisLabel} ${points[points.length - 1]?.epoch ?? 1}`,
    right,
    bounds.height - 8,
  );
  return true;
}

export default function BuildPage() {
  const [artifacts, setArtifacts] = useState<TrainingArtifacts | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [chartError, setChartError] = useState<string | null>(null);
  const [selectedSample, setSelectedSample] = useState(0);
  const [sampleMissing, setSampleMissing] = useState(false);
  const lossCanvasRef = useRef<HTMLCanvasElement>(null);
  const lossesRef = useRef<readonly LossPoint[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    Promise.all([
      fetch(`${import.meta.env.BASE_URL}data/losses.json`, { signal: controller.signal }),
      fetch(`${import.meta.env.BASE_URL}samples/index.json`, { signal: controller.signal }),
    ])
      .then(async ([lossResponse, sampleResponse]) => {
        const [lossValue, sampleValue] = await Promise.all([
          readJson(lossResponse),
          readJson(sampleResponse),
        ]);
        return {
          losses: parseLossData(lossValue),
          samples: parseSampleIndex(sampleValue),
        };
      })
      .then((data) => {
        if (!cancelled) {
          setArtifacts(data);
          lossesRef.current = data.losses.epochs;
        }
      })
      .catch((cause: unknown) => {
        if (!cancelled && !(cause instanceof DOMException && cause.name === "AbortError")) {
          setLoadError(cause instanceof Error ? cause.message : buildContent.dataLoadError);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  useEffect(() => {
    const canvas = lossCanvasRef.current;
    if (!canvas) return;
    const render = () => {
      setChartError(drawLossChart(canvas, lossesRef.current) ? null : buildContent.chartError);
    };
    const observer = new ResizeObserver(render);
    observer.observe(canvas);
    render();
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (artifacts) {
      lossesRef.current = artifacts.losses.epochs;
      const canvas = lossCanvasRef.current;
      if (canvas) {
        setChartError(
          drawLossChart(canvas, artifacts.losses.epochs) ? null : buildContent.chartError,
        );
      }
      setSelectedSample(0);
    }
  }, [artifacts]);

  const sampleEpoch = artifacts?.samples.epochs[selectedSample];
  const samplePath =
    sampleEpoch === undefined
      ? null
      : `${import.meta.env.BASE_URL}samples/epoch_${String(sampleEpoch).padStart(3, "0")}.png`;

  return (
    <main id="main-content" className="build-page">
      <section className="build-intro" aria-labelledby="build-title">
        <p className="eyebrow">{buildContent.eyebrow}</p>
        <h1 id="build-title">{buildContent.title}</h1>
        <p>{buildContent.intro}</p>
        <span className="build-seal" aria-hidden="true">
          {buildContent.seal}
        </span>
      </section>

      <section className="build-approach" aria-labelledby="approach-title">
        <div className="build-section-heading">
          <p className="chapter-number">{buildContent.approachLabel}</p>
          <h2 id="approach-title">{buildContent.approachTitle}</h2>
        </div>
        <div className="approach-path">
          <svg className="approach-squiggle" viewBox="0 0 900 250" aria-hidden="true">
            <path d="M55 48C170 48 175 204 330 204S475 47 586 48s144 158 258 157" />
            <path d="M833 192l12 13-18 3" />
          </svg>
          {buildContent.steps.map((step, index) => (
            <article className={`approach-step approach-step-${index + 1}`} key={step.title}>
              <span className="approach-number">{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="build-model" aria-labelledby="model-title">
        <div className="build-section-heading">
          <p className="chapter-number">{buildContent.choiceLabel}</p>
          <h2 id="model-title">{buildContent.choiceTitle}</h2>
          <p>{buildContent.choiceText}</p>
          <ul className="choice-reasons">
            {buildContent.choiceReasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        </div>
        <div className="architecture-grid">
          <article className="architecture-card architecture-generator">
            <p className="architecture-label">{buildContent.generatorLabel}</p>
            <p className="architecture-route">{buildContent.generatorRoute}</p>
            <p>{buildContent.generatorText}</p>
          </article>
          <article className="architecture-card architecture-discriminator">
            <p className="architecture-label">{buildContent.discriminatorLabel}</p>
            <p className="architecture-route">{buildContent.discriminatorRoute}</p>
            <p>{buildContent.discriminatorText}</p>
          </article>
        </div>
      </section>

      <section className="build-training" aria-labelledby="training-title">
        <div className="training-heading">
          <p className="chapter-number">{buildContent.trainingLabel}</p>
          <h2 id="training-title">{buildContent.trainingTitle}</h2>
          <p>{buildContent.trainingText}</p>
          <p className="training-settings">{buildContent.trainingSettings}</p>
          <p className="fixed-noise-note">{buildContent.fixedNoiseText}</p>
        </div>
        <div className="training-rounds">
          <article>
            <span className="round-number">{buildContent.discriminatorRound}</span>
            <h3>{buildContent.discriminatorUpdateTitle}</h3>
            <p>{buildContent.discriminatorUpdateText}</p>
          </article>
          <article>
            <span className="round-number">{buildContent.generatorRound}</span>
            <h3>{buildContent.generatorUpdateTitle}</h3>
            <p>{buildContent.generatorUpdateText}</p>
          </article>
        </div>
      </section>

      <section className="build-losses" aria-labelledby="losses-title">
        <div className="build-section-heading">
          <p className="chapter-number">{buildContent.lossesLabel}</p>
          <h2 id="losses-title">{buildContent.lossesTitle}</h2>
          <p>{buildContent.lossesDescription}</p>
        </div>
        {loading && (
          <p className="build-status" role="status">
            {buildContent.loading}
          </p>
        )}
        {loadError && (
          <p className="build-error" role="alert">
            {loadError}
          </p>
        )}
        {artifacts && (
          <div className="loss-chart-card">
            <div className="loss-chart-head">
              <span
                className={`artifact-badge${artifacts.losses.source === "trained" ? " is-trained" : ""}`}
              >
                {artifacts.losses.source === "trained"
                  ? buildContent.trainedBadge
                  : buildContent.illustrativeBadge}
              </span>
              <div className="loss-legend">
                <span>
                  <i className="loss-swatch loss-generator" />
                  {buildContent.generatorLegend}
                </span>
                <span>
                  <i className="loss-swatch loss-discriminator" />
                  {buildContent.discriminatorLegend}
                </span>
              </div>
            </div>
            <canvas
              aria-label={buildContent.chartAlt}
              className="loss-chart-canvas"
              ref={lossCanvasRef}
              role="img"
            />
            {chartError && (
              <p className="build-error" role="alert">
                {chartError}
              </p>
            )}
            {artifacts.losses.source === "illustrative" && (
              <p className="illustrative-note">{buildContent.illustrativeNote}</p>
            )}
          </div>
        )}
      </section>

      <section className="build-samples" aria-labelledby="samples-title">
        <div className="sample-heading">
          <p className="chapter-number">{buildContent.epochLabel}</p>
          <h2 id="samples-title">{buildContent.sampleTitle}</h2>
          <p>{buildContent.sampleHint}</p>
        </div>
        {artifacts && artifacts.samples.epochs.length > 0 ? (
          <div className="sample-explorer">
            <div className="sample-control">
              <label htmlFor="sample-epoch">{buildContent.epochLabel}</label>
              <output htmlFor="sample-epoch">
                {buildContent.epochWord} {sampleEpoch}
              </output>
              <input
                id="sample-epoch"
                max={artifacts.samples.epochs.length - 1}
                min="0"
                onChange={(event) => {
                  setSelectedSample(Number(event.currentTarget.value));
                  setSampleMissing(false);
                }}
                step="1"
                type="range"
                value={selectedSample}
              />
            </div>
            <div className="sample-frame">
              {samplePath && !sampleMissing ? (
                <img
                  alt={`${buildContent.sampleImageAltPrefix} ${sampleEpoch}`}
                  onError={() => setSampleMissing(true)}
                  src={samplePath}
                />
              ) : (
                <p
                  className={sampleMissing ? "build-error" : "no-samples"}
                  role={sampleMissing ? "alert" : undefined}
                >
                  {sampleMissing ? buildContent.sampleImageError : buildContent.noSamples}
                </p>
              )}
            </div>
          </div>
        ) : (
          !loading && !loadError && <p className="no-samples">{buildContent.noSamples}</p>
        )}
      </section>
    </main>
  );
}
