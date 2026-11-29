
import * as stylex from '@stylexjs/stylex';

import {
  colors,
  fonts,
  fontSizes,
  spacing,
} from './tokens.stylex';

export const styles = stylex.create({
  // Main slideshow container
  root: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    minHeight: '260px',
    overflow: 'hidden',
    backgroundColor: colors.bgIntense,
    color: colors.text,
    isolation: 'isolate',

    '@media (max-width: 760px)': {
      flexDirection: 'column',
      alignItems: 'stretch',
    },
  },

  // Right-side image
  imageContainer: {
    position: 'relative',
    flex: '0 0 auto',
    order: 2,
    height: 'clamp(260px, 25vw, 380px)',
    width: 'auto',
    aspectRatio: '16 / 9',
    overflow: 'hidden',
    zIndex: 0,
    border: 'none',
    outline: 'none',
    boxShadow: 'none',

    '@media (max-width: 760px)': {
      order: 1,
      width: '100%',
      height: 'auto',
      aspectRatio: '16 / 9',
    },
  },

  // Main slide images
  slideImage: {
    position: 'absolute',
    inset: 0,
    display: 'block',
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    objectPosition: 'center',
    opacity: 0,
    transition: 'opacity 700ms ease',
    border: 'none',
    outline: 'none',
    boxShadow: 'none',
  },

  slideImageActive: {
    opacity: 1,
  },

  // Image fade
  imageFade: {
    position: 'absolute',
    zIndex: 2,
    top: 0,
    bottom: 0,
    left: 0,
    width: '20%',
    pointerEvents: 'none',

    backgroundImage: `
      linear-gradient(
        to right,
        ${colors.bgIntense} 0%,
        transparent 100%
      )
    `,

    '@media (max-width: 760px)': {
      display: 'none',
    },
  },

  // Main clickable slide area
  slideLink: {
    position: 'absolute',
    inset: 0,
    zIndex: 2,
    display: 'block',
    color: 'inherit',
    textDecoration: 'none',
    cursor: 'pointer',

    ':focus-visible': {
      outline: `2px solid ${colors.primary}`,
      outlineOffset: '-4px',
    },
  },

  // Left-side content
  content: {
    position: 'relative',
    zIndex: 3,
    order: 1,
    flex: '1 1 0',
    minWidth: 0,
    boxSizing: 'border-box',
    padding: '24px clamp(16px, 4vw, 56px)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    pointerEvents: 'none',

    '@media (max-width: 760px)': {
      order: 2,
      flex: 'none',
      width: '100%',
      padding: spacing.lg,
    },
  },

  // Modifier / eyebrow
  eyebrow: {
    marginBottom: spacing.sm,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
    fontWeight: '500',
    color: colors.textSecondary,
    letterSpacing: '0.04em',
  },

  // Main name
  title: {
    margin: 0,
    fontFamily: fonts.heading,
    fontSize: 'clamp(30px, 4vw, 52px)',
    fontWeight: '700',
    lineHeight: 1.08,
    color: colors.text,
    overflowWrap: 'anywhere',

    '@media (max-width: 640px)': {
      fontSize: 'clamp(26px, 8vw, 36px)',
    },
  },

  // Description
  description: {
    marginTop: spacing.sm,
    marginBottom: 0,
    maxWidth: '400px',
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    lineHeight: 1.6,
    color: colors.textSecondary,
  },

  // Thumbnail navigation
  previews: {
    display: 'flex',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginTop: spacing.xl,
    position: 'relative',
    zIndex: 5,
    pointerEvents: 'auto',
    border: 'none',
    outline: 'none',
    boxShadow: 'none',

    '@media (max-width: 640px)': {
      marginTop: spacing.md,
      gap: spacing.sm,
    },
  },

  // Thumbnail buttons
  previewButton: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'stretch',
    flexShrink: 0,
    width: '76px',
    padding: 0,
    margin: 0,
    border: 'none',
    outline: 'none',
    boxShadow: 'none',
    borderRadius: 0,
    background: 'transparent',
    appearance: 'none',
    WebkitAppearance: 'none',
    cursor: 'pointer',

    ':focus-visible': {
      outline: `2px solid ${colors.primary}`,
      outlineOffset: '3px',
    },

    '@media (max-width: 640px)': {
      width: '64px',
    },
  },

  // Thumbnail images
  previewImage: {
    display: 'block',
    width: '100%',
    aspectRatio: '16 / 9',
    objectFit: 'cover',
    border: 'none',
    borderRadius: 0,
    outline: 'none',
    boxShadow: 'none',
    opacity: 0.6,
    transition: 'opacity 250ms ease',
  },

  previewImageActive: {
    opacity: 1,
  },

  // Active thumbnail indicator
  previewIndicator: {
    display: 'block',
    width: '100%',
    height: '3px',
    marginTop: spacing.xs,
    backgroundColor: 'transparent',
    transition: 'background-color 250ms ease',
  },

  previewIndicatorActive: {
    backgroundColor: colors.primary,
  },

  // Dot indicators
  dots: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
    position: 'relative',
    zIndex: 5,
    pointerEvents: 'auto',
  },

  dot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    border: 0,
    padding: 0,
    margin: 0,
    backgroundColor: colors.border,
    cursor: 'pointer',
    transition: 'background-color 250ms ease',
  },

  dotActive: {
    backgroundColor: colors.primary,
  },

  // Navigation arrows
  prevButton: {
    position: 'absolute',
    left: '4px',
    top: '50%',
    transform: 'translateY(-50%)',
    width: '32px',
    height: '32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: 0,
    padding: 0,
    margin: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    color: colors.text,
    cursor: 'pointer',
    zIndex: 4,
    borderRadius: '50%',
    transition: 'background-color 250ms ease',

    ':hover': {
      backgroundColor: 'rgba(0,0,0,0.7)',
    },

    ':focus-visible': {
      outline: `2px solid ${colors.primary}`,
      outlineOffset: '3px',
    },
  },

  nextButton: {
    position: 'absolute',
    right: '4px',
    top: '50%',
    transform: 'translateY(-50%)',
    width: '32px',
    height: '32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: 0,
    padding: 0,
    margin: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    color: colors.text,
    cursor: 'pointer',
    zIndex: 4,
    borderRadius: '50%',
    transition: 'background-color 250ms ease',

    ':hover': {
      backgroundColor: 'rgba(0,0,0,0.7)',
    },

    ':focus-visible': {
      outline: `2px solid ${colors.primary}`,
      outlineOffset: '3px',
    },
  },
});
