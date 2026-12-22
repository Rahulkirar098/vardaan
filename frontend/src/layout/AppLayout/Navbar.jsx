import { AppBar, Box, IconButton, Stack, Toolbar, Typography } from '@mui/material';
import { MenuRounded } from '@mui/icons-material';
import { useLocation } from 'react-router-dom';
import { getRoleDisplayName, PAGE_META } from '../../navigation/navigationConfig';
import { colors } from '../../theme/colors';
import { InitialsAvatar } from '../../components/common';

export const NAVBAR_HEIGHT = 64;

const getPageMeta = (pathname) =>
  PAGE_META.find((meta) => meta.test(pathname)) || { title: 'Vardaan', breadcrumb: '' };

const Navbar = ({ userName = 'User', userRole, userPosition, title, breadcrumb, showMenu = false, onMenuClick }) => {
  const { pathname } = useLocation();
  const routeMeta = getPageMeta(pathname);
  const resolvedTitle = title || routeMeta.title;
  const resolvedBreadcrumb = breadcrumb !== undefined ? breadcrumb : routeMeta.breadcrumb;

  const displaySubtitle = userPosition || getRoleDisplayName(userRole);

  return (
    <AppBar
      position="static"
      color="transparent"
      elevation={0}
      sx={{
        height: NAVBAR_HEIGHT,
        flexShrink: 0,
        backgroundColor: colors.surface,
        borderBottom: `1px solid ${colors.border}`,
      }}
    >
      <Toolbar sx={{ minHeight: `${NAVBAR_HEIGHT}px !important`, px: { xs: 2, md: 4 } }}>
        <Stack direction="row" sx={{ flexGrow: 1, minWidth: 0, alignItems: 'center' }} spacing={1.5}>
          {showMenu && (
            <IconButton edge="start" onClick={onMenuClick} aria-label="Open navigation">
              <MenuRounded />
            </IconButton>
          )}

          <Box sx={{ minWidth: 0 }}>
            {resolvedBreadcrumb && (
              <Typography
                variant="caption"
                noWrap
                sx={{ display: 'block', color: 'text.secondary', lineHeight: 1.2, fontWeight: 500 }}
              >
                {resolvedBreadcrumb}
              </Typography>
            )}
            <Typography noWrap sx={{ fontWeight: 700, fontSize: 16, lineHeight: 1.3, letterSpacing: '-0.01em' }}>
              {resolvedTitle}
            </Typography>
          </Box>
        </Stack>

        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', flexShrink: 0, minWidth: 0 }}>
          <Box sx={{ textAlign: 'right', minWidth: 0, display: { xs: 'none', sm: 'block' } }}>
            <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1.3 }} noWrap>
              {userName}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap sx={{ lineHeight: 1.3, display: 'block' }}>
              {displaySubtitle}
            </Typography>
          </Box>
          <InitialsAvatar name={userName} size={36} />
        </Stack>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;