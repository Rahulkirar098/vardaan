import { CircularProgress } from '@mui/material';
import { StyledMuiButton } from './styles';

/**
 * Reusable AppButton Component for Vardaan SaaS Application.
 * Supports primary, secondary, outlined, text, and danger variants.
 * Supports loading spinner (prevents duplicate submission), start/end icons, size, fullWidth.
 */
export const AppButton = ({
  children,
  variant = 'primary',
  type = 'button',
  loading = false,
  disabled = false,
  fullWidth = false,
  size = 'medium',
  startIcon,
  endIcon,
  onClick,
  sx = {},
  ...props
}) => {
  const isButtonDisabled = disabled || loading;

  const renderStartIcon = loading ? (
    <CircularProgress size={16} color="inherit" />
  ) : (
    startIcon
  );

  return (
    <StyledMuiButton
      variantType={variant}
      type={type}
      disabled={isButtonDisabled}
      fullWidth={fullWidth}
      size={size}
      startIcon={renderStartIcon}
      endIcon={endIcon}
      onClick={isButtonDisabled ? undefined : onClick}
      sx={sx}
      {...props}
    >
      {children}
    </StyledMuiButton>
  );
};

