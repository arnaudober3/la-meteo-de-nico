import { oldNoteTitle } from '../editor'
import { useAdmin } from '../useAdmin'

const MAX_LENGTH = 280 // conseillé, pas imposé
const COUNT_FROM = 240

export default function NoteEditor() {
  const { editor, state, setNote, keepNote, eraseNote, restoreNote } = useAdmin()
  const note = state.advice
  return (
    <section className="adm-card is-note">
      <div className="adm-card-head">
        <h2>{editor.oldNote ? oldNoteTitle(editor) : 'Votre note'}</h2>
        {editor.oldNote ? (
          <>
            <button type="button" className="adm-btn is-soft" onClick={keepNote}>Garder</button>
            <button type="button" className="adm-btn is-soft" onClick={eraseNote}>Effacer</button>
          </>
        ) : editor.erasedNote ? (
          <>
            <span className="adm-muted">Note effacée</span>
            <button type="button" className="adm-btn is-soft" onClick={restoreNote}>Annuler</button>
          </>
        ) : (
          note.length > COUNT_FROM && <span className="adm-muted">{note.length} / {MAX_LENGTH}</span>
        )}
      </div>
      <textarea
        rows={3}
        aria-label="Note"
        placeholder="Un conseil pour la journée (facultatif)"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
    </section>
  )
}
