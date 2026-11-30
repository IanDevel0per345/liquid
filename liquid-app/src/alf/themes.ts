import {
  createThemes,
  DEFAULT_PALETTE,
  DEFAULT_SUBDUED_PALETTE,
  type Palette,
} from '@bsky.app/alf'

/*
 * Liquid is black and white. The ALF palette ships with a blue `primary`
 * scale; here it is replaced with a neutral scale so every component that
 * reads `primary_*` (buttons, links, focus rings, active tabs) turns
 * monochrome without being touched. Semantic colors (positive, negative,
 * like) are kept so errors and destructive actions stay recognisable.
 */

/**
 * Neutral contrast scale. Light-mode values; the dark themes are derived by
 * ALF mirroring this scale, so `contrast_0` becomes pure black in dark.
 */
const LIQUID_CONTRAST = {
  contrast_0: '#FFFFFF',
  contrast_25: '#FAFAFA',
  contrast_50: '#F4F4F5',
  contrast_100: '#E8E8EA',
  contrast_200: '#D4D4D8',
  contrast_300: '#B4B4BB',
  contrast_400: '#94949C',
  contrast_500: '#74747C',
  contrast_600: '#5A5A62',
  contrast_700: '#45454B',
  contrast_800: '#323237',
  contrast_900: '#222226',
  contrast_950: '#151518',
  contrast_975: '#0C0C0E',
  contrast_1000: '#000000',
} as const

const LIQUID_CONTRAST_DIM = {
  ...LIQUID_CONTRAST,
  contrast_1000: '#16161A',
  contrast_975: '#1E1E23',
  contrast_950: '#27272D',
  contrast_900: '#33333A',
} as const

const PRIMARY_KEYS = [
  'primary_25',
  'primary_50',
  'primary_100',
  'primary_200',
  'primary_300',
  'primary_400',
  'primary_500',
  'primary_600',
  'primary_700',
  'primary_800',
  'primary_900',
  'primary_950',
  'primary_975',
] as const

/** Primary scale as seen by the light theme: black is the brand color. */
const LIGHT_PRIMARY = [
  '#FAFAFA',
  '#F2F2F3',
  '#E5E5E7',
  '#CFCFD3',
  '#A9A9AF',
  '#6F6F76',
  '#0A0A0A',
  '#26262A',
  '#3A3A3F',
  '#4D4D53',
  '#6A6A70',
  '#8A8A91',
  '#B0B0B6',
]

/** Primary scale as seen by the dark themes: white is the brand color. */
const DARK_PRIMARY = [
  '#0E0E10',
  '#19191C',
  '#26262A',
  '#3A3A40',
  '#55555C',
  '#8A8A92',
  '#FFFFFF',
  '#D9D9DE',
  '#B4B4BB',
  '#94949C',
  '#74747C',
  '#5A5A62',
  '#45454B',
]

function withPrimary(
  base: Palette,
  contrast: Partial<Palette>,
  primary: string[],
): Palette {
  const next: Palette = {...base, ...contrast}
  PRIMARY_KEYS.forEach((key, i) => {
    ;(next as Record<string, string>)[key] = primary[i]
  })
  return next
}

/**
 * ALF builds the dark themes by mirroring the palette it is given (and
 * leaves `*_500` fixed). To get the dark primary scale exactly as written
 * above, the scale handed to ALF is the mirror image of it.
 */
function mirrored(primary: string[]) {
  const out = [...primary].reverse()
  out[6] = primary[6]
  return out
}

const LIGHT = withPrimary(DEFAULT_PALETTE, LIQUID_CONTRAST, LIGHT_PRIMARY)
const SUBDUED = withPrimary(
  DEFAULT_SUBDUED_PALETTE,
  LIQUID_CONTRAST_DIM,
  mirrored(DARK_PRIMARY),
)
const DARK_SOURCE = withPrimary(
  DEFAULT_PALETTE,
  LIQUID_CONTRAST,
  mirrored(DARK_PRIMARY),
)

const LIGHT_THEMES = createThemes({
  defaultPalette: LIGHT,
  subduedPalette: SUBDUED,
})
const DARK_THEMES = createThemes({
  defaultPalette: DARK_SOURCE,
  subduedPalette: SUBDUED,
})

const DEFAULT_THEMES = {
  light: LIGHT_THEMES.light,
  dark: DARK_THEMES.dark,
  dim: DARK_THEMES.dim,
}

export const themes = {
  lightPalette: DEFAULT_THEMES.light.palette,
  darkPalette: DEFAULT_THEMES.dark.palette,
  dimPalette: DEFAULT_THEMES.dim.palette,
  light: DEFAULT_THEMES.light,
  dark: DEFAULT_THEMES.dark,
  dim: DEFAULT_THEMES.dim,
}

/**
 * @deprecated use ALF and access palette from `useTheme()`
 */
export const lightPalette = DEFAULT_THEMES.light.palette
/**
 * @deprecated use ALF and access palette from `useTheme()`
 */
export const darkPalette = DEFAULT_THEMES.dark.palette
/**
 * @deprecated use ALF and access palette from `useTheme()`
 */
export const dimPalette = DEFAULT_THEMES.dim.palette
/**
 * @deprecated use ALF and access theme from `useTheme()`
 */
export const light = DEFAULT_THEMES.light
/**
 * @deprecated use ALF and access theme from `useTheme()`
 */
export const dark = DEFAULT_THEMES.dark
/**
 * @deprecated use ALF and access theme from `useTheme()`
 */
export const dim = DEFAULT_THEMES.dim
