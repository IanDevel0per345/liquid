import Svg, {G, Path, type PathProps, type SvgProps} from 'react-native-svg'

import {useTheme} from '#/alf'
import {
  LIQUID_LOCKUP_RATIO,
  LIQUID_LOCKUP_VIEWBOX,
  LIQUID_LOCKUP_WORDMARK_TRANSFORM,
  LIQUID_MARK_PATH,
  LIQUID_WORDMARK_PATH,
} from './liquidPaths'

export function LogomarkWithType({
  fill,
  ...rest
}: {fill?: PathProps['fill']} & SvgProps) {
  const t = useTheme()
  const size = parseInt(`${rest.width || 32}`)
  const color = fill || t.atoms.text.color

  return (
    <Svg
      fill="none"
      viewBox={LIQUID_LOCKUP_VIEWBOX}
      {...rest}
      width={size}
      height={Number(size) * LIQUID_LOCKUP_RATIO}>
      <Path d={LIQUID_MARK_PATH} fill={color} />
      <G transform={LIQUID_LOCKUP_WORDMARK_TRANSFORM}>
        <Path d={LIQUID_WORDMARK_PATH} fill={color} />
      </G>
    </Svg>
  )
}
