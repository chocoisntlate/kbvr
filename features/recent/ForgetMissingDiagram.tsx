"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { forgetDiagram } from "./recentDiagrams";

/** Drops a diagram that no longer opens from the sidebar's Recent list. */
export function ForgetMissingDiagram() {
  const id = useSearchParams().get("diagram");

  useEffect(() => {
    if (id) forgetDiagram(id);
  }, [id]);

  return null;
}
