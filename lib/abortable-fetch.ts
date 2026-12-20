export type AbortableFetchBase = (
  input: Parameters<typeof globalThis.fetch>[0],
  init?: Parameters<typeof globalThis.fetch>[1],
) => ReturnType<typeof globalThis.fetch>;

export interface AbortableFetchOptions {
  readonly baseFetch?: AbortableFetchBase;
  readonly noStore?: boolean;
}

/**
 * Wraps `fetch` so every call honors `signal` (preserving exact `signal` identity when
 * `init?.signal` is absent or identical, and composing distinct signals via `AbortSignal.any`
 * when available) while forwarding Bun's optional `fetch.preconnect` method ONLY when present
 * at runtime. Compiles cleanly under both `@types/bun` and Node.js (`@types/node`).
 */
export function createAbortableFetch(
  signal: AbortSignal,
  options?: AbortableFetchOptions,
): typeof globalThis.fetch {
  const baseFetch = options?.baseFetch ?? fetch;
  const noStore = Boolean(options?.noStore);

  const wrapper = (
    input: Parameters<typeof globalThis.fetch>[0],
    init?: Parameters<typeof globalThis.fetch>[1],
  ): ReturnType<typeof globalThis.fetch> => {
    const callerSignal = init?.signal;
    const hasDistinctCallerSignal = Boolean(callerSignal && callerSignal !== signal);

    if (hasDistinctCallerSignal && callerSignal) {
      if (typeof AbortSignal.any === "function") {
        const combinedSignal = AbortSignal.any([signal, callerSignal]);
        return baseFetch(input, {
          ...init,
          ...(noStore ? { cache: "no-store" as const } : {}),
          signal: combinedSignal,
        });
      }

      if (signal.aborted || callerSignal.aborted) {
        return baseFetch(input, {
          ...init,
          ...(noStore ? { cache: "no-store" as const } : {}),
          signal: signal.aborted ? signal : callerSignal,
        });
      }

      const fallbackController = new AbortController();
      const onSignalAbort = () => fallbackController.abort(signal.reason);
      const onCallerAbort = () => fallbackController.abort(callerSignal.reason);
      const cleanup = () => {
        signal.removeEventListener("abort", onSignalAbort);
        callerSignal.removeEventListener("abort", onCallerAbort);
      };

      signal.addEventListener("abort", onSignalAbort, { once: true });
      callerSignal.addEventListener("abort", onCallerAbort, { once: true });

      try {
        return baseFetch(input, {
          ...init,
          ...(noStore ? { cache: "no-store" as const } : {}),
          signal: fallbackController.signal,
        }).finally(cleanup);
      } catch (error) {
        cleanup();
        throw error;
      }
    }

    return baseFetch(input, {
      ...init,
      ...(noStore ? { cache: "no-store" as const } : {}),
      signal,
    });
  };

  const candidate = baseFetch as { preconnect?: unknown };
  if (typeof candidate.preconnect === "function") {
    Object.assign(wrapper, { preconnect: candidate.preconnect.bind(baseFetch) });
  }

  return wrapper as typeof globalThis.fetch;
}
