'use client';

import { useEffect, useRef, useState } from 'react';
import { layers } from '@/lib/content';
import type { StackScene } from '@/lib/stack-scene';

export function ProductStack() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const sceneRef = useRef<StackScene>(undefined);
  const [selected, setSelected] = useState(0);
  const [mode, setMode] = useState<'loading' | '3d' | 'flat'>('loading');

  useEffect(() => {
    const canvas = canvasRef.current!;
    const root = document.documentElement;
    let cancelled = false;
    const cleanups: (() => void)[] = [];

    import('@/lib/stack-scene')
      .then(({ createStackScene }) => {
        if (cancelled) return;
        const scene = createStackScene({
          canvas,
          labels: labelRefs.current.filter((label) => label !== null),
          dark: root.dataset.theme === 'dark',
          still: matchMedia('(prefers-reduced-motion: reduce)').matches,
          onPick: setSelected,
        });
        sceneRef.current = scene;
        setMode('3d');

        let visible = true;
        const update = () => scene.setRunning(visible && !document.hidden);
        const inView = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          update();
        });
        inView.observe(canvas);
        document.addEventListener('visibilitychange', update);

        const theme = new MutationObserver(() => scene.setDark(root.dataset.theme === 'dark'));
        theme.observe(root, { attributeFilter: ['data-theme'] });

        const onScroll = () => {
          const box = canvas.getBoundingClientRect();
          // Starts once the canvas has clearly begun to leave the screen.
          const gone = (innerHeight * 0.1 - box.top) / (box.height * 0.6);
          scene.setAssembled(Math.min(1, Math.max(0, gone)));
        };
        addEventListener('scroll', onScroll, { passive: true });
        update();

        cleanups.push(
          () => inView.disconnect(),
          () => theme.disconnect(),
          () => document.removeEventListener('visibilitychange', update),
          () => removeEventListener('scroll', onScroll),
          () => scene.dispose(),
        );
      })
      .catch((error) => {
        console.warn('3D view unavailable, showing the list instead.', error);
        if (!cancelled) setMode('flat');
      });

    return () => {
      cancelled = true;
      sceneRef.current = undefined;
      cleanups.forEach((clean) => clean());
    };
  }, []);

  useEffect(() => sceneRef.current?.select(selected), [selected, mode]);

  return (
    <div className="stack" data-mode={mode}>
      <div className="stack-view">
        <canvas ref={canvasRef} aria-hidden="true" />
        <div className="stack-labels" role="group" aria-label="Layers of a product">
          {layers.map((layer, i) => (
            <button
              key={layer.name}
              ref={(node) => {
                labelRefs.current[i] = node;
              }}
              type="button"
              aria-pressed={i === selected}
              onClick={() => setSelected(i)}
            >
              {layer.name}
            </button>
          ))}
        </div>
      </div>
      <p className="stack-text" aria-live="polite">
        <strong>{layers[selected].name}.</strong> {layers[selected].text}
      </p>
    </div>
  );
}
