export const HIDDEN_UNITS = 8;
export const PARAMETER_COUNT = HIDDEN_UNITS * 3 + 1;

export type DataDistribution = "gaussian" | "mixture";
export type RandomSource = () => number;

export interface AdamState {
  firstMoment: Float64Array;
  secondMoment: Float64Array;
  timestep: number;
}

export interface TinyGanModel {
  generator: Float64Array;
  discriminator: Float64Array;
  generatorAdam: AdamState;
  discriminatorAdam: AdamState;
  step: number;
}

export interface TinyGanLosses {
  generator: number;
  discriminator: number;
}

export interface NetworkForward {
  output: number;
  hidden: Float64Array;
}

export interface NetworkGradient {
  parameters: Float64Array;
  input: number;
}

export function makeSeededRandom(seed: number): RandomSource {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function createAdamState(): AdamState {
  return {
    firstMoment: new Float64Array(PARAMETER_COUNT),
    secondMoment: new Float64Array(PARAMETER_COUNT),
    timestep: 0,
  };
}

export function createTinyGan(random: RandomSource = Math.random): TinyGanModel {
  const initialize = () => {
    const parameters = new Float64Array(PARAMETER_COUNT);
    for (let index = 0; index < PARAMETER_COUNT; index += 1) {
      parameters[index] = (random() * 2 - 1) * 0.45;
    }
    return parameters;
  };

  return {
    generator: initialize(),
    discriminator: initialize(),
    generatorAdam: createAdamState(),
    discriminatorAdam: createAdamState(),
    step: 0,
  };
}

function sigmoid(value: number): number {
  if (value >= 0) return 1 / (1 + Math.exp(-value));
  const exp = Math.exp(value);
  return exp / (1 + exp);
}

export function forwardMlp(
  parameters: Float64Array,
  input: number,
  sigmoidOutput: boolean,
): NetworkForward {
  const hidden = new Float64Array(HIDDEN_UNITS);
  let logit = parameters[PARAMETER_COUNT - 1] ?? 0;

  for (let unit = 0; unit < HIDDEN_UNITS; unit += 1) {
    const activation = Math.tanh(
      (parameters[unit] ?? 0) * input + (parameters[HIDDEN_UNITS + unit] ?? 0),
    );
    hidden[unit] = activation;
    logit += (parameters[HIDDEN_UNITS * 2 + unit] ?? 0) * activation;
  }

  return { output: sigmoidOutput ? sigmoid(logit) : logit, hidden };
}

export function backpropMlp(
  parameters: Float64Array,
  input: number,
  outputGradient: number,
  sigmoidOutput: boolean,
  gradientIsLogit = false,
): NetworkGradient {
  const { output, hidden } = forwardMlp(parameters, input, sigmoidOutput);
  const outputDelta = gradientIsLogit
    ? outputGradient
    : outputGradient * (sigmoidOutput ? output * (1 - output) : 1);
  const gradients = new Float64Array(PARAMETER_COUNT);
  let inputGradient = 0;

  gradients[PARAMETER_COUNT - 1] = outputDelta;
  for (let unit = 0; unit < HIDDEN_UNITS; unit += 1) {
    const outputWeight = parameters[HIDDEN_UNITS * 2 + unit] ?? 0;
    gradients[HIDDEN_UNITS * 2 + unit] = outputDelta * (hidden[unit] ?? 0);
    const hiddenDelta = outputDelta * outputWeight * (1 - (hidden[unit] ?? 0) ** 2);
    gradients[unit] = hiddenDelta * input;
    gradients[HIDDEN_UNITS + unit] = hiddenDelta;
    inputGradient += hiddenDelta * (parameters[unit] ?? 0);
  }

  return { parameters: gradients, input: inputGradient };
}

export function checkMlpGradients(): number {
  const random = makeSeededRandom(29);
  const parameters = Float64Array.from({ length: PARAMETER_COUNT }, () => (random() * 2 - 1) * 0.7);
  const input = -0.37;
  const target = 0.24;
  const prediction = forwardMlp(parameters, input, false).output;
  const analytical = backpropMlp(parameters, input, prediction - target, false).parameters;
  const numericEpsilon = 1e-5;
  let maximumError = 0;

  for (let index = 0; index < parameters.length; index += 1) {
    const original = parameters[index] ?? 0;
    parameters[index] = original + numericEpsilon;
    const positive = forwardMlp(parameters, input, false).output;
    parameters[index] = original - numericEpsilon;
    const negative = forwardMlp(parameters, input, false).output;
    parameters[index] = original;
    const numeric = ((positive - target) ** 2 - (negative - target) ** 2) / (4 * numericEpsilon);
    const exact = analytical[index] ?? 0;
    const error = Math.abs(numeric - exact) / Math.max(1, Math.abs(numeric), Math.abs(exact));
    maximumError = Math.max(maximumError, error);
  }

  return maximumError;
}

function normalRandom(random: RandomSource): number {
  const first = Math.max(random(), Number.EPSILON);
  const second = random();
  return Math.sqrt(-2 * Math.log(first)) * Math.cos(2 * Math.PI * second);
}

export function sampleReal(distribution: DataDistribution, random: RandomSource): number {
  if (distribution === "mixture") {
    const center = random() < 0.5 ? -2 : 2;
    return center + normalRandom(random) * 0.42;
  }
  return normalRandom(random) * 0.88;
}

function applyAdam(
  parameters: Float64Array,
  gradients: Float64Array,
  state: AdamState,
  learningRate: number,
): void {
  let squaredNorm = 0;
  for (const gradient of gradients) squaredNorm += gradient * gradient;
  const norm = Math.sqrt(squaredNorm);
  const gradientScale = norm > 10 ? 10 / norm : 1;
  state.timestep += 1;
  const firstCorrection = 1 - 0.9 ** state.timestep;
  const secondCorrection = 1 - 0.999 ** state.timestep;

  for (let index = 0; index < parameters.length; index += 1) {
    const gradient = (gradients[index] ?? 0) * gradientScale;
    const first = 0.9 * (state.firstMoment[index] ?? 0) + 0.1 * gradient;
    const second = 0.999 * (state.secondMoment[index] ?? 0) + 0.001 * gradient * gradient;
    state.firstMoment[index] = first;
    state.secondMoment[index] = second;
    parameters[index] =
      (parameters[index] ?? 0) -
      (learningRate * (first / firstCorrection)) / (Math.sqrt(second / secondCorrection) + 1e-8);
  }
}

function addGradient(target: Float64Array, source: Float64Array, scale: number): void {
  for (let index = 0; index < target.length; index += 1) {
    target[index] = (target[index] ?? 0) + (source[index] ?? 0) * scale;
  }
}

export function trainTinyGanStep(
  model: TinyGanModel,
  distribution: DataDistribution,
  random: RandomSource,
  learningRate: number,
  batchSize = 48,
  trainGenerator = true,
): TinyGanLosses {
  const discriminatorGradient = new Float64Array(PARAMETER_COUNT);
  const generatorGradient = new Float64Array(PARAMETER_COUNT);
  let discriminatorLoss = 0;
  let generatorLoss = 0;

  for (let index = 0; index < batchSize; index += 1) {
    const real = sampleReal(distribution, random);
    const realPrediction = forwardMlp(model.discriminator, real, true).output;
    discriminatorLoss -= Math.log(Math.max(realPrediction, 1e-8));
    addGradient(
      discriminatorGradient,
      backpropMlp(model.discriminator, real, realPrediction - 1, true, true).parameters,
      1,
    );

    const fake = forwardMlp(model.generator, normalRandom(random), false).output;
    const fakePrediction = forwardMlp(model.discriminator, fake, true).output;
    discriminatorLoss -= Math.log(Math.max(1 - fakePrediction, 1e-8));
    addGradient(
      discriminatorGradient,
      backpropMlp(model.discriminator, fake, fakePrediction, true, true).parameters,
      1,
    );
  }

  const discriminatorScale = 1 / (batchSize * 2);
  for (let index = 0; index < discriminatorGradient.length; index += 1) {
    discriminatorGradient[index] = (discriminatorGradient[index] ?? 0) * discriminatorScale;
  }
  applyAdam(model.discriminator, discriminatorGradient, model.discriminatorAdam, learningRate);

  if (trainGenerator) {
    for (let index = 0; index < batchSize; index += 1) {
      const noise = normalRandom(random);
      const fake = forwardMlp(model.generator, noise, false).output;
      const discriminatorPrediction = forwardMlp(model.discriminator, fake, true).output;
      generatorLoss -= Math.log(Math.max(discriminatorPrediction, 1e-8));
      const discriminatorGradientAtInput = backpropMlp(
        model.discriminator,
        fake,
        discriminatorPrediction - 1,
        true,
        true,
      ).input;
      addGradient(
        generatorGradient,
        backpropMlp(model.generator, noise, discriminatorGradientAtInput, false).parameters,
        1,
      );
    }

    for (let index = 0; index < generatorGradient.length; index += 1) {
      generatorGradient[index] = (generatorGradient[index] ?? 0) / batchSize;
    }
    applyAdam(model.generator, generatorGradient, model.generatorAdam, learningRate);
  }

  model.step += 1;
  return {
    discriminator: discriminatorLoss * discriminatorScale,
    generator: trainGenerator ? generatorLoss / batchSize : 0,
  };
}

export function collapseGenerator(model: TinyGanModel): void {
  for (let unit = 0; unit < HIDDEN_UNITS; unit += 1) {
    model.generator[HIDDEN_UNITS * 2 + unit] = 0;
  }
}

export function sampleGenerator(
  model: TinyGanModel,
  random: RandomSource,
  count: number,
): number[] {
  return Array.from(
    { length: count },
    () => forwardMlp(model.generator, normalRandom(random), false).output,
  );
}

export function sampleDiscriminator(model: TinyGanModel, input: number): number {
  return forwardMlp(model.discriminator, input, true).output;
}
