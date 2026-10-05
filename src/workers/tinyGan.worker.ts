import type { TinyGanCommand, TinyGanSnapshot } from "../gan/protocol";
import {
  collapseGenerator,
  createTinyGan,
  sampleDiscriminator,
  sampleGenerator,
  sampleReal,
  trainTinyGanStep,
  type DataDistribution,
  type TinyGanLosses,
} from "../gan/tinyGan";

const BIN_COUNT = 48;
const SAMPLE_COUNT = 512;
const DOMAIN_MIN = -4;
const DOMAIN_MAX = 4;
const DOMAIN_WIDTH = DOMAIN_MAX - DOMAIN_MIN;
const TRAIN_STEPS_PER_FRAME = 4;
const FRAME_DELAY_MS = 34;

let model = createTinyGan();
let distribution: DataDistribution = "gaussian";
let learningRate = 0.003;
let losses: TinyGanLosses = { generator: 0, discriminator: 0 };
let collapsed = false;
let running = false;
let scheduledTick: number | undefined;

function makeHistogram(samples: readonly number[]): number[] {
  const bins = new Array<number>(BIN_COUNT).fill(0);
  for (const sample of samples) {
    const relative = (sample - DOMAIN_MIN) / DOMAIN_WIDTH;
    if (relative < 0 || relative >= 1) continue;
    const bin = Math.floor(relative * BIN_COUNT);
    bins[bin] = (bins[bin] ?? 0) + 1;
  }
  return bins.map((count) => count / samples.length);
}

function makeSnapshot(): TinyGanSnapshot {
  const random = Math.random;
  const realSamples = Array.from({ length: SAMPLE_COUNT }, () => sampleReal(distribution, random));
  const generatedSamples = sampleGenerator(model, random, SAMPLE_COUNT);
  const discriminatorCurve = Array.from({ length: 81 }, (_, index) => {
    const input = DOMAIN_MIN + (index / 80) * DOMAIN_WIDTH;
    return sampleDiscriminator(model, input);
  });

  return {
    steps: model.step,
    losses,
    realHistogram: makeHistogram(realSamples),
    generatedHistogram: makeHistogram(generatedSamples),
    discriminatorCurve,
    collapsed,
  };
}

function publish(): void {
  self.postMessage(makeSnapshot());
}

function scheduleTraining(): void {
  if (!running || scheduledTick !== undefined) return;
  scheduledTick = self.setTimeout(() => {
    scheduledTick = undefined;
    if (!running) return;
    for (let step = 0; step < TRAIN_STEPS_PER_FRAME; step += 1) {
      losses = trainTinyGanStep(model, distribution, Math.random, learningRate, 48, !collapsed);
    }
    publish();
    scheduleTraining();
  }, FRAME_DELAY_MS);
}

function stopTraining(): void {
  running = false;
  if (scheduledTick !== undefined) {
    self.clearTimeout(scheduledTick);
    scheduledTick = undefined;
  }
}

function resetModel(): void {
  stopTraining();
  model = createTinyGan();
  losses = { generator: 0, discriminator: 0 };
  collapsed = false;
  publish();
}

self.onmessage = (event: MessageEvent<TinyGanCommand>) => {
  const command = event.data;
  switch (command.type) {
    case "init":
      publish();
      break;
    case "start":
      if (!running) {
        running = true;
        scheduleTraining();
      }
      break;
    case "pause":
      stopTraining();
      break;
    case "step":
      stopTraining();
      losses = trainTinyGanStep(model, distribution, Math.random, learningRate, 48, !collapsed);
      publish();
      break;
    case "reset":
      resetModel();
      break;
    case "set-learning-rate":
      learningRate = command.value;
      break;
    case "set-distribution":
      distribution = command.value;
      publish();
      break;
    case "break":
      stopTraining();
      collapsed = true;
      collapseGenerator(model);
      publish();
      break;
  }
};
