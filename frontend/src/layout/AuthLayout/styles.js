import { styled } from '@mui/material/styles';
import { Box, Typography } from '@mui/material';
import { colors, shadows } from '../../theme';

export const AuthPageContainer = styled(Box)(() => ({
  position: 'relative',
  minHeight: '100vh',
  display: 'flex',
  overflow: 'hidden',
  backgroundColor: '#F4F3F8',
  backgroundImage: `radial-gradient(at 82% 16%, ${colors.glass.canvasGlowPrimary} 0px, transparent 46%), radial-gradient(at 35% 86%, ${colors.glass.canvasGlowSecondary} 0px, transparent 46%), ${colors.glass.canvas}`,
}));

export const BrandPanelContainer = styled(Box)(({ theme }) => ({
  position: 'relative',
  overflow: 'hidden',
  display: 'none',
  width: '44%',
  maxWidth: 540,
  flexDirection: 'column',
  justifyContent: 'space-between',
  background: colors.glass.navyPanel,
  color: theme.palette.primary.contrastText,
  padding: theme.spacing(6),
  flexShrink: 0,
  borderRight: `1px solid ${colors.glass.navyBorder}`,

  '&::before': {
    content: '""',
    position: 'absolute',
    width: 340,
    height: 340,
    borderRadius: '50%',
    top: -110,
    right: -120,
    background: 'radial-gradient(circle, rgba(255, 92, 168, 0.20) 0%, transparent 70%)',
    pointerEvents: 'none',
  },

  '&::after': {
    content: '""',
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: '50%',
    bottom: -95,
    left: -90,
    background: 'radial-gradient(circle, rgba(52, 199, 89, 0.18) 0%, transparent 70%)',
    pointerEvents: 'none',
  },

  [theme.breakpoints.up('md')]: {
    display: 'flex',
  },
  [theme.breakpoints.up('lg')]: {
    padding: theme.spacing(7),
  },
}));

export const BrandMarkBox = styled(Box)(({ theme }) => ({
  width: 36,
  height: 36,
  borderRadius: theme.shape.borderRadius || 10,
  backgroundColor: theme.palette.primary.contrastText,
  color: theme.palette.primary.main,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontWeight: 800,
  fontSize: 18,
  letterSpacing: '-0.02em',
}));

export const BrandSubtitleText = styled(Typography)(() => ({
  color: 'rgba(255, 255, 255, 0.7)',
  fontWeight: 600,
  letterSpacing: 0.9,
  fontSize: 9.5,
  display: 'block',
}));

export const BrandHeading = styled(Typography)(({ theme }) => ({
  fontWeight: 700,
  letterSpacing: '-0.04em',
  lineHeight: 1.15,
  fontSize: 32,
  color: theme.palette.primary.contrastText,

  [theme.breakpoints.up('lg')]: {
    fontSize: 40,
  },
}));

export const CheckIconBox = styled(Box)(({ theme }) => ({
  width: 20,
  height: 20,
  marginTop: theme.spacing(0.25),
  borderRadius: '8px',
  backgroundColor: theme.palette.primary.contrastText,
  color: theme.palette.primary.main,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
}));

export const HighlightText = styled(Typography)(() => ({
  color: 'rgba(255, 255, 255, 0.85)',
  fontSize: '0.95rem',
  lineHeight: 1.5,
}));

export const CopyrightText = styled(Typography)(() => ({
  color: 'rgba(255, 255, 255, 0.5)',
  fontSize: '0.75rem',
}));

export const AuthContentContainer = styled(Box)(({ theme }) => ({
  flex: 1,
  minWidth: 0,
  overflowY: 'auto',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: theme.spacing(3),

  [theme.breakpoints.up('sm')]: {
    padding: theme.spacing(4),
  },
}));

export const AuthFormWrapper = styled(Box)(({ theme }) => ({
  width: '100%',
  maxWidth: 460,
  padding: theme.spacing(3.5),
  borderRadius: '20px',
  background: colors.glass.surfaceGradient,
  backdropFilter: 'blur(22px) saturate(180%)',
  WebkitBackdropFilter: 'blur(22px) saturate(180%)',
  border: `1px solid ${colors.glass.border}`,
  boxShadow: shadows.glassModal,

  [theme.breakpoints.up('sm')]: {
    padding: theme.spacing(4.5),
  },
}));

export const MobileHeaderContainer = styled(Box)(({ theme }) => ({
  display: 'block',
  marginBottom: theme.spacing(4),

  [theme.breakpoints.up('md')]: {
    display: 'none',
  },
}));

export const MobileLogoBox = styled(Box)(({ theme }) => ({
  width: 34,
  height: 34,
  borderRadius: theme.shape.borderRadius || 10,
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.primary.contrastText,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontWeight: 800,
  fontSize: 17,
}));

export const MobileLogoTitle = styled(Typography)(({ theme }) => ({
  fontWeight: 800,
  fontSize: 18,
  letterSpacing: '-0.01em',
  color: theme.palette.text.primary,
}));

export const AuthTitle = styled(Typography)(({ theme }) => ({
  fontWeight: 700,
  letterSpacing: '-0.03em',
  color: theme.palette.text.primary,
}));

export const AuthSubtitle = styled(Typography)(({ theme }) => ({
  color: theme.palette.text.secondary,
  marginTop: theme.spacing(1),
  marginBottom: theme.spacing(3),
}));
