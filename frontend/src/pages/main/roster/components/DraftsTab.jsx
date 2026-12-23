import { useMemo, useState } from 'react';
import { Box, Grid, Stack } from '@mui/material';
import {
  ContentCopyRounded,
  DeleteOutlineRounded,
  EditOutlined,
  PublishRounded,
  ShareOutlined,
  VisibilityOutlined,
} from '@mui/icons-material';

import { colors } from '../../../../theme/tokens';
import { formatDate } from '../../../../utils/date';
import { rosterStyles as sx } from '../styles';
import {
  buildRosterYearOptions,
  filterRostersByQueryAndPeriod,
  ROSTER_MONTH_OPTIONS,
} from './RosterHelpers';
import {
  AppButton,
  AppSearchInput,
  AppSelect,
  AppText,
  EmptyState,
  GlassCard,
  StatusBadge,
} from '../../../../components/common';

export function DraftsTab({
  draftsList,
  canManage,
  onOpenNewRoster,
  onOpenMatrix,
  onOpenEditRoster,
  onOpenCloneRoster,
  onDeleteDraft,
  onShareRoster,
  onPublishRoster,
}) {
  const [search, setSearch] = useState('');
  const [monthFilter, setMonthFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');

  const yearOptions = useMemo(
    () => buildRosterYearOptions(yearFilter),
    [yearFilter],
  );

  const filteredDrafts = useMemo(
    () =>
      filterRostersByQueryAndPeriod(draftsList, {
        search,
        month: monthFilter,
        year: yearFilter,
      }),
    [draftsList, search, monthFilter, yearFilter],
  );

  const hasFilters = Boolean(search.trim() || monthFilter !== '' || yearFilter !== '');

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
    <Box>
      <Stack
        direction="row"
        spacing={1.25}
        alignItems="center"
        flexWrap="wrap"
        useFlexGap
        sx={{ mb: 2.5 }}
      >
        <AppSearchInput
          size="small"
          placeholder="Search drafts by title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ width: { xs: '100%', sm: 240 } }}
        />
        <AppSelect
          size="small"
          value={monthFilter}
          options={ROSTER_MONTH_OPTIONS}
          onChange={(e) => {
            const val = e.target.value;
            const nextMonth = val === '' ? '' : Number(val);
            setMonthFilter(nextMonth);
            if (nextMonth !== '' && yearFilter === '') {
              setYearFilter(new Date().getFullYear());
            }
          }}
          sx={{ width: { xs: '48%', sm: 145 } }}
        />
        <AppSelect
          size="small"
          value={yearFilter}
          options={yearOptions}
          onChange={(e) => {
            const val = e.target.value;
            const nextYear = val === '' ? '' : Number(val);
            setYearFilter(nextYear);
            if (nextYear === '') {
              setMonthFilter('');
            }
          }}
          sx={{ width: { xs: '48%', sm: 115 } }}
        />
        {hasFilters ? (
          <AppButton
            variant="outlined"
            size="small"
            onClick={() => {
              setSearch('');
              setMonthFilter('');
              setYearFilter('');
            }}
          >
            Clear
          </AppButton>
        ) : null}
      </Stack>

      {filteredDrafts.length === 0 ? (
        <GlassCard sx={sx.emptyCard}>
          <EmptyState
            icon={EditOutlined}
            title="No Matching Draft Rosters"
            description="No draft rosters match your search or period filter."
            actionLabel="Clear Filters"
            onAction={() => {
              setSearch('');
              setMonthFilter('');
              setYearFilter('');
            }}
          />
        </GlassCard>
      ) : (
        <Grid container spacing={2.5}>
          {filteredDrafts.map((r) => (
            <Grid size={{ xs: 12, md: 6, lg: 4 }} key={r._id}>
              <GlassCard sx={sx.rosterCard}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="flex-start"
                  mb={2}
                >
                  <Box sx={{ minWidth: 0, pr: 1 }}>
                    <AppText variant="h6" sx={sx.cardTitle} noWrap>
                      {r.title}
                    </AppText>
                    <AppText variant="caption" sx={{ color: colors.secondaryText }}>
                      Period: {formatDate(r.startDate)} to {formatDate(r.endDate)}
                    </AppText>
                  </Box>
                  <StatusBadge status={r.status} />
                </Stack>

                <AppText variant="body2" sx={{ color: colors.secondaryText, mb: 2 }}>
                  Assigned Entries:{' '}
                  <strong>
                    {typeof r.assignmentCount === 'number'
                      ? r.assignmentCount
                      : r.assignments?.length || 0}
                  </strong>{' '}
                  • Shared Reviewers: <strong>{r.sharedWith?.length || 0}</strong>
                </AppText>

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
                          size="small"
                          startIcon={<ContentCopyRounded />}
                          onClick={() => onOpenCloneRoster?.(r)}
                          fullWidth
                        >
                          Clone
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
      )}
    </Box>
  );
}
