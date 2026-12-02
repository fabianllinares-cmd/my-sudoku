import { generatePuzzle } from "../engine";
import type { Difficulty, GeneratedPuzzle } from "../engine";

export function generatePuzzleAsync(difficulty: Difficulty): Promise<GeneratedPuzzle> {
  return new Promise((resolve, reject) => {
    let worker: Worker | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let settled = false;
    const cleanup = () => {
      if (timer !== undefined) clearTimeout(timer);
      worker?.terminate();
    };
    const fallback = () => {
      if (settled) return;
      settled = true;
      cleanup();
      try {
        resolve(generatePuzzle(difficulty));
      } catch (error) {
        reject(error);
      }
    };
    try {
      if (typeof Worker === "undefined") {
        fallback();
        return;
      }
      worker = new Worker(new URL("../engine/generateWorker.ts", import.meta.url), {
        type: "module",
      });
      timer = setTimeout(fallback, 10000);
      worker.onmessage = (event: MessageEvent<{ ok: boolean; result?: GeneratedPuzzle; error?: string }>) => {
        if (settled) return;
        if (!event.data.ok || !event.data.result) {
          fallback();
          return;
        }
        settled = true;
        cleanup();
        resolve(event.data.result);
      };
      worker.onerror = fallback;
      worker.onmessageerror = fallback;
      worker.postMessage({ type: "generate", difficulty });
    } catch {
      fallback();
    }
  });
}
