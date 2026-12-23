import React from 'react';
import { View } from 'react-native';
import {
  CalendarClock,
  Copy,
  Edit3,
  Eye,
  RotateCcw,
  Send,
  Share2,
  Trash2,
} from 'lucide-react-native';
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

export interface DraftsTabProps {
  drafts: readonly RosterRecord[];
  canManage: boolean;
  onOpenMatrix: (rosterId: string) => void;
  onEditRoster: (roster: RosterRecord) => void;
  onShareRoster?: (roster: RosterRecord) => void;
  onCloneRoster?: (roster: RosterRecord) => void;
  onPublishRoster: (rosterId: string) => void;
  onDeleteRoster: (roster: RosterRecord) => void;
  onCreateRoster: () => void;
}

export function DraftsTab({
  drafts,
  canManage,
  onOpenMatrix,
  onEditRoster,
  onShareRoster,
  onCloneRoster,
  onPublishRoster,
  onDeleteRoster,
  onCreateRoster,
}: DraftsTabProps) {
  const [search, setSearch] = React.useState('');
  const [monthFilter, setMonthFilter] = React.useState('');
  const [yearFilter, setYearFilter] = React.useState('');

  const yearOptions = React.useMemo(
    () => buildRosterYearOptions(yearFilter),
    [yearFilter],
  );

  const filteredDrafts = React.useMemo(
    () =>
      filterRostersByQueryAndPeriod(drafts, {
        search,
        month: monthFilter,
        year: yearFilter,
      }),
    [drafts, search, monthFilter, yearFilter],
  );

  const hasFilters = Boolean(search.trim() || monthFilter || yearFilter);

  return (
    <View style={styles.sectionBody}>
      <View style={styles.rowBetweenWrap}>
        <View style={styles.flexText}>
          <AppText variant="h3" weight="bold">
            Draft & Pending Rosters
          </AppText>
          <AppText variant="caption" color="textSecondary">
            Prepare rosters in draft, assign staff shifts, and publish when ready.
          </AppText>
        </View>
      </View>

      {drafts.length > 0 ? (
        <AppCard style={[styles.cardSurface, styles.sectionBody]}>
          <AppSearchInput
            debounceMs={200}
            onChangeText={setSearch}
            onClear={() => setSearch('')}
            placeholder="Search drafts by title..."
            testID="roster-drafts-search"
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
                testID="roster-drafts-month-filter"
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
                testID="roster-drafts-year-filter"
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
                testID="roster-drafts-clear-filters"
                title="Clear"
                variant="outline"
              />
            ) : null}
          </View>
        </AppCard>
      ) : null}

      {filteredDrafts.length === 0 ? (
        <AppEmptyState
          icon={
            <AppIcon
              icon={CalendarClock}
              size="xl"
              color={colors.textSecondary}
            />
          }
          title={hasFilters ? 'No Matching Draft Rosters' : 'No Draft Rosters Pending'}
          description={
            hasFilters
              ? 'No draft rosters match your search or period filter.'
              : 'Create a new draft roster to plan upcoming staff schedules.'
          }
          actionLabel={
            hasFilters
              ? 'Clear Filters'
              : canManage
                ? 'Create Roster'
                : undefined
          }
          onAction={
            hasFilters
              ? () => {
                  setSearch('');
                  setMonthFilter('');
                  setYearFilter('');
                }
              : canManage
                ? onCreateRoster
                : undefined
          }
          testID="roster-drafts-empty"
        />
      ) : (
        <View style={styles.listStack}>
          {filteredDrafts.map(roster => {
            const period = `${formatDisplayDate(getRosterDateKey(roster.startDate))} – ${formatDisplayDate(getRosterDateKey(roster.endDate))}`;
            return (
              <AppCard
                key={roster._id}
                style={[styles.cardSurface, styles.sectionBody]}
                testID={`roster-draft-card-${roster._id}`}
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
                    label={roster.status}
                    variant={getRosterBadgeVariant(roster.status)}
                  />
                </View>

                <View style={styles.badgeRow}>
                  <AppBadge
                    label={`${roster.columns?.length ?? 0} Shifts`}
                    variant="info"
                  />
                  <AppBadge
                    label={`${roster.dutyAreas?.length ?? 0} Duty Areas`}
                    variant="neutral"
                  />
                  {typeof roster.assignmentCount === 'number' ? (
                    <AppBadge
                      label={`${roster.assignmentCount} Assigned`}
                      variant="neutral"
                    />
                  ) : null}
                  <AppBadge
                    label={`${roster.sharedWith?.length ?? 0} Reviewers`}
                    variant="neutral"
                  />
                </View>

                <View style={[styles.actionRow, styles.dividerRow]}>
                  <AppButton
                    title={canManage ? 'Open Matrix' : 'Review Draft'}
                    variant="outline"
                    size="small"
                    leftIcon={
                      <AppIcon icon={Eye} size="sm" color={colors.primary} />
                    }
                    onPress={() => onOpenMatrix(roster._id)}
                    testID={`draft-open-matrix-${roster._id}`}
                  />
                  {canManage ? (
                    <>
                      <AppButton
                        title="Edit"
                        variant="outline"
                        size="small"
                        leftIcon={
                          <AppIcon icon={Edit3} size="sm" color={colors.primary} />
                        }
                        onPress={() => onEditRoster(roster)}
                        testID={`draft-edit-${roster._id}`}
                      />
                      {onShareRoster ? (
                        <AppButton
                          title="Share"
                          variant="outline"
                          size="small"
                          leftIcon={
                            <AppIcon icon={Share2} size="sm" color={colors.primary} />
                          }
                          onPress={() => onShareRoster(roster)}
                          testID={`draft-share-${roster._id}`}
                        />
                      ) : null}
                      {onCloneRoster ? (
                        <AppButton
                          title="Clone"
                          variant="outline"
                          size="small"
                          leftIcon={
                            <AppIcon icon={Copy} size="sm" color={colors.primary} />
                          }
                          onPress={() => onCloneRoster(roster)}
                          testID={`draft-clone-${roster._id}`}
                        />
                      ) : null}
                      <AppButton
                        title="Publish"
                        size="small"
                        leftIcon={
                          <AppIcon icon={Send} size="sm" color={colors.white} />
                        }
                        onPress={() => onPublishRoster(roster._id)}
                        testID={`draft-publish-${roster._id}`}
                      />
                      <AppButton
                        title="Delete"
                        variant="danger"
                        size="small"
                        leftIcon={
                          <AppIcon icon={Trash2} size="sm" color={colors.white} />
                        }
                        onPress={() => onDeleteRoster(roster)}
                        testID={`draft-delete-${roster._id}`}
                      />
                    </>
                  ) : null}
                </View>
              </AppCard>
            );
          })}
        </View>
      )}
    </View>
  );
}
