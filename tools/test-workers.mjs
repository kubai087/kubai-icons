import os from 'node:os';
import { setTimeout as sleep } from 'node:timers/promises';

const SAMPLE_MS = 500;
const RESERVED_CORES = 2;
const MIN_WORKERS = 2;

function cpuTimes() {
  let idle = 0, total = 0;
  for (const { times } of os.cpus()) {
    idle += times.idle;
    total += times.user + times.nice + times.sys + times.idle + times.irq;
  }
  return { idle, total };
}

async function idleCores() {
  const before = cpuTimes();
  await sleep(SAMPLE_MS);
  const after = cpuTimes();
  const elapsed = after.total - before.total;
  return elapsed > 0 ? (after.idle - before.idle) / elapsed * os.availableParallelism() : 0;
}

/** The n of `--shard=i/n` or `--shard i/n`, or 1 without sharding. */
export function shardCount(argv) {
  const at = argv.findIndex((arg) => arg === '--shard' || arg.startsWith('--shard='));
  if (at < 0) return 1;
  const value = argv[at].includes('=') ? argv[at].split('=')[1] : argv[at + 1];
  return Math.max(1, Number.parseInt(value?.split('/')[1], 10) || 1);
}

/** Workers for one vitest process, when `shards` of them split the idle cores. */
export function workersFor(idle, shards = 1) {
  const budget = Math.max(MIN_WORKERS, Math.floor(idle) - RESERVED_CORES);
  return Math.max(1, Math.floor(budget / shards));
}

/**
 * Sizes the test run to the cores that are idle as it starts, so that runs on a shared machine
 * don't compete. CI runners are dedicated and keep vitest's default. `--maxWorkers` overrides this.
 */
export async function testWorkers(argv = process.argv, env = process.env) {
  if (env.CI) return undefined;
  return workersFor(await idleCores(), shardCount(argv));
}
