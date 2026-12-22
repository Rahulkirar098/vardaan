import { Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

export const StyledHeaderTitle = styled(Typography)(({ theme }) => ({
  fontSize: '1.875rem',
  fontWeight: 700,
  color: theme.palette.text.primary,
  letterSpacing: '-0.03em',
  lineHeight: 1.2,
  [theme.breakpoints.down('sm')]: {
    fontSize: '1.5rem',
  },
}));

export const StyledHeaderDescription = styled(Typography)(({ theme }) => ({
  marginTop: theme.spacing(1),
  fontSize: '0.875rem',
  color: theme.palette.text.secondary,
  lineHeight: 1.5,
  fontWeight: 400,
}));

export const headerStyles = {
  root: {
    alignItems: { xs: 'flex-start', sm: 'flex-start' },
    justifyContent: 'space-between',
    width: '100%',
    boxSizing: 'border-box',
  },
  titleBlock: { minWidth: 0, flex: 1 },
  breadcrumb: {
    display: 'block',
    mb: 0.75,
    color: 'text.secondary',
    fontWeight: 600,
    letterSpacing: '0.04em',
  },
  actions: {
    alignItems: 'center',
    flexWrap: 'wrap',
    flexShrink: 0,
    width: { xs: '100%', sm: 'auto' },
    pt: { xs: 0, sm: 0.25 },
  },
};

export default { StyledHeaderTitle, StyledHeaderDescription, headerStyles };
