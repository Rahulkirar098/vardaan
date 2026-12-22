import { styled } from '@mui/material/styles';
import { Typography } from '@mui/material';
import { fontWeight, typography } from '../../../theme';

export const StyledText = styled(Typography)(() => ({}));

export const VARIANT_STYLE_MAP = {
  display: typography.display,
  h1: typography.h1,
  h2: typography.h2,
  h3: typography.h3,
  body: typography.body,
  bodySmall: typography.bodySmall,
  caption: typography.caption,
};

export const WEIGHT_MAP = {
  regular: fontWeight.regular,
  medium: fontWeight.medium,
  semibold: fontWeight.semiBold,
  semiBold: fontWeight.semiBold,
  bold: fontWeight.bold,
};

export default StyledText;
