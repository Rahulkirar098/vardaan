import { Box, Button, Container, Paper, Stack, Typography } from '@mui/material';
import HomeRounded from '@mui/icons-material/HomeRounded';
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded';
import ErrorOutlineRounded from '@mui/icons-material/ErrorOutlineRounded';
import { useNavigate } from 'react-router-dom';
import { colors, shadows } from '../../theme';

export default function NotFoundPage() {
  const navigate = useNavigate();

  const handleHomeClick = () => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    if (!token) {
      navigate('/');
    } else if (role === 'super_admin') {
      navigate('/super-admin/dashboard');
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: (t) => (t.palette.mode === 'dark' ? colors.primaryDark : colors.background),
        p: 3,
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={0}
          sx={{
            p: { xs: 4, sm: 6 },
            borderRadius: 4,
            textAlign: 'center',
            border: '1px solid',
            borderColor: 'divider',
            backdropFilter: 'blur(10px)',
            background: (t) =>
              t.palette.mode === 'dark'
                ? 'rgba(30, 41, 59, 0.7)'
                : colors.surface,
            boxShadow: shadows.lg,
          }}
        >
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: '24px',
              backgroundColor: (t) =>
                t.palette.mode === 'dark' ? 'rgba(214, 69, 69, 0.15)' : colors.errorLight,
              color: colors.error,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 3,
            }}
          >
            <ErrorOutlineRounded sx={{ fontSize: 48 }} />
          </Box>

          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: '4rem', sm: '5.5rem' },
              fontWeight: 700,
              lineHeight: 1,
              letterSpacing: '-0.04em',
              background: `linear-gradient(135deg, ${colors.primaryDark} 0%, ${colors.primaryBright} 100%)`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: (t) => (t.palette.mode === 'dark' ? colors.gradientTop : 'transparent'),
              mb: 1,
            }}
          >
            404
          </Typography>

          <Typography variant="h5" fontWeight={700} color="text.primary" gutterBottom>
            Page Not Found
          </Typography>

          <Typography color="text.secondary" variant="body1" sx={{ maxWidth: 420, mx: 'auto', mb: 4 }}>
            The page you are looking for doesn't exist, has been removed, or you don't have permission to access it.
          </Typography>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            justifyContent="center"
          >
            <Button
              variant="outlined"
              color="inherit"
              size="large"
              startIcon={<ArrowBackRounded />}
              onClick={() => navigate(-1)}
              sx={{ borderRadius: '10px', px: 3 }}
            >
              Go Back
            </Button>
            <Button
              variant="contained"
              color="primary"
              size="large"
              startIcon={<HomeRounded />}
              onClick={handleHomeClick}
              sx={{ borderRadius: '10px', px: 3 }}
            >
              {localStorage.getItem('token') ? 'Go to Dashboard' : 'Go to Home'}
            </Button>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}
