export const sleep = (ms = 0) => new Promise(resolve => setTimeout(resolve, ms));

export function nextFrame() {
  return new Promise(resolve => requestAnimationFrame(() => resolve()));
}

export async function yieldToUI() {
  await nextFrame();
  await sleep(0);
}

export async function runInChunks(items, worker, { chunkSize = 12, onChunk } = {}) {
  const output = [];
  for (let i = 0; i < items.length; i += chunkSize) {
    const chunk = items.slice(i, i + chunkSize);
    const result = await Promise.allSettled(chunk.map(worker));
    output.push(...result);
    onChunk?.({ done: Math.min(i + chunk.length, items.length), total: items.length, result });
    await yieldToUI();
  }
  return output;
}
