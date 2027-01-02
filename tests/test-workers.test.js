import { describe, expect, it } from 'vitest';
import { shardCount, testWorkers, workersFor } from '../tools/test-workers.mjs';

describe('test workers', () => {
  it('leaves two cores free on an idle machine', () => {
    expect(workersFor(14)).toBe(12);
  });

  it('shrinks as the machine gets busier, down to two workers', () => {
    expect(workersFor(7.9)).toBe(5);
    expect(workersFor(0)).toBe(2);
  });

  it('splits the idle cores between shards, with at least one worker each', () => {
    expect(workersFor(14, 3)).toBe(4);
    expect(workersFor(0, 3)).toBe(1);
  });

  it('reads the shard count from either form of the flag', () => {
    expect(shardCount(['vitest', 'run'])).toBe(1);
    expect(shardCount(['vitest', 'run', '--shard=2/3'])).toBe(3);
    expect(shardCount(['vitest', 'run', '--shard', '2/3'])).toBe(3);
  });

  it("keeps vitest's default in CI", async () => {
    expect(await testWorkers([], { CI: 'true' })).toBeUndefined();
  });
});
