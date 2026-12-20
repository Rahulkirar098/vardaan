import {
  Alert,
  Box,
  Button,
  Chip,
  FormControl,
  IconButton,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import {
  AddRounded,
  CloseRounded,
  CommentOutlined,
  DeleteOutlineRounded,
  DownloadOutlined,
  EditOutlined,
  EventNoteRounded,
  PhoneOutlined,
  ShareOutlined,
} from '@mui/icons-material';
import { AppButton } from '../../../../components/common';
import EmptyState from '../../../../components/EmptyState';
import GlassCard from '../../../../components/GlassCard';
import InitialsAvatar from '../../../../components/InitialsAvatar';
import StatusBadge from '../../../../components/StatusBadge';
import { colors } from '../../../../theme/tokens';
import { formatDate, formatTime12h } from '../../../../utils/dateUtils';
import { rosterStyles as sx } from '../style';

export function PublishedMatrixTab({
  activeRoster,
  activePublishedRosters,
  activeRosterDate,
  activeRosterDates,
  assignmentsByCell,
  headerMonthYearStr,
  headerPeriodStr,
  canManage,
  downloading,
  onSelectRoster,
  onSelectDate,
  onOpenFeedback,
  onOpenShare,
  onOpenEditRoster,
  onDeleteDraft,
  onDownloadPDF,
  onOpenEditAssignment,
  onOpenRemoveDuty,
  onOpenAddAssignment,
  onOpenNewRoster,
}) {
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
      {activeRoster.status === 'PUBLISHED' &&
        activePublishedRosters.length > 0 &&
        !activeRoster.isHistorical && (
          <Paper variant="outlined" sx={sx.switcherCard}>
            <Stack
              direction="row"
              spacing={2}
              alignItems="center"
              sx={{ flexWrap: 'wrap' }}
            >
              <Typography
                variant="caption"
                sx={{ color: colors.secondaryText, fontWeight: 600 }}
              >
                Select roster
              </Typography>
              <FormControl size="small" sx={{ minWidth: 300 }}>
                <Select
                  value={activeRoster?._id || ''}
                  onChange={(e) => onSelectRoster(e.target.value)}
                  sx={{
                    bgcolor: colors.card,
                    fontWeight: 600,
                    fontSize: '0.875rem',
                  }}
                >
                  {activePublishedRosters.map((r) => (
                    <MenuItem key={r._id} value={r._id}>
                      <Typography variant="body2" fontWeight={600}>
                        {r.title} ({formatDate(r.startDate)} -{' '}
                        {formatDate(r.endDate)})
                      </Typography>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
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
              <Typography variant="h6" sx={sx.cardTitle}>
                {headerMonthYearStr}
              </Typography>
              {activeRoster.isHistorical ? (
                <Chip label="Historical" size="small" variant="outlined" />
              ) : (
                <StatusBadge status={activeRoster.status} />
              )}
            </Stack>
            <Typography
              variant="body2"
              sx={{ color: colors.secondaryText, mt: 0.5 }}
            >
              {activeRoster.title} · {headerPeriodStr}
            </Typography>
          </Box>

          <Stack
            direction="row"
            spacing={1}
            flexWrap="wrap"
            useFlexGap
            alignItems="center"
          >
            {(activeRoster.comments?.length > 0 ||
              activeRoster.status === 'DRAFT') && (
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
                  <AppButton
                    size="small"
                    variant="outlined"
                    color="danger"
                    startIcon={<DeleteOutlineRounded />}
                    onClick={() => onDeleteDraft(activeRoster)}
                  >
                    Delete draft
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
          <Typography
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
          </Typography>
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
            {activeRosterDates.map((dateStr) => (
              <Button
                key={dateStr}
                size="small"
                variant={activeRosterDate === dateStr ? 'contained' : 'outlined'}
                color={activeRosterDate === dateStr ? 'primary' : 'inherit'}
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
              </Button>
            ))}
          </Stack>
        </Stack>
      </Paper>

      {Array.isArray(activeRoster.columns) &&
      activeRoster.columns.length > 0 ? (
        <TableContainer
          component={Paper}
          sx={sx.matrixContainer(activeRoster.columns.length)}
        >
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: colors.lightGrayBg }}>
                {activeRoster.columns.map((col) => (
                  <TableCell
                    key={col.id || col.title}
                    align="center"
                    sx={sx.matrixHeadCell}
                  >
                    <Typography
                      variant="subtitle1"
                      sx={{ fontWeight: 700, color: colors.foreground }}
                    >
                      {col.title}
                    </Typography>
                    <Typography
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
                    </Typography>
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {activeRoster.dutyAreas?.map((da) => (
                <TableRow
                  key={da.id || da.name}
                  sx={{ borderBottom: `1px solid ${colors.borderSoft}` }}
                >
                  {activeRoster.columns.map((col) => {
                    const cellKey = `${da.name}__${col.title}`;
                    const cellAssignments = assignmentsByCell[cellKey] || [];

                    return (
                      <TableCell
                        key={col.id || col.title}
                        sx={sx.matrixBodyCell(activeRoster.columns.length)}
                      >
                        <Box sx={sx.dutyAreaBanner}>
                          <Typography
                            variant="subtitle2"
                            sx={{
                              fontWeight: 700,
                              color: colors.foreground,
                              fontSize: '0.825rem',
                            }}
                          >
                            {da.name}
                          </Typography>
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
                                      >
                                        <Typography
                                          variant="body2"
                                          noWrap
                                          sx={{
                                            fontWeight: 700,
                                            color: colors.foreground,
                                          }}
                                        >
                                          {fullName}
                                        </Typography>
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
                                          <Typography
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
                                          </Typography>
                                        </Stack>
                                      )}
                                      {isCustomTime && (
                                        <Typography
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
                                        </Typography>
                                      )}
                                      {ass.notes && (
                                        <Typography
                                          variant="caption"
                                          sx={{
                                            display: 'block',
                                            fontStyle: 'italic',
                                            color: colors.secondaryText,
                                            mt: 0.25,
                                          }}
                                        >
                                          Note: {ass.notes}
                                        </Typography>
                                      )}
                                    </Box>
                                  </Stack>

                                  {canManage && !activeRoster?.isHistorical && (
                                    <IconButton
                                      size="small"
                                      color="error"
                                      onClick={() => onOpenRemoveDuty(ass)}
                                      sx={{ p: 0.25, ml: 0.5, flexShrink: 0 }}
                                    >
                                      <CloseRounded fontSize="small" />
                                    </IconButton>
                                  )}
                                </Stack>
                              </Box>
                            );
                          })}

                          {cellAssignments.length === 0 && (
                            <Typography
                              variant="caption"
                              sx={{
                                color: colors.secondaryText,
                                fontStyle: 'italic',
                                display: 'block',
                                py: 0.5,
                              }}
                            >
                              No Staff Assigned
                            </Typography>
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
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <Alert severity="warning" sx={{ borderRadius: '10px' }}>
          Roster shift matrix definition not found.
        </Alert>
      )}
    </Box>
  );
}
