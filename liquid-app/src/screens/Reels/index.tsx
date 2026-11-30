import {View} from 'react-native'
import {useLingui} from '@lingui/react/macro'
import {useIsFocused} from '@react-navigation/native'

import {PROD_DEFAULT_FEED} from '#/lib/constants'
import {
  type CommonNavigatorParams,
  type NativeStackScreenProps,
} from '#/lib/routes/types'
import {REELS_FEED_INFO} from '#/state/queries/feed'
import {atoms as a} from '#/alf'
import {ReelsFeed} from '#/components/ReelsFeed/ReelsFeed'
import {Text} from '#/components/Typography'
import {useAnalytics} from '#/analytics'
import {isFollowingV2HomeForkEnabled} from '#/features/followingV2/eligibility'

type Props = NativeStackScreenProps<CommonNavigatorParams, 'Reels'>

/**
 * Liquid Reels: the short-video half of the app, with its own full-screen
 * interface. It shares accounts, profiles, notifications and the social graph
 * with the microblog side, but nothing about its layout.
 *
 * There is a single feed, "For you": the discovery feed filtered to posts that
 * carry a video. It has no tab bar and no label over the video.
 */
export function ReelsScreen({}: Props) {
  const {t: l} = useLingui()
  const ax = useAnalytics()
  const isFocused = useIsFocused()
  const followingV2 = isFollowingV2HomeForkEnabled(ax)

  return (
    <View testID="reelsScreen" style={[a.flex_1, {backgroundColor: '#000000'}]}>
      <ReelsFeed
        feed={`feedgen|${PROD_DEFAULT_FEED('whats-hot')}`}
        feedParams={undefined}
        feedInfo={REELS_FEED_INFO}
        isPageFocused={isFocused}
        enabled={isFocused}
        followingV2={followingV2}
        renderEmptyState={() => (
          <View style={[a.flex_1, a.align_center, a.justify_center, a.px_xl]}>
            <Text style={[a.text_md, a.text_center, {color: '#FFFFFF'}]} emoji>
              {l`No videos here yet`}
            </Text>
          </View>
        )}
      />
    </View>
  )
}
