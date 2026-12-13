/** Race OAuth-code capture against form driving without leaving a rejection unhandled. */
export async function awaitLoginCode<T>(codePromise: Promise<T>, loginPromise: Promise<void>): Promise<T> {
  const codeResult = codePromise.then(
    (code) => ({ kind: "code" as const, code }),
    (error) => ({ kind: "code-error" as const, error }),
  );
  const loginResult = loginPromise.then(
    () => ({ kind: "login-ok" as const }),
    (error) => ({ kind: "login-error" as const, error }),
  );
  const first = await Promise.race([codeResult, loginResult]);
  if (first.kind === "code") return first.code;
  if (first.kind === "code-error") throw first.error;
  if (first.kind === "login-error") throw first.error;
  return codePromise;
}

/** Retry an operation, invoking onRetry between failed attempts. */
export async function retryLogin<T>(
  attempt: (attemptNumber: number) => Promise<T>,
  attempts: number,
  onFailure: (attemptNumber: number, error: unknown, willRetry: boolean) => Promise<void>,
): Promise<T | null> {
  for (let attemptNumber = 1; attemptNumber <= attempts; attemptNumber++) {
    try {
      return await attempt(attemptNumber);
    } catch (error) {
      const willRetry = attemptNumber < attempts;
      await onFailure(attemptNumber, error, willRetry);
      if (!willRetry) break;
    }
  }
  return null;
}

/**
 * The OAuth code in a `nativeclient` redirect URL a person copied from their browser's
 * address bar (manual sign-in). Throws AAD's own error when the URL carries one, and
 * refuses a URL from a different sign-in attempt (`state` mismatch).
 */
export function codeFromRedirectUrl(pasted: string, expectedState?: string): string {
  let params: URLSearchParams;
  try {
    params = new URL(pasted.trim()).searchParams;
  } catch {
    throw new Error("That is not a URL. Copy the whole address bar after sign-in finishes.");
  }
  const error = params.get("error");
  if (error) {
    const description = params.get("error_description");
    throw new Error(`AAD ended the sign-in with ${error}${description ? `: ${description}` : ""}`);
  }
  const code = params.get("code");
  if (!code) throw new Error("The URL has no code. Copy the address bar of the blank page sign-in ends on (…/oauth2/nativeclient?code=…).");
  if (expectedState && params.get("state") !== expectedState) {
    throw new Error("The URL is from a different sign-in attempt. Open the link printed by this run.");
  }
  return code;
}
