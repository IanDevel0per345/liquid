import {View} from 'react-native'
import {msg} from '@lingui/core/macro'
import {useLingui} from '@lingui/react'
import {useIsFocused} from '@react-navigation/native'

import {PROD_DEFAULT_FEED} from '#/lib/constants'
import {
  type CommonNavigatorParams,
  type NativeStackScreenProps,
} from '#/lib/routes/types'
import {REELS_FEED_INFO} from '#/state/queries/feed'
import {atoms as a} from '#/alf'
import {useHeaderOffset} from '#/components/hooks/useHeaderOffset'
import {Text} from '#/components/Typography'
import {ReelsFeed} from '#/components/ReelsFeed/ReelsFeed'
import {useAnalytics} from '#/analytics'
import {isFollowingV2HomeForkEnabled} from '#/features/followingV2/eligibility'

type Props = NativeStackScreenProps<CommonNavigatorParams, 'Reels'>

/**
 * Liquid Reels, as its own bottom tab. The videos feed lives here now,
 * not in the Home pager: the top of Home is just the Posts feed, and
 * Reels is reached from the bottom bar, like TikTok and Instagram.
 *
 * The official video feed (thevids) is down upstream (its service answers
 * 500), so Reels fetches the Discover feed and the video filter inside
 * ReelsFeed keeps just its video posts. Switch the feed back to thevids
 * once it recovers.
 */
export function ReelsScreen({}: Props) {
  const {_} = useLingui()
  const ax = useAnalytics()
  const isFocused = useIsFocused()
  const headerOffset = useHeaderOffset()
  const followingV2 = isFollowingV2HomeForkEnabled(ax)

  return (
    <View testID="reelsScreen" style={[a.flex_1]}>
      <ReelsFeed
        feed={`feedgen|${PROD_DEFAULT_FEED('whats-hot')}`}
        feedParams={undefined}
        feedInfo={REELS_FEED_INFO}
        isPageFocused={isFocused}
        enabled={isFocused}
        followingV2={followingV2}
        headerOffset={headerOffset}
        renderEmptyState={() => (
          <View style={[a.flex_1, a.align_center, a.justify_center, a.px_xl]}>
            <Text style={[a.text_md, a.text_center]}>
              {_(msg`No videos here yet`)}
            </Text>
          </View>
        )}
      />
    </View>
  )
}
