import {
  Text,
  View,
  type ColorValue,
  type StyleProp,
  type ViewStyle,
} from 'react-native'

/**
 * Liquid wordmark. Rendered as text (bold, tight tracking) instead of the
 * old Bluesky SVG letterforms, so the brand name stays crisp at any size.
 * `width` is the target width of the wordmark; the font size is derived
 * from it to match the old 64x17 wordmark proportions.
 */
export function Logotype({
  fill,
  width,
  style,
}: {
  fill?: ColorValue
  width?: number | string
  style?: StyleProp<ViewStyle>
}) {
  const size = parseInt(`${width || 80}`, 10)
  return (
    <View style={style}>
      <Text
        style={{
          fontSize: Math.round(size * 0.37),
          fontWeight: '700',
          letterSpacing: -0.5,
          color: fill || '#000000',
          includeFontPadding: false,
        }}>
        Liquid
      </Text>
    </View>
  )
}
