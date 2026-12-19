// Names of the decorative frames a review can wear, and the corner radius each one needs.
export const FRAME_NAMES = ['None', 'Gallery', 'Gilded', 'Butterflies', 'Botanical', 'Washi tape', 'Film strip', 'Sparkles']

const RADIUS = {
  None: 16,
  Gallery: 3,
  Gilded: 3,
  Butterflies: 20,
  Botanical: 10,
  'Washi tape': 4,
  'Film strip': 3,
  Sparkles: 18,
}

// The review card sits inside the frame, so it needs a matching corner radius.
export const frameRadius = (frame) => RADIUS[frame] ?? RADIUS.None
