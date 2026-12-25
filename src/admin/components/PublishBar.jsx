import { publishStatus } from '../editor'
import { useAdmin } from '../useAdmin'
import { AlertGlyph, CheckGlyph } from './Glyphs'

export default function PublishBar() {
  const { editor, publishing, publish } = useAdmin()
  const { text, tone, blocked } = publishStatus(editor, publishing)
  return (
    <>
      <div role="status" className={`adm-status${tone ? ` is-${tone}` : ''}`}>
        {tone === 'success' && <CheckGlyph />}
        {tone === 'error' && <AlertGlyph />}
        <span>{text}</span>
      </div>
      <button type="button" className="adm-btn is-primary" disabled={blocked} onClick={publish}>
        {publishing === 'sending' ? <><i className="adm-spinner" />Publication</> : 'Publier'}
      </button>
    </>
  )
}
