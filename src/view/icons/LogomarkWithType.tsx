import {View} from 'react-native'
import {Image} from 'expo-image'
import {type PathProps, type SvgProps} from 'react-native-svg'

import {Logotype} from '#/view/icons/Logotype'
import {atoms as a} from '#/alf'

// Width / height of the Liquid logo asset
const LOGO_ASPECT = 1967 / 2048

export function LogomarkWithType({
  fill,
  ...rest
}: {fill?: PathProps['fill']} & SvgProps) {
  const size = parseInt(`${rest.width || 32}`)
  const height = size * (17 / 64)
  const markWidth = height * LOGO_ASPECT
  const gap = 8
  const typeWidth = Math.max(0, size - markWidth - gap)

  return (
    <View
      style={[
        a.flex_row,
        a.align_center,
        {width: size, height, gap},
        rest.style,
      ]}>
      <Image
        source={require('../../../assets/logo.png')}
        accessibilityLabel="Liquid"
        accessibilityIgnoresInvertColors
        style={{width: markWidth, height}}
      />
      <Logotype width={typeWidth} fill={fill} />
    </View>
  )
}
