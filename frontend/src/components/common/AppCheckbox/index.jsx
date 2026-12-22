import {
  FormControl,
  FormControlLabel,
  FormHelperText,
} from '@mui/material';
import { StyledCheckbox } from './styles';

export const AppCheckbox = ({
  label,
  checked = false,
  onChange,
  name,
  disabled = false,
  required = false,
  indeterminate = false,
  error = false,
  helperText,
  sx = {},
  ...props
}) => {
  const checkboxElement = (
    <StyledCheckbox
      checked={checked}
      onChange={onChange}
      name={name}
      disabled={disabled}
      required={required}
      indeterminate={indeterminate}
      {...props}
    />
  );

  if (!label) {
    return checkboxElement;
  }

  return (
    <FormControl error={Boolean(error)} disabled={disabled} required={required} sx={sx}>
      <FormControlLabel
        control={checkboxElement}
        label={label}
        slotProps={{
          typography: {
            fontSize: '0.875rem',
            fontWeight: 500,
            color: disabled ? 'text.disabled' : 'text.primary',
          },
        }}
      />
      {helperText && (
        <FormHelperText sx={{ fontSize: '0.75rem', mt: 0 }}>
          {helperText}
        </FormHelperText>
      )}
    </FormControl>
  );
};

export default AppCheckbox;
