import { styled } from '@mui/material/styles';
import { Box } from '@mui/material';
import { colors } from '../../theme';

export const AppLayoutRoot = styled(Box)(() => ({
  position: 'relative',
  height: '100vh',
  minHeight: '100dvh',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  backgroundColor: '#F4F3F8',
  backgroundImage: `radial-gradient(at 12% 14%, ${colors.glass.canvasGlowPrimary} 0px, transparent 46%), radial-gradient(at 88% 18%, ${colors.glass.canvasGlowSecondary} 0px, transparent 46%), radial-gradient(at 50% 90%, ${colors.glass.canvasGlowAccent} 0px, transparent 48%), ${colors.glass.canvas}`,

  '&::before': {
    content: '""',
    position: 'absolute',
    width: 460,
    height: 460,
    borderRadius: '50%',
    top: -150,
    right: '10%',
    background: `radial-gradient(circle, ${colors.glass.pinkGlow} 0%, transparent 68%)`,
    pointerEvents: 'none',
    zIndex: 0,
  },

  '&::after': {
    content: '""',
    position: 'absolute',
    width: 420,
    height: 420,
    borderRadius: '50%',
    bottom: -140,
    left: '16%',
    background: `radial-gradient(circle, ${colors.glass.greenGlow} 0%, transparent 68%)`,
    pointerEvents: 'none',
    zIndex: 0,
  },
}));

export const AppLayoutBody = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'navbarHeight',
})(({ navbarHeight }) => ({
  position: 'relative',
  zIndex: 1,
  display: 'flex',
  flex: 1,
  minHeight: 0,
  height: `calc(100vh - ${navbarHeight || 64}px)`,
}));

export const AppLayoutMain = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'sidebarWidth',
})(({ theme, sidebarWidth }) => ({
  flex: 1,
  minWidth: 0,
  minHeight: 0,
  height: '100%',
  overflowY: 'auto',
  padding: theme.spacing(2.5),

  [theme.breakpoints.up('md')]: {
    padding: theme.spacing(4),
    width: `calc(100% - ${sidebarWidth || 250}px)`,
  },
}));

export const AppLayoutContentWrapper = styled(Box)(({ theme }) => ({
  width: '100%',
  maxWidth: theme.custom?.sizing?.components?.pageMaxWidth || 1440,
  marginLeft: 'auto',
  marginRight: 'auto',
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(3),

  [theme.breakpoints.up('md')]: {
    gap: theme.spacing(3.5),
  },
}));
