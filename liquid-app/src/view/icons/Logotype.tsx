import Svg, {Path, type PathProps, type SvgProps} from 'react-native-svg'

import {usePalette} from '#/lib/hooks/usePalette'
import {
  LIQUID_WORDMARK_PATH,
  LIQUID_WORDMARK_RATIO,
  LIQUID_WORDMARK_VIEWBOX,
} from './liquidPaths'

export function Logotype({
  fill,
  ...rest
}: {fill?: PathProps['fill']} & SvgProps) {
  const pal = usePalette('default')
  // @ts-expect-error it's fiiiiine
  const size = parseInt(rest.width || 32)

  return (
    <Svg
      fill="none"
      viewBox={LIQUID_WORDMARK_VIEWBOX}
      {...rest}
      width={size}
      height={Number(size) * LIQUID_WORDMARK_RATIO}>
      <Path fill={fill || pal.text.color} d={LIQUID_WORDMARK_PATH} />
    </Svg>
  )
}
