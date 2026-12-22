import { styled } from '@mui/material/styles';
import { IconButton } from '@mui/material';
import { colors, radius } from '../../../theme';

export const StyledIconButton = styled(IconButton)(() => ({
  borderRadius: `${radius.sm}px`,
  transition: 'all 150ms ease',
  '&:focus-visible': {
    outline: `2px solid ${colors.primary}`,
    outlineOffset: '2px',
  },
}));

export default StyledIconButton;
