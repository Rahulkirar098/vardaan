import { Search } from '@mui/icons-material';
import { AppInput } from '../AppInput';
import searchInputStyles from './styles';

export const AppSearchInput = ({
  placeholder = 'Search...',
  startIcon = Search,
  sx = {},
  ...props
}) => (
  <AppInput
    type="search"
    placeholder={placeholder}
    startIcon={startIcon}
    sx={{ ...searchInputStyles.root, ...sx }}
    {...props}
  />
);

export default AppSearchInput;
