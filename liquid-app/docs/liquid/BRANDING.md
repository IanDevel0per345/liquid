# Liquid branding

## Palette

Liquid is black and white. The ALF palette is overridden in `src/alf/themes.ts`:

- `primary_*` is a neutral scale. Brand color is `#0A0A0A` in the light theme
  and `#FFFFFF` in the dark and dim themes, so buttons, links, focus rings and
  active tabs are monochrome everywhere without touching each component.
- `contrast_*` is a neutral gray scale; dark is pure black (`#000000`), dim is
  a softened near-black (`#16161A`).
- Semantic colors (positive, negative, like) are kept for meaning.
- Text on a primary-colored surface uses `t.atoms.text_inverted.color`, never
  a hard-coded white.

Gradients in `src/alf/tokens.ts` are grayscale.

## Logo

The official mark is `assets/liquid/logo-source.png`. It is traced to an SVG
path in `src/view/icons/liquidPaths.ts` and rendered by `Logo`, `Logomark`,
`Logotype` and `LogomarkWithType` so it follows the theme (black on light,
white on dark). The wordmark "Liquid" is Inter Bold converted to outlines.

## Raster assets

`python3 scripts/liquid/generate-brand-assets.py` rewrites every icon, splash,
favicon and social card from the source logo: app icons for iOS and Android
(including the alternate icon set), the Android adaptive and notification
icons, splash images, and the web favicons.

## Motion

Animations use Reanimated springs and respect reduced-motion: tab icon bounce,
like heart, animated side-menu items, Reels tab switcher, web route fades.
