import { Box, Chip, Grid, Stack, Typography } from '@mui/material';
import { EventNoteRounded, VisibilityOutlined } from '@mui/icons-material';
import { AppButton } from '../../../../components/common';
import { EmptyState } from '../../../../components/common';
import { GlassCard } from '../../../../components/common';
import { colors } from '../../../../theme/tokens';
import { formatDate } from '../../../../utils/dateUtils';
import { rosterStyles as sx } from '../style';

export function HistoryTab({ historyRosters, onViewRoster }) {
  if (historyRosters.length === 0) {
    return (
      <GlassCard sx={sx.emptyCard}>
        <EmptyState
          icon={EventNoteRounded}
          title="No Previous Rosters Available"
          description="There are no previously published historical rosters."
        />
      </GlassCard>
    );
  }

  return (
    <Grid container spacing={2.5}>
      {historyRosters.map((hr) => (
        <Grid xs={12} md={6} lg={4} key={hr._id}>
          <GlassCard sx={sx.rosterCard}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="flex-start"
              mb={2}
            >
              <Box sx={{ minWidth: 0, pr: 1 }}>
                <Typography variant="h6" sx={sx.cardTitle} noWrap>
                  {hr.title}
                </Typography>
                <Typography variant="caption" sx={{ color: colors.secondaryText }}>
                  Period: {formatDate(hr.startDate)} to {formatDate(hr.endDate)}
                </Typography>
              </Box>
              <Chip label="Historical" size="small" variant="outlined" />
            </Stack>

            <Typography variant="body2" sx={{ color: colors.secondaryText, mb: 2 }}>
              Published:{' '}
              <strong>
                {hr.publishedAt ? formatDate(hr.publishedAt) : 'Previous Period'}
              </strong>
            </Typography>

            <Stack spacing={1} sx={{ mt: 'auto' }}>
              <AppButton
                variant="primary"
                startIcon={<VisibilityOutlined />}
                onClick={() => onViewRoster(hr._id)}
                fullWidth
              >
                View
              </AppButton>
            </Stack>
          </GlassCard>
        </Grid>
      ))}
    </Grid>
  );
}
