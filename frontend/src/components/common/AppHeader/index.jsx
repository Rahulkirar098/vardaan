import { Box, Stack, Typography } from '@mui/material';
import {
  headerStyles,
  StyledHeaderDescription,
  StyledHeaderTitle,
} from './styles';

export const PageHeader = ({
  title,
  description,
  subtitle,
  actions,
  action,
  breadcrumb,
  sx = {},
  ...props
}) => {
  const headerActions = actions || action;
  const descText = description || subtitle;

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={2}
      sx={{ ...headerStyles.root, ...sx }}
      {...props}
    >
      <Box sx={headerStyles.titleBlock}>
        {breadcrumb && (
          <Typography variant="caption" sx={headerStyles.breadcrumb}>
            {breadcrumb}
          </Typography>
        )}

        <StyledHeaderTitle component="h1">
          {title}
        </StyledHeaderTitle>

        {descText && (
          <StyledHeaderDescription>
            {descText}
          </StyledHeaderDescription>
        )}
      </Box>

      {headerActions && (
        <Stack direction="row" spacing={1.5} sx={headerStyles.actions}>
          {headerActions}
        </Stack>
      )}
    </Stack>
  );
};

export const AppHeader = PageHeader;
export default PageHeader;
