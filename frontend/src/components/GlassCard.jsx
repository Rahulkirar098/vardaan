import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box';

const GlassCard = styled(Box)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
  boxShadow: '0 2px 6px rgba(15,23,42,0.03)',
  borderRadius: '16px',
  transition: 'box-shadow 180ms ease, background-color 180ms ease',
}));

export default GlassCard;