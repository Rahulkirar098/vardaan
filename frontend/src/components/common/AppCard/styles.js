import { Box } from '@mui/material';
import { styled } from '@mui/material/styles';
import { colors, radius, shadows } from '../../../theme';

export const StyledCard = styled(Box)(({ theme }) => ({
  backgroundColor: colors.glass.surface,
  backgroundImage: colors.glass.surfaceGradient,
  backdropFilter: 'blur(18px) saturate(165%)',
  WebkitBackdropFilter: 'blur(18px) saturate(165%)',
  border: `1px solid ${colors.glass.borderOuter}`,
  boxShadow: shadows.glass,
  borderRadius: `${radius.lg}px`,
  transition: 'box-shadow 180ms ease, background-color 180ms ease, border-color 180ms ease, transform 180ms ease',
  ...(theme.palette.mode === 'dark'
    ? {
        backgroundColor: 'rgba(30, 30, 30, 0.74)',
        backgroundImage: 'none',
        border: '1px solid rgba(255, 255, 255, 0.14)',
      }
    : null),
}));

export const cardStyles = {
  sectionPadding: { p: { xs: 2.25, sm: 3 } },
  headerStack: {
    alignItems: { xs: 'flex-start', sm: 'center' },
    justifyContent: 'space-between',
  },
  titleBox: { minWidth: 0 },
  subtitle: { color: colors.textSecondary, mt: 0.25 },
};

export default { StyledCard, cardStyles };
