import { Box, Stack } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { AppText, StyledPanel } from '../../../../components/common';
import { overviewStyles as sx } from '../styles';

const OverviewSectionCard = ({ title, subtitle, value, valueLabel, icon: Icon, action }) => {
  const theme = useTheme();

  return (
    <StyledPanel sx={sx.panelCard}>
      <Stack spacing={2} sx={sx.cardStack}>
        <Box>
          <Stack direction="row" sx={sx.headerRow}>
            <AppText sx={sx.sectionTitle(theme)}>{title}</AppText>
            {Icon && <Icon sx={sx.sectionIcon(theme)} />}
          </Stack>
          {subtitle && <AppText sx={sx.sectionSubtitle(theme)}>{subtitle}</AppText>}
        </Box>

        <Box sx={sx.sectionValueBox}>
          <AppText sx={sx.sectionValue(theme)}>{value}</AppText>
          {valueLabel && <AppText sx={sx.sectionValueLabel(theme)}>{valueLabel}</AppText>}
        </Box>

        <Box pt={0.5}>{action}</Box>
      </Stack>
    </StyledPanel>
  );
};

export default OverviewSectionCard;
