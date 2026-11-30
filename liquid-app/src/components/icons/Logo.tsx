import Svg, {G, Path} from 'react-native-svg'

import {
  LIQUID_LOCKUP_VIEWBOX,
  LIQUID_LOCKUP_WORDMARK_TRANSFORM,
  LIQUID_MARK_PATH,
  LIQUID_WORDMARK_PATH,
} from '#/view/icons/liquidPaths'
import {type Props, useCommonSVGProps} from './common'

export function Full(
  props: Omit<Props, 'fill' | 'size' | 'height'> & {
    markFill?: Props['fill']
    textFill?: Props['fill']
  },
) {
  const {fill, width, height, viewBox, style, gradient, ...rest} =
    useCommonSVGProps(props, LIQUID_LOCKUP_VIEWBOX)

  return (
    <Svg
      fill="none"
      {...rest}
      viewBox={viewBox}
      width={width}
      height={height}
      style={[style]}>
      {gradient}
      <Path fill={props.markFill ?? fill} d={LIQUID_MARK_PATH} />
      <G transform={LIQUID_LOCKUP_WORDMARK_TRANSFORM}>
        <Path fill={props.textFill ?? fill} d={LIQUID_WORDMARK_PATH} />
      </G>
    </Svg>
  )
}
