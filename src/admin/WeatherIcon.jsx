const PALETTE = {
  sun:    { fill: '#f3c33d', tint: '#fdf0c7', line: '#5a3f10' },
  partly: { fill: '#f3c33d', tint: '#e7e2d6', line: '#5a3f10' },
  cloud:  { fill: '#cfc9bd', tint: '#e8e4dc', line: '#3f3a31' },
  rain:   { fill: '#7faad6', tint: '#d9e4f0', line: '#1f3b5c' },
  storm:  { fill: '#5a6b96', tint: '#bcc5d8', line: '#1a2440' },
}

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
          <path
            stroke={PALETTE.cloud.line}
            strokeWidth={sw}
            fill={PALETTE.cloud.fill}
            d="M11 23 q-5.5 0 -5.5 -5 q0 -4.5 4 -5 q1 -5 7 -5 q6 0 7 5 q5 0.5 5 5 q0 5 -5 5 z"
          />
          <line stroke={c.fill} strokeWidth={sw * 1.3} x1="13" y1="28" x2="11" y2="34" />
          <line stroke={c.fill} strokeWidth={sw * 1.3} x1="20" y1="28" x2="18" y2="34" />
          <line stroke={c.fill} strokeWidth={sw * 1.3} x1="27" y1="28" x2="25" y2="34" />
        </g>
      )}
      {type === 'storm' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path
            stroke={PALETTE.cloud.line}
            strokeWidth={sw}
            fill={PALETTE.cloud.fill}
            d="M11 23 q-5.5 0 -5.5 -5 q0 -4.5 4 -5 q1 -5 7 -5 q6 0 7 5 q5 0.5 5 5 q0 5 -5 5 z"
          />
          <path
            stroke={c.line}
            strokeWidth={sw * 0.9}
            fill={PALETTE.sun.fill}
            d="M20 26 L15 35 L19 34 L16 39 L26 28 L22 29 z"
          />
        </g>
      )}
    </svg>
  )
}
