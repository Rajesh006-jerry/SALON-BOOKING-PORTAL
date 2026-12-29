import { useEffect, useRef, useState } from "react";

/** Fades/slides an element in once it scrolls into view (same CSS hooks as the original: [data-reveal] + .in). */
export function Reveal({
  as: Tag = "div",
  className = "",
  delay = 0,
  style,
  children,
  ...rest
}) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  const [d, setD] = useState(delay);

  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver(
      ([en]) => {
        if (!en.isIntersecting) return;
        setSeen(true);
        io.disconnect();
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // after the entrance finishes, drop the stagger delay so hover transitions are instant
  useEffect(() => {
    if (!seen) return;
    const t = setTimeout(() => setD(0), 1200);
    return () => clearTimeout(t);
  }, [seen]);

  return (
    <Tag
      ref={ref}
      data-reveal=""
      className={`${className} ${seen ? "in" : ""}`.trim()}
      style={{ "--d": `${d}ms`, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export const stagger = (i) => Math.min(i, 6) * 80;

/** Counts up to `value` when scrolled into view. */
export function CountUp({ value, suffix = "", decimals = 0, div = 1 }) {
  const ref = useRef(null);
  const [text, setText] = useState("0");

  useEffect(() => {
    const el = ref.current;
    let raf;
    const fmt = (v) =>
      (decimals
        ? (v / div).toFixed(decimals)
        : Math.round(v).toLocaleString()) + suffix;
    const io = new IntersectionObserver(
      ([en]) => {
        if (!en.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now) => {
          const p = Math.min((now - start) / 1500, 1);
          setText(fmt(value * (1 - Math.pow(1 - p, 3))));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, suffix, decimals, div]);

  return <b ref={ref}>{text}</b>;
}

/** <img> that walks through fallback URLs, then hides itself if all fail. */
export function Img({ src, fallbacks = [], ...rest }) {
  const [state, setState] = useState({ src, left: fallbacks });
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    setState({ src, left: fallbacks });
    setHidden(false);
  }, [src]); // eslint-disable-line react-hooks/exhaustive-deps
  const onError = () => {
    if (state.left.length)
      setState({ src: state.left[0], left: state.left.slice(1) });
    else setHidden(true);
  };
  return (
    <img
      src={state.src}
      onError={onError}
      style={hidden ? { display: "none" } : undefined}
      {...rest}
    />
  );
}
