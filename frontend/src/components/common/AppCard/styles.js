import { Box } from '@mui/material';
import { styled } from '@mui/material/styles';
import { colors, radius, shadows } from '../../../theme';

export const StyledCard = styled(Box)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper || colors.surface,
  border: `1px solid ${theme.palette.divider || colors.border}`,
  boxShadow: shadows.sm,
  borderRadius: `${radius.lg}px`,
  transition: 'box-shadow 180ms ease, background-color 180ms ease',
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
