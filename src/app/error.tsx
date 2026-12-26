"use client";

import { useEffect } from "react";
import { ErrorNote } from "@/components/ui/ErrorNote";

/** Shown inside the app frame if a screen crashes, so a child is never left with a blank page. */
export default function ScreenError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return <ErrorNote message="Mitthu got a little mixed up. Let us try once more." onRetry={retry} />;
}
