import { StyledContainer } from './styles';

export const AppContainer = ({ children, sx = {}, ...props }) => (
  <StyledContainer sx={sx} {...props}>
    {children}
  </StyledContainer>
);

export default AppContainer;
