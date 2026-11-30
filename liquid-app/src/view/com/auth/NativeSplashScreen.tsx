import {View} from 'react-native'
import Animated, {FadeIn, FadeOut} from 'react-native-reanimated'
import {LinearGradient} from 'expo-linear-gradient'
import {msg} from '@lingui/core/macro'
import {useLingui} from '@lingui/react'
import {Trans} from '@lingui/react/macro'

import {useHaptics} from '#/lib/haptics'
import {Logo} from '#/view/icons/Logo'
import {Logotype} from '#/view/icons/Logotype'
import {atoms as a, useBreakpoints} from '#/alf'
import {Button, ButtonText} from '#/components/Button'

/**
 * The logged-out opening screen: a black field with the white Liquid mark,
 * a white "Create account" button and a text "Sign in" link. It is black in
 * both light and dark mode, like the rest of the Liquid identity.
 */
export function NativeSplashScreen({
  onPressSignin,
  onPressCreateAccount,
}: {
  onPressSignin: () => void
  onPressCreateAccount: () => void
}) {
  const {gtPhone} = useBreakpoints()
  const {_} = useLingui()
  const haptics = useHaptics()

  return (
    <>
      <LinearGradient
        colors={['#2A2A2F', '#0A0A0B', '#000000']}
        locations={[0, 0.5, 1]}
        style={[a.absolute, a.inset_0]}
      />

      <Animated.View
        entering={FadeIn.duration(90)}
        exiting={FadeOut.duration(90)}
        style={[a.flex_1]}>
        <View style={[a.flex_1, a.justify_center, a.align_center, {gap: 10}]}>
          <Logo width={92} fill="#FFFFFF" />
          <Logotype width={108} fill="#FFFFFF" />
        </View>

        <View
          testID="signinOrCreateAccount"
          style={[
            a.px_5xl,
            a.gap_md,
            a.pb_xl,
            gtPhone && [a.w_full, a.self_center, {maxWidth: 600}],
          ]}>
          <Button
            testID="createAccountButton"
            onPress={() => {
              onPressCreateAccount()
              haptics.tap()
            }}
            label={_(msg`Create new account`)}
            accessibilityHint={_(
              msg`Opens flow to create a new Liquid account`,
            )}
            size="large"
            color="secondary_inverted">
            <ButtonText>
              <Trans>Create account</Trans>
            </ButtonText>
          </Button>

          <Button
            testID="signInButton"
            onPress={() => {
              onPressSignin()
              haptics.tap()
            }}
            label={_(msg`Sign in`)}
            accessibilityHint={_(
              msg`Opens flow to sign in to your existing Liquid account`,
            )}
            size="large"
            hoverStyle={{opacity: 0.5}}>
            <ButtonText style={{color: 'white'}}>
              <Trans>Sign in</Trans>
            </ButtonText>
          </Button>
        </View>
      </Animated.View>
    </>
  )
}
