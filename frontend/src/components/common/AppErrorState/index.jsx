import { AppAlert } from '../AppAlert';
import { AppButton } from '../AppButton';
import errorStateStyles from './styles';

export const AppErrorState = ({ message = 'Something went wrong.', onRetry, sx = {} }) => (
  <AppAlert
    severity="error"
    sx={{ ...errorStateStyles.alert, ...sx }}
    action={
      onRetry ? (
        <AppButton variant="text" size="small" onClick={onRetry}>
          Retry
        </AppButton>
      ) : undefined
    }
  >
    {message}
  </AppAlert>
);

export const ErrorState = AppErrorState;
export default AppErrorState;
