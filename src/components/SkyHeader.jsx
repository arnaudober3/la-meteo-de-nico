export default function SkyHeader({ city, published }) {
  return (
    <header className="sky-header">
      <h1>La Météo de Nico <span>à {city}</span></h1>
      {published && <span className="sky-published">{published}</span>}
    </header>
  )
}
