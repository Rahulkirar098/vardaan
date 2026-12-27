import { styled } from '@mui/material/styles';
import { Alert } from '@mui/material';
import { radius, shadows } from '../../../theme';

export const StyledAlert = styled(Alert)(() => ({
  borderRadius: `${radius.md}px`,
  backdropFilter: 'blur(12px) saturate(150%)',
  WebkitBackdropFilter: 'blur(12px) saturate(150%)',
  boxShadow: shadows.glassSubtle,
}));

export default StyledAlert;
