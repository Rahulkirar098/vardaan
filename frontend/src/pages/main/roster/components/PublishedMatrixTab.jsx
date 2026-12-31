import { useMemo, useState } from 'react';
import {
  Box,
  Chip,
  Paper,
  Stack,
} from '@mui/material';
import {
  AddRounded,
  CloseRounded,
  CommentOutlined,
  ContentCopyRounded,
  DeleteOutlineRounded,
  DownloadOutlined,
  EditOutlined,
  EventNoteRounded,
  PhoneOutlined,
  PublishRounded,
  ShareOutlined,
  TodayRounded,
  WarningAmberRounded,
} from '@mui/icons-material';

import { colors } from '../../../../theme/tokens';
import { formatDate, formatTime12h, getTodayDateStr } from '../../../../utils/date';
import { rosterStyles as sx } from '../styles';
import { buildMatrixCellKey } from './RosterHelpers';
import {
  AppAlert,
  AppButton,
  AppDataTable,
  AppIconButton,
  AppLoader,
  AppSearchInput,
  AppSelect,
  AppText,
  EmptyState,
  GlassCard,
  InitialsAvatar,
  StatusBadge,
} from '../../../../components/common';

const matchesAssignmentSearch = (ass, queryLower) => {
  if (!queryLower) return true;
  const emp = ass.employeeId;
  const name =
    typeof emp === 'object'
      ? `${emp?.firstName || ''} ${emp?.lastName || ''} ${emp?.name || ''}`
      : String(ass.fullName || '');
  const code = typeof emp === 'object' ? String(emp?.employeeId || '') : '';
  const pos =
    typeof emp === 'object' ? String(emp?.positionId?.name || '') : '';
  const phone =
    typeof emp === 'object' ? String(emp?.phone || emp?.mobile || '') : '';
  const notes = String(ass.notes || '');
  return (
    name.toLowerCase().includes(queryLower) ||
    code.toLowerCase().includes(queryLower) ||
    pos.toLowerCase().includes(queryLower) ||
    phone.toLowerCase().includes(queryLower) ||
    notes.toLowerCase().includes(queryLower)
  );
};

export function PublishedMatrixTab({
  activeRoster,
  activePublishedRosters,
  draftsList = [],
  activeRosterDate,
  activeRosterDates,
  assignmentsByCell,
  dateAssignmentCounts = {},
  leaveConflictMap = {},
  headerMonthYearStr,
  headerPeriodStr,
  canManage,
  isAdmin = false,
  loading = false,
  downloading,
  onSelectRoster,
  onSelectDate,
  onOpenFeedback,
  onOpenShare,
  onOpenEditRoster,
  onOpenCloneRoster,
  onPublishRoster,
  onDeleteDraft,
  onDownloadPDF,
  onOpenEditAssignment,
  onOpenRemoveDuty,
  onOpenAddAssignment,
  onOpenNewRoster,
}) {
  const [staffSearch, setStaffSearch] = useState('');
  const staffSearchLower = staffSearch.trim().toLowerCase();
  const todayStr = getTodayDateStr();
  const hasTodayInRoster = activeRosterDates.includes(todayStr);

  const switcherOptions = useMemo(() => {
    const opts = [];
    (activePublishedRosters || []).forEach((r) => {
      opts.push({
        value: r._id,
        label: `[Published] ${r.title} (${formatDate(r.startDate)} - ${formatDate(r.endDate)})`,
      });
    });
    (draftsList || []).forEach((r) => {
      opts.push({
        value: r._id,
        label: `[Draft] ${r.title} (${formatDate(r.startDate)} - ${formatDate(r.endDate)})`,
      });
    });
    if (
      activeRoster?._id &&
      !opts.some((opt) => String(opt.value) === String(activeRoster._id))
    ) {
      opts.unshift({
        value: activeRoster._id,
        label: `[${activeRoster.isHistorical ? 'Historical' : activeRoster.status}] ${activeRoster.title} (${formatDate(activeRoster.startDate)} - ${formatDate(activeRoster.endDate)})`,
      });
    }
    return opts;
  }, [activePublishedRosters, draftsList, activeRoster]);

  const getCellAssignments = (da, col) => {
    const byName = assignmentsByCell[buildMatrixCellKey(da.name, col.title)] || [];
    const byId = col.id
      ? assignmentsByCell[`col:${String(da.name || '').trim().toLowerCase()}__${col.id}`] || []
      : [];
    const merged = [...byName];
    const seen = new Set(byName.map((item) => String(item._id)));
    byId.forEach((item) => {
      if (!seen.has(String(item._id))) {
        merged.push(item);
      }
    });
    return merged;
  };

  const visibleDutyAreas = useMemo(() => {
    const allAreas = activeRoster?.dutyAreas || [];
    if (!staffSearchLower || !activeRoster?.columns?.length) {
      return allAreas;
    }
    return allAreas.filter((da) =>
      activeRoster.columns.some((col) => {
        const list = getCellAssignments(da, col);
        return list.some((ass) => matchesAssignmentSearch(ass, staffSearchLower));
      }),
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeRoster, assignmentsByCell, staffSearchLower]);

  if (loading && !activeRoster) {
    return (
      <GlassCard sx={{ p: 4 }}>
        <AppLoader label="Loading roster matrix..." height="auto" py={0} sx={{ minHeight: 240 }} />
      </GlassCard>
    );
  }

  if (!activeRoster) {
    return (
      <GlassCard sx={sx.emptyCard}>
        <EmptyState
          icon={EventNoteRounded}
          title="No Roster Published Yet"
          description={
            canManage
              ? 'No published roster is active. Create a new roster draft and publish it when ready.'
              : 'No published roster is available yet.'
          }
          actionLabel={canManage ? 'Create Roster' : undefined}
          onAction={canManage ? onOpenNewRoster : undefined}
        />
      </GlassCard>
    );
  }

  return (
    <Box>
      {switcherOptions.length > 0 && (
        <Paper variant="outlined" sx={sx.switcherCard}>
          <Stack
            direction="row"
            spacing={2}
            alignItems="center"
            sx={{ flexWrap: 'wrap' }}
          >
            <AppText
              variant="caption"
              sx={{ color: colors.secondaryText, fontWeight: 600 }}
            >
              Select roster
            </AppText>
            <AppSelect
              size="small"
              fullWidth={false}
              value={activeRoster?._id || ''}
              onChange={(e) => onSelectRoster(e.target.value)}
              options={switcherOptions}
              sx={{
                minWidth: 320,
                '& .MuiOutlinedInput-root': {
                  bgcolor: colors.card,
                  fontWeight: 600,
                  fontSize: '0.875rem',
                },
              }}
            />
          </Stack>
        </Paper>
      )}

      <Paper variant="outlined" sx={sx.summaryCard}>
        <Stack
          direction={{ xs: 'column', lg: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'stretch', lg: 'center' }}
          spacing={2}
        >
          <Box>
            <Stack
              direction="row"
              alignItems="center"
              spacing={1.25}
              flexWrap="wrap"
              useFlexGap
            >
              <AppText variant="h6" sx={sx.cardTitle}>
                {headerMonthYearStr}
              </AppText>
              {activeRoster.isHistorical ? (
                <Chip label="Historical" size="small" variant="outlined" />
              ) : (
                <StatusBadge status={activeRoster.status} />
              )}
            </Stack>
            <AppText
              variant="body2"
              sx={{ color: colors.secondaryText, mt: 0.5 }}
            >
              {activeRoster.title} · {headerPeriodStr}
            </AppText>
          </Box>

          <Stack
            direction="row"
            spacing={1}
            flexWrap="wrap"
            useFlexGap
            alignItems="center"
          >
            <AppButton
              size="small"
              variant="outlined"
              startIcon={<CommentOutlined />}
              onClick={onOpenFeedback}
            >
              {activeRoster.comments?.length > 0
                ? `Feedback (${activeRoster.comments.length})`
                : 'Add feedback'}
            </AppButton>

            {canManage && onOpenCloneRoster && (
              <AppButton
                size="small"
                variant="outlined"
                startIcon={<ContentCopyRounded />}
                onClick={() => onOpenCloneRoster(activeRoster)}
              >
                Clone
              </AppButton>
            )}

            {canManage && !activeRoster.isHistorical && (
              <>
                <AppButton
                  size="small"
                  variant="outlined"
                  startIcon={<ShareOutlined />}
                  onClick={onOpenShare}
                >
                  Share for review
                </AppButton>
                <AppButton
                  size="small"
                  variant="outlined"
                  startIcon={<EditOutlined />}
                  onClick={() => onOpenEditRoster(activeRoster)}
                >
                  Edit details
                </AppButton>
                {activeRoster.status === 'DRAFT' && (
                  <>
                    {onPublishRoster && (
                      <AppButton
                        size="small"
                        variant="primary"
                        startIcon={<PublishRounded />}
                        onClick={() => onPublishRoster(activeRoster._id)}
                      >
                        Publish
                      </AppButton>
                    )}
                    <AppButton
                      size="small"
                      variant="outlined"
                      color="danger"
                      startIcon={<DeleteOutlineRounded />}
                      onClick={() => onDeleteDraft(activeRoster)}
                    >
                      Delete draft
                    </AppButton>
                  </>
                )}
                {activeRoster.status === 'PUBLISHED' && isAdmin && (
                  <AppButton
                    size="small"
                    variant="outlined"
                    color="danger"
                    startIcon={<DeleteOutlineRounded />}
                    onClick={() => onDeleteDraft(activeRoster)}
                  >
                    Delete roster
                  </AppButton>
                )}
              </>
            )}

            {(activeRoster.status === 'PUBLISHED' ||
              activeRoster.isHistorical ||
              canManage) && (
              <AppButton
                size="small"
                variant="outlined"
                startIcon={<DownloadOutlined />}
                onClick={onDownloadPDF}
                loading={downloading}
              >
                {downloading ? 'Preparing…' : 'Download PDF'}
              </AppButton>
            )}
          </Stack>
        </Stack>
      </Paper>

      <Paper variant="outlined" sx={sx.dateSelectorCard}>
        <Stack spacing={1.25}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'stretch', sm: 'center' }}
            spacing={1.25}
          >
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
              <AppText
                variant="caption"
                sx={{ color: colors.secondaryText, fontWeight: 600 }}
              >
                Viewing roster for{' '}
                {formatDate(activeRosterDate, {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </AppText>
              {hasTodayInRoster && activeRosterDate !== todayStr && (
                <AppButton
                  size="small"
                  variant="text"
                  startIcon={<TodayRounded fontSize="small" />}
                  onClick={() => onSelectDate(todayStr)}
                >
                  Jump to Today
                </AppButton>
              )}
            </Stack>
            <AppSearchInput
              size="small"
              placeholder="Find staff (name, ID, position, phone)..."
              value={staffSearch}
              onChange={(e) => setStaffSearch(e.target.value)}
              sx={{ width: { xs: '100%', sm: 290 } }}
            />
          </Stack>
          <Stack
            direction="row"
            spacing={0.75}
            sx={{
              overflowX: 'auto',
              pb: 0.5,
              scrollbarWidth: 'thin',
              '& > button': { flex: '0 0 auto' },
            }}
          >
            {activeRosterDates.map((dateStr) => {
              const dayCount = dateAssignmentCounts[dateStr] || 0;
              return (
                <AppButton
                  key={dateStr}
                  size="small"
                  variant={activeRosterDate === dateStr ? 'primary' : 'outlined'}
                  onClick={() => onSelectDate(dateStr)}
                  aria-pressed={activeRosterDate === dateStr}
                  sx={sx.datePillButton}
                >
                  <Box component="span" sx={{ fontSize: '0.68rem', opacity: 0.8 }}>
                    {formatDate(dateStr, { weekday: 'short' })}
                  </Box>
                  <Box component="span" sx={{ fontSize: '0.9rem', fontWeight: 700 }}>
                    {formatDate(dateStr, { day: 'numeric' })}
                  </Box>
                  <Box component="span" sx={{ fontSize: '0.62rem', opacity: 0.8 }}>
                    {dayCount > 0 ? `${dayCount} staff` : '0'}
                  </Box>
                </AppButton>
              );
            })}
          </Stack>
        </Stack>
      </Paper>

      {Array.isArray(activeRoster.columns) &&
      activeRoster.columns.length > 0 ? (
        staffSearchLower && visibleDutyAreas.length === 0 ? (
          <GlassCard sx={sx.emptyCard}>
            <EmptyState
              icon={EventNoteRounded}
              title="No Staff Matching Search"
              description={`No assignments found for "${staffSearch.trim()}" on this date.`}
              actionLabel="Clear Search"
              onAction={() => setStaffSearch('')}
            />
          </GlassCard>
        ) : (
        <AppDataTable
          showSerialNumber={false}
          pagination={false}
          wrapperSx={sx.matrixContainer(activeRoster.columns.length)}
          headRowSx={{ bgcolor: colors.lightGrayBg }}
          bodyRowSx={{
            borderBottom: `1px solid ${colors.borderSoft}`,
            '&:hover': { bgcolor: 'transparent' },
          }}
          getRowKey={(da) => da.id || da.name}
          rows={visibleDutyAreas}
          columns={activeRoster.columns.map((col) => ({
            key: col.id || col.title,
            align: 'left',
            headerSx: sx.matrixHeadCell,
            cellSx: {
              ...sx.matrixBodyCell(activeRoster.columns.length),
              whiteSpace: 'normal',
            },
            renderHeader: () => (
              <>
                <AppText
                  variant="subtitle1"
                  sx={{ fontWeight: 700, color: colors.foreground }}
                >
                  {col.title}
                </AppText>
                <AppText
                  variant="caption"
                  sx={{
                    color: colors.secondaryText,
                    fontWeight: 600,
                    display: 'block',
                    mt: 0.25,
                  }}
                >
                  {formatTime12h(col.startTime)} –{' '}
                  {formatTime12h(col.endTime)}
                </AppText>
              </>
            ),
            render: (da) => {
              const cellAssignments = getCellAssignments(da, col).filter(
                (ass) => matchesAssignmentSearch(ass, staffSearchLower),
              );

              return (
                <>
                  <Box sx={sx.dutyAreaBanner}>
                    <AppText
                      variant="subtitle2"
                      sx={{
                        fontWeight: 700,
                        color: colors.foreground,
                        fontSize: '0.825rem',
                      }}
                    >
                      {da.name}
                    </AppText>
                  </Box>

                  <Stack spacing={1}>
                    {cellAssignments.map((ass) => {
                      const emp = ass.employeeId;
                      const rawFirst =
                        typeof emp === 'object' ? emp?.firstName : '';
                      const rawLast =
                        typeof emp === 'object' ? emp?.lastName : '';
                      const fullName =
                        typeof emp === 'object'
                          ? `${rawFirst || ''} ${rawLast || ''}`.trim() ||
                            emp?.name ||
                            'UNKNOWN STAFF'
                          : typeof ass.fullName === 'string'
                            ? ass.fullName
                            : 'UNKNOWN STAFF';
                      const phone =
                        typeof emp === 'object'
                          ? emp?.phone || emp?.mobile || null
                          : null;
                      const avatarSrc =
                        typeof emp === 'object'
                          ? emp?.avatarUrl ||
                            emp?.avatar ||
                            emp?.profileImage ||
                            null
                          : null;
                      const isCustomTime =
                        ass.startTime !== col.startTime ||
                        ass.endTime !== col.endTime;
                      const empIdStr =
                        typeof emp === 'object'
                          ? String(emp?._id || '')
                          : String(emp || '');
                      const leaveAlert =
                        leaveConflictMap[`${empIdStr}__${activeRosterDate}`] ||
                        null;

                      return (
                        <Box
                          key={ass._id}
                          sx={sx.assignmentTile(ass.isOverride)}
                        >
                          <Stack
                            direction="row"
                            justifyContent="space-between"
                            alignItems="flex-start"
                            spacing={1}
                          >
                            <Stack
                              direction="row"
                              spacing={1}
                              alignItems="flex-start"
                              role={canManage && !activeRoster?.isHistorical ? 'button' : undefined}
                              tabIndex={canManage && !activeRoster?.isHistorical ? 0 : undefined}
                              onKeyDown={(e) => {
                                if (
                                  canManage &&
                                  !activeRoster?.isHistorical &&
                                  (e.key === 'Enter' || e.key === ' ')
                                ) {
                                  e.preventDefault();
                                  onOpenEditAssignment(ass);
                                }
                              }}
                              onClick={() =>
                                canManage &&
                                !activeRoster?.isHistorical &&
                                onOpenEditAssignment(ass)
                              }
                              sx={{
                                cursor:
                                  canManage &&
                                  !activeRoster?.isHistorical
                                    ? 'pointer'
                                    : 'default',
                                flexGrow: 1,
                                minWidth: 0,
                              }}
                            >
                              <InitialsAvatar
                                name={fullName}
                                src={avatarSrc}
                                size={32}
                                sx={{
                                  bgcolor: colors.primary,
                                  color: colors.primaryForeground,
                                  mt: 0.25,
                                }}
                              />
                              <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                                <Stack
                                  direction="row"
                                  spacing={0.5}
                                  alignItems="center"
                                  flexWrap="wrap"
                                  useFlexGap
                                >
                                  <AppText
                                    variant="body2"
                                    noWrap
                                    sx={{
                                      fontWeight: 700,
                                      color: colors.foreground,
                                    }}
                                  >
                                    {fullName}
                                  </AppText>
                                  {ass.isOverride && (
                                    <Chip
                                      label="Override"
                                      size="small"
                                      color="warning"
                                      sx={{
                                        height: 18,
                                        fontSize: '0.625rem',
                                        fontWeight: 700,
                                      }}
                                    />
                                  )}
                                  {leaveAlert && (
                                    <Chip
                                      icon={<WarningAmberRounded sx={{ fontSize: 12 }} />}
                                      label={
                                        String(leaveAlert.status || '').toUpperCase() === 'APPROVED'
                                          ? 'On Leave'
                                          : 'Pending Leave'
                                      }
                                      size="small"
                                      color={
                                        String(leaveAlert.status || '').toUpperCase() === 'APPROVED'
                                          ? 'error'
                                          : 'warning'
                                      }
                                      sx={{
                                        height: 18,
                                        fontSize: '0.625rem',
                                        fontWeight: 700,
                                      }}
                                    />
                                  )}
                                </Stack>
                                {phone && String(phone).trim() && (
                                  <Stack
                                    direction="row"
                                    spacing={0.5}
                                    alignItems="center"
                                    sx={{ mt: 0.25 }}
                                  >
                                    <PhoneOutlined
                                      sx={{
                                        fontSize: '0.75rem',
                                        color: colors.secondaryText,
                                      }}
                                    />
                                    <AppText
                                      variant="caption"
                                      noWrap
                                      sx={{
                                        color: colors.secondaryText,
                                        fontWeight: 600,
                                        fontSize: '0.75rem',
                                        lineHeight: 1.2,
                                      }}
                                    >
                                      {String(phone).trim()}
                                    </AppText>
                                  </Stack>
                                )}
                                {isCustomTime && (
                                  <AppText
                                    variant="caption"
                                    sx={{
                                      display: 'block',
                                      mt: 0.25,
                                      fontWeight: 700,
                                      color: colors.strongBlue,
                                    }}
                                  >
                                    {formatTime12h(ass.startTime)} TO{' '}
                                    {formatTime12h(ass.endTime)}
                                  </AppText>
                                )}
                                {ass.notes && (
                                  <AppText
                                    variant="caption"
                                    sx={{
                                      display: 'block',
                                      fontStyle: 'italic',
                                      color: colors.secondaryText,
                                      mt: 0.25,
                                    }}
                                  >
                                    Note: {ass.notes}
                                  </AppText>
                                )}
                              </Box>
                            </Stack>

                            {canManage && !activeRoster?.isHistorical && (
                              <AppIconButton
                                size="small"
                                color="error"
                                aria-label={`Remove ${fullName}`}
                                onClick={() => onOpenRemoveDuty(ass)}
                                sx={{ p: 0.25, ml: 0.5, flexShrink: 0 }}
                              >
                                <CloseRounded fontSize="small" />
                              </AppIconButton>
                            )}
                          </Stack>
                        </Box>
                      );
                    })}

                    {cellAssignments.length === 0 && (
                      <AppText
                        variant="caption"
                        sx={{
                          color: colors.secondaryText,
                          fontStyle: 'italic',
                          display: 'block',
                          py: 0.5,
                        }}
                      >
                        No Staff Assigned
                      </AppText>
                    )}

                    {canManage && !activeRoster?.isHistorical && (
                      <AppButton
                        size="small"
                        variant="outlined"
                        startIcon={<AddRounded fontSize="small" />}
                        onClick={() => onOpenAddAssignment(da.name, col)}
                        sx={{
                          mt: 1,
                          width: '100%',
                          justifyContent: 'flex-start',
                        }}
                      >
                        Add Employee
                      </AppButton>
                    )}
                  </Stack>
                </>
              );
            },
          }))}
        />
        )
      ) : (
        <AppAlert severity="warning" sx={{ borderRadius: '10px' }}>
          Roster shift matrix definition not found.
        </AppAlert>
      )}
    </Box>
  );
}
