import {useState} from 'react'
import {Pressable, View} from 'react-native'
import {AtUri} from '@atproto/syntax'
import {type RichText as RichTextAPI} from '@bsky/sdk/richtext'
import {plural} from '@lingui/core/macro'
import {useLingui} from '@lingui/react/macro'
import {useNavigation} from '@react-navigation/native'

import {CountWheel} from '#/lib/custom-animations/CountWheel'
import {AnimatedLikeIcon} from '#/lib/custom-animations/LikeIcon'
import {useOpenComposer} from '#/lib/hooks/useOpenComposer'
import {type NavigationProp} from '#/lib/routes/types'
import {type Shadow} from '#/state/cache/post-shadow'
import {
  usePostLikeMutationQueue,
  usePostRepostMutationQueue,
} from '#/state/queries/post'
import {useRequireAuth} from '#/state/session'
import {atoms as a} from '#/alf'
import {Reply_Stroke2_Corner0_Rounded as BubbleIcon} from '#/components/icons/Reply'
import {Repost_Stroke2_Corner3_Rounded as RepostIcon} from '#/components/icons/Repost'
import {ShareMenuButton} from '#/components/PostControls/ShareMenu'
import {useFormatPostStatCount} from '#/components/PostControls/util'
import * as Toast from '#/components/Toast'
import {Text} from '#/components/Typography'
import {useFeedItemFeedback} from '#/features/feedFeedback'
import {type app} from '#/lexicons'

/**
 * The vertical action rail on the right side of a Reels video: like,
 * comment, repost and share, with their counts underneath, like TikTok.
 * Tapping repost reposts; long-pressing it opens the quote composer.
 */
export function ReelsActionRail({
  post,
  record,
  richText,
}: {
  post: Shadow<app.bsky.feed.defs.PostView>
  record: app.bsky.feed.post.Main | undefined
  richText: RichTextAPI
}) {
  const {t: l} = useLingui()
  const navigation = useNavigation<NavigationProp>()
  const {openComposer} = useOpenComposer()
  const feedItem = useFeedItemFeedback()
  const {feedDescriptor} = feedItem
  const requireAuth = useRequireAuth()
  const formatPostStatCount = useFormatPostStatCount()
  const [hasLikeIconBeenToggled, setHasLikeIconBeenToggled] = useState(false)

  const [queueLike, queueUnlike] = usePostLikeMutationQueue(
    post,
    feedItem.item?.via,
    feedDescriptor,
    'ImmersiveVideo',
  )
  const [queueRepost, queueUnrepost] = usePostRepostMutationQueue(
    post,
    feedItem.item?.via,
    feedDescriptor,
    'ImmersiveVideo',
  )

  const isBlocked = Boolean(
    post.author.viewer?.blocking ||
    post.author.viewer?.blockedBy ||
    post.author.viewer?.blockingByList,
  )
  const isLiked = Boolean(post.viewer?.like)
  const isReposted = Boolean(post.viewer?.repost)
  const embeddingDisabled = Boolean(post.viewer?.embeddingDisabled)

  const onPressToggleLike = async () => {
    if (isBlocked) {
      Toast.show(l`Cannot interact with a blocked user`, {type: 'warning'})
      return
    }
    try {
      setHasLikeIconBeenToggled(true)
      if (!isLiked) {
        feedItem.send('app.bsky.feed.defs#interactionLike')
        await queueLike()
      } else {
        await queueUnlike()
      }
    } catch {
      // the mutation queue surfaces its own error state
    }
  }

  const onPressRepost = async () => {
    if (isBlocked) {
      Toast.show(l`Cannot interact with a blocked user`, {type: 'warning'})
      return
    }
    try {
      if (!isReposted) {
        feedItem.send('app.bsky.feed.defs#interactionRepost')
        await queueRepost()
      } else {
        await queueUnrepost()
      }
    } catch {
      // the mutation queue surfaces its own error state
    }
  }

  const onPressQuote = () => {
    if (!record || embeddingDisabled) {
      return
    }
    openComposer({
      quote: post,
      logContext: 'QuotePost',
    })
  }

  const onPressComment = () => {
    const rkey = new AtUri(post.uri).rkey
    navigation.navigate('PostThread', {
      name: post.author.handle,
      rkey,
    })
  }

  return (
    <View style={[a.flex_col, a.align_center, a.gap_lg]}>
      <Pressable
        testID="reelsLikeBtn"
        accessibilityRole="button"
        accessibilityHint=""
        accessibilityLabel={
          isLiked
            ? l({
                message: `Unlike (${plural(post.likeCount || 0, {
                  one: '# like',
                  other: '# likes',
                })})`,
                comment:
                  'Accessibility label for the like button when the post has been liked',
              })
            : l({
                message: `Like (${plural(post.likeCount || 0, {
                  one: '# like',
                  other: '# likes',
                })})`,
                comment:
                  'Accessibility label for the like button when the post has not been liked',
              })
        }
        onPress={() => requireAuth(() => onPressToggleLike())}
        style={[a.flex_col, a.align_center, a.gap_2xs]}>
        <AnimatedLikeIcon
          isLiked={isLiked}
          size={28}
          hasBeenToggled={hasLikeIconBeenToggled}
        />
        <CountWheel
          count={post.likeCount ?? 0}
          isToggled={isLiked}
          hasBeenToggled={hasLikeIconBeenToggled}
          renderCount={({count}) => (
            <Text style={[a.text_sm, a.font_bold, {color: '#FFFFFF'}]}>
              {formatPostStatCount(count)}
            </Text>
          )}
        />
      </Pressable>

      <Pressable
        testID="reelsCommentBtn"
        accessibilityRole="button"
        accessibilityHint=""
        accessibilityLabel={l({
          message: `Comment (${plural(post.replyCount || 0, {
            one: '# reply',
            other: '# replies',
          })})`,
          comment: 'Accessibility label for the comment button',
        })}
        onPress={onPressComment}
        style={[a.flex_col, a.align_center, a.gap_2xs]}>
        <BubbleIcon size="xl" fill="#FFFFFF" />
        <Text style={[a.text_sm, a.font_bold, {color: '#FFFFFF'}]}>
          {formatPostStatCount(post.replyCount ?? 0)}
        </Text>
      </Pressable>

      <Pressable
        testID="reelsRepostBtn"
        accessibilityRole="button"
        accessibilityHint=""
        accessibilityLabel={
          isReposted
            ? l({
                message: `Undo repost (${plural(
                  (post.repostCount ?? 0) + (post.quoteCount ?? 0),
                  {one: '# repost', other: '# reposts'},
                )})`,
                comment:
                  'Accessibility label for the repost button when the post has been reposted',
              })
            : l({
                message: `Repost (${plural(
                  (post.repostCount ?? 0) + (post.quoteCount ?? 0),
                  {one: '# repost', other: '# reposts'},
                )})`,
                comment:
                  'Accessibility label for the repost button when the post has not been reposted',
              })
        }
        onPress={() => requireAuth(() => onPressRepost())}
        onLongPress={() => requireAuth(() => onPressQuote())}
        style={[a.flex_col, a.align_center, a.gap_2xs]}>
        <RepostIcon size="xl" fill={isReposted ? '#00D084' : '#FFFFFF'} />
        <Text style={[a.text_sm, a.font_bold, {color: '#FFFFFF'}]}>
          {formatPostStatCount(
            (post.repostCount ?? 0) + (post.quoteCount ?? 0),
          )}
        </Text>
      </Pressable>

      {record && (
        <ShareMenuButton
          testID="reelsShareBtn"
          post={post}
          record={record}
          richText={richText}
          timestamp={post.indexedAt}
          onShare={() => {
            feedItem.send('app.bsky.feed.defs#interactionShare')
          }}
          logContext="ImmersiveVideo"
        />
      )}
    </View>
  )
}
