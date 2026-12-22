import { styled } from '@mui/material/styles';
import { Alert } from '@mui/material';
import { radius } from '../../../theme';

export const StyledAlert = styled(Alert)(() => ({
  borderRadius: `${radius.md}px`,
}));

export default StyledAlert;
