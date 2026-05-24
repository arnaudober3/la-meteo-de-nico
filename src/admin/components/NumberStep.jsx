export default function NumberStep({ value, onChange, min = -50, max = 80, suffix }) {
  return (
    <div className="adm-num">
      <button type="button" onClick={() => onChange(Math.max(min, value - 1))}>
        −
      </button>
      <input
        type="number"
        value={value}
        onChange={(e) => {
          const v = parseFloat(e.target.value)
          if (!Number.isNaN(v)) onChange(Math.max(min, Math.min(max, v)))
        }}
      />
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))}>
        +
      </button>
      {suffix && (
        <span style={{ padding: '0 8px', color: 'var(--adm-ink-faint)', fontSize: 12 }}>
          {suffix}
        </span>
      )}
    </div>
  )
}
