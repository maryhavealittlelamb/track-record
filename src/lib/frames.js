// Names of the decorative frames a review can wear, and the corner radius each one needs.
export const FRAME_NAMES = [
  'None',
  'Gallery',
  'Gilded',
  'Butterflies',
  'Botanical',
  'Washi tape',
  'Film strip',
  'Sparkles',
  'Polaroid',
  'Vinyl',
  'Postage stamp',
  'Ticket stub',
  'Neon',
  'Candy stripe',
  'Checkerboard',
  'Night sky',
  'Hearts',
]

const RADIUS = {
  None: 16,
  Gallery: 3,
  Gilded: 3,
  Butterflies: 20,
  Botanical: 10,
  'Washi tape': 4,
  'Film strip': 3,
  Sparkles: 18,
  Polaroid: 2,
  Vinyl: 14,
  'Postage stamp': 2,
  'Ticket stub': 4,
  Neon: 14,
  'Candy stripe': 6,
  Checkerboard: 3,
  'Night sky': 14,
  Hearts: 20,
}

// The review card sits inside the frame, so it needs a matching corner radius.
export const frameRadius = (frame) => RADIUS[frame] ?? RADIUS.None