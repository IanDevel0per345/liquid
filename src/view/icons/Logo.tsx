import {forwardRef} from 'react'
import {type ImageStyle, type TextProps} from 'react-native'
import {type PathProps, type SvgProps} from 'react-native-svg'
import {Image} from 'expo-image'

import {useLogoVariant} from '#/view/icons/useLogoVariant'
import {flatten} from '#/alf'

// Width / height of the Liquid logo asset
const LOGO_ASPECT = 1967 / 2048

type Props = {
  allowVariants?: boolean
  fill?: PathProps['fill']
  style?: TextProps['style']
} & Omit<SvgProps, 'style'>

export const Logo = forwardRef(function LogoImpl(props: Props, ref) {
  const {allowVariants = true, ...rest} = props
  const styles = flatten(props.style)
  // @ts-expect-error it's fiiiiine
  const size = parseInt(rest.width || 32, 10)

  const logoVariant = useLogoVariant(allowVariants)

  if (logoVariant === 'kawaii') {
    return (
      <Image
        source={
          size > 100
            ? require('../../../assets/kawaii.png')
            : require('../../../assets/kawaii_smol.png')
        }
        accessibilityLabel="Bluesky"
        accessibilityHint=""
        accessibilityIgnoresInvertColors
        style={[{height: size, aspectRatio: 1.4}]}
      />
    )
  }

  return (
    <Image
      source={require('../../../assets/logo.png')}
      // @ts-expect-error it's fiiiiine
      ref={ref}
      accessibilityLabel="Liquid"
      accessibilityHint=""
      accessibilityIgnoresInvertColors
      style={[{width: size, height: size / LOGO_ASPECT}, styles as ImageStyle]}
    />
  )
})
