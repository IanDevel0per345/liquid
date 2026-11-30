import {useWindowDimensions} from 'react-native'
import {useSafeAreaInsets} from 'react-native-safe-area-context'

import {useBreakpoints} from '#/alf'
import {IS_NATIVE, IS_WEB} from '#/env'

/**
 * Height of the home header's top row (search bar and compose button), which
 * is taller than the standard 52px navigation bar.
 */
export const HOME_NAV_BAR_HEIGHT = 70

export function useHeaderOffset(navBarBase = 52) {
  const {gtMobile} = useBreakpoints()
  const {fontScale} = useWindowDimensions()
  const insets = useSafeAreaInsets()
  if (gtMobile && IS_WEB) {
    return 0
  }
  const navBarHeight = navBarBase + (IS_NATIVE ? insets.top : 0)
  const tabBarPad = 10 + 10 + 3 // padding + border
  const normalLineHeight = 20 // matches tab bar
  const tabBarText = normalLineHeight * fontScale
  return navBarHeight + tabBarPad + tabBarText - 4 // for some reason, this calculation is wrong by 4 pixels, which we adjust
}
