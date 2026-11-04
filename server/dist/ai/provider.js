export class ProviderError extends Error {
    status;
    constructor(message, status) {
        super(message);
        this.status = status;
        this.name = "ProviderError";
    }
}
export function isRetryableStatus(status) {
    return status === 429 || (status !== undefined && status >= 500 && status < 600);
}
const sleep = (ms, signal) => new Promise((resolve, reject) => {
    if (signal?.aborted)
        return reject(signal.reason);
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
/** Run fn up to maxTries times, backing off on 429 / 5xx errors. */
export async function withRetry(fn, getStatus, { maxTries = 3, baseDelayMs = 1500, signal } = {}) {
    for (let attempt = 1;; attempt++) {
        try {
            return await fn();
        }
        catch (err) {
            const status = getStatus(err);
            if (attempt >= maxTries || !isRetryableStatus(status) || signal?.aborted)
                throw err;
            const delay = baseDelayMs * 2 ** (attempt - 1) + Math.random() * 500;
            await sleep(delay, signal);
        }
    }
}
