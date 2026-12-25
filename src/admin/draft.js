// Brouillon gardé le temps de se reconnecter : la session a expiré, mais les
// changements de Nicolas ne doivent pas être perdus.
const DRAFT_KEY = 'adm_draft'

export function saveDraft(editor) {
  sessionStorage.setItem(DRAFT_KEY, JSON.stringify(editor))
}

export function readDraft() {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT_KEY))
  } catch {
    return null
  }
}

export function clearDraft() {
  sessionStorage.removeItem(DRAFT_KEY)
}
