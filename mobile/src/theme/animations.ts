import { Easing } from 'react-native';

export const animationDuration = {
  fast: 150,
  normal: 250,
  slow: 350,
  brandLetter: 200,
} as const;

export const animationDelay = {
  splashStart: 300,
  letterStagger: 100,
} as const;

export const animationEasing = {
  standard: Easing.inOut(Easing.ease),
  enter: Easing.out(Easing.cubic),
  exit: Easing.in(Easing.cubic),
} as const;

export const animations = {
  buttonPress: {
    duration: animationDuration.fast,
    easing: animationEasing.standard,
  },
  transition: {
    duration: animationDuration.normal,
    easing: animationEasing.standard,
  },
  modalEnter: {
    duration: animationDuration.slow,
    easing: animationEasing.enter,
  },
  modalExit: {
    duration: animationDuration.normal,
    easing: animationEasing.exit,
  },
  brandLetter: {
    duration: animationDuration.brandLetter,
    easing: animationEasing.enter,
  },
  taglineReveal: {
    duration: animationDuration.fast,
    easing: animationEasing.enter,
  },
} as const;

export type AnimationPreset = keyof typeof animations;
