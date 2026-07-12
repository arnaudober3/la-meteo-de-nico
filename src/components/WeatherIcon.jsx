import { useResolvedTheme } from '../theme/ThemeProvider'

// Weather glyphs are multi-color inline SVG, so their paint can't come from
// CSS var() tokens: var() does not resolve inside SVG presentation attributes
// (fill=/stroke=). Instead we keep two palettes and pick one from the resolved
// theme. LIGHT is byte-for-byte the previous hard-coded palette (light mode
// stays pixel-identical). DARK lifts the *outline* strokes — sun/partly rays,
// cloud rims, the storm bolt and hail outlines — which were dark hues designed
// for a light card and vanished on the dark surface. Fills are already mid/
// light tones that read on the dark card, so they are kept.
const LIGHT = {
  sun:      { fill: '#f3c33d', line: '#5a3f10' },
  partly:   { fill: '#f3c33d', line: '#5a3f10' },
  cloud:    { fill: '#cfc9bd', line: '#3f3a31' },
  rain:     { fill: '#7faad6', line: '#1f3b5c' },
  downpour: { fill: '#5a8fc0', line: '#1a3050' },
  storm:    { fill: '#5a6b96', line: '#1a2440' },
  drizzle:  { fill: '#8fc0e0', line: '#1f4a70' },
  snow:     { fill: '#a0c0de', line: '#2a4870' },
  sleet:    { fill: '#7a9ab8', line: '#1f3a58' },
  fog:      { fill: '#b0aba0', line: '#3e3b35' },
  hail:     { fill: '#6090b8', line: '#1e3050' },
}

// Rendered paints per glyph (the rest are inert but kept in sync for clarity):
//   sun/partly → fill + line   cloud → fill + line   rain/downpour/drizzle/
//   snow/fog → fill only   sleet → fill (+ rain.fill, cloud)   storm → line
//   (+ sun.fill, cloud)   hail → fill + line (+ cloud).
// On the dark card (#201b12) fills are the visible bodies, so each stays bright
// enough to read while keeping its hue identity; rendered lines are lifted so
// outlines/rims don't sink into the surface. The sun/partly stroke stays a
// richer, darker gold (not near-white) so its rim reads against the bright disc
// fill and the rays stay defined instead of washing out ("drafty"). Muddy blues
// (downpour streaks, hail stones, sleet flake) are brightened; hail's rim goes
// lighter than its stone so the edge reads as a halo on the dark card.
const DARK = {
  sun:      { fill: '#f3c33d', line: '#a86e18' },
  partly:   { fill: '#f3c33d', line: '#a86e18' },
  cloud:    { fill: '#cfc9bd', line: '#7d766a' },
  rain:     { fill: '#7faad6', line: '#7faad6' },
  downpour: { fill: '#6f9ed4', line: '#6f9ed4' },
  storm:    { fill: '#5a6b96', line: '#9fb0d8' },
  drizzle:  { fill: '#8fc0e0', line: '#8fc0e0' },
  snow:     { fill: '#a0c0de', line: '#a0c0de' },
  sleet:    { fill: '#9bbad8', line: '#9bbad8' },
  fog:      { fill: '#b0aba0', line: '#b0aba0' },
  hail:     { fill: '#7aa6d0', line: '#a2c4e6' },
}

// Precipitation cloud: symmetric around x=20, bottom at y=23, top at y≈3
// Left x=8→32 right, margins 5px each side
const PC = 'M 8 23 Q 5 23 5 19 Q 5 13 9 11 Q 10 6 16 6 Q 20 3 24 6 Q 30 6 31 11 Q 35 13 35 19 Q 35 23 32 23 Z'

export default function WeatherIcon({ type, size = 32 }) {
  const PALETTE = useResolvedTheme() === 'dark' ? DARK : LIGHT
  const c = PALETTE[type]
  if (!c) return null
  const sw = Math.max(1.2, size / 22)

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      style={{ display: 'inline-block', verticalAlign: 'middle' }}
    >
      {type === 'sun' && (
        <g stroke={c.line} strokeWidth={sw} strokeLinecap="round">
          <circle cx="20" cy="20" r="7" fill={c.fill} />
          {Array.from({ length: 8 }).map((_, i) => {
            const a = (i * 45 * Math.PI) / 180
            return (
              <line
                key={i}
                x1={20 + Math.cos(a) * 11}
                y1={20 + Math.sin(a) * 11}
                x2={20 + Math.cos(a) * 15.5}
                y2={20 + Math.sin(a) * 15.5}
              />
            )
          })}
        </g>
      )}

      {type === 'partly' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Sun upper-left */}
          <g stroke={c.line} strokeWidth={sw}>
            <circle cx="14" cy="13" r="5" fill={PALETTE.sun.fill} />
            {[-90, -45, 0, 45].map((deg, i) => {
              const a = (deg * Math.PI) / 180
              return (
                <line
                  key={i}
                  x1={14 + Math.cos(a) * 7.5}
                  y1={13 + Math.sin(a) * 7.5}
                  x2={14 + Math.cos(a) * 10.5}
                  y2={13 + Math.sin(a) * 10.5}
                />
              )
            })}
          </g>
          {/* Cloud lower, symmetric around x=20 */}
          <path
            stroke={PALETTE.cloud.line}
            strokeWidth={sw}
            fill={PALETTE.cloud.fill}
            d="M 10 30 Q 7 30 7 26 Q 7 21 11 20 Q 12 15 17 15 Q 20 13 23 15 Q 27 15 29 20 Q 33 21 33 26 Q 33 30 30 30 Z"
          />
        </g>
      )}

      {type === 'cloud' && (
        /* Standalone cloud: same proportions, vertically centered (bottom y=27) */
        <path
          stroke={c.line}
          strokeWidth={sw}
          strokeLinejoin="round"
          fill={c.fill}
          d="M 8 27 Q 5 27 5 23 Q 5 17 9 15 Q 10 10 16 10 Q 20 7 24 10 Q 30 10 31 15 Q 35 17 35 23 Q 35 27 32 27 Z"
        />
      )}

      {type === 'rain' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Sun upper-left, 4 rays in upper quadrant */}
          <g stroke={PALETTE.sun.line} strokeWidth={sw}>
            <circle cx="14" cy="12" r="4.5" fill={PALETTE.sun.fill} />
            {[-90, -45, 0, 45].map((deg, i) => {
              const a = (deg * Math.PI) / 180
              return (
                <line
                  key={i}
                  x1={14 + Math.cos(a) * 7}
                  y1={12 + Math.sin(a) * 7}
                  x2={14 + Math.cos(a) * 9.5}
                  y2={12 + Math.sin(a) * 9.5}
                />
              )
            })}
          </g>
          {/* Cloud */}
          <path
            stroke={PALETTE.cloud.line}
            strokeWidth={sw}
            fill={PALETTE.cloud.fill}
            d="M 10 30 Q 7 30 7 26 Q 7 21 11 20 Q 12 15 17 15 Q 20 13 23 15 Q 27 15 29 20 Q 33 21 33 26 Q 33 30 30 30 Z"
          />
          {/* 3 rain drops */}
          <line stroke={c.fill} strokeWidth={sw * 1.3} x1="13" y1="32" x2="11" y2="38" />
          <line stroke={c.fill} strokeWidth={sw * 1.3} x1="20" y1="32" x2="18" y2="38" />
          <line stroke={c.fill} strokeWidth={sw * 1.3} x1="27" y1="32" x2="25" y2="38" />
        </g>
      )}

      {type === 'downpour' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path stroke={PALETTE.cloud.line} strokeWidth={sw} fill={PALETTE.cloud.fill} d={PC} />
          {/* 5 heavy diagonal streaks — denser and longer than 'rain' */}
          {[10, 15, 20, 25, 30].map((x, i) => (
            <line key={i} stroke={c.fill} strokeWidth={sw * 1.5} x1={x} y1="27" x2={x - 3} y2="37" />
          ))}
        </g>
      )}

      {type === 'storm' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path stroke={PALETTE.cloud.line} strokeWidth={sw} fill={PALETTE.cloud.fill} d={PC} />
          {/* Lightning bolt centered around x=20 */}
          <path
            stroke={c.line}
            strokeWidth={sw * 0.9}
            fill={PALETTE.sun.fill}
            d="M 21 25 L 16 34 L 20 33 L 17 39 L 27 27 L 23 28 Z"
          />
        </g>
      )}

      {type === 'drizzle' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path stroke={PALETTE.cloud.line} strokeWidth={sw} fill={PALETTE.cloud.fill} d={PC} />
          {/* 5 short thin vertical drops spread across cloud width */}
          {[10, 15, 20, 25, 30].map((x, i) => (
            <line key={i} stroke={c.fill} strokeWidth={sw * 0.85} x1={x} y1="26" x2={x} y2="30" />
          ))}
        </g>
      )}

      {type === 'snow' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path stroke={PALETTE.cloud.line} strokeWidth={sw} fill={PALETTE.cloud.fill} d={PC} />
          {/* 3 six-arm snowflakes at x=12/20/28, cy=31 */}
          {[12, 20, 28].map((cx, i) => (
            <g key={i} stroke={c.fill} strokeWidth={sw * 1.1} strokeLinecap="round">
              <line x1={cx - 3}   y1="31"   x2={cx + 3}   y2="31"   />
              <line x1={cx - 1.5} y1="28.4" x2={cx + 1.5} y2="33.6" />
              <line x1={cx + 1.5} y1="28.4" x2={cx - 1.5} y2="33.6" />
            </g>
          ))}
        </g>
      )}

      {type === 'sleet' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path stroke={PALETTE.cloud.line} strokeWidth={sw} fill={PALETTE.cloud.fill} d={PC} />
          {/* 2 rain drops left + 1 snowflake right */}
          <line stroke={PALETTE.rain.fill} strokeWidth={sw * 1.3} x1="12" y1="27" x2="10" y2="33" />
          <line stroke={PALETTE.rain.fill} strokeWidth={sw * 1.3} x1="20" y1="27" x2="18" y2="33" />
          <g stroke={c.fill} strokeWidth={sw * 1.1} strokeLinecap="round">
            <line x1="25"  y1="31"   x2="31"  y2="31"   />
            <line x1="26.5" y1="28.4" x2="29.5" y2="33.6" />
            <line x1="29.5" y1="28.4" x2="26.5" y2="33.6" />
          </g>
        </g>
      )}

      {type === 'fog' && (
        /* 4 horizontal bands, evenly spaced across full viewBox */
        <g stroke={c.fill} strokeLinecap="round">
          <line strokeWidth={sw * 2.2}                     x1="5"  y1="11" x2="35" y2="11" />
          <line strokeWidth={sw * 2.2} strokeOpacity="0.6" x1="9"  y1="19" x2="31" y2="19" />
          <line strokeWidth={sw * 2.2} strokeOpacity="0.85" x1="5" y1="27" x2="35" y2="27" />
          <line strokeWidth={sw * 2.2} strokeOpacity="0.45" x1="9" y1="35" x2="31" y2="35" />
        </g>
      )}

      {type === 'hail' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path stroke={PALETTE.cloud.line} strokeWidth={sw} fill={PALETTE.cloud.fill} d={PC} />
          {/* 3 hailstone circles at x=12/20/28, cy=31 */}
          <circle fill={c.fill} stroke={c.line} strokeWidth={sw * 0.7} cx="12" cy="31" r="2.5" />
          <circle fill={c.fill} stroke={c.line} strokeWidth={sw * 0.7} cx="20" cy="31" r="2.5" />
          <circle fill={c.fill} stroke={c.line} strokeWidth={sw * 0.7} cx="28" cy="31" r="2.5" />
        </g>
      )}
    </svg>
  )
}
