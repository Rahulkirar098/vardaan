import { Link as RouterLink } from 'react-router-dom';
import {
  AppBar,
  Box,
  Grid,
  Paper,
  Stack,
  Toolbar,
} from '@mui/material';
import {
  AppButton,
  AppContainer,
  AppDivider,
  AppText,
} from '../../common';
import { useAppSelector } from '../../../redux';
import { routes } from '../../../navigation/routes';
import { colors } from '../../../theme/tokens';
import { publicInfoStyles as sx } from './styles';

const HEADER_LINKS = [
  { label: 'About Us', to: routes.public.about },
  { label: 'Privacy Policy', to: routes.public.privacy },
  { label: 'Terms & Policies', to: routes.public.terms },
  { label: 'Delete Account', to: routes.public.deleteAccount },
];

export function PublicInfoPage({
  heroIcon: HeroIcon,
  title,
  subtitle,
  intro,
  highlights = [],
  sections = [],
  cta = null,
  activePath = '',
}) {
  const isAuthenticated = useAppSelector((state) =>
    Boolean(state.auth?.isAuthenticated),
  );
  const homePath = isAuthenticated ? routes.main.overview : routes.public.landing;

  return (
    <Box sx={sx.root}>
      <AppBar position="sticky" elevation={0} sx={sx.appBar}>
        <AppContainer maxWidth="lg">
          <Toolbar disableGutters sx={sx.toolbar}>
            <Box component={RouterLink} to={homePath} sx={sx.brandLink}>
              <Box sx={sx.brandBadge}>V</Box>
              <Box>
                <AppText sx={sx.brandTitle}>VARDAAN</AppText>
                <AppText sx={sx.brandSubtitle}>
                  Hospital Workforce Platform
                </AppText>
              </Box>
            </Box>

            <Box sx={sx.navActions}>
              <AppButton component={RouterLink} to={homePath} variant="text" size="small">
                {isAuthenticated ? 'Dashboard' : 'Home'}
              </AppButton>
              {HEADER_LINKS.filter((link) => link.to !== activePath).map((link) => (
                <AppButton
                  key={link.to}
                  component={RouterLink}
                  to={link.to}
                  variant="text"
                  size="small"
                >
                  {link.label}
                </AppButton>
              ))}
              {!isAuthenticated && (
                <AppButton
                  component={RouterLink}
                  to={routes.authentication.login}
                  variant="outlined"
                  size="small"
                >
                  Sign In
                </AppButton>
              )}
            </Box>
          </Toolbar>
        </AppContainer>
      </AppBar>

      <AppContainer maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        <Stack spacing={3.5}>
          <Paper variant="outlined" sx={sx.heroPaper}>
            <Stack spacing={2}>
              <Stack direction="row" spacing={1.5} alignItems="center">
                {HeroIcon && (
                  <Box sx={sx.heroIconBox}>
                    <HeroIcon />
                  </Box>
                )}
                <Box>
                  <AppText variant="h4" sx={sx.heroTitle}>
                    {title}
                  </AppText>
                  <AppText variant="body2" sx={{ color: colors.secondaryText }}>
                    {subtitle}
                  </AppText>
                </Box>
              </Stack>

              <AppText variant="body1" sx={sx.introText}>
                {intro}
              </AppText>

              {highlights.length > 0 && (
                <Box sx={sx.highlightsGrid}>
                  {highlights.map((item) => (
                    <Box key={item.label} sx={sx.highlightTile}>
                      <AppText variant="caption" sx={{ color: colors.secondaryText }}>
                        {item.label}
                      </AppText>
                      <AppText
                        variant="subtitle1"
                        sx={{ fontWeight: 700, color: colors.foreground }}
                      >
                        {item.value}
                      </AppText>
                    </Box>
                  ))}
                </Box>
              )}
            </Stack>
          </Paper>

          <Grid container spacing={2.5}>
            {sections.map((section) => {
              const IconComponent = section.icon;
              return (
                <Grid key={section.title} size={{ xs: 12 }}>
                  <Paper variant="outlined" sx={sx.sectionPaper}>
                    <Stack spacing={1.5}>
                      <Stack direction="row" spacing={1.25} alignItems="center">
                        {IconComponent && (
                          <Box sx={sx.sectionIconBox}>
                            <IconComponent fontSize="small" />
                          </Box>
                        )}
                        <AppText variant="h6" sx={sx.sectionTitle}>
                          {section.title}
                        </AppText>
                      </Stack>

                      {(section.paragraphs || []).map((p) => (
                        <AppText key={p} variant="body2" sx={sx.bodyText}>
                          {p}
                        </AppText>
                      ))}

                      {section.bullets && section.bullets.length > 0 && (
                        <Stack component="ul" spacing={1} sx={sx.bulletList}>
                          {section.bullets.map((bullet) => (
                            <AppText
                              key={bullet}
                              component="li"
                              variant="body2"
                              sx={sx.bodyText}
                            >
                              {bullet}
                            </AppText>
                          ))}
                        </Stack>
                      )}
                    </Stack>
                  </Paper>
                </Grid>
              );
            })}
          </Grid>

          {cta && (
            <Paper variant="outlined" sx={sx.ctaPaper}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                justifyContent="space-between"
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                spacing={2}
              >
                <Box>
                  <AppText
                    variant="subtitle1"
                    sx={{ fontWeight: 700, color: colors.foreground }}
                  >
                    {cta.title}
                  </AppText>
                  <AppText variant="body2" sx={{ color: colors.secondaryText }}>
                    {cta.description}
                  </AppText>
                </Box>
                <AppButton
                  component={RouterLink}
                  to={cta.to}
                  variant="primary"
                  startIcon={cta.icon}
                >
                  {cta.label}
                </AppButton>
              </Stack>
            </Paper>
          )}

          <AppDivider />

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            spacing={1.5}
          >
            <AppText variant="caption" sx={{ color: colors.secondaryText }}>
              © {new Date().getFullYear()} VARDAAN. All rights reserved.
            </AppText>
            <Box sx={sx.footerLinks}>
              {HEADER_LINKS.filter((link) => link.to !== activePath).map((link) => (
                <RouterLink key={link.to} to={link.to} style={sx.footerLink}>
                  {link.label}
                </RouterLink>
              ))}
              <RouterLink
                to={isAuthenticated ? routes.main.overview : routes.authentication.login}
                style={sx.footerLink}
              >
                {isAuthenticated ? 'Dashboard' : 'Sign In'}
              </RouterLink>
            </Box>
          </Stack>
        </Stack>
      </AppContainer>
    </Box>
  );
}

export default PublicInfoPage;
