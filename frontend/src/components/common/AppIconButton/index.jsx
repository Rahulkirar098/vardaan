import { StyledIconButton } from './styles';

export const AppIconButton = ({ children, sx = {}, ...props }) => (
  <StyledIconButton sx={sx} {...props}>
    {children}
  </StyledIconButton>
);

export default AppIconButton;
