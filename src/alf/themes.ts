import {
  createThemes,
  DEFAULT_PALETTE,
  DEFAULT_SUBDUED_PALETTE,
} from '@bsky.app/alf'

/**
 * Liquid brand palette: the primary scale is built from the Liquid logo blue
 * (#0B65F9). The dark and dim themes both use a pure black background, so the
 * app reads black + blue.
 */
const LIQUID_PALETTE = {
  ...DEFAULT_PALETTE,
  primary_25: '#EEF4FF',
  primary_50: '#DCE9FF',
  primary_100: '#B9D2FF',
  primary_200: '#8FB4FF',
  primary_300: '#5E93FF',
  primary_400: '#2E79FC',
  primary_500: '#0B65F9',
  primary_600: '#0956D6',
  primary_700: '#0849B5',
  primary_800: '#073B92',
  primary_900: '#052D6E',
  primary_950: '#04204F',
  primary_975: '#031637',
}

const LIQUID_SUBDUED_PALETTE = {
  ...DEFAULT_SUBDUED_PALETTE,
  contrast_1000: '#000000',
  primary_25: '#F2F7FF',
  primary_50: '#E7F0FF',
  primary_100: '#D2E4FF',
  primary_200: '#ABCFFF',
  primary_300: '#7FB3FF',
  primary_400: '#4A96FF',
  primary_500: '#0B65F9',
  primary_600: '#0A5ADF',
  primary_700: '#0A4DC2',
  primary_800: '#0E3F9C',
  primary_900: '#123275',
  primary_950: '#122752',
  primary_975: '#121F3D',
}

const DEFAULT_THEMES = createThemes({
  defaultPalette: LIQUID_PALETTE,
  subduedPalette: LIQUID_SUBDUED_PALETTE,
})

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
