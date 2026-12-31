import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import {
  CalendarRange,
  Copy,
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
  LeaveRecord,
  RosterAssignmentRecord,
  RosterColumn,
  RosterRecord,
} from '../../../../services/api';
import { colors } from '../../../../theme';
import { formatTime12h, getLocalDateKey, MONTHS_SHORT } from '../../../../utils';
import styles from '../styles';
import {
  buildMatrixCellKey,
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
  const emp = ass.employeeId;
  const name = getAssignmentEmployeeName(ass).toLowerCase();
  const code =
    emp && typeof emp === 'object' ? String(emp.employeeId || '').toLowerCase() : '';
  const pos =
    emp && typeof emp === 'object'
      ? String(emp.positionId?.name || '').toLowerCase()
      : '';
  const phone = String(getAssignmentEmployeePhone(ass) || '').toLowerCase();
  const notes = String(ass.notes || '').toLowerCase();
  return (
    name.includes(queryLower) ||
    code.includes(queryLower) ||
    pos.includes(queryLower) ||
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
  dateAssignmentCounts?: Record<string, number>;
  leaveConflictMap?: Record<string, LeaveRecord>;
  headerMonthYearStr: string;
  headerPeriodStr: string;
  canManage: boolean;
  isAdmin?: boolean;
  exporting?: boolean;
  onExport?: () => void;
  onSelectRoster: (rosterId: string) => void;
  onSelectDate: (dateKey: string) => void;
  onOpenFeedback: () => void;
  onOpenShare: () => void;
  onOpenEditRoster: (roster: RosterRecord) => void;
  onOpenCloneRoster?: (roster: RosterRecord) => void;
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
  dateAssignmentCounts = {},
  leaveConflictMap = {},
  headerMonthYearStr,
  headerPeriodStr,
  canManage,
  isAdmin = false,
  exporting = false,
  onExport,
  onSelectRoster,
  onSelectDate,
  onOpenFeedback,
  onOpenShare,
  onOpenEditRoster,
  onOpenCloneRoster,
  onPublishRoster,
  onDeleteDraft,
  onOpenEditAssignment,
  onOpenRemoveDuty,
  onOpenAddAssignment,
  onOpenNewRoster,
}: PublishedMatrixTabProps) {
  const [staffSearch, setStaffSearch] = React.useState('');
  const staffSearchLower = staffSearch.trim().toLowerCase();
  const todayStr = getLocalDateKey(new Date());
  const hasTodayInRoster = activeRosterDates.includes(todayStr);

  const isEditable = Boolean(
    canManage && activeRoster && !activeRoster.isHistorical,
  );
  const openCommentsCount = (activeRoster?.comments || []).filter(c =>
    typeof c.resolved === 'boolean' ? !c.resolved : c.status !== 'RESOLVED',
  ).length;

  const getCellAssignments = React.useCallback(
    (areaName: string, col: RosterColumn): RosterAssignmentRecord[] => {
      const byName =
        assignmentsByCell[buildMatrixCellKey(areaName, col.title)] || [];
      const colKey = col.id
        ? `col:${String(areaName || '').trim().toLowerCase()}__${col.id}`
        : '';
      const byId = colKey ? assignmentsByCell[colKey] || [] : [];
      if (byId.length === 0) return byName;
      const seen = new Set(byName.map(item => String(item._id)));
      const merged = [...byName];
      byId.forEach(item => {
        if (!seen.has(String(item._id))) {
          merged.push(item);
        }
      });
      return merged;
    },
    [assignmentsByCell],
  );

  const visibleDutyAreas = React.useMemo(() => {
    const allAreas = activeRoster?.dutyAreas || [];
    if (!staffSearchLower || !activeRoster?.columns?.length) {
      return allAreas;
    }
    return allAreas.filter(area =>
      (activeRoster.columns || []).some(col =>
        getCellAssignments(area.name, col).some(ass =>
          matchesStaffQuery(ass, staffSearchLower),
        ),
      ),
    );
  }, [activeRoster, getCellAssignments, staffSearchLower]);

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
            activeRoster.status === 'DRAFT' ||
            activeRoster.isHistorical ? (
              <View style={[styles.actionRow, styles.dividerRow]}>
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
                {canManage && onOpenCloneRoster ? (
                  <AppButton
                    title="Clone"
                    variant="outline"
                    size="small"
                    leftIcon={
                      <AppIcon icon={Copy} size="sm" color={colors.primary} />
                    }
                    onPress={() => onOpenCloneRoster(activeRoster)}
                    testID="roster-clone-btn"
                  />
                ) : null}
                {canManage ? (
                  <>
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
                    {activeRoster.status === 'PUBLISHED' && isAdmin ? (
                      <AppButton
                        title="Delete Roster"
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
                        testID="roster-delete-published-btn"
                      />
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
              <View style={styles.actionRow}>
                {hasTodayInRoster && activeRosterDate !== todayStr ? (
                  <AppButton
                    title="Today"
                    variant="outline"
                    size="small"
                    onPress={() => onSelectDate(todayStr)}
                    testID="roster-jump-today-btn"
                  />
                ) : null}
                <AppText variant="caption" color="textSecondary">
                  {activeRosterDates.length} day
                  {activeRosterDates.length === 1 ? '' : 's'}
                </AppText>
              </View>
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
                const dayCount = dateAssignmentCounts[dateKey] || 0;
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
                      {dayCount > 0 ? `${monthName} · ${dayCount}` : monthName}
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
                    const cellAssignments = getCellAssignments(
                      area.name,
                      col,
                    ).filter(ass => matchesStaffQuery(ass, staffSearchLower));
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
                          const empIdStr =
                            ass.employeeId && typeof ass.employeeId === 'object'
                              ? String(ass.employeeId._id || '')
                              : String(ass.employeeId || '');
                          const leaveAlert =
                            leaveConflictMap[`${empIdStr}__${activeRosterDate}`] ||
                            null;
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
                                  {leaveAlert ? (
                                    <AppBadge
                                      label={
                                        String(leaveAlert.status || '').toUpperCase() ===
                                        'APPROVED'
                                          ? 'On Leave'
                                          : 'Pending Leave'
                                      }
                                      variant={
                                        String(leaveAlert.status || '').toUpperCase() ===
                                        'APPROVED'
                                          ? 'error'
                                          : 'warning'
                                      }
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
