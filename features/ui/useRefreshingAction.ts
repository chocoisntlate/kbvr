import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

/**
 * Runs a server action, then re-renders the page from fresh server data.
 * `busy` lasts until the new data is on screen, so callers can render straight
 * from props.
 */
export function useRefreshingAction() {
  const router = useRouter();
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, startRefresh] = useTransition();

  const run = async (action: () => Promise<unknown>) => {
    setRunning(true);
    setError(null);
    try {
      await action();
      startRefresh(() => router.refresh());
    } catch (err) {
      console.error(err);
      setError("That didn't work, and nothing was changed. Please try again.");
    } finally {
      setRunning(false);
    }
  };

  return { run, busy: running || refreshing, error };
}
