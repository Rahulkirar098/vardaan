import React from 'react';
import { Snackbar, Alert, IconButton } from '@mui/material';
import {
  CloseRounded as CloseIcon,
  CheckCircleOutlineRounded as CheckCircleOutlineIcon,
  ErrorOutlineRounded as ErrorOutlineIcon,
  WarningAmberRounded as WarningAmberIcon,
  InfoOutlined as InfoOutlinedIcon,
} from '@mui/icons-material';
import { getSeverityColors, toastStyles } from './styles';

const getSeverityIcon = (severity) => {
  switch (severity) {
    case 'success':
      return <CheckCircleOutlineIcon fontSize="small" />;
    case 'error':
      return <ErrorOutlineIcon fontSize="small" />;
    case 'warning':
      return <WarningAmberIcon fontSize="small" />;
    case 'info':
    default:
      return <InfoOutlinedIcon fontSize="small" />;
  }
};

export const AppSnackbar = ({ open, message, severity = 'info', duration = 4000, onClose }) => {
  const severityColors = getSeverityColors(severity);

  return (
    <Snackbar
      open={open}
      autoHideDuration={duration}
      onClose={onClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      sx={toastStyles.snackbar}
    >
      <Alert
        severity={severity}
        icon={getSeverityIcon(severity)}
        action={
          <IconButton
            size="small"
            aria-label="close notification"
            color="inherit"
            onClick={onClose}
            sx={toastStyles.closeButton}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        }
        sx={toastStyles.alert(severityColors)}
      >
        {message}
      </Alert>
    </Snackbar>
  );
};

export const AppToast = AppSnackbar;
export default AppSnackbar;
