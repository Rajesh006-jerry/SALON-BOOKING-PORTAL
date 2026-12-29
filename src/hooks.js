import { useEffect, useRef } from "react";

// Runs `cb` once on mount and on every scroll/resize.
export function useScroll(cb) {
  const ref = useRef(cb);
  ref.current = cb;
  useEffect(() => {
    const run = () => ref.current();
    run();
    addEventListener("scroll", run, { passive: true });
    addEventListener("resize", run);
    return () => {
      removeEventListener("scroll", run);
      removeEventListener("resize", run);
    };
  }, []);
}
