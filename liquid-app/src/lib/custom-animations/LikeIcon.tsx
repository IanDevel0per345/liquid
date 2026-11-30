import {View} from 'react-native'
import Animated, {
  Keyframe,
  LayoutAnimationConfig,
  useReducedMotion,
} from 'react-native-reanimated'

import {useTheme} from '#/alf'
import {
  Heart2_Filled_Stroke2_Corner0_Rounded as HeartIconFilled,
  Heart2_Stroke2_Corner0_Rounded as HeartIconOutline,
} from '#/components/icons/Heart2'

const keyframe = new Keyframe({
  0: {
    transform: [{scale: 1}, {rotate: '0deg'}],
  },
  10: {
    transform: [{scale: 0.7}, {rotate: '-12deg'}],
  },
  40: {
    transform: [{scale: 1.45}, {rotate: '10deg'}],
  },
  100: {
    transform: [{scale: 1}, {rotate: '0deg'}],
  },
})

const circle1Keyframe = new Keyframe({
  0: {
    opacity: 0,
    transform: [{scale: 0}],
  },
  10: {
    opacity: 0.5,
  },
  40: {
    transform: [{scale: 2.2}],
  },
  95: {
    opacity: 0.5,
  },
  100: {
    opacity: 0,
    transform: [{scale: 2.2}],
  },
})

const circle2Keyframe = new Keyframe({
  0: {
    opacity: 0,
    transform: [{scale: 0}],
  },
  10: {
    opacity: 1,
  },
  40: {
    transform: [{scale: 0}],
  },
  95: {
    opacity: 1,
  },
  100: {
    opacity: 0,
    transform: [{scale: 2.2}],
  },
})

export function AnimatedLikeIcon({
  isLiked,
  big,
  size: sizeProp,
  hasBeenToggled,
}: {
  isLiked: boolean
  big?: boolean
  /**
   * Explicit icon size in pixels. Defaults to 22 when `big`, 18 otherwise.
   */
  size?: number
  hasBeenToggled: boolean
}) {
  const t = useTheme()
  const size = sizeProp ?? (big ? 22 : 18)
  const shouldAnimate = !useReducedMotion() && hasBeenToggled

  return (
    <View>
      <LayoutAnimationConfig skipEntering>
        {isLiked ? (
          <Animated.View
            entering={shouldAnimate ? keyframe.duration(400) : undefined}>
            <HeartIconFilled style={{color: t.palette.pink}} width={size} />
          </Animated.View>
        ) : (
          <HeartIconOutline
            style={[{color: t.palette.contrast_500}, {pointerEvents: 'none'}]}
            width={size}
          />
        )}
        {isLiked && shouldAnimate ? (
          <>
            <Animated.View
              entering={circle1Keyframe.duration(400)}
              style={{
                position: 'absolute',
                backgroundColor: t.palette.pink,
                top: 0,
                left: 0,
                width: size,
                height: size,
                zIndex: -1,
                pointerEvents: 'none',
                borderRadius: size / 2,
                opacity: 0,
              }}
            />
            <Animated.View
              entering={circle2Keyframe.duration(400)}
              style={{
                position: 'absolute',
                backgroundColor: t.atoms.bg.backgroundColor,
                top: 0,
                left: 0,
                width: size,
                height: size,
                zIndex: -1,
                pointerEvents: 'none',
                borderRadius: size / 2,
                opacity: 0,
              }}
            />
          </>
        ) : null}
      </LayoutAnimationConfig>
    </View>
  )
}
