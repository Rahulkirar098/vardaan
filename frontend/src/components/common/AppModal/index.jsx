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
import { modalStyles, StyledDialog, StyledPanel } from './styles';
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
            sx={modalStyles.form}
          >
            <DialogTitle sx={modalStyles.title}>
              <Stack direction="row" sx={{ alignItems: 'center' }} spacing={1.5}>
                {SubmitIcon && (
                  <Box sx={modalStyles.iconBox}>
                    {renderSubmitIcon({ fontSize: 'small' })}
                  </Box>
                )}
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="h6" sx={uiStyles.cardTitle}>
                    {title}
                  </Typography>
                  {description && (
                    <Typography variant="body2" sx={modalStyles.description}>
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
              sx={modalStyles.closeButton}
            >
              <CloseRounded fontSize="small" />
            </IconButton>

            <DialogContent sx={modalStyles.content}>
              <Box sx={{ pt: 0.5 }}>
                {error && (
                  <Alert severity="error" sx={modalStyles.errorAlert}>
                    {error}
                  </Alert>
                )}
                {children}
              </Box>
            </DialogContent>

            {actions !== null && actions !== false && (
              <DialogActions sx={modalStyles.actions}>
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

export { StyledDialog, StyledPanel };
