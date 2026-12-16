import { device } from 'detox';

export async function withoutSync<T>(body: () => Promise<T>): Promise<T> {
  await device.disableSynchronization();
  try {
    return await body();
  } finally {
    await device.enableSynchronization();
  }
}
