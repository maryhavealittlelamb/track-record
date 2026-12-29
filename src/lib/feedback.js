import { supabase } from './supabase'

const LAST_SENT = 'track-record:feedback-sent-at'

export const FEEDBACK_KINDS = [
  { id: 'bug', label: 'Bug', placeholder: 'What happened? What did you tap?' },
  { id: 'idea', label: 'Idea', placeholder: 'What would make Track Record better?' },
  { id: 'other', label: 'Something else', placeholder: "What's on your mind?" },
]

export const MAX_FEEDBACK = 2000

// Sends one message. It also records the page you were on and your browser, which helps fix bugs.
export async function sendFeedback({ kind, message, contact, page }) {
  let last = 0
  try {
    last = Number(sessionStorage.getItem(LAST_SENT) || 0)
  } catch {
    /* storage blocked: skip the wait */
  }
  if (Date.now() - last < 30_000) {
    throw new Error('Please wait a few seconds before sending another message.')
  }

  const { error } = await supabase.from('feedback').insert({
    kind,
    message: message.trim(),
    contact: contact.trim().slice(0, 120),
    page: (page || '').slice(0, 200),
    device: (navigator.userAgent || '').slice(0, 300),
  })
  if (error) throw error

  try {
    sessionStorage.setItem(LAST_SENT, String(Date.now()))
  } catch {
    /* ignore */
  }
}