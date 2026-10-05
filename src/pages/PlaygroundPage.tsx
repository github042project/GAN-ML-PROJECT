import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { playgroundContent } from "../content/site";
import type { TinyGanCommand, TinyGanSnapshot } from "../gan/protocol";
import type { DataDistribution } from "../gan/tinyGan";

const DigitMaker = lazy(() => import("../components/DigitMaker"));

const BIN_DOMAIN_MIN = -4;
const BIN_DOMAIN_MAX = 4;

function isDataDistribution(value: string): value is DataDistribution {
  return value === "gaussian" || value === "mixture";
}

function drawChart(canvas: HTMLCanvasElement, snapshot: TinyGanSnapshot | null): boolean {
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
  const sage = styles.getPropertyValue("--sage").trim();
  const blush = styles.getPropertyValue("--blush").trim();
  const sky = styles.getPropertyValue("--sky").trim();
  const mono = styles.getPropertyValue("--mono").trim() || "monospace";
  const left = 39;
  const right = bounds.width - 14;
  const top = 17;
  const bottom = bounds.height - 31;
  const plotWidth = right - left;
  const plotHeight = bottom - top;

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
  context.font = `10px ${mono}`;
  context.fillStyle = ink;
  context.textAlign = "center";
  context.fillText(String(BIN_DOMAIN_MIN), left, bottom + 19);
  context.fillText("0", left + plotWidth / 2, bottom + 19);
  context.fillText(String(BIN_DOMAIN_MAX), right, bottom + 19);
  context.textAlign = "left";

  if (!snapshot) return true;

  const maxBin = Math.max(0.005, ...snapshot.realHistogram, ...snapshot.generatedHistogram);
  const binWidth = plotWidth / snapshot.realHistogram.length;
  const barWidth = binWidth * 0.45;
  for (let index = 0; index < snapshot.realHistogram.length; index += 1) {
    const x = left + index * binWidth;
    const realHeight = ((snapshot.realHistogram[index] ?? 0) / maxBin) * plotHeight * 0.82;
    const generatedHeight =
      ((snapshot.generatedHistogram[index] ?? 0) / maxBin) * plotHeight * 0.82;
    context.fillStyle = sage;
    context.fillRect(x, bottom - realHeight, barWidth, realHeight);
    context.fillStyle = blush;
    context.fillRect(x + barWidth, bottom - generatedHeight, barWidth, generatedHeight);
  }

  context.strokeStyle = sky;
  context.lineWidth = 2.5;
  context.beginPath();
  snapshot.discriminatorCurve.forEach((probability, index) => {
    const x = left + (index / (snapshot.discriminatorCurve.length - 1)) * plotWidth;
    const y = top + (1 - probability) * plotHeight;
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  });
  context.stroke();
  return true;
}

function TinyGanDemo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const workerRef = useRef<Worker | null>(null);
  const [snapshot, setSnapshot] = useState<TinyGanSnapshot | null>(null);
  const [distribution, setDistribution] = useState<DataDistribution>("gaussian");
  const [learningRate, setLearningRate] = useState(0.003);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chartError, setChartError] = useState<string | null>(null);
  const snapshotRef = useRef<TinyGanSnapshot | null>(null);

  useEffect(() => {
    snapshotRef.current = snapshot;
  }, [snapshot]);

  useEffect(() => {
    let worker: Worker;
    try {
      worker = new Worker(new URL("../workers/tinyGan.worker.ts", import.meta.url), {
        type: "module",
      });
    } catch (cause: unknown) {
      const detail = cause instanceof Error ? ` ${cause.message}` : "";
      // Worker construction can fail synchronously when the browser blocks workers.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setError(`${playgroundContent.workerError}${detail}`);
      return;
    }

    workerRef.current = worker;
    worker.onmessage = (event: MessageEvent<TinyGanSnapshot>) => setSnapshot(event.data);
    worker.onerror = (event) => {
      event.preventDefault();
      setError(`${playgroundContent.workerError} ${event.message}`);
      setRunning(false);
    };
    worker.onmessageerror = () => {
      setError(playgroundContent.workerError);
      setRunning(false);
    };
    worker.postMessage({ type: "init" } satisfies TinyGanCommand);

    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const render = () =>
      setChartError(drawChart(canvas, snapshotRef.current) ? null : playgroundContent.canvasError);
    const observer = new ResizeObserver(render);
    observer.observe(canvas);
    render();
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      setChartError(drawChart(canvas, snapshot) ? null : playgroundContent.canvasError);
    }
  }, [snapshot]);

  const send = (command: TinyGanCommand) => workerRef.current?.postMessage(command);
  const unavailable = snapshot === null || error !== null;
  const dataCaption =
    distribution === "gaussian"
      ? playgroundContent.gaussianCaption
      : playgroundContent.mixtureCaption;
  const caption = snapshot?.collapsed
    ? playgroundContent.collapseCaption
    : running
      ? `${playgroundContent.trainingCaption} ${dataCaption}`
      : `${playgroundContent.pausedCaption} ${dataCaption}`;

  const changeDistribution = (value: DataDistribution) => {
    setDistribution(value);
    send({ type: "set-distribution", value });
  };

  const changeLearningRate = (value: number) => {
    setLearningRate(value);
    send({ type: "set-learning-rate", value });
  };

  return (
    <section className="tiny-gan" aria-labelledby="tiny-gan-title">
      <div className="tiny-gan-heading">
        <div>
          <p className="chapter-number">{playgroundContent.tinyChapterLabel}</p>
          <h2 id="tiny-gan-title">{playgroundContent.tinyTitle}</h2>
          <p className="tiny-gan-intro">{playgroundContent.tinyIntro}</p>
        </div>
        <p className="worker-stamp" aria-label={playgroundContent.workerStampLabel}>
          {playgroundContent.workerStamp}
        </p>
      </div>

      <div className="tiny-gan-layout">
        <div className="tiny-gan-controls">
          <label className="control-label" htmlFor="data-distribution">
            {playgroundContent.dataLabel}
          </label>
          <select
            disabled={unavailable}
            id="data-distribution"
            onChange={(event) => {
              const value = event.currentTarget.value;
              if (isDataDistribution(value)) changeDistribution(value);
            }}
            value={distribution}
          >
            <option value="gaussian">{playgroundContent.gaussianOption}</option>
            <option value="mixture">{playgroundContent.mixtureOption}</option>
          </select>

          <label className="control-label" htmlFor="learning-rate">
            {playgroundContent.learningRateLabel}
            <output htmlFor="learning-rate">{learningRate.toFixed(4)}</output>
          </label>
          <input
            disabled={unavailable}
            id="learning-rate"
            max="0.02"
            min="0.0002"
            onChange={(event) => changeLearningRate(Number(event.currentTarget.value))}
            step="0.0002"
            type="range"
            value={learningRate}
          />

          <div
            className="training-buttons"
            role="group"
            aria-label={playgroundContent.trainingControlsLabel}
          >
            <button
              className="control-button control-primary"
              disabled={unavailable}
              onClick={() => {
                const nextRunning = !running;
                setRunning(nextRunning);
                send({ type: nextRunning ? "start" : "pause" });
              }}
              type="button"
            >
              {running ? playgroundContent.pauseButton : playgroundContent.playButton}
            </button>
            <button
              className="control-button"
              disabled={unavailable || running}
              onClick={() => send({ type: "step" })}
              type="button"
            >
              {playgroundContent.stepButton}
            </button>
            <button
              className="control-button"
              disabled={unavailable}
              onClick={() => {
                setRunning(false);
                send({ type: "reset" });
              }}
              type="button"
            >
              {playgroundContent.resetButton}
            </button>
          </div>

          <button
            className="break-button"
            disabled={unavailable || snapshot?.collapsed === true}
            onClick={() => {
              setRunning(false);
              send({ type: "break" });
            }}
            type="button"
          >
            {playgroundContent.breakButton}
          </button>
          <p className="break-note">{playgroundContent.breakDescription}</p>

          <dl className="gan-stats" aria-label={playgroundContent.currentStepLabel}>
            <div>
              <dt>{playgroundContent.currentStepLabel}</dt>
              <dd>{snapshot?.steps ?? 0}</dd>
            </div>
            <div>
              <dt>{playgroundContent.generatorLossLabel}</dt>
              <dd>{snapshot?.losses.generator.toFixed(3) ?? "—"}</dd>
            </div>
            <div>
              <dt>{playgroundContent.discriminatorLossLabel}</dt>
              <dd>{snapshot?.losses.discriminator.toFixed(3) ?? "—"}</dd>
            </div>
          </dl>
        </div>

        <div className="gan-chart-panel">
          <div className="gan-chart-title">
            <span className={`status-dot${running ? " is-running" : ""}`} aria-hidden="true" />
            <p aria-live="polite">
              {snapshot?.collapsed
                ? playgroundContent.pausedStatus
                : running
                  ? playgroundContent.runningStatus
                  : playgroundContent.pausedStatus}
            </p>
          </div>
          <figure className="gan-chart">
            <canvas aria-label={playgroundContent.chartLabel} ref={canvasRef} role="img" />
            {!snapshot && <p className="chart-empty">{playgroundContent.canvasEmptyLabel}</p>}
            <figcaption className="chart-legend">
              <span>
                <i className="legend-swatch legend-real" />
                {playgroundContent.realLegend}
              </span>
              <span>
                <i className="legend-swatch legend-generated" />
                {playgroundContent.generatorLegend}
              </span>
              <span>
                <i className="legend-line" />
                {playgroundContent.discriminatorLegend}
              </span>
            </figcaption>
          </figure>
          {chartError && (
            <p className="worker-error" role="alert">
              {chartError}
            </p>
          )}
          {error && (
            <p className="worker-error" role="alert">
              {error}
            </p>
          )}
          <p
            className={`gan-caption${snapshot?.collapsed ? " is-collapsed" : ""}`}
            aria-live="polite"
          >
            {caption}
          </p>
        </div>
      </div>
    </section>
  );
}

export default function PlaygroundPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("demo") === "digit" ? "digit" : "tiny";

  const selectTab = (tab: "tiny" | "digit") => {
    setSearchParams({ demo: tab }, { replace: true });
  };

  return (
    <main id="main-content" className="playground-page">
      <section className="playground-intro" aria-labelledby="playground-title">
        <p className="eyebrow">{playgroundContent.eyebrow}</p>
        <h1 id="playground-title">{playgroundContent.title}</h1>
        <p>{playgroundContent.intro}</p>
      </section>

      <div className="playground-tabs" role="group" aria-label={playgroundContent.tabsLabel}>
        <button
          aria-controls="playground-panel"
          aria-pressed={activeTab === "tiny"}
          className={`playground-tab playground-tab-tiny${activeTab === "tiny" ? " is-active" : ""}`}
          onClick={() => selectTab("tiny")}
          type="button"
        >
          {playgroundContent.tinyTab}
        </button>
        <button
          aria-controls="playground-panel"
          aria-pressed={activeTab === "digit"}
          className={`playground-tab playground-tab-digit${activeTab === "digit" ? " is-active" : ""}`}
          onClick={() => selectTab("digit")}
          type="button"
        >
          {playgroundContent.digitTab}
        </button>
      </div>

      <div className="playground-panel" id="playground-panel">
        {activeTab === "tiny" ? (
          <TinyGanDemo />
        ) : (
          <Suspense
            fallback={
              <p className="digit-status" role="status">
                {playgroundContent.digitLoading}
              </p>
            }
          >
            <DigitMaker />
          </Suspense>
        )}
      </div>
    </main>
  );
}
