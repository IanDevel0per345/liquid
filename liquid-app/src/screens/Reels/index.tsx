import {useState} from 'react'
import {Pressable, View} from 'react-native'
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  withSpring,
} from 'react-native-reanimated'
import {useSafeAreaInsets} from 'react-native-safe-area-context'
import {useLingui} from '@lingui/react/macro'
import {useIsFocused} from '@react-navigation/native'

import {PROD_DEFAULT_FEED} from '#/lib/constants'
import {
  type CommonNavigatorParams,
  type NativeStackScreenProps,
} from '#/lib/routes/types'
import {REELS_FEED_INFO} from '#/state/queries/feed'
import {useSession} from '#/state/session'
import {atoms as a, web} from '#/alf'
import {ReelsFeed} from '#/components/ReelsFeed/ReelsFeed'
import {Text} from '#/components/Typography'
import {useAnalytics} from '#/analytics'
import {isFollowingV2HomeForkEnabled} from '#/features/followingV2/eligibility'

type Props = NativeStackScreenProps<CommonNavigatorParams, 'Reels'>

type ReelsTab = 'following' | 'forYou'

/**
 * Liquid Reels: the short-video half of the app, with its own full-screen
 * interface. It shares accounts, profiles, notifications and the social graph
 * with the microblog side, but nothing about its layout.
 *
 * - "For you" is the discovery feed, filtered to posts that carry a video.
 * - "Following" is the timeline of the accounts you follow, filtered the same
 *   way (signed-in users only).
 */
export function ReelsScreen({}: Props) {
  const {t: l} = useLingui()
  const ax = useAnalytics()
  const {hasSession} = useSession()
  const insets = useSafeAreaInsets()
  const isFocused = useIsFocused()
  const followingV2 = isFollowingV2HomeForkEnabled(ax)
  const [tab, setTab] = useState<ReelsTab>('forYou')
  const activeTab: ReelsTab = hasSession ? tab : 'forYou'

  return (
    <View testID="reelsScreen" style={[a.flex_1, {backgroundColor: '#000000'}]}>
      <ReelsFeed
        key={activeTab}
        feed={
          activeTab === 'following'
            ? 'following'
            : `feedgen|${PROD_DEFAULT_FEED('whats-hot')}`
        }
        feedParams={undefined}
        feedInfo={REELS_FEED_INFO}
        isPageFocused={isFocused}
        enabled={isFocused}
        followingV2={followingV2}
        renderEmptyState={() => (
          <View style={[a.flex_1, a.align_center, a.justify_center, a.px_xl]}>
            <Text style={[a.text_md, a.text_center, {color: '#FFFFFF'}]} emoji>
              {activeTab === 'following'
                ? l`Videos from people you follow will show up here`
                : l`No videos here yet`}
            </Text>
          </View>
        )}
      />

      {/* Tab switcher floating over the video */}
      <View
        style={[
          a.absolute,
          a.flex_row,
          a.justify_center,
          a.gap_xl,
          {top: 0, left: 0, right: 0, paddingTop: insets.top + 12},
          web({pointerEvents: 'none'}),
        ]}
        pointerEvents="box-none">
        {hasSession ? (
          <ReelsTabButton
            label={l`Following`}
            active={activeTab === 'following'}
            onPress={() => setTab('following')}
          />
        ) : null}
        <ReelsTabButton
          label={l`For you`}
          active={activeTab === 'forYou'}
          onPress={() => setTab('forYou')}
        />
      </View>
    </View>
  )
}

function ReelsTabButton({
  label,
  active,
  onPress,
}: {
  label: string
  active: boolean
  onPress: () => void
}) {
  const reduceMotion = useReducedMotion()
  const style = useAnimatedStyle(() => {
    const target = {
      opacity: active ? 1 : 0.6,
      transform: [{scale: active ? 1 : 0.94}],
    }
    if (reduceMotion) return target
    return {
      opacity: withSpring(target.opacity, {damping: 18, stiffness: 200}),
      transform: [{scale: withSpring(target.transform[0].scale)}],
    }
  })
  const underline = useAnimatedStyle(() => ({
    width: reduceMotion
      ? active
        ? 24
        : 0
      : withSpring(active ? 24 : 0, {damping: 16, stiffness: 220}),
  }))

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityHint=""
      accessibilityLabel={label}
      accessibilityState={{selected: active}}
      onPress={onPress}
      hitSlop={8}
      style={web({pointerEvents: 'auto', cursor: 'pointer'})}>
      <Animated.View style={[a.align_center, style]}>
        <Text
          style={[
            a.text_md,
            a.font_bold,
            {
              color: '#FFFFFF',
              textShadowColor: 'rgba(0,0,0,0.5)',
              textShadowRadius: 4,
            },
          ]}>
          {label}
        </Text>
        <Animated.View
          style={[
            {
              height: 3,
              borderRadius: 2,
              backgroundColor: '#FFFFFF',
              marginTop: 4,
            },
            underline,
          ]}
        />
      </Animated.View>
    </Pressable>
  )
}
