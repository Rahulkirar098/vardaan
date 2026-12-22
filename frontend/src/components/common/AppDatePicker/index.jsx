import { AppInput } from '../AppInput';
import datePickerStyles from './styles';

export const AppDatePicker = ({
  InputLabelProps,
  sx = {},
  ...props
}) => (
  <AppInput
    type="date"
    InputLabelProps={{ shrink: true, ...InputLabelProps }}
    sx={{ ...datePickerStyles.root, ...sx }}
    {...props}
  />
);

export default AppDatePicker;
