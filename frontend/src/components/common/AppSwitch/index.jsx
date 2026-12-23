import { Box, Switch } from '@mui/material';
import { AppText } from '../AppText';
import { switchStyles } from './styles';

export function AppSwitch({
  checked,
  value,
  onChange,
  onValueChange,
  label,
  description,
  disabled = false,
  size = 'medium',
  sx,
  ...props
}) {
  const isChecked = Boolean(checked ?? value);

  const handleChange = (event) => {
    const next = event.target.checked;
    onChange?.(event, next);
    onValueChange?.(next);
  };

  const control = (
    <Switch
      checked={isChecked}
      onChange={handleChange}
      disabled={disabled}
      size={size}
      sx={switchStyles.control}
      {...props}
    />
  );

  if (!label && !description) {
    return control;
  }

  return (
    <Box sx={{ ...switchStyles.container, ...sx }}>
      <Box sx={switchStyles.textGroup}>
        {label && (
          <AppText variant="body2" sx={switchStyles.label}>
            {label}
          </AppText>
        )}
        {description && (
          <AppText variant="caption" sx={switchStyles.description}>
            {description}
          </AppText>
        )}
      </Box>
      {control}
    </Box>
  );
}

export default AppSwitch;
