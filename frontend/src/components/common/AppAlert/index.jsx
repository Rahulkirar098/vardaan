import { StyledAlert } from './styles';

export const AppAlert = ({ children, sx = {}, ...props }) => (
  <StyledAlert sx={sx} {...props}>
    {children}
  </StyledAlert>
);

export default AppAlert;
