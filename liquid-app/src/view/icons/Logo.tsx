import {forwardRef} from 'react'
import {type TextProps} from 'react-native'
import Svg, {Path, type PathProps, type SvgProps} from 'react-native-svg'

import {flatten, useTheme} from '#/alf'
import {
  LIQUID_MARK_HEIGHT,
  LIQUID_MARK_PATH,
  LIQUID_MARK_WIDTH,
} from './liquidPaths'

const ratio = LIQUID_MARK_HEIGHT / LIQUID_MARK_WIDTH

type Props = {
  /** Kept for API compatibility; Liquid has no logo variants. */
  allowVariants?: boolean
  fill?: PathProps['fill']
  style?: TextProps['style']
} & Omit<SvgProps, 'style'>

/**
 * The Liquid "L" mark. Defaults to the theme's primary color, which is black
 * in light mode and white in dark mode.
 */
export const Logo = forwardRef(function LogoImpl(props: Props, ref) {
  const t = useTheme()
  const {allowVariants: _allowVariants, fill, ...rest} = props
  const styles = flatten(props.style)
  const _fill = fill || styles?.color || t.palette.primary_500
  // @ts-expect-error it's fiiiiine
  const size = parseInt(rest.width || 32, 10)

  return (
    <Svg
      fill="none"
      // @ts-expect-error it's fiiiiine
      ref={ref}
      viewBox={`0 0 ${LIQUID_MARK_WIDTH} ${LIQUID_MARK_HEIGHT}`}
      {...rest}
      style={[{width: size, height: size * ratio}, styles]}>
      <Path fill={_fill} d={LIQUID_MARK_PATH} />
    </Svg>
  )
})
