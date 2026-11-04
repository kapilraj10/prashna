import type { RawQuestion } from "../schemas.js";

export interface PageImage {
  mimeType: string;
  data: Buffer;
}

export interface ExtractOptions {
  explanations: boolean;
  signal?: AbortSignal;
}

/** Any AI backend that can read page photos and return MCQs. */
export interface AIProvider {
  readonly name: string;
  extractQuestions(images: PageImage[], options: ExtractOptions): Promise<RawQuestion[]>;
}

export class ProviderError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = "ProviderError";
  }
}

export function isRetryableStatus(status: number | undefined, retryOn404 = false): boolean {
  if (retryOn404 && status === 404) return true;
  return status === 429 || (status !== undefined && status >= 500 && status < 600);
}

const sleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);
    const t = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(t);
      reject(signal?.reason);
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });

/**
 * Run fn up to maxTries times, backing off on 429 / 5xx errors.
 * fn gets the attempt number (1, 2, 3…) so it can switch to a backup model.
 */
export async function withRetry<T>(
  fn: (attempt: number) => Promise<T>,
  getStatus: (err: unknown) => number | undefined,
  {
    maxTries = 3,
    baseDelayMs = 1500,
    retryOn404 = false,
    signal,
  }: { maxTries?: number; baseDelayMs?: number; retryOn404?: boolean; signal?: AbortSignal } = {},
): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn(attempt);
    } catch (err) {
      const status = getStatus(err);
      if (attempt >= maxTries || !isRetryableStatus(status, retryOn404) || signal?.aborted) throw err;
      const delay = baseDelayMs * 2 ** (attempt - 1) + Math.random() * 500;
      await sleep(delay, signal);
    }
  }
}
