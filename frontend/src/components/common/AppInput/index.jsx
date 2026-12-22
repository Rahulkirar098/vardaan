import { useState, isValidElement } from 'react';
import {
  IconButton,
  InputAdornment,
  TextField,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Search,
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import { colors as themeColors, radius, sizing } from '../../../theme';

const StyledAppInput = styled(TextField)(({ theme }) => {
  const custom = theme.custom || {};
  const tokens = custom.tokens || {};
  const colors = tokens.colors || themeColors;
  const primaryColor = colors.primary || themeColors.primary;

  return {
    '& .MuiOutlinedInput-root:not(.MuiInputBase-multiline)': {
      height: `${sizing.inputHeight}px`,
      borderRadius: theme.shape.borderRadius || radius.md,
      backgroundColor: theme.palette.background.paper || themeColors.surface,
      fontSize: '1rem', // 16px (mobile body)
      transition: 'all 150ms ease',

      '&.MuiInputBase-sizeSmall': {
        height: '40px',
        fontSize: '0.875rem',
      },

      '& fieldset': {
        borderColor: theme.palette.divider || themeColors.border,
      },

      '&:hover fieldset': {
        borderColor: primaryColor,
      },

      '&.Mui-focused fieldset': {
        borderColor: primaryColor,
        borderWidth: '1.5px',
      },

      '&.Mui-error fieldset': {
        borderColor: theme.palette.error?.main || themeColors.error,
      },

      '&.Mui-disabled fieldset': {
        borderColor: theme.palette.divider || themeColors.border,
      },
    },

    '& .MuiOutlinedInput-root.MuiInputBase-multiline': {
      minHeight: '96px',
      height: 'auto',
      borderRadius: theme.shape.borderRadius || radius.md,
      backgroundColor: theme.palette.background.paper || themeColors.surface,
      fontSize: '1rem', // 16px (mobile body)
      padding: '12px 14px',
      alignItems: 'flex-start',
      boxSizing: 'border-box',
      transition: 'all 150ms ease',

      '& fieldset': {
        borderColor: theme.palette.divider || themeColors.border,
      },

      '&:hover fieldset': {
        borderColor: primaryColor,
      },

      '&.Mui-focused fieldset': {
        borderColor: primaryColor,
        borderWidth: '1.5px',
      },

      '&.Mui-error fieldset': {
        borderColor: theme.palette.error?.main || themeColors.error,
      },

      '&.Mui-disabled fieldset': {
        borderColor: theme.palette.divider || themeColors.border,
      },

      '& .MuiInputBase-inputMultiline': {
        padding: 0,
        margin: 0,
        boxSizing: 'border-box',
        fontSize: '1rem',
        lineHeight: '1.5',
      },
    },

    '& .MuiInputLabel-root': {
      fontSize: '0.875rem',
      fontWeight: 500,
      color: theme.palette.text.secondary || themeColors.textSecondary,

      '&.Mui-focused': {
        color: primaryColor,
      },

      '&.Mui-error': {
        color: theme.palette.error?.main || themeColors.error,
      },

      '&:not(.MuiInputLabel-shrink)': {
        transform: 'translate(14px, 13px) scale(1)',
      },

      '&.MuiInputLabel-sizeSmall:not(.MuiInputLabel-shrink)': {
        transform: 'translate(14px, 10px) scale(1)',
      },

      '&.MuiInputLabel-shrink': {
        transform: 'translate(14px, -9px) scale(0.75)',
      },
    },

    '& .MuiFormHelperText-root': {
      fontSize: '0.75rem',
      marginTop: '4px',
    },
  };
});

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

