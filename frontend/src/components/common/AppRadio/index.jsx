import { StyledRadio, StyledRadioGroup } from './styles';

export const AppRadio = ({ sx = {}, ...props }) => (
  <StyledRadio sx={sx} {...props} />
);

export const AppRadioGroup = ({ children, sx = {}, ...props }) => (
  <StyledRadioGroup sx={sx} {...props}>
    {children}
  </StyledRadioGroup>
);

export default AppRadio;
