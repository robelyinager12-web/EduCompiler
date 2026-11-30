import { afterEach, describe, expect, it, vi } from "vitest";
import { retryDatabaseOperation } from "../../src/utils/databaseRetry";

afterEach(() => {
  vi.useRealTimers();
});

describe("retryDatabaseOperation", () => {
  it("retries a transient database connection failure", async () => {
    vi.useFakeTimers();
    const operation = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error("Can't reach database server"))
      .mockResolvedValue("connected");

    const result = retryDatabaseOperation(operation);
    await vi.advanceTimersByTimeAsync(1000);

    await expect(result).resolves.toBe("connected");
    expect(operation).toHaveBeenCalledTimes(2);
  });

  it("does not retry unrelated database errors", async () => {
    const error = new Error("Table does not exist");
    const operation = vi.fn<() => Promise<string>>().mockRejectedValue(error);

    await expect(retryDatabaseOperation(operation)).rejects.toBe(error);
    expect(operation).toHaveBeenCalledTimes(1);
  });
});
