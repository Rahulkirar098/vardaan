import { Alert } from '@mui/material';
import { AppButton } from './common';

const ErrorState = ({ message = 'Something went wrong.', onRetry, sx = {} }) => (
  <Alert
    severity="error"
    sx={{ borderRadius: '10px', ...sx }}
    action={
      onRetry ? (
        <AppButton variant="text" size="small" onClick={onRetry}>
          Retry
        </AppButton>
      ) : undefined
    }
  >
    {message}
  </Alert>
);

export default ErrorState;
