import {useState} from 'react'
import {Pressable, View} from 'react-native'
import {Image} from 'expo-image'
import {LinearGradient} from 'expo-linear-gradient'
import {RichText as RichTextAPI} from '@bsky/sdk/richtext'
import {msg} from '@lingui/core/macro'
import {useLingui} from '@lingui/react'
import {Trans} from '@lingui/react/macro'

import {sanitizeDisplayName} from '#/lib/strings/display-names'
import {sanitizeHandle} from '#/lib/strings/handles'
import {POST_TOMBSTONE, usePostShadow} from '#/state/cache/post-shadow'
import {UserAvatar} from '#/view/com/util/UserAvatar'
import {atoms as a, useBreakpoints, web} from '#/alf'
import {Button, ButtonText} from '#/components/Button'
import {Mute_Stroke2_Corner0_Rounded as MuteIcon} from '#/components/icons/Mute'
import {SpeakerVolumeFull_Stroke2_Corner0_Rounded as VolumeIcon} from '#/components/icons/SpeakerVolumeFull'
import {Link} from '#/components/Link'
import {RichText} from '#/components/RichText'
import {Text} from '#/components/Typography'
import {FeedItemProvider} from '#/features/feedFeedback'
import {app} from '#/lexicons'
import * as bsky from '#/types/bsky'
import {ReelsActionRail} from './ReelsActionRail'
import {type ReelsVideo} from './ReelsFeed'
import {ReelsVideoPlayer} from './ReelsVideoPlayer'

/**
 * One fullscreen video in the Liquid Reels feed. The video fills the whole
 * item, edge to edge, with the author, caption and action rail overlaid on
 * top, like TikTok. Tapping the video toggles play and pause.
 */
export function ReelsVideoItem({
  video,
  index,
  height,
  active,
  adjacent,
}: {
  video: ReelsVideo
  index: number
  height: number
  active: boolean
  adjacent: boolean
}) {
  const {_} = useLingui()
  const {gtMobile} = useBreakpoints()
  const postShadow = usePostShadow(video.post)
  const [muted, setMuted] = useState(true)
  const [showAnyway, setShowAnyway] = useState(false)

  /*
   * Phones have a bottom bar over the feed, so the caption and the action
   * rail float higher there. On desktop the list is a full viewport tall
   * while the tab bar sits above it in the flow, so the bottom of each
   * video is cut off by about a tab bar height; the caption floats above
   * that cut.
   */
  const captionBottom = gtMobile ? 64 : 76
  const railBottom = gtMobile ? 110 : 170

  if (postShadow === POST_TOMBSTONE) {
    return (
      <View
        style={[
          a.relative,
          a.align_center,
          a.justify_center,
          {height, width: '100%', backgroundColor: '#000000'},
        ]}>
        <Text
          style={[
            a.text_md,
            a.font_bold,
            a.text_center,
            a.mx_xl,
            {color: '#FFFFFF'},
          ]}>
          <Trans>Post has been deleted</Trans>
        </Text>
      </View>
    )
  }

  const post = postShadow
  const embed = video.video
  const record = bsky.isType(app.bsky.feed.post, post.record)
    ? post.record
    : undefined
  const richText = new RichTextAPI({
    text: record?.text || '',
    facets: record?.facets,
  })
  const handle = sanitizeHandle(post.author.handle, '@')
  const displayName = sanitizeDisplayName(
    post.author.displayName || post.author.handle,
  )

  /*
   * Respect content warnings: a video flagged for sensitive content stays
   * behind its thumbnail until the viewer chooses to watch it.
   */
  const modui = video.moderation.ui('contentView')
  const shouldBlur = modui.blurs.length > 0 && !showAnyway
  const shouldLoad = (active || adjacent) && !shouldBlur

  return (
    <FeedItemProvider
      value={{
        uri: post.uri,
        authorDid: post.author.did,
        feedContext: video.feedContext,
        reqId: video.reqId,
        via: undefined,
      }}>
      <View
        testID={`reelsItem-${index}`}
        style={[
          a.relative,
          {height, width: '100%', backgroundColor: '#000000'},
          /*
           * Web: each video is a snap point, so one scroll gesture lands
           * on exactly one video, like TikTok, instead of sliding past
           * several. `scroll-snap-stop: always` forces the browser to
           * stop at every snap point, so even a fast fling - up or down -
           * can never skip past a video and show a stack of them at once.
           * The snap itself is turned on by ReelsFeed while this page
           * is focused.
           */
          web({scrollSnapAlign: 'start', scrollSnapStop: 'always'}),
        ]}>
        {shouldBlur ? (
          <View style={[a.flex_1, a.align_center, a.justify_center]}>
            <Image
              source={{uri: embed.thumbnail}}
              style={[a.absolute, a.inset_0]}
              contentFit="cover"
            />
            <View
              style={[
                a.absolute,
                a.inset_0,
                {backgroundColor: 'rgba(0, 0, 0, 0.7)'},
              ]}
            />
            <View style={[a.align_center, a.gap_md, a.px_xl]}>
              <Text
                style={[
                  a.text_md,
                  a.font_bold,
                  a.text_center,
                  {color: '#FFFFFF'},
                ]}>
                <Trans>Sensitive content</Trans>
              </Text>
              <Button
                label={_(msg`Show video`)}
                color="primary"
                size="small"
                onPress={() => setShowAnyway(true)}>
                <ButtonText>
                  <Trans>Show video</Trans>
                </ButtonText>
              </Button>
            </View>
          </View>
        ) : (
          <ReelsVideoPlayer
            embed={embed}
            active={active}
            shouldLoad={shouldLoad}
            muted={muted}
          />
        )}

        {/* Bottom gradient so the caption stays readable over the video */}
        <LinearGradient
          colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.55)', 'rgba(0,0,0,0.9)']}
          style={[
            a.absolute,
            a.w_full,
            {bottom: 0, height: 220, pointerEvents: 'none'},
          ]}
        />

        {/* Mute toggle, top right */}
        <View style={[a.absolute, {top: 12, right: 12}]}>
          <Pressable
            accessibilityRole="button"
            accessibilityHint=""
            accessibilityLabel={
              muted ? _(msg`Unmute video`) : _(msg`Mute video`)
            }
            onPress={() => setMuted(!muted)}
            style={[
              a.align_center,
              a.justify_center,
              {
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
              },
            ]}>
            {muted ? (
              <MuteIcon size="md" fill="#FFFFFF" />
            ) : (
              <VolumeIcon size="md" fill="#FFFFFF" />
            )}
          </Pressable>
        </View>

        {/* Action rail: like, comment, repost, share */}
        <View
          style={[
            a.absolute,
            a.flex_col,
            a.align_center,
            {right: 8, bottom: railBottom},
            /*
             * The icons are white on top of the video, so a soft shadow
             * keeps them readable when the video behind them is bright.
             */
            web({filter: 'drop-shadow(0 1px 3px rgba(0,0,0,0.7))'}),
          ]}>
          <ReelsActionRail post={post} record={record} richText={richText} />
        </View>

        {/* Author and caption, bottom left */}
        <View
          style={[
            a.absolute,
            a.w_full,
            {left: 0, right: 64, bottom: captionBottom, paddingHorizontal: 12},
          ]}>
          <Link
            label={_(msg`View ${displayName}'s profile`)}
            to={{screen: 'Profile', params: {name: post.author.did}}}
            style={[a.flex_row, a.gap_sm, a.align_center, a.mb_sm]}>
            <UserAvatar type="user" avatar={post.author.avatar} size={36} />
            <View style={[a.flex_1]}>
              <Text
                style={[a.text_md, a.font_bold, {color: '#FFFFFF'}]}
                emoji
                numberOfLines={1}>
                {displayName}
              </Text>
              <Text
                style={[a.text_sm, {color: 'rgba(255,255,255,0.78)'}]}
                numberOfLines={1}>
                {handle}
              </Text>
            </View>
          </Link>
          {record?.text ? (
            <RichText
              value={richText}
              style={[a.text_md, {color: '#FFFFFF'}]}
              numberOfLines={3}
              enableTags
            />
          ) : null}
        </View>
      </View>
    </FeedItemProvider>
  )
}
