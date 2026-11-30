import {View} from 'react-native'
import Animated, {FadeIn, FadeOut} from 'react-native-reanimated'
import Svg, {Path} from 'react-native-svg'
import {Image} from 'expo-image'
import {LinearGradient} from 'expo-linear-gradient'
import {msg} from '@lingui/core/macro'
import {useLingui} from '@lingui/react'
import {Trans} from '@lingui/react/macro'

import {useHaptics} from '#/lib/haptics'
import {privacyPolicy, termsOfService} from '#/screens/Legal/documents'
import {LegalDialog} from '#/screens/Legal/LegalDocument'
import {atoms as a, useBreakpoints} from '#/alf'
import {Button, ButtonText} from '#/components/Button'
import {useDialogControl} from '#/components/Dialog'
import * as Toast from '#/components/Toast'
import {Text} from '#/components/Typography'

/**
 * The logged-out entry screen of the mobile app: the Liquid landscape
 * full-bleed, fading to black at the bottom, with a headline, one large
 * "Continue with Google" button, an "Other Login Options" link and the terms.
 * It looks the same in light and dark mode. (The web has its own welcome.)
 *
 * "Other Login Options" opens the real sign-in form, which also links to
 * sign-up. Google is part of the design but Liquid has no identity provider
 * for it yet, so the button says so instead of pretending to work.
 */
export function NativeSplashScreen({
  onPressSignin,
}: {
  onPressSignin: () => void
  onPressCreateAccount: () => void
}) {
  const {gtPhone} = useBreakpoints()
  const {_} = useLingui()
  const haptics = useHaptics()
  const privacyControl = useDialogControl()
  const termsControl = useDialogControl()

  return (
    <>
      <Image
        accessibilityIgnoresInvertColors
        source={require('../../../../assets/images/liquid-login-bg.jpg')}
        contentFit="cover"
        style={[a.absolute, a.inset_0]}
      />
      {/* The picture fades into black so the text and buttons sit on solid dark. */}
      <LinearGradient
        colors={[
          'rgba(0,0,0,0.05)',
          'rgba(0,0,0,0.1)',
          'rgba(0,0,0,0.78)',
          'rgba(0,0,0,0.96)',
        ]}
        locations={[0, 0.38, 0.66, 1]}
        style={[a.absolute, a.inset_0]}
      />

      <Animated.View
        entering={FadeIn.duration(90)}
        exiting={FadeOut.duration(90)}
        style={[a.flex_1]}>
        <View style={[a.flex_1]} />

        <View
          testID="signinOrCreateAccount"
          style={[
            a.px_2xl,
            a.pb_xl,
            gtPhone && [a.w_full, a.self_center, {maxWidth: 600}],
          ]}>
          <Text
            style={[
              a.font_bold,
              {
                color: '#FFFFFF',
                fontSize: 32,
                lineHeight: 38,
                letterSpacing: -0.8,
              },
            ]}>
            <Trans>Say it. Show it.</Trans>
          </Text>
          <Text
            style={[
              a.text_md,
              a.leading_snug,
              a.mt_sm,
              {color: 'rgba(255,255,255,0.72)', maxWidth: 320},
            ]}>
            <Trans>
              Write posts, watch short videos and talk to people – all with one
              Liquid account.
            </Trans>
          </Text>

          <Button
            testID="continueWithGoogleButton"
            onPress={() => {
              haptics.tap()
              Toast.show(_(msg`Sign in with Google isn’t available yet`), {
                type: 'info',
              })
            }}
            label={_(msg`Continue with Google`)}
            accessibilityHint={_(msg`Not available yet`)}
            size="large"
            style={[
              a.rounded_full,
              a.mt_3xl,
              {backgroundColor: '#F2F2F2', minHeight: 58},
            ]}>
            <GoogleLogo />
            <ButtonText
              style={{color: '#0A0A0A', fontSize: 17, fontWeight: '600'}}>
              <Trans>Continue with Google</Trans>
            </ButtonText>
          </Button>

          <Button
            testID="signInButton"
            onPress={() => {
              haptics.tap()
              onPressSignin()
            }}
            label={_(msg`Other Login Options`)}
            accessibilityHint={_(
              msg`Opens the sign-in form, where you can also create an account`,
            )}
            size="large"
            style={[a.mt_sm, {minHeight: 52}]}
            hoverStyle={{opacity: 0.6}}>
            <ButtonText
              style={{color: '#FFFFFF', fontSize: 16, fontWeight: '600'}}>
              <Trans>Other Login Options</Trans>
            </ButtonText>
          </Button>

          <Text
            style={[
              a.text_xs,
              a.leading_snug,
              a.text_center,
              a.mt_sm,
              {color: 'rgba(255,255,255,0.5)'},
            ]}>
            <Trans>
              By continuing I agree with the{' '}
              <Text
                accessibilityRole="link"
                onPress={() => privacyControl.open()}
                style={{
                  color: 'rgba(255,255,255,0.7)',
                  textDecorationLine: 'underline',
                }}>
                Privacy Policy
              </Text>{' '}
              and{' '}
              <Text
                accessibilityRole="link"
                onPress={() => termsControl.open()}
                style={{
                  color: 'rgba(255,255,255,0.7)',
                  textDecorationLine: 'underline',
                }}>
                Terms&nbsp;&amp;&nbsp;Conditions
              </Text>
            </Trans>
          </Text>
        </View>
      </Animated.View>

      <LegalDialog control={privacyControl} doc={privacyPolicy} />
      <LegalDialog control={termsControl} doc={termsOfService} />
    </>
  )
}

/** The four-color Google "G". Brand marks keep their own colors. */
function GoogleLogo() {
  return (
    <Svg width={22} height={22} viewBox="0 0 48 48">
      <Path
        fill="#FFC107"
        d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
      />
      <Path
        fill="#FF3D00"
        d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"
      />
      <Path
        fill="#4CAF50"
        d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
      />
      <Path
        fill="#1976D2"
        d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
      />
    </Svg>
  )
}
