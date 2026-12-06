// Tint preview: the shop a preview page is branded for, and the instruction the image
// model gets. One shop for now (the Blaze Tint demo). A second shop is a second entry
// in `shops` plus its own page under app/preview/.

export type TintShop = {
  slug: string
  name: string
  phone: string
  logo: string
  accent: string
  /** Darkest last. Each is the percent of visible light the film lets through. */
  shades: number[]
  films: string[]
}

export const shops: Record<string, TintShop> = {
  'blaze-tint': {
    slug: 'blaze-tint',
    name: 'Blaze Tint',
    phone: '(337) 965-3430',
    logo: '/preview/blaze-tint/logo.svg',
    accent: '#0b71b9',
    // Hitek Carbon IR comes in these; Ceramic Black adds 70%, which barely shows on a photo.
    shades: [50, 30, 20, 15, 5],
    films: ['Carbon IR', 'Ceramic'],
  },
}

export function getShop(slug: string): TintShop | undefined {
  return Object.prototype.hasOwnProperty.call(shops, slug) ? shops[slug] : undefined
}

const looks: Record<number, string> = {
  70: 'very light: the glass looks only faintly darker than clear',
  50: 'light: the interior is still easy to see through the glass',
  35: 'medium: the interior is visible but noticeably darker',
  30: 'medium: the interior is visible but noticeably darker',
  20: 'dark: only shapes of seats and headrests are faintly visible',
  15: 'very dark: the interior is barely visible',
  5: 'limo dark: the glass looks almost solid black and the interior cannot be seen',
}

export function shadeLabel(shade: number) {
  return shade === 5 ? '5% (limo)' : `${shade}%`
}

export function tintPrompt(shade: number) {
  return [
    `Edit this photo so the vehicle has ${shade}% window tint film on its side and rear windows.`,
    `${shade}% tint looks ${looks[shade] ?? 'darker than clear glass'}.`,
    'Leave the front windshield as it is.',
    'Change only the window glass. Keep everything else exactly the same: the vehicle, its paint, wheels, badges and reflections, the background, the camera angle, the framing and the lighting.',
    'The result must look like an unedited real photograph.',
  ].join(' ')
}
