import {useCallback, useMemo} from 'react'
import {useLingui} from '@lingui/react/macro'

import {getLocalizedFeedName} from '#/lib/strings/feed-names'
import {type FeedSourceInfo} from '#/state/queries/feed'
import {type RenderTabBarFnProps} from '#/view/com/pager/Pager'
import {TabBar} from '../pager/TabBar'
import {HomeHeaderLayout} from './HomeHeaderLayout'

export function HomeHeader(
  props: RenderTabBarFnProps & {
    testID?: string
    onPressSelected: () => void
    feeds: Pick<FeedSourceInfo, 'displayName' | 'uri'>[]
  },
) {
  const {feeds, onSelect: onSelectProp} = props
  const {i18n} = useLingui()

  /*
   * Liquid: the tab bar shows only the home feeds (For you, Reels and the
   * user's pinned feeds). The "Feeds" browser link used to be appended here;
   * the feeds browser still lives in the drawer and the header icon.
   */
  const items = useMemo(() => {
    return feeds.map(f => getLocalizedFeedName(f, i18n))
  }, [i18n, feeds])

  const onSelect = useCallback(
    (index: number) => {
      onSelectProp?.(index)
    },
    [onSelectProp],
  )

  return (
    <HomeHeaderLayout tabBarAnchor={props.tabBarAnchor}>
      <TabBar
        key={items.join(',')}
        onPressSelected={props.onPressSelected}
        selectedPage={props.selectedPage}
        onSelect={onSelect}
        testID={props.testID}
        items={items}
        dragProgress={props.dragProgress}
        dragState={props.dragState}
        transparent
      />
    </HomeHeaderLayout>
  )
}
