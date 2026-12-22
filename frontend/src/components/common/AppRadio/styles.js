import { styled } from '@mui/material/styles';
import { Radio, RadioGroup } from '@mui/material';
import { colors } from '../../../theme';

export const StyledRadio = styled(Radio)(() => ({
  color: colors.textSecondary,
  '&.Mui-checked': {
    color: colors.primary,
  },
}));

export const StyledRadioGroup = styled(RadioGroup)(() => ({}));

export default StyledRadio;
