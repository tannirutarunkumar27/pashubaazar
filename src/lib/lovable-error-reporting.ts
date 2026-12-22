// Standalone stub: the Lovable editor injects window.__lovableEvents only inside its preview.
// Outside Lovable this is a safe no-op so the error boundary still renders.
export function reportLovableError(error: unknown, context: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  const w = window as unknown as {
    __lovableEvents?: { captureException?: (e: unknown, c?: Record<string, unknown>) => void };
  };
  w.__lovableEvents?.captureException?.(error, { route: window.location.pathname, ...context });
}
