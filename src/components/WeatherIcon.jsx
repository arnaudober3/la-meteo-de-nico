const EMOJI = { sun: "☀️", partly: "⛅", cloud: "☁️", rain: "🌧️", storm: "⛈️" }

export default function WeatherIcon({ type, size = 32 }) {
  return (
    <span style={{ fontSize: size * 0.92, lineHeight: 1, display: "inline-block" }}>
      {EMOJI[type]}
    </span>
  )
}
