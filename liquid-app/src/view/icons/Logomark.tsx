import Svg, {Path, type PathProps, type SvgProps} from 'react-native-svg'

import {usePalette} from '#/lib/hooks/usePalette'
import {
  LIQUID_MARK_HEIGHT,
  LIQUID_MARK_PATH,
  LIQUID_MARK_WIDTH,
} from './liquidPaths'

const ratio = LIQUID_MARK_HEIGHT / LIQUID_MARK_WIDTH

export function Logomark({
  fill,
  ...rest
}: {fill?: PathProps['fill']} & SvgProps) {
  const pal = usePalette('default')
  // @ts-expect-error it's fiiiiine
  const size = parseInt(rest.width || 32)

  return (
    <Svg
      fill="none"
      viewBox={`0 0 ${LIQUID_MARK_WIDTH} ${LIQUID_MARK_HEIGHT}`}
      {...rest}
      width={size}
      height={Number(size) * ratio}>
      <Path fill={fill || pal.text.color} d={LIQUID_MARK_PATH} />
    </Svg>
  )
}
