import { useState, useId } from 'react';
import {
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Typography,
} from '@mui/material';
import { StyledFormControl, menuPropsStyle } from './styles';

/**
 * Reusable AppSelect Component for Vardaan SaaS Application.
 * Supports options array `[{ value, label }]`, single/multiple selection, placeholder,
 * required, disabled, error, and helperText states.
 */
export const AppSelect = ({
  label,
  value,
  onChange,
  options = [],
  name,
  id,
  placeholder,
  error = false,
  helperText,
  required = false,
  disabled = false,
  fullWidth = true,
  size = 'medium',
  multiple = false,
  children,
  sx = {},
  InputLabelProps,
  ...props
}) => {
  const [focused, setFocused] = useState(false);
  const reactId = useId();
  const selectId = id || (name ? `app-select-${name}` : `app-select-${reactId}`);
  const labelId = `${selectId}-label`;

  // Normalize options array
  const formattedOptions = options.map((opt) => {
    if (typeof opt === 'object' && opt !== null) {
      const val = opt.value !== undefined ? opt.value : (opt.id !== undefined ? opt.id : (opt._id !== undefined ? opt._id : opt.code));
      const lbl = opt.label !== undefined ? opt.label : (opt.name !== undefined ? opt.name : String(val ?? ''));
      return { value: val, label: lbl };
    }
    return { value: opt, label: String(opt) };
  });

  const hasEmptyOption = formattedOptions.some(
    (opt) => opt.value === '' || opt.value === null || opt.value === undefined
  );

  const hasValue = multiple
    ? Array.isArray(value) && value.length > 0
    : value !== '' && value !== null && value !== undefined;

  const shouldShrink =
    Boolean(InputLabelProps?.shrink) ||
    focused ||
    hasValue ||
    hasEmptyOption;

  const renderSelectValue = (selected) => {
    if (props.renderValue) {
      return props.renderValue(selected);
    }

    const isEmpty = multiple
      ? !Array.isArray(selected) || selected.length === 0
      : selected === '' || selected === null || selected === undefined;

    if (isEmpty) {
      if (hasEmptyOption) {
        const emptyOpt = formattedOptions.find(
          (opt) => opt.value === '' || opt.value === null || opt.value === undefined
        );
        if (emptyOpt) return emptyOpt.label;
      }
      if ((focused || shouldShrink) && placeholder) {
        return (
          <Typography
            component="span"
            sx={{ color: 'text.secondary', fontSize: '0.875rem' }}
          >
            {placeholder}
          </Typography>
        );
      }
      return '';
    }

    if (multiple) {
      if (Array.isArray(selected)) {
        return selected
          .map((val) => {
            const opt = formattedOptions.find((o) => o.value === val);
            return opt ? opt.label : val;
          })
          .join(', ');
      }
      return String(selected);
    }

    const selectedOpt = formattedOptions.find((opt) => opt.value === selected);
    return selectedOpt ? selectedOpt.label : String(selected);
  };

  return (
    <StyledFormControl
      fullWidth={fullWidth}
      size={size}
      error={Boolean(error)}
      disabled={disabled}
      required={required}
      sx={sx}
    >
      {label && (
        <InputLabel
          id={labelId}
          htmlFor={selectId}
          shrink={shouldShrink}
          {...InputLabelProps}
        >
          {label}
        </InputLabel>
      )}
      <Select
        labelId={labelId}
        id={selectId}
        value={value ?? (multiple ? [] : '')}
        onChange={onChange}
        label={label}
        name={name}
        multiple={multiple}
        displayEmpty={Boolean(placeholder || hasEmptyOption)}
        notched={shouldShrink}
        onFocus={(e) => {
          setFocused(true);
          if (props.onFocus) props.onFocus(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          if (props.onBlur) props.onBlur(e);
        }}
        onOpen={(e) => {
          setFocused(true);
          if (props.onOpen) props.onOpen(e);
        }}
        onClose={(e) => {
          setFocused(false);
          if (props.onClose) props.onClose(e);
        }}
        renderValue={renderSelectValue}
        MenuProps={menuPropsStyle}
        {...props}
      >
        {placeholder && !hasEmptyOption && (
          <MenuItem
            value=""
            disabled
            sx={{ color: 'text.secondary', fontSize: '0.875rem' }}
          >
            {placeholder}
          </MenuItem>
        )}
        {formattedOptions.length > 0
          ? formattedOptions.map((opt, idx) => (
              <MenuItem
                key={opt.value ?? idx}
                value={opt.value}
                sx={{
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  borderRadius: '6px',
                  mx: 0.5,
                  my: 0.25,
                  '&.Mui-selected': {
                    backgroundColor: themeColors.primaryLight,
                    color: themeColors.textPrimary,
                    fontWeight: 700,
                    '&:hover': {
                      backgroundColor: themeColors.borderSoft,
                    },
                  },
                  '&:hover': {
                    backgroundColor: themeColors.surfaceGreen,
                  },
                }}
              >
                {opt.label}
              </MenuItem>
            ))
          : children}
      </Select>
      {helperText && <FormHelperText>{helperText}</FormHelperText>}
    </StyledFormControl>
  );
};

