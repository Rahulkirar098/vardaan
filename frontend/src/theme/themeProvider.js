import { createTheme } from '@mui/material/styles';
import { colors } from './colors';
import { radius } from './radius';
import { shadows } from './shadows';
import { typography as typographyTokens, fontFamily, fontWeight } from './typography';
import { colors as tokenColors, typography, sizing, transitions, designTokens } from './tokens';

export const createAppTheme = (mode = 'light') => {
  const isDark = mode === 'dark';

  return createTheme({
    palette: {
      mode,
      primary: {
        main: colors.primary, // #20263D
        light: colors.primaryLight, // #E8EAF0
        dark: colors.primaryDark, // #171C30
        contrastText: colors.white, // #FFFFFF
      },
      secondary: {
        main: colors.primaryLight, // #E8EAF0
        contrastText: colors.primaryDark, // #171C30
      },
      error: {
        main: colors.error, // #D64545
        light: colors.errorLight, // #FFEBEE
        contrastText: colors.white,
      },
      warning: {
        main: colors.warning, // #D99027
        light: colors.warningLight, // #FFF3E0
        contrastText: colors.white,
      },
      success: {
        main: colors.success, // #16845B
        light: colors.successLight, // #E8F5E9
        contrastText: colors.white,
      },
      info: {
        main: colors.info, // #426B9B
        light: colors.infoLight, // #E3F2FD
        contrastText: colors.white,
      },
      background: {
        default: isDark ? '#121212' : colors.background, // #F4F5F9
        paper: isDark ? '#1E1E1E' : colors.surface, // #FFFFFF
      },
      text: {
        primary: isDark ? '#F8F9FC' : colors.textPrimary, // #151925
        secondary: colors.textSecondary, // #555D70
        disabled: colors.textDisabled, // #A0A5B2
      },
      divider: colors.border, // #C7CCDA
      action: {
        hover: isDark ? 'rgba(255, 255, 255, 0.08)' : colors.primaryLight,
        disabledOpacity: 0.55,
      },
      status: tokenColors.status,
      chart: tokenColors.charts,
    },
    typography: {
      fontFamily: fontFamily.primary,
      fontSize: 14,
      htmlFontSize: 16,
      h1: {
        fontFamily: fontFamily.primary,
        fontSize: `${typographyTokens.h1.fontSize}px`, // 30px
        fontWeight: fontWeight.bold,
        lineHeight: typographyTokens.h1.lineHeight, // 38px
      },
      h2: {
        fontFamily: fontFamily.primary,
        fontSize: `${typographyTokens.h2.fontSize}px`, // 26px
        fontWeight: fontWeight.bold,
        lineHeight: typographyTokens.h2.lineHeight, // 34px
      },
      h3: {
        fontFamily: fontFamily.primary,
        fontSize: `${typographyTokens.h3.fontSize}px`, // 20px
        fontWeight: fontWeight.semiBold,
        lineHeight: typographyTokens.h3.lineHeight, // 28px
      },
      body1: {
        fontFamily: fontFamily.primary,
        fontSize: `${typographyTokens.body.fontSize}px`, // 16px
        fontWeight: fontWeight.regular,
        lineHeight: typographyTokens.body.lineHeight, // 24px
      },
      body2: {
        fontFamily: fontFamily.primary,
        fontSize: `${typographyTokens.bodySmall.fontSize}px`, // 14px
        fontWeight: fontWeight.regular,
        lineHeight: typographyTokens.bodySmall.lineHeight, // 20px
      },
      caption: {
        fontFamily: fontFamily.primary,
        fontSize: `${typographyTokens.caption.fontSize}px`, // 12px
        fontWeight: fontWeight.regular,
        lineHeight: typographyTokens.caption.lineHeight, // 16px
      },
    },
    shape: {
      borderRadius: radius.md, // 12px (mobile radius.md)
    },
    breakpoints: {
      values: {
        xs: 0,
        sm: 768,
        md: 1024,
        lg: 1280,
        xl: 1536,
      },
    },
    custom: {
      tokens: designTokens,
      colors: tokenColors,
      typography,
      sizing,
      transitions,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          html: {
            fontSize: '16px',
            WebkitTextSizeAdjust: '100%',
            textSizeAdjust: '100%',
            boxSizing: 'border-box',
          },
          body: {
            fontFamily: fontFamily.primary,
            fontSize: `${typographyTokens.bodySmall.fontSize}px`,
            lineHeight: 1.5,
            backgroundColor: isDark ? '#121212' : colors.background,
            color: isDark ? '#F8F9FC' : colors.textPrimary,
            margin: 0,
            padding: 0,
            boxSizing: 'border-box',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: fontWeight.semiBold,
            borderRadius: `${radius.md}px`,
            minHeight: `${sizing.buttonMd}px`,
            paddingLeft: '18px',
            paddingRight: '18px',
            boxShadow: 'none',
            transition: transitions.normal,
            '&:hover': {
              boxShadow: 'none',
            },
            '&:focus-visible': {
              outline: `2px solid ${colors.primary}`,
              outlineOffset: '2px',
            },
            '&.Mui-disabled': {
              opacity: 0.55,
              cursor: 'not-allowed',
            },
          },
          containedPrimary: {
            backgroundColor: colors.primary,
            color: colors.white,
            '&:hover': {
              backgroundColor: colors.primaryBright,
            },
          },
          outlinedSecondary: {
            backgroundColor: colors.surface,
            color: colors.primary,
            borderColor: colors.border,
            '&:hover': {
              backgroundColor: colors.primaryLight,
              borderColor: colors.primary,
            },
          },
          outlined: {
            backgroundColor: colors.surface,
            color: colors.primary,
            borderColor: colors.border,
            '&:hover': {
              backgroundColor: colors.primaryLight,
              borderColor: colors.primary,
            },
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: `${radius.md}px`,
            height: `${sizing.inputHeight}px`,
            fontSize: typography.fontSize.body,
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: colors.border,
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: colors.primary,
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: colors.primary,
              borderWidth: '1.5px',
            },
          },
          input: {
            padding: '8px 12px',
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            borderRadius: `${radius.lg}px`,
            boxShadow: shadows.sm,
            backgroundImage: 'none',
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: `${radius.lg}px`,
            border: `1px solid ${colors.border}`,
            boxShadow: shadows.sm,
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            fontSize: `${typographyTokens.bodySmall.fontSize}px`, // 14px
            padding: '12px',
            borderBottom: `1px solid ${colors.border}`,
          },
          head: {
            fontSize: `${typographyTokens.caption.fontSize}px`, // 12px
            fontWeight: fontWeight.semiBold,
            color: colors.textSecondary,
            backgroundColor: colors.background,
            height: '40px',
            padding: '10px 12px',
          },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            height: '44px',
            '&:hover': {
              backgroundColor: colors.surfaceGreen,
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: `${radius.sm}px`,
            fontWeight: fontWeight.medium,
            fontSize: `${typographyTokens.caption.fontSize}px`,
            height: '24px',
          },
        },
      },
      MuiTabs: {
        styleOverrides: {
          indicator: {
            backgroundColor: colors.primary,
            height: 3,
            borderRadius: 0,
          },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: fontWeight.bold,
            fontSize: `${typographyTokens.bodySmall.fontSize}px`,
            minHeight: `${sizing.buttonMd}px`,
            padding: '8px 16px',
            color: colors.textSecondary,
            '&.Mui-selected': {
              color: colors.textPrimary,
            },
          },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            backgroundColor: colors.primary,
            color: colors.white,
            fontSize: `${typographyTokens.caption.fontSize}px`,
            borderRadius: `${radius.sm}px`,
            padding: '6px 10px',
          },
        },
      },
    },
  });
};

const defaultTheme = createAppTheme('light');
export default defaultTheme;
