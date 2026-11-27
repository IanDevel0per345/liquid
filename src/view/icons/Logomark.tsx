import {type ImageStyle} from 'react-native'
import {Image} from 'expo-image'
import {type PathProps, type SvgProps} from 'react-native-svg'

// Width / height of the Liquid logo asset
const LOGO_ASPECT = 1967 / 2048

export function Logomark({...rest}: {fill?: PathProps['fill']} & SvgProps) {
  // @ts-expect-error it's fiiiiine
  const size = parseInt(rest.width || 32)

  return (
    <Image
      source={require('../../../assets/logo.png')}
      accessibilityLabel="Liquid"
      accessibilityIgnoresInvertColors
      style={[
        {width: size, height: size / LOGO_ASPECT},
        rest.style as ImageStyle,
      ]}
    />
  )
}
