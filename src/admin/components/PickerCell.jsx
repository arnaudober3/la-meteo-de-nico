import { useEffect, useRef, useState } from 'react'

/**
 * Cellule du tableau dont le bouton ouvre un choix. Se ferme au choix, avec Échap,
 * ou d'un clic ailleurs.
 * `trigger(props)` rend le bouton, `children(close)` le contenu ouvert.
 */
export default function PickerCell({ up, right, trigger, children }) {
  const [open, setOpen] = useState(false)
  const cellRef = useRef(null)
  const buttonRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const onPointer = (e) => {
      if (!cellRef.current.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      buttonRef.current.focus()
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const close = () => {
    setOpen(false)
    buttonRef.current.focus()
  }

  return (
    <td ref={cellRef} className="adm-picker">
      {trigger({ ref: buttonRef, type: 'button', 'aria-expanded': open, onClick: () => setOpen((o) => !o) })}
      {open && (
        <div className={`adm-popover${up ? ' is-up' : ''}${right ? ' is-right' : ''}`}>{children(close)}</div>
      )}
    </td>
  )
}
