import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import {
  CalendarRange,
  Download,
  Edit3,
  MessageSquare,
  Plus,
  Send,
  Share2,
  Trash2,
  X,
} from 'lucide-react-native';
import {
  AppBadge,
  AppButton,
  AppCard,
  AppEmptyState,
  AppIcon,
  AppIconButton,
  AppSearchInput,
  AppText,
} from '../../../../components/common';
import type {
  RosterAssignmentRecord,
  RosterColumn,
  RosterRecord,
} from '../../../../services/api';
import { colors } from '../../../../theme';
import { formatTime12h, MONTHS_SHORT } from '../../../../utils';
import styles from '../styles';
import {
  formatShortPeriodDate,
  getAssignmentEmployeeName,
  getAssignmentEmployeePhone,
  getRosterBadgeVariant,
  parseLocalDateKey,
} from './RosterHelpers';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

function matchesStaffQuery(
  ass: RosterAssignmentRecord,
  queryLower: string,
): boolean {
  if (!queryLower) return true;
  const name = getAssignmentEmployeeName(ass).toLowerCase();
  const phone = String(getAssignmentEmployeePhone(ass) || '').toLowerCase();
  const notes = String(ass.notes || '').toLowerCase();
  return (
    name.includes(queryLower) ||
    phone.includes(queryLower) ||
    notes.includes(queryLower)
  );
}

export interface PublishedMatrixTabProps {
  activeRoster: RosterRecord | null;
  activePublishedRosters: readonly RosterRecord[];
  activeRosterDate: string;
  activeRosterDates: readonly string[];
  assignmentsByCell: Record<string, RosterAssignmentRecord[]>;
  headerMonthYearStr: string;
  headerPeriodStr: string;
  canManage: boolean;
  exporting?: boolean;
  onExport?: () => void;
  onSelectRoster: (rosterId: string) => void;
  onSelectDate: (dateKey: string) => void;
  onOpenFeedback: () => void;
  onOpenShare: () => void;
  onOpenEditRoster: (roster: RosterRecord) => void;
  onPublishRoster: (rosterId: string) => void;
  onDeleteDraft: (roster: RosterRecord) => void;
  onOpenEditAssignment: (assignment: RosterAssignmentRecord) => void;
  onOpenRemoveDuty: (assignment: RosterAssignmentRecord) => void;
  onOpenAddAssignment: (dutyAreaName: string, shiftCol: RosterColumn) => void;
  onOpenNewRoster: () => void;
}

export function PublishedMatrixTab({
  activeRoster,
  activePublishedRosters,
  activeRosterDate,
  activeRosterDates,
  assignmentsByCell,
  headerMonthYearStr,
  headerPeriodStr,
  canManage,
  exporting = false,
  onExport,
  onSelectRoster,
  onSelectDate,
  onOpenFeedback,
  onOpenShare,
  onOpenEditRoster,
  onPublishRoster,
  onDeleteDraft,
  onOpenEditAssignment,
  onOpenRemoveDuty,
  onOpenAddAssignment,
  onOpenNewRoster,
}: PublishedMatrixTabProps) {
  const [staffSearch, setStaffSearch] = React.useState('');
  const staffSearchLower = staffSearch.trim().toLowerCase();

  const isEditable = Boolean(
    canManage && activeRoster && !activeRoster.isHistorical,
  );
  const openCommentsCount = (activeRoster?.comments || []).filter(
    c => c.status !== 'RESOLVED',
  ).length;

  const visibleDutyAreas = React.useMemo(() => {
    const allAreas = activeRoster?.dutyAreas || [];
    if (!staffSearchLower || !activeRoster?.columns?.length) {
      return allAreas;
    }
    return allAreas.filter(area =>
      (activeRoster.columns || []).some(col => {
        const cellKey = `${area.name}__${col.title}`;
        return (assignmentsByCell[cellKey] || []).some(ass =>
          matchesStaffQuery(ass, staffSearchLower),
        );
      }),
    );
  }, [activeRoster, assignmentsByCell, staffSearchLower]);

  return (
    <View style={styles.sectionBody}>
      {activePublishedRosters.length > 0 ? (
        <AppCard style={[styles.cardSurface, styles.sectionBody]}>
          <AppText variant="caption" weight="bold" color="textSecondary">
            ACTIVE PUBLISHED ROSTERS ({activePublishedRosters.length})
          </AppText>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalScrollContent}
          >
            {activePublishedRosters.map(r => {
              const selected = activeRoster?._id === r._id;
              return (
                <Pressable
                  key={r._id}
                  onPress={() => onSelectRoster(r._id)}
                  style={[styles.rosterPill, selected && styles.rosterPillActive]}
                  testID={`active-roster-pill-${r._id}`}
                >
                  <AppText
                    variant="bodySmall"
                    weight="bold"
                    color={selected ? 'primary' : 'textPrimary'}
                  >
                    {r.title}
                  </AppText>
                  <AppText variant="caption" color="textSecondary">
                    {formatShortPeriodDate(r.startDate)} –{' '}
                    {formatShortPeriodDate(r.endDate)}
                  </AppText>
                </Pressable>
              );
            })}
          </ScrollView>
        </AppCard>
      ) : null}

      {!activeRoster ? (
        <AppEmptyState
          icon={
            <AppIcon
              icon={CalendarRange}
              size="xl"
              color={colors.textSecondary}
            />
          }
          title="No Roster Currently Selected"
          description="Create a new draft roster or pick a published roster above to inspect the shift matrix."
          actionLabel={canManage ? 'Create Roster' : undefined}
          onAction={canManage ? onOpenNewRoster : undefined}
          testID="roster-matrix-empty"
        />
      ) : (
        <>
          <AppCard
            style={[styles.cardSurface, styles.sectionBody]}
            testID="active-roster-summary-card"
          >
            <View style={styles.rowBetweenWrap}>
              <View style={styles.flexText}>
                <AppText variant="caption" weight="bold" color="primary">
                  {headerMonthYearStr}
                </AppText>
                <AppText variant="h3" weight="bold">
                  {activeRoster.title}
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  {headerPeriodStr}
                </AppText>
              </View>
              <AppBadge
                label={activeRoster.status}
                variant={getRosterBadgeVariant(activeRoster.status)}
              />
            </View>

            {canManage ||
            activeRoster.status === 'PUBLISHED' ||
            activeRoster.isHistorical ? (
              <View style={[styles.actionRow, styles.dividerRow]}>
                {canManage ? (
                  <>
                    <AppButton
                      title={
                        openCommentsCount > 0
                          ? `Feedback (${openCommentsCount})`
                          : 'Feedback'
                      }
                      variant="outline"
                      size="small"
                      leftIcon={
                        <AppIcon
                          icon={MessageSquare}
                          size="sm"
                          color={colors.primary}
                        />
                      }
                      onPress={onOpenFeedback}
                      testID="roster-feedback-btn"
                    />
                    {!activeRoster.isHistorical ? (
                      <>
                        <AppButton
                          title="Share"
                          variant="outline"
                          size="small"
                          leftIcon={
                            <AppIcon
                              icon={Share2}
                              size="sm"
                              color={colors.primary}
                            />
                          }
                          onPress={onOpenShare}
                          testID="roster-share-btn"
                        />
                        <AppButton
                          title="Edit Roster"
                          variant="outline"
                          size="small"
                          leftIcon={
                            <AppIcon
                              icon={Edit3}
                              size="sm"
                              color={colors.primary}
                            />
                          }
                          onPress={() => onOpenEditRoster(activeRoster)}
                          testID="roster-edit-btn"
                        />
                      </>
                    ) : null}
                    {activeRoster.status === 'DRAFT' ? (
                      <>
                        <AppButton
                          title="Publish"
                          size="small"
                          leftIcon={
                            <AppIcon
                              icon={Send}
                              size="sm"
                              color={colors.white}
                            />
                          }
                          onPress={() => onPublishRoster(activeRoster._id)}
                          testID="roster-publish-btn"
                        />
                        <AppButton
                          title="Delete Draft"
                          variant="danger"
                          size="small"
                          leftIcon={
                            <AppIcon
                              icon={Trash2}
                              size="sm"
                              color={colors.white}
                            />
                          }
                          onPress={() => onDeleteDraft(activeRoster)}
                          testID="roster-delete-draft-btn"
                        />
                      </>
                    ) : null}
                  </>
                ) : null}

                {onExport ? (
                  <AppButton
                    title={exporting ? 'Preparing…' : 'Export Schedule'}
                    variant="outline"
                    size="small"
                    leftIcon={
                      <AppIcon
                        icon={Download}
                        size="sm"
                        color={colors.primary}
                      />
                    }
                    loading={exporting}
                    onPress={onExport}
                    testID="roster-export-btn"
                  />
                ) : null}
              </View>
            ) : null}
          </AppCard>

          <AppCard style={[styles.cardSurface, styles.sectionBody]}>
            <View style={styles.rowBetweenWrap}>
              <AppText variant="bodySmall" weight="bold">
                Select Date
              </AppText>
              <AppText variant="caption" color="textSecondary">
                {activeRosterDates.length} day
                {activeRosterDates.length === 1 ? '' : 's'}
              </AppText>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalScrollContent}
            >
              {activeRosterDates.map(dateKey => {
                const parsed = parseLocalDateKey(dateKey);
                const selected = activeRosterDate === dateKey;
                const dayName = parsed ? DAY_NAMES[parsed.getDay()] : '';
                const dayNum = parsed ? String(parsed.getDate()) : dateKey;
                const monthName = parsed ? MONTHS_SHORT[parsed.getMonth()] : '';
                return (
                  <Pressable
                    key={dateKey}
                    onPress={() => onSelectDate(dateKey)}
                    style={[styles.datePill, selected && styles.datePillActive]}
                    testID={`roster-date-pill-${dateKey}`}
                  >
                    <AppText
                      variant="caption"
                      color={selected ? 'white' : 'textSecondary'}
                    >
                      {dayName}
                    </AppText>
                    <AppText
                      variant="body"
                      weight="bold"
                      color={selected ? 'white' : 'textPrimary'}
                    >
                      {dayNum}
                    </AppText>
                    <AppText
                      variant="caption"
                      color={selected ? 'white' : 'textSecondary'}
                    >
                      {monthName}
                    </AppText>
                  </Pressable>
                );
              })}
            </ScrollView>
          </AppCard>

          <AppCard style={[styles.cardSurface, styles.sectionBody]}>
            <AppSearchInput
              debounceMs={150}
              onChangeText={setStaffSearch}
              onClear={() => setStaffSearch('')}
              placeholder="Find staff in matrix (name or phone)..."
              testID="roster-matrix-staff-search"
              value={staffSearch}
            />
          </AppCard>

          <View style={styles.listStack}>
            {staffSearchLower && visibleDutyAreas.length === 0 ? (
              <AppEmptyState
                actionLabel="Clear Search"
                description={`No assignments found for "${staffSearch.trim()}" on this date.`}
                icon={
                  <AppIcon
                    icon={CalendarRange}
                    size="xl"
                    color={colors.textSecondary}
                  />
                }
                onAction={() => setStaffSearch('')}
                testID="roster-matrix-staff-search-empty"
                title="No Staff Matching Search"
              />
            ) : (
              visibleDutyAreas.map(area => (
                <AppCard
                  key={area.id || area.name}
                  style={[styles.cardSurface, styles.sectionBody]}
                  testID={`matrix-area-${area.name}`}
                >
                  <View style={styles.dutyAreaHeader}>
                    <View style={styles.flexText}>
                      <AppText variant="body" weight="bold">
                        {area.name}
                      </AppText>
                    </View>
                    <AppBadge
                      label={`${activeRoster.columns?.length ?? 0} shifts`}
                      variant="neutral"
                    />
                  </View>

                  {(activeRoster.columns || []).map(col => {
                    const cellKey = `${area.name}__${col.title}`;
                    const cellAssignments = (assignmentsByCell[cellKey] || []).filter(
                      ass => matchesStaffQuery(ass, staffSearchLower),
                    );
                    if (staffSearchLower && cellAssignments.length === 0) {
                      return null;
                    }
                  return (
                    <View
                      key={col.id || col.title}
                      style={styles.shiftBox}
                      testID={`matrix-cell-${area.name}-${col.title}`}
                    >
                      <View style={styles.shiftHeader}>
                        <View style={styles.flexText}>
                          <AppText variant="bodySmall" weight="bold">
                            {col.title}
                          </AppText>
                          <AppText variant="caption" color="textSecondary">
                            {formatTime12h(col.startTime)} –{' '}
                            {formatTime12h(col.endTime)}
                          </AppText>
                        </View>
                        <AppBadge
                          label={`${cellAssignments.length} staff`}
                          variant={cellAssignments.length > 0 ? 'info' : 'neutral'}
                        />
                      </View>

                      {cellAssignments.length === 0 ? (
                        <AppText variant="caption" color="textSecondary">
                          No staff assigned to this shift.
                        </AppText>
                      ) : (
                        cellAssignments.map(ass => {
                          const staffName = getAssignmentEmployeeName(ass);
                          const phone = getAssignmentEmployeePhone(ass);
                          return (
                            <Pressable
                              key={ass._id}
                              onPress={
                                isEditable
                                  ? () => onOpenEditAssignment(ass)
                                  : undefined
                              }
                              style={[
                                styles.assignmentPill,
                                ass.isOverride && styles.assignmentOverridePill,
                              ]}
                              testID={`assignment-pill-${ass._id}`}
                            >
                              <View style={styles.flexText}>
                                <View style={styles.badgeRow}>
                                  <AppText variant="bodySmall" weight="semibold">
                                    {staffName}
                                  </AppText>
                                  {ass.isOverride ? (
                                    <AppBadge
                                      label="Override"
                                      variant="warning"
                                    />
                                  ) : null}
                                </View>
                                {phone ? (
                                  <AppText
                                    variant="caption"
                                    color="textSecondary"
                                  >
                                    {phone}
                                  </AppText>
                                ) : null}
                                {ass.isOverride ? (
                                  <AppText variant="caption" color="warning">
                                    {formatTime12h(ass.startTime)} –{' '}
                                    {formatTime12h(ass.endTime)}
                                  </AppText>
                                ) : null}
                                {ass.notes ? (
                                  <AppText
                                    variant="caption"
                                    color="textSecondary"
                                  >
                                    {ass.notes}
                                  </AppText>
                                ) : null}
                              </View>

                              {isEditable ? (
                                <AppIconButton
                                  icon={X}
                                  iconSize="sm"
                                  iconColor={colors.error}
                                  variant="ghost"
                                  size="small"
                                  accessibilityLabel={`Remove ${staffName}`}
                                  onPress={() => onOpenRemoveDuty(ass)}
                                  testID={`remove-assignment-${ass._id}`}
                                />
                              ) : null}
                            </Pressable>
                          );
                        })
                      )}

                      {isEditable ? (
                        <AppButton
                          title="Assign Staff"
                          variant="outline"
                          size="small"
                          leftIcon={
                            <AppIcon
                              icon={Plus}
                              size="sm"
                              color={colors.primary}
                            />
                          }
                          onPress={() => onOpenAddAssignment(area.name, col)}
                          testID={`add-assignment-${area.name}-${col.title}`}
                        />
                      ) : null}
                    </View>
                  );
                })}
              </AppCard>
              ))
            )}
          </View>
        </>
      )}
    </View>
  );
}
