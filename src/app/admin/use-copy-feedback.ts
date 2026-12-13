import { useEffect, useRef, useState } from "react";

type CopyState = "idle" | "pending" | "copied" | "failed";

export function useCopyFeedback() {
  const [state, setState] = useState<CopyState>("idle");
  const request = useRef(0);

  useEffect(() => () => { request.current++; }, []);

  useEffect(() => {
    if (state !== "copied") return;
    const timer = window.setTimeout(() => setState("idle"), 2200);
    return () => window.clearTimeout(timer);
  }, [state]);

  function reset() {
    request.current++;
    setState("idle");
  }

  async function copy(text: string, onFailure?: () => void) {
    const id = ++request.current;
    setState("pending");
    try {
      await navigator.clipboard.writeText(text);
      if (request.current === id) setState("copied");
    } catch {
      if (request.current !== id) return;
      setState("failed");
      onFailure?.();
    }
  }

  return { copy, reset, copying: state === "pending", copied: state === "copied", failed: state === "failed" };
}
