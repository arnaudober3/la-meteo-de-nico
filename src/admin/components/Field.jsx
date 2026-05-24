export default function Field({ label, children, style }) {
  return (
    <label style={{ display: 'block', ...style }}>
      <span className="ad-label">{label}</span>
      {children}
    </label>
  )
}
