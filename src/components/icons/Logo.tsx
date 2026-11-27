import {View} from 'react-native'
import {Image} from 'expo-image'

import {Logotype} from '#/view/icons/Logotype'
import {atoms as a} from '#/alf'

import {type Props, useCommonSVGProps} from './common'

// Width / height of the Liquid logo asset
const LOGO_ASPECT = 1967 / 2048

export function Full(
  props: Omit<Props, 'fill' | 'size' | 'height'> & {
    markFill?: Props['fill']
    textFill?: Props['fill']
  },
) {
  const {width, height, style} = useCommonSVGProps(props, '0 0 555 123')
  const markWidth = height * LOGO_ASPECT
  const typeWidth = Math.max(0, width - markWidth - 12)

  return (
    <View
      style={[a.flex_row, a.align_center, {width, height, gap: 12}, style]}>
      <Image
        source={require('../../../assets/logo.png')}
        accessibilityLabel="Liquid"
        accessibilityIgnoresInvertColors
        style={{width: markWidth, height}}
      />
      <Logotype width={typeWidth} fill={props.textFill} />
    </View>
  )
}
