import { forwardRef, isValidElement } from 'react';
import {
  Alert,
  Box,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';
import CloseRounded from '@mui/icons-material/CloseRounded';
import { colors, uiStyles } from '../../../theme/tokens';
import { radius } from '../../../theme/radius';
import { StyledDialog } from './styled';
import { AppButton } from '../AppButton';

const Modal = forwardRef(
  (
    {
      open,
      onClose,
      title,
      description,
      children,
      submitLabel = 'Submit',
      submittingLabel = 'Submitting...',
      onSubmit,
      submitting = false,
      startIcon: SubmitIcon = null,
      error = '',
      maxWidth = 'sm',
      fullWidth = true,
      cancelLabel = 'Cancel',
      closeLabel = 'Close',
      hideSubmit = false,
      hideCancel = false,
      disableSubmit = false,
      resetKey = 0,
      actions,
      ...rest
    },
    ref
  ) => {
    const modalKey = `form-modal-${resetKey}`;
    const titleId = `${modalKey}-title`;
    const descriptionId = `${modalKey}-description`;

    const handleSubmit = (event) => {
      event.preventDefault();

      if (!submitting && onSubmit) {
        onSubmit(event);
      }
    };

    const handleClose = (event, reason) => {
      if (submitting) return;
      if (onClose) {
        onClose(event, reason);
      }
    };

    const handleBackdropClick = (event) => {
      if (!submitting && onClose) {
        onClose(event, 'backdropClick');
      }
    };

    const renderSubmitIcon = (iconProps = {}) => {
      if (!SubmitIcon) return null;
      if (isValidElement(SubmitIcon)) return SubmitIcon;
      const IconComponent = SubmitIcon;
      return <IconComponent {...iconProps} />;
    };

    return (
      <StyledDialog
        open={open}
        onClose={handleClose}
        maxWidth={maxWidth}
        fullWidth={fullWidth}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        slotProps={{
          backdrop: {
            onClick: handleBackdropClick,
          },
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget && !submitting && onClose) {
            onClose(e, 'backdropClick');
          }
        }}
        {...rest}
        ref={ref}
      >
        <Box
          component="form"
          onSubmit={handleSubmit}
          noValidate
          sx={{
            display: 'flex',
            flexDirection: 'column',
            maxHeight: 'calc(100vh - 48px)',
            overflow: 'hidden',
          }}
        >
          <DialogTitle sx={{ px: 3, pt: 2.5, pb: 1.5, pr: 6.5 }}>
            <Stack direction="row" sx={{ alignItems: 'center' }} spacing={1.5}>
              {SubmitIcon && (
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 42,
                    height: 42,
                    borderRadius: `${radius.md}px`,
                    backgroundColor: colors.primary,
                    color: colors.primaryForeground,
                    flexShrink: 0,
                  }}
                >
                  {renderSubmitIcon({ fontSize: 'small' })}
                </Box>
              )}
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="h6" sx={uiStyles.cardTitle}>
                  {title}
                </Typography>
                {description && (
                  <Typography
                    variant="body2"
                    sx={{ color: colors.secondaryText, mt: 0.25 }}
                  >
                    {description}
                  </Typography>
                )}
              </Box>
            </Stack>
          </DialogTitle>

          <IconButton
            onClick={onClose}
            disabled={submitting}
            aria-label="Close"
            sx={{ position: 'absolute', top: 16, right: 16 }}
          >
            <CloseRounded fontSize="small" />
          </IconButton>

          <DialogContent
            sx={{ px: 3, py: 2, overflowX: 'hidden', overflowY: 'auto', flex: 1, minHeight: 0 }}
          >
            <Box sx={{ pt: 0.5 }}>
              {error && (
                <Alert severity="error" sx={{ mb: 2, borderRadius: '10px' }}>
                  {error}
                </Alert>
              )}
              {children}
            </Box>
          </DialogContent>

          {actions !== null && actions !== false && (
            <DialogActions sx={{ px: 3, pb: 2.5, pt: 1.5, gap: 1 }}>
              {actions !== undefined ? (
                actions
              ) : hideSubmit ? (
                <AppButton onClick={onClose} disabled={submitting} variant="secondary">
                  {closeLabel || 'Close'}
                </AppButton>
              ) : (
                <>
                  {!hideCancel && (
                    <AppButton onClick={onClose} disabled={submitting} variant="secondary">
                      {cancelLabel}
                    </AppButton>
                  )}
                  <AppButton
                    type="submit"
                    variant="primary"
                    loading={submitting}
                    disabled={disableSubmit}
                    startIcon={renderSubmitIcon()}
                  >
                    {submitting ? submittingLabel : submitLabel}
                  </AppButton>
                </>
              )}
            </DialogActions>
          )}
        </Box>
      </StyledDialog>
    );
  }
);

Modal.displayName = 'Modal';

export const AppModal = Modal;
export { Modal };
export default AppModal;

export { StyledDialog, StyledPanel } from './styled';
