"use client";

import { useEffect, useRef } from "react";

/**
 * Measures how long a form has been open on the visitor's device.
 *
 * The elapsed time is computed entirely in the browser and sent as a duration
 * (`form_elapsed_ms`), so it is not affected by a wrong system clock on the
 * visitor's device or by the page being prerendered hours before it is served.
 */
export function useFormTimer() {
  const startedAt = useRef<number | null>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  return () => {
    const start = startedAt.current;
    return start === null ? 0 : Date.now() - start;
  };
}
