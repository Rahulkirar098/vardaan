import { Alert } from '@mui/material';
import { radius } from '../../../theme';
import { AppButton } from '../AppButton';

export const AppErrorState = ({ message = 'Something went wrong.', onRetry, sx = {} }) => (
  <Alert
    severity="error"
    sx={{ borderRadius: `${radius.md}px`, ...sx }}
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

export const ErrorState = AppErrorState;
export default AppErrorState;
