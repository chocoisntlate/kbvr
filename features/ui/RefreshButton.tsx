"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "./Button";

export function RefreshButton() {
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();

  return (
    <Button
      onClick={() => startRefresh(() => router.refresh())}
      disabled={refreshing}
      title="Refresh"
    >
      {refreshing ? "Refreshing…" : "Refresh"}
    </Button>
  );
}
