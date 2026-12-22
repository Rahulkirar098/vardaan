import { styled } from '@mui/material/styles';
import { Divider } from '@mui/material';
import { colors } from '../../../theme';

export const StyledDivider = styled(Divider)(() => ({
  borderColor: colors.borderSoft,
}));

export default StyledDivider;
