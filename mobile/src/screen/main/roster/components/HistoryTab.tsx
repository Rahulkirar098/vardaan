import React from 'react';
import { View } from 'react-native';
import { Copy, Eye, History, RotateCcw } from 'lucide-react-native';
import {
  AppBadge,
  AppButton,
  AppCard,
  AppEmptyState,
  AppIcon,
  AppSearchInput,
  AppSelect,
  AppText,
} from '../../../../components/common';
import type { RosterRecord } from '../../../../services/api';
import { colors } from '../../../../theme';
import { formatDisplayDate } from '../../../../utils';
import styles from '../styles';
import {
  buildRosterYearOptions,
  filterRostersByQueryAndPeriod,
  getRosterBadgeVariant,
  getRosterDateKey,
  ROSTER_MONTH_OPTIONS,
} from './RosterHelpers';

export interface HistoryTabProps {
  historyRosters: readonly RosterRecord[];
  canManage?: boolean;
  onOpenRoster: (rosterId: string) => void;
  onCloneRoster?: (roster: RosterRecord) => void;
}

export function HistoryTab({
  historyRosters,
  canManage = false,
  onOpenRoster,
  onCloneRoster,
}: HistoryTabProps) {
  const [search, setSearch] = React.useState('');
  const [monthFilter, setMonthFilter] = React.useState('');
  const [yearFilter, setYearFilter] = React.useState('');

  const yearOptions = React.useMemo(
    () => buildRosterYearOptions(yearFilter),
    [yearFilter],
  );

  const filteredRosters = React.useMemo(
    () =>
      filterRostersByQueryAndPeriod(historyRosters, {
        search,
        month: monthFilter,
        year: yearFilter,
      }),
    [historyRosters, search, monthFilter, yearFilter],
  );

  const hasFilters = Boolean(search.trim() || monthFilter || yearFilter);

  return (
    <View style={styles.sectionBody}>
      <View style={styles.flexText}>
        <AppText variant="h3" weight="bold">
          Historical Rosters Archive
        </AppText>
        <AppText variant="caption" color="textSecondary">
          Read-only archive of completed or superseded duty rosters.
        </AppText>
      </View>

      {historyRosters.length > 0 ? (
        <AppCard style={[styles.cardSurface, styles.sectionBody]}>
          <AppSearchInput
            debounceMs={200}
            onChangeText={setSearch}
            onClear={() => setSearch('')}
            placeholder="Search historical rosters by title..."
            testID="roster-history-search"
            value={search}
          />
          <View style={styles.rowBetweenWrap}>
            <View style={styles.flexText}>
              <AppSelect
                label="Month"
                onChange={val => {
                  const next = val ?? '';
                  setMonthFilter(next);
                  if (next && !yearFilter) {
                    setYearFilter(String(new Date().getFullYear()));
                  }
                }}
                options={ROSTER_MONTH_OPTIONS}
                testID="roster-history-month-filter"
                value={monthFilter}
              />
            </View>
            <View style={styles.flexText}>
              <AppSelect
                label="Year"
                onChange={val => {
                  const next = val ?? '';
                  setYearFilter(next);
                  if (!next) setMonthFilter('');
                }}
                options={yearOptions}
                testID="roster-history-year-filter"
                value={yearFilter}
              />
            </View>
            {hasFilters ? (
              <AppButton
                leftIcon={
                  <AppIcon color={colors.primary} icon={RotateCcw} size="sm" />
                }
                onPress={() => {
                  setSearch('');
                  setMonthFilter('');
                  setYearFilter('');
                }}
                size="small"
                testID="roster-history-clear-filters"
                title="Clear"
                variant="outline"
              />
            ) : null}
          </View>
        </AppCard>
      ) : null}

      {filteredRosters.length === 0 ? (
        <AppEmptyState
          actionLabel={hasFilters ? 'Clear Filters' : undefined}
          description={
            hasFilters
              ? 'No historical rosters match your search or period filter.'
              : 'Past and archived duty rosters will appear here automatically.'
          }
          icon={
            <AppIcon icon={History} size="xl" color={colors.textSecondary} />
          }
          onAction={
            hasFilters
              ? () => {
                  setSearch('');
                  setMonthFilter('');
                  setYearFilter('');
                }
              : undefined
          }
          testID="roster-history-empty"
          title={
            hasFilters ? 'No Matching Historical Rosters' : 'No Historical Rosters'
          }
        />
      ) : (
        <View style={styles.listStack}>
          {filteredRosters.map(roster => {
            const period = `${formatDisplayDate(getRosterDateKey(roster.startDate))} – ${formatDisplayDate(getRosterDateKey(roster.endDate))}`;
            return (
              <AppCard
                key={roster._id}
                style={[styles.cardSurface, styles.sectionBody]}
                testID={`roster-history-card-${roster._id}`}
              >
                <View style={styles.rowBetweenWrap}>
                  <View style={styles.flexText}>
                    <AppText variant="body" weight="bold">
                      {roster.title}
                    </AppText>
                    <AppText variant="caption" color="textSecondary">
                      {period}
                    </AppText>
                  </View>
                  <AppBadge
                    label="Historical"
                    variant={getRosterBadgeVariant('ARCHIVED')}
                  />
                </View>

                <View style={[styles.rowBetweenWrap, styles.dividerRow]}>
                  <AppText variant="caption" color="textSecondary">
                    {roster.columns?.length ?? 0} shifts •{' '}
                    {roster.dutyAreas?.length ?? 0} duty areas
                    {typeof roster.assignmentCount === 'number'
                      ? ` • ${roster.assignmentCount} entries`
                      : ''}
                  </AppText>
                  <View style={styles.actionRow}>
                    {canManage && onCloneRoster ? (
                      <AppButton
                        title="Clone"
                        variant="outline"
                        size="small"
                        leftIcon={
                          <AppIcon icon={Copy} size="sm" color={colors.primary} />
                        }
                        onPress={() => onCloneRoster(roster)}
                        testID={`history-clone-${roster._id}`}
                      />
                    ) : null}
                    <AppButton
                      title="View Matrix"
                      variant="outline"
                      size="small"
                      leftIcon={
                        <AppIcon icon={Eye} size="sm" color={colors.primary} />
                      }
                      onPress={() => onOpenRoster(roster._id)}
                      testID={`history-view-${roster._id}`}
                    />
                  </View>
                </View>
              </AppCard>
            );
          })}
        </View>
      )}
    </View>
  );
}
