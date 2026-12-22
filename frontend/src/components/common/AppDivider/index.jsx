import { StyledDivider } from './styles';

export const AppDivider = ({ sx = {}, ...props }) => (
  <StyledDivider sx={sx} {...props} />
);

export default AppDivider;
