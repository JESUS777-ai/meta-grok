/** Local weight experiment. Not a hosted model, and not this assistant's weights. */

export type Config = {
  hidden: number;
  lr: number;
  epochs: number;
  l2: number;
};

export type TrainResult = {
  config: Config;
  trainLoss: number;
  valLoss: number;
  valAcc: number;
  params: number;
  weights: number[];
};

export type StudyStep = {
  generation: number;
  config: Config;
  trainLoss: number;
  valLoss: number;
  valAcc: number;
  params: number;
  accepted: boolean;
  reason: string;
};

export type Study = {
  seed: number;
  task: "noisy-xor";
  steps: StudyStep[];
  acceptedCount: number;
  champion: StudyStep;
};

type Sample = { x: [number, number]; y: number };

export const BASELINE: Config = { hidden: 0, lr: 0.35, epochs: 40, l2: 0 };

export function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(rng: () => number): number {
  const u = Math.max(rng(), 1e-12);
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(Math.PI * 2 * v);
}

export function makeSplit(seed: number): { train: Sample[]; val: Sample[] } {
  const rng = makeRng(seed);
  const all: Sample[] = [];
  for (let i = 0; i < 160; i += 1) {
    const s1 = rng() < 0.5 ? -1 : 1;
    const s2 = rng() < 0.5 ? -1 : 1;
    all.push({
      x: [s1 + gauss(rng) * 0.18, s2 + gauss(rng) * 0.18],
      y: s1 !== s2 ? 1 : 0,
    });
  }
  return { train: all.slice(0, 112), val: all.slice(112) };
}

function sigmoid(z: number): number {
  if (z >= 0) {
    const e = Math.exp(-z);
    return 1 / (1 + e);
  }
  const e = Math.exp(z);
  return e / (1 + e);
}

export function paramCount(hidden: number): number {
  return hidden === 0 ? 3 : hidden * 4 + 1;
}

function initWeights(hidden: number, seed: number): number[] {
  const rng = makeRng(seed);
  const n = paramCount(hidden);
  const weights = new Array<number>(n);
  for (let i = 0; i < n; i += 1) weights[i] = gauss(rng) * 0.35;
  return weights;
}

function forward(
  weights: number[],
  hidden: number,
  x: [number, number],
): { p: number; h: number[]; z: number } {
  if (hidden === 0) {
    const logit = weights[0] * x[0] + weights[1] * x[1] + weights[2];
    return { p: sigmoid(logit), h: [], z: logit };
  }
  const h = new Array<number>(hidden);
  for (let j = 0; j < hidden; j += 1) {
    const z = weights[j * 2] * x[0] + weights[j * 2 + 1] * x[1] + weights[hidden * 2 + j];
    h[j] = Math.tanh(z);
  }
  const base = hidden * 3;
  let logit = weights[base + hidden];
  for (let j = 0; j < hidden; j += 1) logit += weights[base + j] * h[j];
  return { p: sigmoid(logit), h, z: logit };
}

/** Mean binary cross-entropy and the gradient of that mean, plus L2 on weights. */
export function lossAndGrad(
  weights: number[],
  hidden: number,
  data: Sample[],
  l2: number,
): { loss: number; grad: number[] } {
  const n = data.length;
  const grad = new Array<number>(weights.length).fill(0);
  let loss = 0;
  for (const sample of data) {
    const { p, h } = forward(weights, hidden, sample.x);
    const pc = Math.min(1 - 1e-7, Math.max(1e-7, p));
    loss += -(sample.y * Math.log(pc) + (1 - sample.y) * Math.log(1 - pc));
    const dLogit = (p - sample.y) / n;
    if (hidden === 0) {
      grad[0] += dLogit * sample.x[0];
      grad[1] += dLogit * sample.x[1];
      grad[2] += dLogit;
    } else {
      const base = hidden * 3;
      for (let j = 0; j < hidden; j += 1) grad[base + j] += dLogit * h[j];
      grad[base + hidden] += dLogit;
      for (let j = 0; j < hidden; j += 1) {
        const dz = dLogit * weights[base + j] * (1 - h[j] * h[j]);
        grad[j * 2] += dz * sample.x[0];
        grad[j * 2 + 1] += dz * sample.x[1];
        grad[hidden * 2 + j] += dz;
      }
    }
  }
  loss /= n;
  let penalty = 0;
  for (let i = 0; i < weights.length; i += 1) {
    const isBias = hidden === 0 ? i === 2 : i >= hidden * 2 && i < hidden * 3;
    const isOutBias = hidden !== 0 && i === weights.length - 1;
    if (isBias || isOutBias) continue;
    penalty += weights[i] * weights[i];
    grad[i] += l2 * weights[i];
  }
  loss += (l2 / 2) * penalty;
  return { loss, grad };
}

function accuracy(weights: number[], hidden: number, data: Sample[]): number {
  let correct = 0;
  for (const sample of data) {
    const { p } = forward(weights, hidden, sample.x);
    const pred = p >= 0.5 ? 1 : 0;
    if (pred === sample.y) correct += 1;
  }
  return correct / data.length;
}

export function trainOnce(seed: number, config: Config): TrainResult {
  const { train, val } = makeSplit(seed);
  const weights = initWeights(config.hidden, seed + 17);
  for (let epoch = 0; epoch < config.epochs; epoch += 1) {
    const { grad } = lossAndGrad(weights, config.hidden, train, config.l2);
    for (let i = 0; i < weights.length; i += 1) weights[i] -= config.lr * grad[i];
  }
  const trained = lossAndGrad(weights, config.hidden, train, config.l2).loss;
  const held = lossAndGrad(weights, config.hidden, val, config.l2).loss;
  return {
    config,
    trainLoss: trained,
    valLoss: held,
    valAcc: accuracy(weights, config.hidden, val),
    params: weights.length,
    weights: weights.map((w) => Math.round(w * 10000) / 10000),
  };
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

/** Fixed proposal schedule. Generation k applies step (k-1) mod schedule. */
export function propose(current: Config, generation: number): Config {
  const step = (generation - 1) % 6;
  if (step === 0) {
    const hidden = current.hidden === 0 ? 8 : Math.min(16, current.hidden + 4);
    const lr = current.hidden === 0 ? Math.min(current.lr, 0.2) : current.lr;
    return { ...current, hidden, lr };
  }
  if (step === 1) return { ...current, lr: clamp(current.lr * 0.5, 0.05, 1) };
  if (step === 2) return { ...current, epochs: Math.min(120, current.epochs + 40) };
  if (step === 3) return { ...current, l2: current.l2 === 0 ? 0.001 : 0 };
  if (step === 4) return { ...current, hidden: Math.min(16, current.hidden + 4) };
  return { ...current, lr: clamp(current.lr * 1.5, 0.05, 1) };
}

const ACCEPT_MARGIN = 0.01;

export function runStudy(seed: number, generations = 6): Study {
  const steps: StudyStep[] = [];
  const base = trainOnce(seed, BASELINE);
  let champion: StudyStep = {
    generation: 0,
    config: base.config,
    trainLoss: base.trainLoss,
    valLoss: base.valLoss,
    valAcc: base.valAcc,
    params: base.params,
    accepted: true,
    reason: "Baseline linear model. Accepted as the starting point, not as a discovery.",
  };
  steps.push(champion);
  for (let generation = 1; generation <= generations; generation += 1) {
    const config = propose(champion.config, generation);
    const result = trainOnce(seed, config);
    const finite = Number.isFinite(result.valLoss) && Number.isFinite(result.trainLoss);
    const improved = finite && result.valLoss < champion.valLoss - ACCEPT_MARGIN;
    const overfit =
      finite && result.trainLoss + 0.15 < result.valLoss && result.valLoss >= champion.valLoss;
    const accepted = improved && !overfit;
    const reason = !finite
      ? "Rejected: training diverged."
      : accepted
        ? `Holdout loss fell by ${(champion.valLoss - result.valLoss).toFixed(3)}. Accepted.`
        : overfit
          ? "Rejected: the training loss pulled away from the holdout."
          : `Rejected: holdout loss ${result.valLoss.toFixed(3)} did not beat ${champion.valLoss.toFixed(3)} by ${ACCEPT_MARGIN}.`;
    const step: StudyStep = {
      generation,
      config,
      trainLoss: result.trainLoss,
      valLoss: result.valLoss,
      valAcc: result.valAcc,
      params: result.params,
      accepted,
      reason,
    };
    steps.push(step);
    if (accepted) champion = step;
  }
  return {
    seed,
    task: "noisy-xor",
    steps,
    acceptedCount: steps.filter((s) => s.generation > 0 && s.accepted).length,
    champion,
  };
}

/** Finite-difference check used by the test, not by the page. */
export function gradientAgrees(seed = 3): number {
  const { train } = makeSplit(seed);
  const hidden = 4;
  const weights = initWeights(hidden, seed + 9);
  const { grad } = lossAndGrad(weights, hidden, train.slice(0, 24), 0.001);
  const eps = 1e-4;
  let worst = 0;
  for (const index of [0, 5, weights.length - 1]) {
    const plus = weights.slice();
    const minus = weights.slice();
    plus[index] += eps;
    minus[index] -= eps;
    const lp = lossAndGrad(plus, hidden, train.slice(0, 24), 0.001).loss;
    const lm = lossAndGrad(minus, hidden, train.slice(0, 24), 0.001).loss;
    const numeric = (lp - lm) / (2 * eps);
    worst = Math.max(worst, Math.abs(numeric - grad[index]));
  }
  return worst;
}
