import { eventually } from '../matchers/eventually';

describe('eventually', () => {
  it('resolves once the assertion passes', async () => {
    let calls = 0;
    const result = await eventually(
      async () => {
        calls += 1;
        if (calls < 3) {
          throw new Error('not yet');
        }
        return 'done';
      },
      { interval: 5 },
    );
    expect(result).toBe('done');
    expect(calls).toBe(3);
  });

  it('reports the last error on timeout', async () => {
    await expect(
      eventually(
        async () => {
          throw new Error('still failing');
        },
        { timeout: 30, interval: 5 },
      ),
    ).rejects.toThrow('Condition not met within 30ms: still failing');
  });
});
