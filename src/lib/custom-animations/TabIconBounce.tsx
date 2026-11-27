import {useEffect, useRef} from 'react'
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated'

/**
 * Wraps a bottom tab icon and plays a small bounce the moment its tab
 * becomes active. Skips the bounce on first render so the bar does not
 * jump when the app loads, and respects reduced motion.
 */
export function TabIconBounce({
  isActive,
  children,
}: {
  isActive: boolean
  children: React.ReactNode
}) {
  const scale = useSharedValue(1)
  const reducedMotion = useReducedMotion()
  const firstRender = useRef(true)

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    if (isActive && !reducedMotion) {
      scale.value = withSequence(
        withSpring(1.35, {damping: 9, stiffness: 320}),
        withSpring(1, {damping: 13, stiffness: 280}),
      )
    }
  }, [isActive, reducedMotion, scale])

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{scale: scale.value}],
  }))

  return <Animated.View style={animatedStyle}>{children}</Animated.View>
}
