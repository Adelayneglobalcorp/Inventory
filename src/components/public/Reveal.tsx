import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import './publicProperty.css';

/** Aparece suavemente al entrar en pantalla. Sin IntersectionObserver se muestra directo. */
export const Reveal = ({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const supported = typeof IntersectionObserver !== 'undefined';
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!supported || !ref.current) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setShown(true); io.disconnect(); }
    }, { threshold: 0.12 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [supported]);
  return (
    <div ref={ref} data-shown={shown} style={{ '--pp-delay': `${delay}ms` } as CSSProperties} className={cn(supported && 'pp-reveal', className)}>
      {children}
    </div>
  );
};
