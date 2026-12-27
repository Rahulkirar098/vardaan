import {
  AppBar,
  Box,
  Stack,
  Toolbar,
} from '@mui/material';
import { MenuRounded } from '@mui/icons-material';
import { useLocation } from 'react-router-dom';
import { getRoleDisplayName, PAGE_META } from '../../navigation/menuConfig';
import { colors } from '../../theme/colors';
import { AppIconButton, AppText, InitialsAvatar } from '../../components/common';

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
        position: 'relative',
        zIndex: 2,
        height: NAVBAR_HEIGHT,
        flexShrink: 0,
        borderRadius: 0,
        backgroundColor: colors.glass.surfaceStrong,
        backgroundImage: colors.glass.surfaceGradient,
        backdropFilter: 'blur(28px) saturate(200%)',
        WebkitBackdropFilter: 'blur(28px) saturate(200%)',
        borderBottom: `1px solid ${colors.glass.hairline}`,
        boxShadow: '0 2px 16px -6px rgba(15, 23, 42, 0.06), inset 0 -1px 0 rgba(255, 255, 255, 0.72)',
      }}
    >
      <Toolbar sx={{ minHeight: `${NAVBAR_HEIGHT}px !important`, px: { xs: 2, md: 4 } }}>
        <Stack direction="row" sx={{ flexGrow: 1, minWidth: 0, alignItems: 'center' }} spacing={1.5}>
          {showMenu && (
            <AppIconButton edge="start" onClick={onMenuClick} aria-label="Open navigation">
              <MenuRounded />
            </AppIconButton>
          )}

          <Box sx={{ minWidth: 0 }}>
            {resolvedBreadcrumb && (
              <AppText
                variant="caption"
                noWrap
                sx={{ display: 'block', color: 'text.secondary', lineHeight: 1.2, fontWeight: 500 }}
              >
                {resolvedBreadcrumb}
              </AppText>
            )}
            <AppText noWrap sx={{ fontWeight: 700, fontSize: 16, lineHeight: 1.3, letterSpacing: '-0.01em' }}>
              {resolvedTitle}
            </AppText>
          </Box>
        </Stack>

        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', flexShrink: 0, minWidth: 0 }}>
          <Box sx={{ textAlign: 'right', minWidth: 0, display: { xs: 'none', sm: 'block' } }}>
            <AppText variant="body2" sx={{ fontWeight: 700, lineHeight: 1.3 }} noWrap>
              {userName}
            </AppText>
            <AppText variant="caption" color="text.secondary" noWrap sx={{ lineHeight: 1.3, display: 'block' }}>
              {displaySubtitle}
            </AppText>
          </Box>
          <InitialsAvatar name={userName} size={36} />
        </Stack>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;