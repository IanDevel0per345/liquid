import {themes} from './themes'

describe('Liquid themes', () => {
  it('uses black as the brand color in light mode', () => {
    expect(themes.light.palette.primary_500).toBe('#0A0A0A')
    expect(themes.light.palette.contrast_0).toBe('#FFFFFF')
  })

  it('uses white as the brand color on a black background in dark mode', () => {
    expect(themes.dark.palette.primary_500).toBe('#FFFFFF')
    expect(themes.dark.palette.contrast_0).toBe('#000000')
  })

  it('keeps the dim theme dark with a white brand color', () => {
    expect(themes.dim.palette.primary_500).toBe('#FFFFFF')
    expect(themes.dim.palette.contrast_0).not.toBe('#000000')
    expect(themes.dim.scheme).toBe('dark')
  })

  it('keeps the primary scale neutral (no hue)', () => {
    for (const theme of [themes.light, themes.dark, themes.dim]) {
      for (const [key, value] of Object.entries(theme.palette)) {
        if (!key.startsWith('primary_')) continue
        const hex = value.replace('#', '')
        const [r, g, b] = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16))
        expect(Math.abs(r - g)).toBeLessThanOrEqual(10)
        expect(Math.abs(g - b)).toBeLessThanOrEqual(10)
      }
    }
  })
})
