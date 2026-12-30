import { useEffect, useRef, useState } from 'react';

/** Número que sube hasta su valor al aparecer. */
export const CountUp = ({ value, format = (n) => n.toLocaleString('en-US') }: { value: number; format?: (n: number) => string }) => {
  const [shown, setShown] = useState(value);
  const from = useRef(0);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || document.hidden) { setShown(value); return; }
    const start = performance.now();
    const origin = from.current;
    let frame = requestAnimationFrame(function step(now) {
      const p = Math.min(1, Math.max(0, now - start) / 1100);
      const next = Math.round(origin + (value - origin) * (1 - (1 - p) ** 4));
      from.current = next;
      setShown(next);
      if (p < 1) frame = requestAnimationFrame(step);
    });
    // Si la pestaña se pausa a mitad de camino, igual queda el valor correcto
    const settle = window.setTimeout(() => { from.current = value; setShown(value); }, 1500);
    return () => { cancelAnimationFrame(frame); window.clearTimeout(settle); };
  }, [value]);
  return <span className="tabular-nums">{format(shown)}</span>;
};
