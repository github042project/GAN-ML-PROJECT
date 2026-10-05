import { describe, expect, it } from "vitest";
import {
  checkMlpGradients,
  collapseGenerator,
  createTinyGan,
  makeSeededRandom,
  sampleGenerator,
  trainTinyGanStep,
} from "./tinyGan";

describe("Tiny GAN maths", () => {
  it("matches analytical MLP gradients with a numerical check", () => {
    expect(checkMlpGradients()).toBeLessThan(1e-7);
  });

  it("updates both networks with finite adversarial losses", () => {
    const model = createTinyGan(makeSeededRandom(11));
    const generatorBefore = model.generator.slice();
    const discriminatorBefore = model.discriminator.slice();
    const losses = trainTinyGanStep(model, "mixture", makeSeededRandom(23), 0.003);

    expect(model.step).toBe(1);
    expect(Number.isFinite(losses.generator)).toBe(true);
    expect(Number.isFinite(losses.discriminator)).toBe(true);
    expect(model.generator).not.toEqual(generatorBefore);
    expect(model.discriminator).not.toEqual(discriminatorBefore);
    expect(model.generatorAdam.timestep).toBe(1);
    expect(model.discriminatorAdam.timestep).toBe(1);
  });

  it("can silence the Generator's response to noise", () => {
    const model = createTinyGan(makeSeededRandom(31));
    collapseGenerator(model);

    const samples = sampleGenerator(model, makeSeededRandom(41), 12);
    expect(new Set(samples).size).toBe(1);
  });
});
