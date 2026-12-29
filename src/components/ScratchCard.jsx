import { useEffect, useRef, useState } from "react";
import { useApp } from "../AppContext.jsx";

export default function ScratchCard({ code }) {
  const { showToast } = useApp();
  const boxRef = useRef(null),
    canvasRef = useRef(null),
    btnRef = useRef(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    btnRef.current.inert = !revealed;
  }, [revealed]);

  useEffect(() => {
    const box = boxRef.current,
      canvas = canvasRef.current;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const ac = new AbortController();
    const opt = { signal: ac.signal };
    let w = 0,
      h = 0,
      drawing = false,
      done = false,
      last = null,
      lastCheck = 0;

    function paint() {
      const r = box.getBoundingClientRect(),
        dpr = Math.min(devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#b8bcc2";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#4b4f55";
      ctx.font = "700 13px 'DM Sans', Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Scratch here", w / 2, h / 2 + 1);
    }
    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    function cleared() {
      const { width, height } = canvas,
        data = ctx.getImageData(0, 0, width, height).data;
      let clear = 0,
        total = 0;
      for (let i = 3; i < data.length; i += 16) {
        total++;
        if (data[i] < 128) clear++;
      }
      return clear / total;
    }
    function reveal() {
      if (done) return;
      done = true;
      drawing = false;
      setRevealed(true);
      showToast(`Code unlocked: ${code} — tap it to copy`);
    }
    function wipe(p) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = 28;
      ctx.lineCap = ctx.lineJoin = "round";
      const from = last || p;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(p.x + 0.01, p.y);
      ctx.stroke();
      last = p;
      const now = performance.now();
      if (now - lastCheck > 90) {
        lastCheck = now;
        if (cleared() > 0.45) reveal();
      }
    }
    canvas.addEventListener(
      "pointerdown",
      (e) => {
        if (done) return;
        drawing = true;
        last = null;
        canvas.setPointerCapture(e.pointerId);
        wipe(pos(e));
      },
      opt,
    );
    canvas.addEventListener(
      "pointermove",
      (e) => {
        if (drawing) wipe(pos(e));
      },
      opt,
    );
    ["pointerup", "pointercancel"].forEach((t) =>
      canvas.addEventListener(
        t,
        () => {
          if (!drawing) return;
          drawing = false;
          last = null;
          if (!done && cleared() > 0.45) reveal();
        },
        opt,
      ),
    );
    canvas.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          reveal();
        }
      },
      opt,
    );

    paint();
    document.fonts?.ready.then(() => {
      if (!ac.signal.aborted && !done && !drawing) paint();
    });
    const ro = new ResizeObserver(() => {
      if (
        !done &&
        !drawing &&
        Math.abs(box.getBoundingClientRect().width - w) > 1
      )
        paint();
    });
    ro.observe(box);
    return () => {
      ac.abort();
      ro.disconnect();
    };
  }, [code, showToast]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      /* ignore */
    }
    showToast(`Code ${code} copied`);
  };

  return (
    <div className={`scratch ${revealed ? "revealed" : ""}`} ref={boxRef}>
      <button className="code-btn" ref={btnRef} onClick={copy}>
        {code} <span>Copy</span>
      </button>
      <canvas
        ref={canvasRef}
        className={`scratch-canvas ${revealed ? "gone" : ""}`}
        tabIndex={0}
        role="button"
        aria-label="Scratch to reveal your offer code. Press Enter to reveal."
      />
    </div>
  );
}
