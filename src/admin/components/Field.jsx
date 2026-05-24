export default function Field({ label, children, style }) {
  return (
    <label style={{ display: 'block', ...style }}>
      <span className="adm-label">{label}</span>
      {children}
    </label>
  )
}
