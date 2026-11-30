import {useCallback, useEffect, useRef, useState} from 'react'
import {ActivityIndicator, useWindowDimensions, View} from 'react-native'
import {type ListRenderItem} from 'react-native'
import {type ModerationDecision} from '@bsky/sdk/moderation'
import {msg} from '@lingui/core/macro'
import {useLingui} from '@lingui/react'
import {Trans} from '@lingui/react/macro'
import {
  type ListViewToken as ViewToken,
  type ViewabilityConfig,
} from '@react-native/virtualized-lists'

import {cleanError} from '#/lib/strings/errors'
import {type FeedSourceInfo} from '#/state/queries/feed'
import {
  type FeedPostSliceItem,
  usePostFeedQuery,
} from '#/state/queries/post-feed'
import {useSession} from '#/state/session'
import {List} from '#/view/com/util/List'
import {atoms as a, web} from '#/alf'
import {ListFooter} from '#/components/Lists'
import {Text} from '#/components/Typography'
import {IS_WEB} from '#/env'
import {FeedFeedbackProvider, useFeedFeedback} from '#/features/feedFeedback'
import {
  type FeedDescriptor,
  type FeedParams,
  usePostFeedQuery as useFollowingV2PostFeedQuery,
} from '#/features/followingV2/home/queries/postFeed'
import {app} from '#/lexicons'
import * as bsky from '#/types/bsky'
import {ReelsVideoItem} from './ReelsVideoItem'

/**
 * A single video in the Liquid Reels feed.
 */
export type ReelsVideo = {
  _reactKey: string
  moderation: ModerationDecision
  post: app.bsky.feed.defs.PostView
  video: app.bsky.embed.video.View
  feedContext: string | undefined
  reqId: string | undefined
}

/*
 * An item counts as "on screen" once half of it is visible. 100% would
 * never fire on desktop, where the tab bar above the list hides the
 * bottom of each item, and the current video would never advance.
 */
const viewabilityConfig = {
  itemVisiblePercentThreshold: 50,
  minimumViewTime: 0,
} satisfies ViewabilityConfig

/**
 * Liquid Reels: a TikTok-style vertical video feed. Each video fills the
 * whole feed area and the user scrolls down to the next one, like TikTok
 * or Instagram Reels. There is no post-card layout here.
 */
export function ReelsFeed({
  feed,
  feedParams,
  feedInfo,
  isPageFocused,
  enabled,
  followingV2,
  headerOffset,
  renderEmptyState,
}: {
  feed: FeedDescriptor
  feedParams?: FeedParams
  feedInfo: FeedSourceInfo
  isPageFocused: boolean
  enabled: boolean
  followingV2: boolean
  headerOffset?: number
  renderEmptyState?: () => React.ReactNode
}) {
  const {hasSession} = useSession()
  const {_} = useLingui()
  const {height: windowHeight} = useWindowDimensions()
  const [currentIndex, setCurrentIndex] = useState(0)
  const listRef = useRef<React.ElementRef<typeof List>>(null)

  /*
   * Each video fills the feed area: the window height minus the header
   * above it. This is computed, not measured, because measuring a
   * paging list whose items depend on the measurement feeds back into
   * itself and blows the layout up.
   */
  const height = Math.max(0, windowHeight - (headerOffset ?? 0))

  const feedFeedback = useFeedFeedback(feedInfo, hasSession, 'feed')

  const legacyQuery = usePostFeedQuery(feed, feedParams, {
    enabled: enabled && !followingV2,
  })
  const followingV2Query = useFollowingV2PostFeedQuery(feed, feedParams, {
    enabled: enabled && followingV2,
  })
  const {data, error, hasNextPage, isFetchingNextPage, fetchNextPage} =
    followingV2 ? followingV2Query : legacyQuery

  /*
   * Keep only the posts that actually have a video embed, in feed order.
   * Same extraction the video grid uses, without the grid grouping.
   */
  const videos: ReelsVideo[] =
    data?.pages.flatMap(page => {
      const items: ReelsVideo[] = []
      for (const slice of page.slices) {
        const feedPost = slice.items.find(
          (item: FeedPostSliceItem) => item.uri === slice.feedPostUri,
        )
        const embed = feedPost?.post.embed
        if (
          feedPost &&
          embed &&
          bsky.isType(app.bsky.embed.video.view, embed)
        ) {
          items.push({
            _reactKey: feedPost._reactKey,
            moderation: feedPost.moderation,
            post: feedPost.post,
            video: embed,
            feedContext: slice.feedContext,
            reqId: slice.reqId,
          })
        }
      }
      return items
    }) ?? []

  const onViewableItemsChanged = useCallback(
    ({viewableItems}: {viewableItems: ViewToken[]}) => {
      if (viewableItems[0]?.index != null) {
        setCurrentIndex(viewableItems[0].index)
      }
    },
    [],
  )

  /*
   * On web the list scrolls inside its own container (disableFullWindowScroll
   * below), not the document, so the snap lives on the list itself, set
   * through its style prop. That is what makes one gesture land on exactly
   * one video, like TikTok, instead of sliding past several - and because
   * each item is exactly as tall as the container, no sliver of the next
   * or previous video ever peeks in. The old approach snapped the whole
   * document with a 47px padding for the tab bar, but the tab bar scrolls
   * away after the first video, so the padding left a 47px strip of the
   * previous video showing at the top.
   */

  /*
   * On web the list's viewability callback never fires (the animated
   * FlatList swallows it), so the current video is tracked with an
   * IntersectionObserver on the items instead, the same idea the
   * native full-screen video screen uses with its scroll offset.
   * Items mount and unmount as the list virtualizes, so a
   * MutationObserver picks up new items and observes them too.
   */
  useEffect(() => {
    if (!IS_WEB || videos.length === 0) {
      return
    }
    const observed = new Set<Element>()
    const observer = new IntersectionObserver(
      entries => {
        let best: {index: number; ratio: number} | null = null
        for (const entry of entries) {
          if (!entry.isIntersecting || entry.intersectionRatio < 0.5) {
            continue
          }
          const testID = (entry.target as HTMLElement).dataset.testid
          const index = testID ? Number(testID.split('-').pop()) : NaN
          if (
            Number.isFinite(index) &&
            (!best || entry.intersectionRatio > best.ratio)
          ) {
            best = {index, ratio: entry.intersectionRatio}
          }
        }
        if (best) {
          const index = best.index
          setCurrentIndex(prev => (prev === index ? prev : index))
        }
      },
      {threshold: [0, 0.5, 1]},
    )
    const observeItems = () => {
      document.querySelectorAll('[data-testid^="reelsItem-"]').forEach(el => {
        if (!observed.has(el)) {
          observed.add(el)
          observer.observe(el)
        }
      })
    }
    observeItems()
    const mutations = new MutationObserver(() => {
      observeItems()
    })
    mutations.observe(document.body, {subtree: true, childList: true})
    return () => {
      mutations.disconnect()
      observer.disconnect()
      observed.clear()
    }
  }, [videos.length])

  /*
   * Every item is exactly `height` tall, so the list never has to measure
   * cells to know where they are. That is what makes viewability tracking
   * fire: without it the list cannot tell which item is on screen.
   */
  const getItemLayout = useCallback(
    (_data: ArrayLike<ReelsVideo> | null | undefined, index: number) => ({
      length: height,
      offset: height * index,
      index,
    }),
    [height],
  )

  const renderItem: ListRenderItem<ReelsVideo> = useCallback(
    ({item, index}) => (
      <ReelsVideoItem
        video={item}
        index={index}
        height={height}
        active={isPageFocused && index === currentIndex}
        adjacent={Math.abs(index - currentIndex) === 1}
      />
    ),
    [height, isPageFocused, currentIndex],
  )

  const renderEndMessage = useCallback(
    () => (
      <Text style={[a.text_md, a.text_center, a.py_xl]}>
        <Trans>You have seen all the videos</Trans>
      </Text>
    ),
    [],
  )

  if (!data && videos.length === 0) {
    return (
      <View style={[a.flex_1, a.align_center, a.justify_center]}>
        <ActivityIndicator />
      </View>
    )
  }

  if (videos.length === 0) {
    return (
      <View style={[a.flex_1, a.align_center, a.justify_center, a.px_xl]}>
        {renderEmptyState ? (
          renderEmptyState()
        ) : (
          <Text style={[a.text_md, a.text_center]}>
            {_(msg`No videos here yet`)}
          </Text>
        )}
      </View>
    )
  }

  return (
    <FeedFeedbackProvider value={feedFeedback}>
      <View
        style={[
          a.flex_1,
          /*
           * Web: cap the wrapper at one screen so the list below cannot
           * stretch it (and the document) to the height of every video.
           * Native keeps the flex layout.
           */
          web({maxHeight: height, overflow: 'hidden'}),
        ]}>
        <List
          ref={listRef}
          data={videos}
          renderItem={renderItem}
          getItemLayout={getItemLayout}
          keyExtractor={(item: ReelsVideo) => item._reactKey}
          initialNumToRender={3}
          maxToRenderPerBatch={3}
          windowSize={6}
          pagingEnabled={true}
          showsVerticalScrollIndicator={false}
          desktopFixedHeight={headerOffset ? headerOffset : true}
          /*
           * Web: the list is its own scroll container (it scrolls, the
           * document does not), so one video fills it exactly and the
           * tab bar above it never scrolls away. The snap and the
           * overscroll containment live on the container itself.
           * Native keeps the shared paging FlatList behavior.
           */
          disableFullWindowScroll={IS_WEB}
          /*
           * Web: no top padding inside the container - it is already
           * sized to fit below the header, so padding would push the
           * first video down and leave a gap at the top. Native keeps
           * the header offset.
           */
          headerOffset={IS_WEB ? undefined : headerOffset}
          style={[
            {height},
            web({
              scrollSnapType: 'y mandatory',
              overscrollBehavior: 'contain',
              /*
               * The list's own flex: 1 (from disableFullWindowScroll)
               * would otherwise let it grow to the height of every
               * video, since the page above it is content-sized on
               * web. Cap it at one screen so it scrolls internally.
               */
              maxHeight: height,
            }),
          ]}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) {
              void fetchNextPage()
            }
          }}
          ListFooterComponent={
            <ListFooter
              hasNextPage={hasNextPage}
              isFetchingNextPage={isFetchingNextPage}
              error={cleanError(error)}
              onRetry={fetchNextPage}
              height={height}
              showEndMessage
              renderEndMessage={renderEndMessage}
              style={[a.justify_center, a.border_0]}
            />
          }
        />
      </View>
    </FeedFeedbackProvider>
  )
}
