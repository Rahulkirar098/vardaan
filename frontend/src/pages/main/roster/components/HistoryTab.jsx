import { useMemo, useState } from 'react';
import {
  Box,
  Chip,
  Grid,
  Stack,
} from '@mui/material';
import {
  ContentCopyRounded,
  EventNoteRounded,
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
} from '../../../../components/common';

export function HistoryTab({
  historyRosters,
  canManage,
  onViewRoster,
  onOpenCloneRoster,
}) {
  const [search, setSearch] = useState('');
  const [monthFilter, setMonthFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');

  const yearOptions = useMemo(
    () => buildRosterYearOptions(yearFilter),
    [yearFilter],
  );

  const filteredRosters = useMemo(
    () =>
      filterRostersByQueryAndPeriod(historyRosters, {
        search,
        month: monthFilter,
        year: yearFilter,
      }),
    [historyRosters, search, monthFilter, yearFilter],
  );

  const hasFilters = Boolean(search.trim() || monthFilter !== '' || yearFilter !== '');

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
          placeholder="Search historical rosters by title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ width: { xs: '100%', sm: 260 } }}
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

      {filteredRosters.length === 0 ? (
        <GlassCard sx={sx.emptyCard}>
          <EmptyState
            icon={EventNoteRounded}
            title="No Matching Historical Rosters"
            description="Try adjusting your title search or month/year filter."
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
          {filteredRosters.map((hr) => (
            <Grid size={{ xs: 12, md: 6, lg: 4 }} key={hr._id}>
              <GlassCard sx={sx.rosterCard}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="flex-start"
                  mb={2}
                >
                  <Box sx={{ minWidth: 0, pr: 1 }}>
                    <AppText variant="h6" sx={sx.cardTitle} noWrap>
                      {hr.title}
                    </AppText>
                    <AppText variant="caption" sx={{ color: colors.secondaryText }}>
                      Period: {formatDate(hr.startDate)} to {formatDate(hr.endDate)}
                    </AppText>
                  </Box>
                  <Chip label="Historical" size="small" variant="outlined" />
                </Stack>

                <AppText variant="body2" sx={{ color: colors.secondaryText, mb: 2 }}>
                  Published:{' '}
                  <strong>
                    {hr.publishedAt ? formatDate(hr.publishedAt) : 'Previous Period'}
                  </strong>
                  {typeof hr.assignmentCount === 'number' && (
                    <>
                      {' '}
                      • Entries: <strong>{hr.assignmentCount}</strong>
                    </>
                  )}
                </AppText>

                <Stack direction="row" spacing={1} sx={{ mt: 'auto' }}>
                  <AppButton
                    variant="primary"
                    startIcon={<VisibilityOutlined />}
                    onClick={() => onViewRoster(hr._id)}
                    fullWidth
                  >
                    View
                  </AppButton>
                  {canManage && onOpenCloneRoster && (
                    <AppButton
                      variant="outlined"
                      startIcon={<ContentCopyRounded />}
                      onClick={() => onOpenCloneRoster(hr)}
                      fullWidth
                    >
                      Clone
                    </AppButton>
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
