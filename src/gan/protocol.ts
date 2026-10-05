import type { DataDistribution, TinyGanLosses } from "./tinyGan";

export type TinyGanCommand =
  | { type: "init" }
  | { type: "start" }
  | { type: "pause" }
  | { type: "step" }
  | { type: "reset" }
  | { type: "set-learning-rate"; value: number }
  | { type: "set-distribution"; value: DataDistribution }
  | { type: "break" };

export interface TinyGanSnapshot {
  steps: number;
  losses: TinyGanLosses;
  realHistogram: number[];
  generatedHistogram: number[];
  discriminatorCurve: number[];
  collapsed: boolean;
}
