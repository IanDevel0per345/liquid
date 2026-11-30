import {useEffect, useState} from 'react'
import {Pressable, View} from 'react-native'
import {Image} from 'expo-image'
import {createVideoPlayer, VideoView} from 'expo-video'

import {atoms as a} from '#/alf'
import {PlayButtonIcon} from '#/components/video/PlayButtonIcon'
import {type app} from '#/lexicons'

/**
 * The video player for a Reels item on native. An expo-video player that
 * fills its container edge to edge (content fit cover), loops, and plays
 * muted while its item is on screen. Tapping the video toggles play and
 * pause. Off-screen items show just the thumbnail so no player is kept
 * alive for them.
 */
export function ReelsVideoPlayer({
  embed,
  active,
  shouldLoad,
  muted,
}: {
  embed: app.bsky.embed.video.View
  active: boolean
  shouldLoad: boolean
  muted: boolean
}) {
  const [player] = useState(() => {
    const p = createVideoPlayer(embed.playlist)
    p.loop = true
    return p
  })
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    return () => {
      player.release()
    }
  }, [player])

  useEffect(() => {
    player.muted = muted || embed.presentation === 'gif'
  }, [player, muted, embed.presentation])

  /* Play the active video, pause every other one. */
  useEffect(() => {
    if (!shouldLoad) {
      return
    }
    if (active) {
      player.play()
    } else {
      player.pause()
    }
  }, [player, active, shouldLoad])

  useEffect(() => {
    setIsPlaying(player.playing)
  }, [player, active])

  if (!shouldLoad) {
    return (
      <View style={[a.flex_1, {backgroundColor: '#000000'}]}>
        <Image
          source={{uri: embed.thumbnail}}
          style={[a.flex_1]}
          contentFit="cover"
        />
      </View>
    )
  }

  return (
    <View style={[a.flex_1]}>
      <Pressable
        accessibilityRole="button"
        accessibilityHint=""
        accessibilityLabel={isPlaying ? 'Pause video' : 'Play video'}
        onPress={() => {
          if (!active) {
            return
          }
          if (player.playing) {
            player.pause()
            setIsPlaying(false)
          } else {
            player.play()
            setIsPlaying(true)
          }
        }}
        style={[a.flex_1]}>
        <VideoView
          player={player}
          nativeControls={false}
          contentFit="cover"
          style={[a.flex_1]}
        />
      </Pressable>
      {active && !isPlaying && (
        <View
          style={[
            a.absolute,
            a.inset_0,
            a.align_center,
            a.justify_center,
            {pointerEvents: 'none'},
          ]}>
          <PlayButtonIcon size={64} />
        </View>
      )}
    </View>
  )
}
