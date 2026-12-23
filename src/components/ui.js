// Shared class names so every button, field and card in the app looks related.
const btn =
  'inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition disabled:pointer-events-none disabled:opacity-50'

export const btnPrimary = `${btn} bg-accent text-accent-fg hover:brightness-110`
export const btnSecondary = `${btn} border border-line bg-surface text-fg hover:bg-surface-2`
export const btnGhost = `${btn} text-muted hover:bg-surface-2 hover:text-fg`
export const btnSmall = 'px-4 py-2'

export const inputCls =
  'w-full rounded-xl border border-line bg-surface px-4 py-3 text-fg outline-none transition ' +
  'placeholder:text-muted/70 focus:border-accent focus:ring-2 focus:ring-accent/30'

export const selectCls =
  'rounded-full border border-line bg-surface px-4 py-2 text-sm text-fg outline-none focus:border-accent'

export const panelCls = 'rounded-2xl border border-line bg-surface'

// The page width: fills wide screens with comfortable side padding, and fits phones.
export const container = 'mx-auto w-full max-w-[1800px] px-4 sm:px-6 lg:px-10 2xl:px-16'