
import * as stylex from '@stylexjs/stylex';

// ============================================
// Colors
// ============================================

export const colors = stylex.defineVars({
  // Brand
  primary: 'rgba(7, 172, 210, 1)',
  primaryHover: 'rgba(5, 138, 171, 1)',

  // Backgrounds
  bg: 'rgba(240, 240, 240, 1)',
  bgIntense: 'rgba(0, 0, 0, 1)',
  bgAlt: 'rgba(85, 85, 85, 1)',
  cardInfo: 'rgba(245, 245, 245, 1)',
  surface: 'rgba(255, 255, 255, 1)',

  // Text
  text: 'rgba(51, 51, 51, 1)',
  textSecondary: 'rgba(102, 102, 102, 1)',
  textMuted: 'rgba(153, 153, 153, 1)',
  textInverse: 'rgba(255, 255, 255, 1)',

  // Borders
  border: 'rgba(210, 210, 210, 0)',
  borderStrong: 'rgba(190, 190, 190, 1)',
  imageBorder: 'rgba(210, 210, 210, 0)',
  cardBorder: 'rgba(210, 210, 210, 0)',
  thumbnailBorder: 'rgba(210, 210, 210, 0)',

  // Shadows
  shadow: '0 2px 4px rgba(0, 0, 0, 0.1)',

  // Semantic - warning
  warning: 'rgba(255, 184, 0, 1)',
  warningLight: 'rgba(255, 243, 214, 1)',
  warningDark: 'rgba(204, 147, 0, 1)',

  // Semantic - error
  error: 'rgba(255, 77, 77, 1)',
  errorLight: 'rgba(255, 224, 224, 1)',
  errorDark: 'rgba(204, 61, 61, 1)',

  // Semantic - success
  success: 'rgba(76, 175, 80, 1)',
  successLight: 'rgba(232, 245, 233, 1)',
  successDark: 'rgba(61, 139, 64, 1)',

  // Hover
  surfaceHover: 'rgba(238, 238, 238, 1)',

  overlay: 'rgba(0, 0, 0, 0.65)',
});

// Intentionally stays dark in both light and dark mode.
export const headerColors = stylex.defineVars({
  bg: 'rgba(25, 25, 25, 1)',
  text: 'rgba(238, 238, 238, 1)',
  textSecondary: 'rgba(204, 204, 204, 1)',
  border: 'rgba(255, 255, 255, 0.08)',
  shadow: '0 2px 8px rgba(0, 0, 0, 0.25)',
});

export const headerDark = stylex.create({
  dark: {
    [headerColors.bg]: 'rgba(16, 24, 32, 1)',
    [headerColors.text]: 'rgba(238, 238, 238, 1)',
    [headerColors.textSecondary]: 'rgba(180, 180, 180, 1)',
    [headerColors.border]: 'rgba(255, 255, 255, 0.08)',
    [headerColors.shadow]: '0 2px 8px rgba(0, 0, 0, 0.4)',
  },
});

// ============================================
// Fonts
// ============================================

export const fonts = stylex.defineVars({
  heading: '"Moonlight", sans-serif',
  body: '"Glacial Indifference", sans-serif',
  logo: '"Moonlight", sans-serif',
});

// ============================================
// Font sizes
// ============================================

export const fontSizes = stylex.defineVars({
  h1: '32px',
  h2: '24px',
  h3: '20px',
  h4: '16px',
  body: '14px',
  small: '12px',
});

// ============================================
// Spacing
// ============================================

export const spacing = stylex.defineVars({
  xs: '2mm',
  sm: '4mm',
  md: '6mm',
  lg: '8mm',
  xl: '12mm',
  xxl: '16mm',
});

// ============================================
// Border radius
// ============================================

export const radii = stylex.defineVars({
  none: '0px',
  sm: '1mm',
  md: '2mm',
  lg: '4mm',
});

// ============================================
// Theme definitions
// ============================================

export const themes = stylex.create({

  light: {
    [colors.bg]: 'rgba(255, 255, 255, 1)',
    [colors.bgAlt]: 'rgba(245, 245, 245, 1)',
    [colors.surface]: 'rgba(255, 255, 255, 1)',
    [colors.surfaceHover]: 'rgba(220, 220, 220, 1)',
    [colors.bgIntense]: 'rgba(255, 255, 255, 1)',

    [colors.text]: 'rgba(51, 51, 51, 1)',
    [colors.textSecondary]: 'rgba(102, 102, 102, 1)',
    [colors.textMuted]: 'rgba(153, 153, 153, 1)',
    [colors.textInverse]: 'rgba(255, 255, 255, 1)',

    [colors.border]: 'rgba(210, 210, 210, 0)',
    [colors.borderStrong]: 'rgba(190, 190, 190, 0)',

    [colors.imageBorder]: 'rgba(210, 210, 210, 0)',
    [colors.cardBorder]: 'rgba(210, 210, 210, 0)',
    [colors.thumbnailBorder]: 'rgba(210, 210, 210, 0)',

    [colors.primary]: 'rgba(7, 172, 210, 1)',
    [colors.primaryHover]: 'rgba(5, 138, 171, 1)',

    [colors.shadow]: '0 2px 4px rgba(0, 0, 0, 0.1)',

    [colors.warning]: 'rgba(255, 184, 0, 1)',
    [colors.warningLight]: 'rgba(255, 243, 214, 1)',
    [colors.warningDark]: 'rgba(204, 147, 0, 1)',

    [colors.error]: 'rgba(255, 77, 77, 1)',
    [colors.errorLight]: 'rgba(255, 224, 224, 1)',
    [colors.errorDark]: 'rgba(204, 61, 61, 1)',

    [colors.success]: 'rgba(76, 175, 80, 1)',
    [colors.successLight]: 'rgba(232, 245, 233, 1)',
    [colors.successDark]: 'rgba(61, 139, 64, 1)',
  },

  dark: {
    [colors.bg]: 'rgba(18, 18, 18, 1)',
    [colors.bgAlt]: 'rgba(26, 26, 26, 1)',
    [colors.cardInfo]: 'rgba(16, 24, 32, 1)',
    [colors.surface]: 'rgba(32, 32, 32, 1)',
    [colors.surfaceHover]: 'rgba(8, 8, 8, 1)',
    [colors.bgIntense]: 'rgba(0, 0, 0, 1)',

    [colors.text]: 'rgba(238, 238, 238, 1)',
    [colors.textSecondary]: 'rgba(180, 180, 180, 1)',
    [colors.textMuted]: 'rgba(136, 136, 136, 1)',
    [colors.textInverse]: 'rgba(18, 18, 18, 1)',

    [colors.border]: 'rgba(55, 55, 55, 0)',
    [colors.borderStrong]: 'rgba(75, 75, 75, 0)',

    [colors.imageBorder]: 'rgba(30, 30, 30, 0)',
    [colors.cardBorder]: 'rgba(100, 100, 100, 0)',
    [colors.thumbnailBorder]: 'rgba(55, 55, 55, 0)',

    [colors.primary]: 'rgba(41, 190, 227, 1)',
    [colors.primaryHover]: 'rgba(79, 201, 232, 1)',

    [colors.shadow]: '0 0 4px rgba(255, 255, 255, 0.05)',

    [colors.warning]: 'rgba(255, 184, 0, 1)',
    [colors.warningLight]: 'rgba(255, 243, 214, 0.1)',
    [colors.warningDark]: 'rgba(255, 184, 0, 0.7)',

    [colors.error]: 'rgba(255, 77, 77, 1)',
    [colors.errorLight]: 'rgba(255, 224, 224, 0.1)',
    [colors.errorDark]: 'rgba(255, 77, 77, 0.7)',

    [colors.success]: 'rgba(76, 175, 80, 1)',
    [colors.successLight]: 'rgba(232, 245, 233, 0.1)',
    [colors.successDark]: 'rgba(76, 175, 80, 0.7)',
  },
});
