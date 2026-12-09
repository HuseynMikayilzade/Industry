import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '../../../lib/utils';
import { STAGE_H, STAGE_W } from './utils';

interface ScaleToFitProps {
  width?: number;
  height?: number;
  className?: string;
  children: ReactNode;
}

/**
 * Renders `children` on a fixed-size design stage (width × height px) and
 * uniformly scales it to fit the available box, centered. Nothing inside the
 * stage can overlap or clip because the layout never reflows.
 */
export function ScaleToFit({ width = STAGE_W, height = STAGE_H, className, children }: ScaleToFitProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // ResizeObserver delivers an initial notification on observe().
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w > 0 && h > 0) setScale(Math.min(w / width, h / height));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [width, height]);

  return (
    <div ref={ref} className={cn('relative w-full h-full overflow-hidden', className)}>
      <div
        className="absolute left-1/2 top-1/2"
        style={{
          width,
          height,
          transform: `translate(-50%, -50%) scale(${scale ?? 1})`,
          visibility: scale ? 'visible' : 'hidden',
        }}
      >
        {children}
      </div>
    </div>
  );
}
