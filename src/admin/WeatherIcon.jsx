const PALETTE = {
  sun:     { fill: '#f3c33d', tint: '#fdf0c7', line: '#5a3f10' },
  partly:  { fill: '#f3c33d', tint: '#e7e2d6', line: '#5a3f10' },
  cloud:   { fill: '#cfc9bd', tint: '#e8e4dc', line: '#3f3a31' },
  rain:    { fill: '#7faad6', tint: '#d9e4f0', line: '#1f3b5c' },
  storm:   { fill: '#5a6b96', tint: '#bcc5d8', line: '#1a2440' },
  drizzle: { fill: '#8fc0e0', tint: '#ddeef8', line: '#1f4a70' },
  snow:    { fill: '#a0c0de', tint: '#dce8f5', line: '#2a4870' },
  sleet:   { fill: '#7a9ab8', tint: '#d0dff0', line: '#1f3a58' },
  fog:     { fill: '#b0aba0', tint: '#e0dcd5', line: '#3e3b35' },
  hail:    { fill: '#6090b8', tint: '#c8d8ec', line: '#1e3050' },
}

// Shared cloud path used by precipitation icons
const CLOUD = 'M11 23 q-5.5 0 -5.5 -5 q0 -4.5 4 -5 q1 -5 7 -5 q6 0 7 5 q5 0.5 5 5 q0 5 -5 5 z'

export default function WeatherIcon({ type, size = 32 }) {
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
        <g stroke={c.line} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round">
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
          <path
            fill={PALETTE.cloud.fill}
            d="M12 30 q-5 0 -5 -5 q0 -4 4 -4.5 q1 -4.5 7 -4.5 q6 0 7 4.5 q5 0 5 4.5 q0 5 -5 5 z"
          />
        </g>
      )}

      {type === 'cloud' && (
        <path
          stroke={c.line}
          strokeWidth={sw}
          strokeLinejoin="round"
          fill={c.fill}
          d="M11 29 q-5.5 0 -5.5 -5 q0 -4.5 4 -5 q1 -5 7 -5 q6 0 7 5 q5 0.5 5 5 q0 5 -5 5 z"
        />
      )}

      {type === 'rain' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path stroke={PALETTE.cloud.line} strokeWidth={sw} fill={PALETTE.cloud.fill} d={CLOUD} />
          <line stroke={c.fill} strokeWidth={sw * 1.3} x1="13" y1="28" x2="11" y2="34" />
          <line stroke={c.fill} strokeWidth={sw * 1.3} x1="20" y1="28" x2="18" y2="34" />
          <line stroke={c.fill} strokeWidth={sw * 1.3} x1="27" y1="28" x2="25" y2="34" />
        </g>
      )}

      {type === 'storm' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path stroke={PALETTE.cloud.line} strokeWidth={sw} fill={PALETTE.cloud.fill} d={CLOUD} />
          <path
            stroke={c.line}
            strokeWidth={sw * 0.9}
            fill={PALETTE.sun.fill}
            d="M20 26 L15 35 L19 34 L16 39 L26 28 L22 29 z"
          />
        </g>
      )}

      {/* Drizzle — cloud with 5 short thin vertical drops */}
      {type === 'drizzle' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path stroke={PALETTE.cloud.line} strokeWidth={sw} fill={PALETTE.cloud.fill} d={CLOUD} />
          {[10, 15, 20, 25, 30].map((x, i) => (
            <line key={i} stroke={c.fill} strokeWidth={sw * 0.85} x1={x} y1="27" x2={x} y2="31" />
          ))}
        </g>
      )}

      {/* Snow — cloud with 3 six-arm snowflakes */}
      {type === 'snow' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path stroke={PALETTE.cloud.line} strokeWidth={sw} fill={PALETTE.cloud.fill} d={CLOUD} />
          {[12, 20, 28].map((cx, i) => (
            <g key={i} stroke={c.fill} strokeWidth={sw * 1.1} strokeLinecap="round">
              <line x1={cx - 3}   y1="31"  x2={cx + 3}   y2="31" />
              <line x1={cx - 1.5} y1="28.4" x2={cx + 1.5} y2="33.6" />
              <line x1={cx + 1.5} y1="28.4" x2={cx - 1.5} y2="33.6" />
            </g>
          ))}
        </g>
      )}

      {/* Sleet — cloud with 2 rain drops (left) + 1 snowflake (right) */}
      {type === 'sleet' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path stroke={PALETTE.cloud.line} strokeWidth={sw} fill={PALETTE.cloud.fill} d={CLOUD} />
          <line stroke={PALETTE.rain.fill} strokeWidth={sw * 1.3} x1="13" y1="27" x2="11" y2="33" />
          <line stroke={PALETTE.rain.fill} strokeWidth={sw * 1.3} x1="20" y1="27" x2="18" y2="33" />
          <g stroke={c.fill} strokeWidth={sw * 1.1} strokeLinecap="round">
            <line x1="25"  y1="31"  x2="31"  y2="31" />
            <line x1="26.5" y1="28.4" x2="29.5" y2="33.6" />
            <line x1="29.5" y1="28.4" x2="26.5" y2="33.6" />
          </g>
        </g>
      )}

      {/* Fog — four horizontal rounded bands */}
      {type === 'fog' && (
        <g stroke={c.fill} strokeLinecap="round">
          <line strokeWidth={sw * 2.2} x1="5"  y1="13" x2="35" y2="13" />
          <line strokeWidth={sw * 2.2} strokeOpacity="0.65" x1="9"  y1="20" x2="31" y2="20" />
          <line strokeWidth={sw * 2.2} strokeOpacity="0.85" x1="5"  y1="27" x2="35" y2="27" />
          <line strokeWidth={sw * 2.2} strokeOpacity="0.45" x1="9"  y1="34" x2="31" y2="34" />
        </g>
      )}

      {/* Hail — cloud with 3 filled circles */}
      {type === 'hail' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path stroke={PALETTE.cloud.line} strokeWidth={sw} fill={PALETTE.cloud.fill} d={CLOUD} />
          <circle fill={c.fill} stroke={c.line} strokeWidth={sw * 0.7} cx="13" cy="31" r="2.5" />
          <circle fill={c.fill} stroke={c.line} strokeWidth={sw * 0.7} cx="21" cy="30" r="2.5" />
          <circle fill={c.fill} stroke={c.line} strokeWidth={sw * 0.7} cx="29" cy="31" r="2.5" />
        </g>
      )}
    </svg>
  )
}
