import { useState, isValidElement } from 'react';
import {
  IconButton,
  InputAdornment,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Search,
} from '@mui/icons-material';
import { StyledAppInput } from './styles';

/**
 * Reusable AppInput component for Vardaan.
 * Supports text, password (with toggle visibility), email, number, search,
 * multiline, start/end icons, custom adornments, and error/helper text states.
 */
export const AppInput = ({
  label,
  type = 'text',
  value,
  onChange,
  name,
  placeholder,
  error = false,
  helperText,
  required = false,
  disabled = false,
  readOnly = false,
  fullWidth = true,
  size = 'medium',
  startIcon: StartIcon,
  endIcon: EndIcon,
  startAdornment,
  endAdornment,
  showPasswordToggle = true,
  multiline = false,
  rows,
  minRows,
  maxRows,
  sx = {},
  inputProps,
  InputProps,
  slotProps,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';
  const effectiveType = isPassword
    ? showPassword
      ? 'text'
      : 'password'
    : type;

  const handleTogglePassword = () => {
    setShowPassword((prev) => !prev);
  };

  // Determine start adornment
  let computedStartAdornment = startAdornment || InputProps?.startAdornment || slotProps?.input?.startAdornment;
  if (!computedStartAdornment && StartIcon) {
    computedStartAdornment = (
      <InputAdornment position="start">
        {isValidElement(StartIcon) ? (
          StartIcon
        ) : (
          <StartIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
        )}
      </InputAdornment>
    );
  } else if (!computedStartAdornment && type === 'search') {
    computedStartAdornment = (
      <InputAdornment position="start">
        <Search sx={{ fontSize: 20, color: 'text.secondary' }} />
      </InputAdornment>
    );
  }

  // Determine end adornment
  let computedEndAdornment = endAdornment || InputProps?.endAdornment || slotProps?.input?.endAdornment;
  if (isPassword && showPasswordToggle && !disabled) {
    computedEndAdornment = (
      <InputAdornment position="end">
        <IconButton
          type="button"
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          title={showPassword ? 'Hide password' : 'Show password'}
          onClick={handleTogglePassword}
          onMouseDown={(e) => e.preventDefault()}
          edge="end"
          size="small"
          tabIndex={-1}
          sx={{
            color: 'text.secondary',
            p: '6px',
            '&:hover': {
              color: 'text.primary',
              backgroundColor: 'action.hover',
            },
          }}
        >
          {showPassword ? (
            <VisibilityOff fontSize="small" />
          ) : (
            <Visibility fontSize="small" />
          )}
        </IconButton>
      </InputAdornment>
    );
  } else if (!computedEndAdornment && EndIcon) {
    computedEndAdornment = (
      <InputAdornment position="end">
        {isValidElement(EndIcon) ? (
          EndIcon
        ) : (
          <EndIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
        )}
      </InputAdornment>
    );
  }

  return (
    <StyledAppInput
      label={label}
      type={effectiveType}
      value={value}
      onChange={onChange}
      name={name}
      placeholder={placeholder}
      error={Boolean(error)}
      helperText={helperText}
      required={required}
      disabled={disabled}
      fullWidth={fullWidth}
      size={size}
      multiline={multiline}
      rows={rows || (multiline ? 4 : undefined)}
      minRows={rows ? undefined : minRows}
      maxRows={rows ? undefined : maxRows}
      variant="outlined"
      slotProps={{
        ...slotProps,
        htmlInput: {
          ...(readOnly ? { readOnly: true } : {}),
          ...inputProps,
          ...(slotProps?.htmlInput || {}),
        },
        input: {
          ...InputProps,
          ...(slotProps?.input || {}),
          ...(computedStartAdornment ? { startAdornment: computedStartAdornment } : {}),
          ...(computedEndAdornment ? { endAdornment: computedEndAdornment } : {}),
        },
      }}
      sx={sx}
      {...props}
    />
  );
};

