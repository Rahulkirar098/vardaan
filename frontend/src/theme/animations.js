/**
 * Unified Animation Tokens (aligned with mobile/src/theme/animations.ts)
 */

export const animationDuration = {
  fast: 150,
  normal: 250,
  slow: 350,
  brandLetter: 200,
};

export const animationDelay = {
  splashStart: 300,
  letterStagger: 100,
};

export const animationEasing = {
  standard: 'cubic-bezier(0.4, 0, 0.2, 1)',
  enter: 'cubic-bezier(0, 0, 0.2, 1)',
  exit: 'cubic-bezier(0.4, 0, 1, 1)',
};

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
};

export default animations;
