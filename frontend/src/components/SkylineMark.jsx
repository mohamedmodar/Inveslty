import React from 'react';
import { districts, maxPrice } from '../data/districts';

const sorted = [...districts].sort((a, b) => a.x - b.x);

// Flat district skyline (west -> east, height = price per m²).
// The brand's recurring graphic, echoing the homepage model.
export default function SkylineMark({ className = '', color = 'currentColor', highlight }) {
  const W = sorted.length * 10;
  return (
    <svg viewBox={`0 0 ${W} 100`} preserveAspectRatio="none" className={className} aria-hidden="true">
      {sorted.map((d, i) => {
        const h = (d.price / maxPrice) * 92 + 4;
        return (
          <rect
            key={d.name}
            x={i * 10 + 1.5}
            y={100 - h}
            width="7"
            height={h}
            fill={d.name === highlight ? '#c89b2c' : color}
          />
        );
      })}
    </svg>
  );
}
