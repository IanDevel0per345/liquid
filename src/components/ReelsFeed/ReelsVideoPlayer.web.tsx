import {useEffect, useRef, useState} from 'react'
import {View} from 'react-native'

import {atoms as a} from '#/alf'
import {PlayButtonIcon} from '#/components/video/PlayButtonIcon'
import {loadHls} from '#/components/Post/Embed/VideoEmbed/VideoEmbedInner/loadHls'
import {type app} from '#/lexicons'

/**
 * The video player for a Reels item on web. A plain HTML video element
 * that fills its container edge to edge (object-fit cover), plays the
 * HLS playlist, loops, and autoplays muted while its item is on screen.
 * Tapping the video toggles play and pause.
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
  const videoRef = useRef<HTMLVideoElement>(null)
  const hlsRef = useRef<{destroy: () => void} | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)

  /*
   * Attach the HLS stream once this item is on screen (or next to it).
   * Prefer hls.js (MSE) wherever it is supported; only Safari, which
   * plays HLS natively, gets the playlist as a plain video source.
   * Note: `canPlayType('application/vnd.apple.mpegurl')` answers "maybe"
   * on some Chromium builds that cannot actually play HLS, so it must
   * never be checked before hls.js support.
   */
  useEffect(() => {
    const video = videoRef.current
    if (!video || !shouldLoad) {
      return
    }
    let cancelled = false
    loadHls()
      .then(Hls => {
        if (cancelled || !videoRef.current) {
          return
        }
        if (Hls.isSupported() && canPlayBskyVideoCodecs()) {
          const hls = new Hls()
          hls.loadSource(embed.playlist)
          hls.attachMedia(videoRef.current)
          hlsRef.current = hls
        } else if (
          videoRef.current.canPlayType('application/vnd.apple.mpegurl')
        ) {
          videoRef.current.src = embed.playlist
        }
      })
      .catch(() => {
        // the video element keeps its poster and the error boundary above
        // stays quiet; playback simply never starts for this item
      })
    return () => {
      cancelled = true
      hlsRef.current?.destroy()
      hlsRef.current = null
    }
  }, [embed.playlist, shouldLoad])

  /* Keep the muted property in sync; the muted attribute alone is not. */
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = muted || embed.presentation === 'gif'
    }
  }, [muted, embed.presentation])

  /* Play the active video, pause every other one. */
  useEffect(() => {
    const video = videoRef.current
    if (!video || !shouldLoad) {
      return
    }
    if (active) {
      const maybePromise = video.play() as Promise<void> | undefined
      maybePromise?.catch(() => {})
    } else {
      video.pause()
    }
  }, [active, shouldLoad])

  /*
   * The stream attaches after the first play attempt (HLS loads async),
   * so play again as soon as the video can actually play.
   */
  const onCanPlay = () => {
    const video = videoRef.current
    if (video && active && video.paused) {
      const maybePromise = video.play() as Promise<void> | undefined
      maybePromise?.catch(() => {})
    }
  }

  const togglePlayback = () => {
    const video = videoRef.current
    if (!video || !active) {
      return
    }
    if (video.paused) {
      const maybePromise = video.play() as Promise<void> | undefined
      maybePromise?.catch(() => {})
    } else {
      video.pause()
    }
  }

  return (
    <View style={[a.flex_1]}>
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events */}
      <div
        onClick={togglePlayback}
        style={{height: '100%', width: '100%', cursor: 'pointer'}}>
        <video
          ref={videoRef}
          poster={embed.thumbnail}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
          playsInline
          preload="none"
          muted
          loop
          onCanPlay={onCanPlay}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        />
      </div>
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

// Bluesky serves HLS as MPEG-TS with H.264 + AAC. `Hls.isSupported()` is loose
// (true if MSE supports *any* of {H.264, AV1, VP9} OR *any* of {AAC, FLAC}),
// so on Linux boxes missing H.264 it returns true and playback fails later on
// segment append. Use Baseline 3.0 to match hls.js's own probe - it's the
// most universal H.264 profile, so if it isn't supported, no H.264 is.
function canPlayBskyVideoCodecs(): boolean {
  if (typeof self === 'undefined') return false
  const globalSelf = self as typeof self & {
    ManagedMediaSource?: typeof MediaSource
    WebKitMediaSource?: typeof MediaSource
  }
  const mediaSource =
    globalSelf.ManagedMediaSource ||
    globalSelf.MediaSource ||
    globalSelf.WebKitMediaSource
  if (!mediaSource || typeof mediaSource.isTypeSupported !== 'function') {
    return false
  }
  return (
    mediaSource.isTypeSupported('video/mp4; codecs="avc1.42E01E"') &&
    mediaSource.isTypeSupported('audio/mp4; codecs="mp4a.40.2"')
  )
}
