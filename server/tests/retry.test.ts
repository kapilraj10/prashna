import { describe, expect, it } from "vitest";
import { withRetry } from "../src/ai/provider.js";

const fail = (status: number) => Object.assign(new Error(`HTTP ${status}`), { status });
const getStatus = (e: unknown) => (e as { status?: number }).status;
const models = ["main", "backup1", "backup2"];

describe("withRetry", () => {
  it("moves to the next model on 503 / 404 and stops after 3 tries", async () => {
    const used: string[] = [];
    await expect(
      withRetry(
        async (n) => {
          used.push(models[n - 1]);
          throw fail(n === 1 ? 503 : 404);
        },
        getStatus,
        { baseDelayMs: 1, retryOn404: true },
      ),
    ).rejects.toThrow("HTTP 404");
    expect(used).toEqual(["main", "backup1", "backup2"]);
  });

  it("returns as soon as one try works", async () => {
    const used: number[] = [];
    const result = await withRetry(
      async (n) => {
        used.push(n);
        if (n === 1) throw fail(429);
        return "ok";
      },
      getStatus,
      { baseDelayMs: 1 },
    );
    expect(result).toBe("ok");
    expect(used).toEqual([1, 2]);
  });

  it("does not retry on 400", async () => {
    let tries = 0;
    await expect(
      withRetry(
        async () => {
          tries++;
          throw fail(400);
        },
        getStatus,
        { baseDelayMs: 1, retryOn404: true },
      ),
    ).rejects.toThrow();
    expect(tries).toBe(1);
  });
});
