export const THEMES = {
  Classic: { bg: '#ffffff', text: '#171717', sub: '#737373', accent: '#f59e0b', dark: false },
  Midnight: { bg: 'linear-gradient(160deg,#0f0c29,#302b63,#24243e)', text: '#ffffff', sub: '#b8b8d1', accent: '#fbbf24', dark: true },
  Cream: { bg: '#f5efe6', text: '#1f1a17', sub: '#7a6f66', accent: '#d97706', dark: false },
  Sunset: { bg: 'linear-gradient(160deg,#ff9966,#ff5e62)', text: '#ffffff', sub: '#ffe3d9', accent: '#fff3b0', dark: false },
  Forest: { bg: 'linear-gradient(160deg,#134e4a,#064e3b)', text: '#ecfdf5', sub: '#a7c4bc', accent: '#fde68a', dark: true },
  Rose: { bg: 'linear-gradient(160deg,#fbc2eb,#a6c1ee)', text: '#2b2140', sub: '#5b4f7a', accent: '#be185d', dark: false },
}

export const FONTS = {
  Sans: 'Inter, system-ui, -apple-system, "Segoe UI", sans-serif',
  Serif: '"Playfair Display", Georgia, serif',
  Mono: '"Space Mono", ui-monospace, Menlo, monospace',
  Handwritten: 'Caveat, cursive',
}

export const getTheme = (name) => THEMES[name] || THEMES.Classic
