import { Box, Grid, Stack, Typography } from '@mui/material';
import {
  DeleteOutlineRounded,
  EditOutlined,
  PublishRounded,
  ShareOutlined,
  VisibilityOutlined,
} from '@mui/icons-material';
import { AppButton } from '../../../../components/common';
import EmptyState from '../../../../components/EmptyState';
import GlassCard from '../../../../components/GlassCard';
import StatusBadge from '../../../../components/StatusBadge';
import { colors } from '../../../../theme/tokens';
import { formatDate } from '../../../../utils/dateUtils';
import { rosterStyles as sx } from '../style';

export function DraftsTab({
  draftsList,
  canManage,
  onOpenNewRoster,
  onOpenMatrix,
  onOpenEditRoster,
  onDeleteDraft,
  onShareRoster,
  onPublishRoster,
}) {
  if (draftsList.length === 0) {
    return (
      <GlassCard sx={sx.emptyCard}>
        <EmptyState
          icon={EditOutlined}
          title={canManage ? 'No Active Draft Rosters' : 'No Drafts Shared With You'}
          description={
            canManage
              ? 'Create a new hospital duty roster draft.'
              : 'Draft rosters shared with you for review will appear here.'
          }
          actionLabel={canManage ? 'Create Roster' : undefined}
          onAction={canManage ? onOpenNewRoster : undefined}
        />
      </GlassCard>
    );
  }

  return (
    <Grid container spacing={2.5}>
      {draftsList.map((r) => (
        <Grid xs={12} md={6} lg={4} key={r._id}>
          <GlassCard sx={sx.rosterCard}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="flex-start"
              mb={2}
            >
              <Box sx={{ minWidth: 0, pr: 1 }}>
                <Typography variant="h6" sx={sx.cardTitle} noWrap>
                  {r.title}
                </Typography>
                <Typography variant="caption" sx={{ color: colors.secondaryText }}>
                  Period: {formatDate(r.startDate)} to {formatDate(r.endDate)}
                </Typography>
              </Box>
              <StatusBadge status={r.status} />
            </Stack>

            <Typography variant="body2" sx={{ color: colors.secondaryText, mb: 2 }}>
              Assigned Entries: <strong>{r.assignments?.length || 0}</strong> •
              Shared Reviewers: <strong>{r.sharedWith?.length || 0}</strong>
            </Typography>

            <Stack spacing={1} sx={{ mt: 'auto' }}>
              <AppButton
                variant="primary"
                startIcon={canManage ? <EditOutlined /> : <VisibilityOutlined />}
                onClick={() => onOpenMatrix(r._id)}
                fullWidth
              >
                {canManage ? 'Open Draft Matrix' : 'Review Draft Matrix'}
              </AppButton>

              {canManage && (
                <>
                  <Stack direction="row" spacing={1}>
                    <AppButton
                      variant="outlined"
                      size="small"
                      startIcon={<EditOutlined />}
                      onClick={() => onOpenEditRoster(r)}
                      fullWidth
                    >
                      Edit
                    </AppButton>
                    <AppButton
                      variant="outlined"
                      color="danger"
                      size="small"
                      startIcon={<DeleteOutlineRounded />}
                      onClick={() => onDeleteDraft(r)}
                      fullWidth
                    >
                      Delete
                    </AppButton>
                  </Stack>

                  <Stack direction="row" spacing={1}>
                    <AppButton
                      variant="outlined"
                      size="small"
                      startIcon={<ShareOutlined />}
                      onClick={() => onShareRoster(r)}
                      fullWidth
                    >
                      Share
                    </AppButton>
                    <AppButton
                      variant="primary"
                      size="small"
                      startIcon={<PublishRounded />}
                      onClick={() => onPublishRoster(r._id)}
                      fullWidth
                    >
                      Publish
                    </AppButton>
                  </Stack>
                </>
              )}
            </Stack>
          </GlassCard>
        </Grid>
      ))}
    </Grid>
  );
}
