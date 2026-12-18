import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { districts, formatEGP, maxPrice, topDistrict } from '../../data/districts';

const CoastScene = lazy(() => import('./CoastScene'));

// Decide once whether this device should get the WebGL model.
const canUse3D = () => {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (navigator.connection?.saveData) return false;
  const lowEnd =
    window.matchMedia('(pointer: coarse)').matches && (navigator.hardwareConcurrency || 4) <= 4;
  if (lowEnd) return false;
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
};

// Static skyline for reduced motion, no WebGL, or low-end phones.
function SkylineFallback({ active, onHover }) {
  const sorted = useMemo(() => [...districts].sort((a, b) => a.x - b.x), []);
  const W = 620;
  const H = 300;
  const base = 230;
  const bw = W / sorted.length;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" role="img" aria-label="Average price per square metre by district, west to east">
      <rect x="0" y={base} width={W} height={H - base} fill="#2e7c84" opacity="0.9" />
      <path
        d={`M0 ${base + 14} ${Array.from({ length: 21 }, (_, i) => `Q ${i * 30 + 15} ${base + 8} ${i * 30 + 30} ${base + 14}`).join(' ')}`}
        fill="none"
        stroke="#d6e9ea"
        strokeWidth="1.2"
        opacity="0.6"
      />
      {sorted.map((d, i) => {
        const h = (d.price / maxPrice) * 190 + 6;
        const on = d.name === active;
        return (
          <rect
            key={d.name}
            x={i * bw + 2}
            y={base - h}
            width={bw - 4}
            height={h}
            rx="2"
            fill={on ? '#c89b2c' : d.price > 30000 ? '#0d2b33' : d.price > 18000 ? '#24923a' : '#a9d4b1'}
            onMouseEnter={() => onHover(d)}
            onMouseLeave={() => onHover(null)}
            onClick={() => onHover(d)}
            style={{ cursor: 'pointer', transition: 'fill .2s' }}
          >
            <title>{`${d.name}: EGP ${formatEGP(d.price)} per m²`}</title>
          </rect>
        );
      })}
    </svg>
  );
}

export default function CoastHero() {
  const [use3D, setUse3D] = useState(false);
  const [hovered, setHovered] = useState(null);
  const [touch, setTouch] = useState(false);

  useEffect(() => {
    setUse3D(canUse3D());
    setTouch(window.matchMedia('(pointer: coarse)').matches);
  }, []);

  const shown = hovered || topDistrict;

  return (
    <div className="relative h-full w-full">
      <div className="coast-mask absolute inset-0">
        {use3D ? (
          <Suspense fallback={<SkylineFallback active={shown.name} onHover={setHovered} />}>
            <CoastScene onHover={setHovered} activeName={hovered ? null : topDistrict.name} />
          </Suspense>
        ) : (
          <div className="flex h-full items-end px-2 pb-4">
            <SkylineFallback active={shown.name} onHover={setHovered} />
          </div>
        )}
      </div>

      {/* Readout */}
      <div className="pointer-events-none absolute left-0 top-0 max-w-[16rem] sm:left-2 sm:top-2">
        <AnimatePresence mode="wait">
          <motion.div
            key={shown.name}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="rounded-2xl bg-white/90 px-4 py-3 shadow-[0_10px_30px_-18px_rgba(13,43,51,.6)] ring-1 ring-line backdrop-blur"
            aria-live="polite"
          >
            <p className="text-xs font-medium text-ink-soft">
              {hovered ? 'Average asking price' : 'Highest average in the city'}
            </p>
            <p className="display-condensed mt-1 text-2xl">{shown.name}</p>
            <p className="num mt-0.5 text-lg font-semibold text-brand-deep">
              EGP {formatEGP(shown.price)} <span className="text-sm font-normal text-ink-soft">per m²</span>
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="pointer-events-none absolute bottom-1 right-1 flex items-center gap-3 text-xs text-ink-soft sm:bottom-3 sm:right-3">
        <span className="hidden sm:inline">{touch ? 'Tap' : 'Point at'} a tower to read its district</span>
        <span className="flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 ring-1 ring-line">
          <span className="num">5k</span>
          <span className="h-1.5 w-14 rounded-full bg-gradient-to-r from-[#a9d4b1] via-brand to-ink" />
          <span className="num">42k</span>
        </span>
      </div>
    </div>
  );
}
