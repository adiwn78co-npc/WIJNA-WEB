import React, { useId } from 'react';

export interface SymmetricalPatternProps {
  variant: 1 | 2 | 3 | 4;
  color?: string;
  className?: string;
  opacityClass?: string;
}

/**
 * Intricate Symmetrical Nusantara / Floral-Geometric SVG Patterns
 * Faithfully modeled after the 4 reference patterns provided by the user:
 * - Variant 1: Ornate Diamond-Star & Scalloped Dotted Leaf-Petals (Image 1)
 * - Variant 2: Classic Kawung Cecek with 3-Dot Petals & Concave Diamond Flourish (Image 2)
 * - Variant 3: Diagonal 4-Oval Kawung with Cross (+) Tips & Divided Hub (Image 3)
 * - Variant 4: 4-Petal Jasmine/Lotus with Inner Veins, Dotted Halo & 4-Pointed Star Buds (Image 4)
 */
export const SymmetricalPattern: React.FC<SymmetricalPatternProps> = ({
  variant,
  color = '#FFFFFF',
  className = 'w-full h-full',
}) => {
  const uid = useId().replace(/:/g, '');
  const patternId = `sym-pat-${variant}-${uid}`;

  return (
    <svg
      width="100%"
      height="100%"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        {variant === 1 && (
          /* VARIANT 1 (Image 1): Concave Diamond with 8-Petal Center Flower + 4 Diagonal Scalloped Petals with Dotted Spines */
          <pattern id={patternId} width="80" height="80" patternUnits="userSpaceOnUse">
            {/* Outer & Inner Concave Diamond at Center (40,40) */}
            <path
              d="M40 16 Q44 36 64 40 Q44 44 40 64 Q36 44 16 40 Q36 36 40 16 Z"
              fill="none"
              stroke={color}
              strokeWidth="1.4"
            />
            <path
              d="M40 21 Q43 37 59 40 Q43 43 40 59 Q37 43 21 40 Q37 37 40 21 Z"
              fill="none"
              stroke={color}
              strokeWidth="0.9"
            />
            {/* 8-Petal Little Flower inside the Center Diamond */}
            <path
              d="M40 30 C42 35 42 45 40 50 C38 45 38 35 40 30 Z
                 M30 40 C35 38 45 38 50 40 C45 42 35 42 30 40 Z
                 M33 33 C37 36 43 42 47 47 C42 43 36 37 33 33 Z
                 M47 33 C43 37 37 43 33 47 C37 42 43 36 47 33 Z"
              fill={color}
            />

            {/* 4 Diagonal Double-Outlined Scalloped Leaf-Petals in the 4 Quadrants */}
            {[45, 135, 225, 315].map((angle) => (
              <g key={angle} transform={`rotate(${angle} 40 40)`}>
                {/* Outer Scalloped Petal */}
                <path
                  d="M40 0 C45 7 46 15 40 22 C34 15 35 7 40 0 Z"
                  fill="none"
                  stroke={color}
                  strokeWidth="1.2"
                />
                {/* Inner Scalloped Petal */}
                <path
                  d="M40 3 C43 8 43.5 14 40 19 C36.5 14 37 8 40 3 Z"
                  fill="none"
                  stroke={color}
                  strokeWidth="0.8"
                />
                {/* 4 Tiny Diamond/Circle Dots along the Petal Spine */}
                <circle cx="40" cy="6.5" r="1.1" fill={color} />
                <circle cx="40" cy="9.5" r="1.2" fill={color} />
                <circle cx="40" cy="12.5" r="1.2" fill={color} />
                <circle cx="40" cy="15.5" r="1.1" fill={color} />
              </g>
            ))}

            {/* Corner Concave Diamonds (at 0,0 / 80,0 / 0,80 / 80,80) for seamless tiling */}
            {[[0, 0], [80, 0], [0, 80], [80, 80]].map(([cx, cy], i) => (
              <g key={i} transform={`translate(${cx - 40}, ${cy - 40})`}>
                <path
                  d="M40 22 Q43 37 58 40 Q43 43 40 58 Q37 43 22 40 Q37 37 40 22 Z"
                  fill="none"
                  stroke={color}
                  strokeWidth="1.1"
                />
                <path
                  d="M40 32 C41.5 36 41.5 44 40 48 C38.5 44 38.5 36 40 32 Z
                     M32 40 C36 38.5 44 38.5 48 40 C44 41.5 36 41.5 32 40 Z"
                  fill={color}
                />
              </g>
            ))}
          </pattern>
        )}

        {variant === 2 && (
          /* VARIANT 2 (Image 2): Classic Kawung Cecek — 4 Intersecting Almond Petals with 3 Dots + Ornate Concave Diamond Center */
          <pattern id={patternId} width="80" height="80" patternUnits="userSpaceOnUse">
            {/* 4 Diagonal Almond/Kawung Petals radiating from (40,40) to the 4 corners */}
            {[45, 135, 225, 315].map((angle) => (
              <g key={angle} transform={`rotate(${angle} 40 40)`}>
                {/* Kawung Petal Outline */}
                <path
                  d="M40 0 C54 14 54 42 40 56 C26 42 26 14 40 0 Z"
                  fill="none"
                  stroke={color}
                  strokeWidth="1.3"
                />
                {/* Fine Center Spine Line */}
                <line
                  x1="40"
                  y1="3"
                  x2="40"
                  y2="53"
                  stroke={color}
                  strokeWidth="0.6"
                  strokeOpacity="0.7"
                />
                {/* 3 Classic Kawung Cecek Dots along the Petal Axis */}
                <circle cx="40" cy="16" r="1.8" fill={color} />
                <circle cx="40" cy="28" r="2.6" fill={color} />
                <circle cx="40" cy="40" r="1.8" fill={color} />
              </g>
            ))}

            {/* Center & Corner Node Hubs */}
            <circle cx="40" cy="40" r="2.2" fill={color} />
            <circle cx="0" cy="0" r="2.2" fill={color} />
            <circle cx="80" cy="0" r="2.2" fill={color} />
            <circle cx="0" cy="80" r="2.2" fill={color} />
            <circle cx="80" cy="80" r="2.2" fill={color} />

            {/* Ornate Flourishes in the Top, Bottom, Left, Right Interstices (40,0 / 40,80 / 0,40 / 80,40) */}
            {[[40, 0], [40, 80], [0, 40], [80, 40]].map(([cx, cy], i) => (
              <g key={i} transform={`translate(${cx}, ${cy})`}>
                <path
                  d="M0 -14 Q3 -3 14 0 Q3 3 0 14 Q-3 3 -14 0 Q-3 -3 0 -14 Z"
                  fill="none"
                  stroke={color}
                  strokeWidth="0.9"
                />
                {/* 4 Tiny Teardrop Buds pointing N, S, E, W */}
                <path
                  d="M0 -4 C1.5 -8 1.5 -11 0 -12 C-1.5 -11 -1.5 -8 0 -4 Z
                     M0 4 C1.5 8 1.5 11 0 12 C-1.5 11 -1.5 8 0 4 Z
                     M-4 0 C-8 1.5 -11 1.5 -12 0 C-11 -1.5 -8 -1.5 -4 0 Z
                     M4 0 C8 1.5 11 1.5 12 0 C11 -1.5 8 -1.5 4 0 Z"
                  fill="none"
                  stroke={color}
                  strokeWidth="0.75"
                />
                <circle cx="0" cy="0" r="1.6" fill={color} />
              </g>
            ))}
          </pattern>
        )}

        {variant === 3 && (
          /* VARIANT 3 (Image 3): Diagonal 4-Petal Oval Kawung with Cross (+) Marks at Petal Tips & Divided Hub */
          <pattern id={patternId} width="80" height="80" patternUnits="userSpaceOnUse">
            {/* Divided Circle Hub at Center (40,40) and 4 Corners */}
            {[[40, 40], [0, 0], [80, 0], [0, 80], [80, 80]].map(([cx, cy], i) => (
              <g key={i} transform={`translate(${cx}, ${cy})`}>
                <circle cx="0" cy="0" r="5.5" fill="none" stroke={color} strokeWidth="1.2" />
                <line x1="-5.5" y1="0" x2="5.5" y2="0" stroke={color} strokeWidth="1.1" />
                <line x1="0" y1="-5.5" x2="0" y2="5.5" stroke={color} strokeWidth="1.1" />
              </g>
            ))}

            {/* 4 Diagonal Plump Oval Petals with Cross (+) Marks at Both Tips */}
            {[45, 135, 225, 315].map((angle) => (
              <g key={angle} transform={`rotate(${angle} 40 40)`}>
                {/* Oval Petal */}
                <ellipse
                  cx="40"
                  cy="11.5"
                  rx="10.5"
                  ry="21"
                  fill="none"
                  stroke={color}
                  strokeWidth="1.35"
                />
                {/* Cross Mark (+) near Inner Tip */}
                <g transform="translate(40, 25)">
                  <line x1="-2.8" y1="0" x2="2.8" y2="0" stroke={color} strokeWidth="1.2" />
                  <line x1="0" y1="-2.8" x2="0" y2="2.8" stroke={color} strokeWidth="1.2" />
                </g>
                {/* Cross Mark (+) near Outer Tip */}
                <g transform="translate(40, -2)">
                  <line x1="-2.8" y1="0" x2="2.8" y2="0" stroke={color} strokeWidth="1.2" />
                  <line x1="0" y1="-2.8" x2="0" y2="2.8" stroke={color} strokeWidth="1.2" />
                </g>
              </g>
            ))}
          </pattern>
        )}

        {variant === 4 && (
          /* VARIANT 4 (Image 4): 4-Petal Jasmine/Lotus with Inner Veins, Dotted Halo & 4-Pointed Star Buds */
          <pattern id={patternId} width="84" height="84" patternUnits="userSpaceOnUse">
            {/* 4 Orthogonal Plump Petals (N, E, S, W) centered at (42,42) */}
            {[0, 90, 180, 270].map((angle) => (
              <g key={angle} transform={`rotate(${angle} 42 42)`}>
                {/* Outer Dotted Halo Arc */}
                <path
                  d="M27 27 C27 12 34 3 42 2 C50 3 57 12 57 27"
                  fill="none"
                  stroke={color}
                  strokeWidth="1.2"
                  strokeDasharray="1.5 3.5"
                  strokeLinecap="round"
                />
                {/* Main Jasmine Petal Outline */}
                <path
                  d="M42 40 C31 29 32 13 42 5 C52 13 53 29 42 40 Z"
                  fill="none"
                  stroke={color}
                  strokeWidth="1.35"
                />
                {/* Delicate Inner Petal Veins */}
                <path
                  d="M42 36 L42 13 M42 32 Q37 23 38 16 M42 32 Q47 23 46 16"
                  fill="none"
                  stroke={color}
                  strokeWidth="0.8"
                />
              </g>
            ))}

            {/* Center Diagonal Cross Stamen at (42,42) */}
            <path
              d="M38 38 L46 46 M46 38 L38 46"
              stroke={color}
              strokeWidth="1.2"
            />

            {/* 4-Pointed Star & Corner Leaf Buds at the 4 Corners (0,0 / 84,0 / 0,84 / 84,84) */}
            {[[0, 0], [84, 0], [0, 84], [84, 84]].map(([cx, cy], i) => (
              <g key={i} transform={`translate(${cx}, ${cy})`}>
                {/* 4-Pointed Concave Star */}
                <path
                  d="M0 -17 Q3.5 -3.5 17 0 Q3.5 3.5 0 17 Q-3.5 3.5 -17 0 Q-3.5 -3.5 0 -17 Z"
                  fill="none"
                  stroke={color}
                  strokeWidth="1.2"
                />
                {/* 4 Little Faceted Leaf-Buds in the Star's Diagonal Corners */}
                {[45, 135, 225, 315].map((a) => (
                  <g key={a} transform={`rotate(${a})`}>
                    <path
                      d="M0 -9 L3 -13 L0 -17 L-3 -13 Z"
                      fill="none"
                      stroke={color}
                      strokeWidth="0.9"
                    />
                    <line x1="0" y1="-9" x2="0" y2="-17" stroke={color} strokeWidth="0.7" />
                  </g>
                ))}
              </g>
            ))}
          </pattern>
        )}
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
};
