"use client";

import { useState } from "react";
import { Button } from "../ui/Button";

export function CopyPromptButton({ prompt }: { prompt: string }) {
  const [status, setStatus] = useState("");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setStatus("Copied");
    } catch {
      setStatus("Couldn't copy. Select the prompt below and copy it instead.");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <Button tone="primary" onClick={copy}>
        Copy prompt
      </Button>
      <span role="status" className="text-mute">
        {status}
      </span>
    </div>
  );
}
