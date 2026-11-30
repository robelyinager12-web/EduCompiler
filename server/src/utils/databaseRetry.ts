const MAX_DATABASE_ATTEMPTS = 5;

async function attemptDatabaseOperation<T>(
  operation: () => Promise<T>,
  attempt: number,
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    const canRetry =
      error instanceof Error && error.message.includes("Can't reach database server");
    if (!canRetry || attempt === MAX_DATABASE_ATTEMPTS) throw error;

    const delayMs = Math.min(1000 * 2 ** (attempt - 1), 8000);
    console.warn(
      `Database is not reachable yet; retrying in ${delayMs}ms (${attempt}/${MAX_DATABASE_ATTEMPTS}).`,
    );
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    return attemptDatabaseOperation(operation, attempt + 1);
  }
}

export function retryDatabaseOperation<T>(operation: () => Promise<T>): Promise<T> {
  return attemptDatabaseOperation(operation, 1);
}
