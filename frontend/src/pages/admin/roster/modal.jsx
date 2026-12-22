import {
  Alert,
  Box,
  Checkbox,
  Chip,
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  InputLabel,
  List,
  ListItemButton,
  ListItemText,
  MenuItem,
  Paper,
  Radio,
  RadioGroup,
  Select,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Typography,
} from '@mui/material';
import {
  AddRounded,
  CalendarMonthRounded,
  CheckRounded,
  CloseRounded,
  CommentOutlined,
  DeleteOutlineRounded,
  EditOutlined,
  PersonAddRounded,
  PhoneOutlined,
  ScheduleRounded,
  SearchRounded,
  ShareOutlined,
  WarningAmberRounded,
} from '@mui/icons-material';
import { AppButton, AppInput } from '../../../components/common';
import ConfirmDialog from '../../../components/ConfirmDialog';
import InitialsAvatar from '../../../components/InitialsAvatar';
import Modal from '../../../components/Modal';
import RosterEmployeeDropdown from '../../../components/RosterEmployeeDropdown';
import { colors, uiStyles } from '../../../theme/tokens';
import { formatDate, getTodayDateStr } from '../../../utils/dateUtils';
import { createRosterItemId, rosterStyles as sx } from './style';

export function RosterBuilderModal({
  open,
  editingRoster,
  rosterForm,
  matrixTemplates,
  selectedMatrixTemplate,
  loading,
  onChangeForm,
  onSelectMatrixTemplate,
  onSave,
  onClose,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingRoster ? 'Edit Roster Details' : 'Create Hospital Roster'}
      startIcon={editingRoster ? EditOutlined : CalendarMonthRounded}
      maxWidth="md"
      actions={
        <>
          <AppButton onClick={onClose} variant="secondary">
            Cancel
          </AppButton>
          <AppButton variant="primary" onClick={onSave} loading={loading}>
            {editingRoster ? 'Save Changes' : 'Create Draft Roster'}
          </AppButton>
        </>
      }
    >
      <Stack spacing={3} sx={{ pt: 1 }}>
        <AppInput
          label="Roster Title"
          value={rosterForm.title}
          onChange={(e) =>
            onChangeForm((p) => ({ ...p, title: e.target.value }))
          }
          placeholder="e.g. HOSPITAL NURSING ROSTER"
          fullWidth
          required
        />

        <Grid container spacing={2}>
          <Grid xs={6}>
            <AppInput
              label="Start Date"
              type="date"
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={rosterForm.startDate}
              onChange={(e) =>
                onChangeForm((p) => ({ ...p, startDate: e.target.value }))
              }
              required
            />
          </Grid>
          <Grid xs={6}>
            <AppInput
              label="End Date"
              type="date"
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={rosterForm.endDate}
              onChange={(e) =>
                onChangeForm((p) => ({ ...p, endDate: e.target.value }))
              }
              required
            />
          </Grid>
        </Grid>

        {!editingRoster && matrixTemplates.some((item) => item.isActive) && (
          <FormControl fullWidth>
            <InputLabel>Assigned Matrix Template (Optional)</InputLabel>
            <Select
              value={rosterForm.matrixTemplateId || ''}
              label="Assigned Matrix Template (Optional)"
              onChange={(e) => onSelectMatrixTemplate(e.target.value)}
            >
              <MenuItem value="">
                <em>Build a custom roster matrix</em>
              </MenuItem>
              {matrixTemplates
                .filter((matrix) => matrix.isActive)
                .map((matrix) => (
                  <MenuItem key={matrix._id} value={matrix._id}>
                    {matrix.name} ({matrix.assignments?.length || 0} duties)
                  </MenuItem>
                ))}
            </Select>
            <Typography variant="caption" sx={{ color: colors.secondaryText, mt: 0.75 }}>
              These assignments will be copied to every date between the roster
              start and end dates. You can edit individual dates after creation.
            </Typography>
          </FormControl>
        )}

        {!editingRoster && selectedMatrixTemplate && (
          <Paper variant="outlined" sx={uiStyles.modalInfoPanel}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              spacing={2}
            >
              <Box>
                <Typography variant="subtitle2" fontWeight={700}>
                  {selectedMatrixTemplate.name}
                </Typography>
                <Typography variant="body2" sx={{ color: colors.secondaryText }}>
                  {selectedMatrixTemplate.rosterTemplateName} ·{' '}
                  {selectedMatrixTemplate.columns?.length || 0} shifts ·{' '}
                  {selectedMatrixTemplate.dutyAreas?.length || 0} duty areas ·{' '}
                  {selectedMatrixTemplate.assignments?.length || 0} assigned duties
                </Typography>
              </Box>
              <AppButton
                size="small"
                variant="text"
                onClick={() => onSelectMatrixTemplate('')}
              >
                Clear
              </AppButton>
            </Stack>
          </Paper>
        )}

        {!rosterForm.matrixTemplateId && (
          <>
            <Box>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                mb={1}
              >
                <Typography variant="subtitle1" fontWeight={700}>
                  Configurable Shift Columns
                </Typography>
                <AppButton
                  size="small"
                  variant="text"
                  startIcon={<AddRounded />}
                  onClick={() =>
                    onChangeForm((p) => ({
                      ...p,
                      columns: [
                        ...p.columns,
                        {
                          id: createRosterItemId('col'),
                          title: `SHIFT ${p.columns.length + 1}`,
                          startTime: '08:00',
                          endTime: '16:00',
                          order: p.columns.length + 1,
                        },
                      ],
                    }))
                  }
                >
                  Add Shift
                </AppButton>
              </Stack>
              <Stack spacing={1.5}>
                {rosterForm.columns.map((col, idx) => (
                  <Paper key={col.id} variant="outlined" sx={{ p: 1.5, borderRadius: '10px' }}>
                    <Grid container spacing={2} alignItems="center">
                      <Grid xs={12} sm={4}>
                        <AppInput
                          label="Shift Title"
                          size="small"
                          fullWidth
                          value={col.title}
                          onChange={(e) => {
                            const cols = [...rosterForm.columns];
                            cols[idx] = { ...cols[idx], title: e.target.value };
                            onChangeForm((p) => ({ ...p, columns: cols }));
                          }}
                        />
                      </Grid>
                      <Grid xs={5} sm={3}>
                        <AppInput
                          label="Start Time"
                          type="time"
                          size="small"
                          fullWidth
                          InputLabelProps={{ shrink: true }}
                          value={col.startTime}
                          onChange={(e) => {
                            const cols = [...rosterForm.columns];
                            cols[idx] = { ...cols[idx], startTime: e.target.value };
                            onChangeForm((p) => ({ ...p, columns: cols }));
                          }}
                        />
                      </Grid>
                      <Grid xs={5} sm={3}>
                        <AppInput
                          label="End Time"
                          type="time"
                          size="small"
                          fullWidth
                          InputLabelProps={{ shrink: true }}
                          value={col.endTime}
                          onChange={(e) => {
                            const cols = [...rosterForm.columns];
                            cols[idx] = { ...cols[idx], endTime: e.target.value };
                            onChangeForm((p) => ({ ...p, columns: cols }));
                          }}
                        />
                      </Grid>
                      <Grid xs={2} sm={2} sx={{ textAlign: 'right' }}>
                        <IconButton
                          color="error"
                          size="small"
                          disabled={rosterForm.columns.length <= 1}
                          onClick={() =>
                            onChangeForm((p) => ({
                              ...p,
                              columns: p.columns.filter((c) => c.id !== col.id),
                            }))
                          }
                        >
                          <DeleteOutlineRounded fontSize="small" />
                        </IconButton>
                      </Grid>
                    </Grid>
                  </Paper>
                ))}
              </Stack>
            </Box>

            <Box>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                mb={1}
              >
                <Typography variant="subtitle1" fontWeight={700}>
                  Duty Area Rows
                </Typography>
                <AppButton
                  size="small"
                  variant="text"
                  startIcon={<AddRounded />}
                  onClick={() =>
                    onChangeForm((p) => ({
                      ...p,
                      dutyAreas: [
                        ...p.dutyAreas,
                        {
                          id: createRosterItemId('da'),
                          name: `DUTY AREA ${p.dutyAreas.length + 1}`,
                          order: p.dutyAreas.length + 1,
                        },
                      ],
                    }))
                  }
                >
                  Add Row
                </AppButton>
              </Stack>
              <Stack spacing={1.5}>
                {rosterForm.dutyAreas.map((da, idx) => (
                  <Paper key={da.id} variant="outlined" sx={{ p: 1.5, borderRadius: '10px' }}>
                    <Grid container spacing={2} alignItems="center">
                      <Grid xs={10}>
                        <AppInput
                          label="Duty Area Name"
                          size="small"
                          fullWidth
                          value={da.name}
                          onChange={(e) => {
                            const das = [...rosterForm.dutyAreas];
                            das[idx] = { ...das[idx], name: e.target.value };
                            onChangeForm((p) => ({ ...p, dutyAreas: das }));
                          }}
                        />
                      </Grid>
                      <Grid xs={2} sx={{ textAlign: 'right' }}>
                        <IconButton
                          color="error"
                          size="small"
                          disabled={rosterForm.dutyAreas.length <= 1}
                          onClick={() =>
                            onChangeForm((p) => ({
                              ...p,
                              dutyAreas: p.dutyAreas.filter((d) => d.id !== da.id),
                            }))
                          }
                        >
                          <DeleteOutlineRounded fontSize="small" />
                        </IconButton>
                      </Grid>
                    </Grid>
                  </Paper>
                ))}
              </Stack>
            </Box>
          </>
        )}
      </Stack>
    </Modal>
  );
}

export function MatrixTemplateModal({
  open,
  editingMatrixTemplate,
  matrixForm,
  templates,
  matrixLayout,
  loading,
  onChangeForm,
  onSave,
  onClose,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        editingMatrixTemplate
          ? 'Edit Assigned Matrix Template'
          : 'Create Assigned Matrix Template'
      }
      startIcon={CalendarMonthRounded}
      maxWidth="xl"
      actions={
        <>
          <AppButton variant="secondary" onClick={onClose}>
            Cancel
          </AppButton>
          <AppButton variant="primary" onClick={onSave} loading={loading}>
            Save Matrix Template
          </AppButton>
        </>
      }
    >
      <Stack spacing={2.5} sx={{ pt: 1 }}>
        <AppInput
          label="Matrix Template Name"
          value={matrixForm.name}
          onChange={(e) =>
            onChangeForm((p) => ({ ...p, name: e.target.value }))
          }
          required
          fullWidth
        />
        <AppInput
          label="Description (Optional)"
          value={matrixForm.description}
          onChange={(e) =>
            onChangeForm((p) => ({ ...p, description: e.target.value }))
          }
          fullWidth
        />
        <FormControl fullWidth>
          <InputLabel>Roster Layout Template</InputLabel>
          <Select
            value={matrixForm.rosterTemplateId}
            label="Roster Layout Template"
            onChange={(e) =>
              onChangeForm((p) => ({
                ...p,
                rosterTemplateId: e.target.value,
                assignments: [],
              }))
            }
          >
            {templates
              .filter((item) => item.isActive)
              .map((item) => (
                <MenuItem key={item._id} value={item._id}>
                  {item.name} ({item.columns?.length || 0} shifts,{' '}
                  {item.dutyAreas?.length || 0} duty areas)
                </MenuItem>
              ))}
          </Select>
        </FormControl>

        {!templates.some((item) => item.isActive) && (
          <Alert severity="warning" sx={{ borderRadius: '10px' }}>
            Create and activate a roster layout template before creating a
            matrix template.
          </Alert>
        )}

        <Alert severity="info" sx={{ borderRadius: '10px' }}>
          This assigned matrix has no expiration dates. Its duties are copied
          to every date in the roster range you enter when creating a roster. You
          can change individual dates in the roster matrix afterward.
        </Alert>

        <Divider />

        <Typography variant="subtitle1" fontWeight={700}>
          Assigned Duties ({matrixForm.assignments.length})
        </Typography>

        {matrixLayout ? (
          <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 540, borderRadius: '12px' }}>
            <Table
              stickyHeader
              size="small"
              sx={{
                minWidth: Math.max(
                  920,
                  200 + (matrixLayout.columns?.length || 1) * 320,
                ),
              }}
            >
              <TableHead>
                <TableRow>
                  <TableCell sx={{ minWidth: 200, fontWeight: 700 }}>
                    Duty Area
                  </TableCell>
                  {matrixLayout.columns.map((column) => (
                    <TableCell
                      key={column.id}
                      sx={{ minWidth: 320, fontWeight: 700 }}
                    >
                      {column.title}
                      <Typography
                        variant="caption"
                        display="block"
                        sx={{ color: colors.secondaryText }}
                      >
                        {column.startTime}–{column.endTime}
                      </Typography>
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {matrixLayout.dutyAreas.map((area) => (
                  <TableRow key={area.id}>
                    <TableCell sx={{ fontWeight: 700 }}>{area.name}</TableCell>
                    {matrixLayout.columns.map((column) => {
                      const cellAssignments = matrixForm.assignments.filter(
                        (item) =>
                          item.dutyAreaId === area.id &&
                          item.columnId === column.id,
                      );
                      return (
                        <TableCell key={column.id} sx={{ verticalAlign: 'top' }}>
                          <Stack spacing={1}>
                            {cellAssignments.map((assignment) => (
                              <Stack
                                key={assignment.rowKey}
                                direction="row"
                                spacing={0.5}
                                alignItems="center"
                              >
                                <Box sx={{ flex: 1, minWidth: 250 }}>
                                  <RosterEmployeeDropdown
                                    label=""
                                    value={assignment.employeeId}
                                    selectedEmployee={assignment.selectedEmployee}
                                    onChange={(employeeId, employeeObj) =>
                                      onChangeForm((p) => ({
                                        ...p,
                                        assignments: p.assignments.map((item) =>
                                          item.rowKey === assignment.rowKey
                                            ? {
                                                ...item,
                                                employeeId,
                                                selectedEmployee:
                                                  employeeObj || null,
                                              }
                                            : item,
                                        ),
                                      }))
                                    }
                                    disabled={loading}
                                    required
                                  />
                                </Box>
                                <IconButton
                                  size="small"
                                  color="error"
                                  aria-label="Remove assignment"
                                  onClick={() =>
                                    onChangeForm((p) => ({
                                      ...p,
                                      assignments: p.assignments.filter(
                                        (item) =>
                                          item.rowKey !== assignment.rowKey,
                                      ),
                                    }))
                                  }
                                >
                                  <CloseRounded fontSize="small" />
                                </IconButton>
                              </Stack>
                            ))}
                            <AppButton
                              size="small"
                              variant="text"
                              startIcon={<AddRounded />}
                              onClick={() =>
                                onChangeForm((p) => ({
                                  ...p,
                                  assignments: [
                                    ...p.assignments,
                                    {
                                      rowKey: createRosterItemId(
                                        `cell-${area.id}-${column.id}`,
                                      ),
                                      employeeId: '',
                                      selectedEmployee: null,
                                      columnId: column.id,
                                      dutyAreaId: area.id,
                                      notes: '',
                                    },
                                  ],
                                }))
                              }
                            >
                              Add Employee
                            </AppButton>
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
            Select a roster layout template to load its duty matrix.
          </Alert>
        )}
      </Stack>
    </Modal>
  );
}

export function TemplateBuilderModal({
  open,
  editingTemplate,
  templateForm,
  loading,
  onChangeForm,
  onSave,
  onClose,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingTemplate ? 'Edit Roster Template' : 'Create Roster Template'}
      startIcon={ScheduleRounded}
      maxWidth="md"
      actions={
        <>
          <AppButton onClick={onClose} variant="secondary">
            Cancel
          </AppButton>
          <AppButton variant="primary" onClick={onSave} loading={loading}>
            {editingTemplate ? 'Save Layout Template' : 'Create Layout Template'}
          </AppButton>
        </>
      }
    >
      <Stack spacing={3} sx={{ pt: 1 }}>
        <AppInput
          label="Template Name"
          value={templateForm.name}
          onChange={(e) =>
            onChangeForm((p) => ({ ...p, name: e.target.value }))
          }
          placeholder="e.g. ICU 3 Shift Template"
          fullWidth
          required
        />

        <AppInput
          label="Description (Optional)"
          value={templateForm.description}
          onChange={(e) =>
            onChangeForm((p) => ({ ...p, description: e.target.value }))
          }
          placeholder="e.g. Standard 3-shift pattern for Intensive Care Unit"
          fullWidth
        />

        <Box>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            mb={1}
          >
            <Typography variant="subtitle1" fontWeight={700}>
              Template Shift Columns
            </Typography>
            <AppButton
              size="small"
              variant="text"
              startIcon={<AddRounded />}
              onClick={() =>
                onChangeForm((p) => ({
                  ...p,
                  columns: [
                    ...p.columns,
                    {
                      id: createRosterItemId('col'),
                      title: `SHIFT ${p.columns.length + 1}`,
                      startTime: '08:00',
                      endTime: '16:00',
                      order: p.columns.length + 1,
                    },
                  ],
                }))
              }
            >
              Add Shift
            </AppButton>
          </Stack>
          <Stack spacing={1.5}>
            {templateForm.columns.map((col, idx) => (
              <Paper key={col.id} variant="outlined" sx={{ p: 1.5, borderRadius: '10px' }}>
                <Grid container spacing={2} alignItems="center">
                  <Grid xs={12} sm={4}>
                    <AppInput
                      label="Shift Title"
                      size="small"
                      fullWidth
                      value={col.title}
                      onChange={(e) => {
                        const cols = [...templateForm.columns];
                        cols[idx] = { ...cols[idx], title: e.target.value };
                        onChangeForm((p) => ({ ...p, columns: cols }));
                      }}
                    />
                  </Grid>
                  <Grid xs={5} sm={3}>
                    <AppInput
                      label="Start Time"
                      type="time"
                      size="small"
                      fullWidth
                      InputLabelProps={{ shrink: true }}
                      value={col.startTime}
                      onChange={(e) => {
                        const cols = [...templateForm.columns];
                        cols[idx] = { ...cols[idx], startTime: e.target.value };
                        onChangeForm((p) => ({ ...p, columns: cols }));
                      }}
                    />
                  </Grid>
                  <Grid xs={5} sm={3}>
                    <AppInput
                      label="End Time"
                      type="time"
                      size="small"
                      fullWidth
                      InputLabelProps={{ shrink: true }}
                      value={col.endTime}
                      onChange={(e) => {
                        const cols = [...templateForm.columns];
                        cols[idx] = { ...cols[idx], endTime: e.target.value };
                        onChangeForm((p) => ({ ...p, columns: cols }));
                      }}
                    />
                  </Grid>
                  <Grid xs={2} sm={2} sx={{ textAlign: 'right' }}>
                    <IconButton
                      color="error"
                      size="small"
                      disabled={templateForm.columns.length <= 1}
                      onClick={() =>
                        onChangeForm((p) => ({
                          ...p,
                          columns: p.columns.filter((c) => c.id !== col.id),
                        }))
                      }
                    >
                      <DeleteOutlineRounded fontSize="small" />
                    </IconButton>
                  </Grid>
                </Grid>
              </Paper>
            ))}
          </Stack>
        </Box>

        <Box>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            mb={1}
          >
            <Typography variant="subtitle1" fontWeight={700}>
              Template Duty Areas
            </Typography>
            <AppButton
              size="small"
              variant="text"
              startIcon={<AddRounded />}
              onClick={() =>
                onChangeForm((p) => ({
                  ...p,
                  dutyAreas: [
                    ...p.dutyAreas,
                    {
                      id: createRosterItemId('da'),
                      name: `DUTY AREA ${p.dutyAreas.length + 1}`,
                      order: p.dutyAreas.length + 1,
                    },
                  ],
                }))
              }
            >
              Add Duty Area
            </AppButton>
          </Stack>
          <Stack spacing={1.5}>
            {templateForm.dutyAreas.map((da, idx) => (
              <Paper key={da.id} variant="outlined" sx={{ p: 1.5, borderRadius: '10px' }}>
                <Grid container spacing={2} alignItems="center">
                  <Grid xs={10}>
                    <AppInput
                      label="Duty Area Name"
                      size="small"
                      fullWidth
                      value={da.name}
                      onChange={(e) => {
                        const das = [...templateForm.dutyAreas];
                        das[idx] = { ...das[idx], name: e.target.value };
                        onChangeForm((p) => ({ ...p, dutyAreas: das }));
                      }}
                    />
                  </Grid>
                  <Grid xs={2} sx={{ textAlign: 'right' }}>
                    <IconButton
                      color="error"
                      size="small"
                      disabled={templateForm.dutyAreas.length <= 1}
                      onClick={() =>
                        onChangeForm((p) => ({
                          ...p,
                          dutyAreas: p.dutyAreas.filter((d) => d.id !== da.id),
                        }))
                      }
                    >
                      <DeleteOutlineRounded fontSize="small" />
                    </IconButton>
                  </Grid>
                </Grid>
              </Paper>
            ))}
          </Stack>
        </Box>
      </Stack>
    </Modal>
  );
}

export function AssignmentModal({
  open,
  activeRoster,
  activeRosterDate,
  assignmentMode,
  assignmentTarget,
  assignmentForm,
  rangeForm,
  selectedShiftColumnIds,
  selectedEmployeeInfo,
  selectedEmpExistingShifts,
  selectedDaysCount,
  totalAssignmentsCount,
  loading,
  onChangeMode,
  onChangeForm,
  onChangeRangeForm,
  onSelectEmployee,
  onToggleShiftColumn,
  onSave,
  onClose,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Assign Staff to ${assignmentTarget.dutyArea}`}
      startIcon={PersonAddRounded}
      maxWidth="sm"
      actions={
        <>
          <AppButton onClick={onClose} variant="secondary">
            Cancel
          </AppButton>
          <AppButton
            variant="primary"
            onClick={() => onSave(false)}
            loading={loading}
            disabled={
              assignmentMode === 'range' &&
              !assignmentTarget.editingAssignment &&
              selectedShiftColumnIds.length === 0
            }
          >
            {assignmentMode === 'range' && !assignmentTarget.editingAssignment
              ? `Apply Bulk Duty (${totalAssignmentsCount})`
              : 'Assign Staff'}
          </AppButton>
        </>
      }
    >
      <Stack spacing={2.5} sx={{ pt: 1 }}>
        {!assignmentTarget.editingAssignment && (
          <Box sx={sx.tabsBarWrap}>
            <Tabs
              value={assignmentMode}
              onChange={(_, val) => onChangeMode(val)}
              variant="fullWidth"
              sx={sx.tabsSx}
            >
              <Tab label="Apply Date Range (Auto-Assign)" value="range" />
              <Tab label="Single Date Only" value="single" />
            </Tabs>
          </Box>
        )}

        <RosterEmployeeDropdown
          value={assignmentForm.employeeId}
          onChange={(employeeId, employeeObj) => {
            onChangeForm((p) => ({ ...p, employeeId }));
            if (employeeObj) {
              onSelectEmployee(employeeObj);
            }
          }}
          selectedEmployee={selectedEmployeeInfo}
          disabled={loading}
          required
        />

        {selectedEmployeeInfo && (
          <Paper
            variant="outlined"
            sx={{
              ...uiStyles.modalInfoPanel,
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
            }}
          >
            <InitialsAvatar
              name={`${selectedEmployeeInfo.firstName || ''} ${selectedEmployeeInfo.lastName || ''}`}
              src={selectedEmployeeInfo.avatarUrl}
              size={38}
              sx={{ bgcolor: colors.primary }}
            />
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  {selectedEmployeeInfo.firstName} {selectedEmployeeInfo.lastName}
                </Typography>
                <Chip
                  label={selectedEmployeeInfo.employeeId || 'Staff'}
                  size="small"
                  sx={{
                    fontSize: '0.7rem',
                    height: 20,
                    fontWeight: 600,
                    bgcolor: colors.lightGrayBg,
                  }}
                />
              </Stack>
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mt: 0.3 }}>
                <Typography variant="caption" sx={{ color: colors.secondaryText }}>
                  Position: <strong>{selectedEmployeeInfo.positionId?.name || 'Staff'}</strong>
                </Typography>
                {selectedEmployeeInfo.phone && (
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <PhoneOutlined sx={{ fontSize: 13, color: colors.secondaryText }} />
                    <Typography variant="caption" sx={{ color: colors.secondaryText }}>
                      {selectedEmployeeInfo.phone}
                    </Typography>
                  </Stack>
                )}
              </Stack>
            </Box>
          </Paper>
        )}

        {selectedEmpExistingShifts.length > 0 && (
          <Paper
            variant="outlined"
            sx={{
              p: 1.5,
              borderRadius: '10px',
              bgcolor: colors.status.success.light,
              borderColor: colors.status.success.border,
            }}
          >
            <Stack spacing={1}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <ScheduleRounded sx={{ fontSize: 18, color: colors.status.success.main }} />
                <Typography variant="caption" sx={{ fontWeight: 700, color: colors.status.success.text }}>
                  Already assigned on {assignmentForm.date || activeRosterDate} (
                  {selectedEmpExistingShifts.length} shift
                  {selectedEmpExistingShifts.length > 1 ? 's' : ''}):
                </Typography>
              </Stack>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {selectedEmpExistingShifts.map((s, idx) => (
                  <Chip
                    key={s._id || idx}
                    size="small"
                    color="success"
                    variant="outlined"
                    label={`${s.shiftTitle} (${s.startTime} – ${s.endTime}) • ${s.dutyArea}`}
                    sx={{ fontWeight: 600, fontSize: '0.72rem', bgcolor: colors.card }}
                  />
                ))}
              </Stack>
              <Typography variant="caption" sx={{ color: colors.secondaryText, fontSize: '0.72rem' }}>
                Multi-shift assignment supported. Non-overlapping shifts can be
                assigned; overlapping times will be rejected.
              </Typography>
            </Stack>
          </Paper>
        )}

        {assignmentMode === 'range' && !assignmentTarget.editingAssignment && (
          <Stack spacing={2}>
            <Box>
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                sx={{ mb: 1 }}
              >
                <Typography
                  variant="caption"
                  sx={{ fontWeight: 600, color: colors.secondaryText }}
                >
                  Date Range
                </Typography>
                {activeRoster?.startDate && activeRoster?.endDate && (
                  <AppButton
                    size="small"
                    variant="text"
                    onClick={() =>
                      onChangeRangeForm({
                        startDate: getTodayDateStr(activeRoster.startDate),
                        endDate: getTodayDateStr(activeRoster.endDate),
                      })
                    }
                  >
                    Select Entire Roster ({getTodayDateStr(activeRoster.startDate)} –{' '}
                    {getTodayDateStr(activeRoster.endDate)})
                  </AppButton>
                )}
              </Stack>
              <Grid container spacing={2}>
                <Grid xs={6}>
                  <AppInput
                    label="From Date"
                    type="date"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    value={rangeForm.startDate}
                    onChange={(e) =>
                      onChangeRangeForm((p) => ({ ...p, startDate: e.target.value }))
                    }
                    required
                  />
                </Grid>
                <Grid xs={6}>
                  <AppInput
                    label="To Date"
                    type="date"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    value={rangeForm.endDate}
                    onChange={(e) =>
                      onChangeRangeForm((p) => ({ ...p, endDate: e.target.value }))
                    }
                    required
                  />
                </Grid>
              </Grid>
            </Box>

            <Box>
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 600,
                  color: colors.secondaryText,
                  display: 'block',
                  mb: 1,
                }}
              >
                Select Shift Columns ({selectedShiftColumnIds.length} selected)
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {(activeRoster?.columns || []).map((col) => {
                  const colId = col.id || col._id;
                  const isSelected = selectedShiftColumnIds.includes(colId);
                  return (
                    <Chip
                      key={colId}
                      label={`${col.title} (${col.startTime} – ${col.endTime})`}
                      clickable
                      color={isSelected ? 'primary' : 'default'}
                      variant={isSelected ? 'filled' : 'outlined'}
                      onClick={() => onToggleShiftColumn(colId)}
                      sx={{ fontWeight: isSelected ? 700 : 500, fontSize: '0.78rem' }}
                    />
                  );
                })}
              </Stack>
              {selectedShiftColumnIds.length === 0 && (
                <Typography
                  variant="caption"
                  color="error.main"
                  sx={{ mt: 0.5, display: 'block' }}
                >
                  Please select at least one shift column.
                </Typography>
              )}
            </Box>

            <Paper variant="outlined" sx={uiStyles.modalInfoPanel}>
              <Stack spacing={1}>
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                  <Typography variant="subtitle2" fontWeight={700}>
                    Bulk Multi-Shift Assignment Live Preview
                  </Typography>
                  <Chip
                    label={`${totalAssignmentsCount} Duty Slot${totalAssignmentsCount !== 1 ? 's' : ''}`}
                    color={totalAssignmentsCount > 0 ? 'primary' : 'default'}
                    size="small"
                    sx={{ fontWeight: 700 }}
                  />
                </Stack>
                <Divider />
                <Grid container spacing={1}>
                  <Grid xs={6}>
                    <Typography variant="caption" sx={{ color: colors.secondaryText }}>
                      Staff:
                    </Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {selectedEmployeeInfo
                        ? `${selectedEmployeeInfo.firstName} ${selectedEmployeeInfo.lastName}`
                        : 'Select staff above'}
                    </Typography>
                  </Grid>
                  <Grid xs={6}>
                    <Typography variant="caption" sx={{ color: colors.secondaryText }}>
                      Duty Area:
                    </Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {assignmentForm.dutyArea || assignmentTarget.dutyArea || 'Default Area'}
                    </Typography>
                  </Grid>
                  <Grid xs={6}>
                    <Typography variant="caption" sx={{ color: colors.secondaryText }}>
                      Date Span:
                    </Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {rangeForm.startDate && rangeForm.endDate
                        ? `${rangeForm.startDate} to ${rangeForm.endDate} (${selectedDaysCount} day${selectedDaysCount !== 1 ? 's' : ''})`
                        : '—'}
                    </Typography>
                  </Grid>
                  <Grid xs={6}>
                    <Typography variant="caption" sx={{ color: colors.secondaryText }}>
                      Selected Shifts:
                    </Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {selectedShiftColumnIds.length > 0
                        ? (activeRoster?.columns || [])
                            .filter((c) => selectedShiftColumnIds.includes(c.id || c._id))
                            .map((c) => c.title)
                            .join(', ')
                        : 'None'}
                    </Typography>
                  </Grid>
                </Grid>
                <Typography
                  variant="caption"
                  sx={{ color: colors.secondaryText, fontSize: '0.72rem', fontStyle: 'italic' }}
                >
                  Strict All-or-Nothing check: Employment-date issues, duplicate
                  assignments, or overlapping shifts reject the entire batch.
                </Typography>
              </Stack>
            </Paper>
          </Stack>
        )}

        {(assignmentMode === 'single' || assignmentTarget.editingAssignment) && (
          <Grid container spacing={2}>
            <Grid xs={6}>
              <AppInput
                label="Start Time"
                type="time"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={assignmentForm.startTime}
                onChange={(e) =>
                  onChangeForm((p) => ({ ...p, startTime: e.target.value }))
                }
              />
            </Grid>
            <Grid xs={6}>
              <AppInput
                label="End Time"
                type="time"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={assignmentForm.endTime}
                onChange={(e) =>
                  onChangeForm((p) => ({ ...p, endTime: e.target.value }))
                }
              />
            </Grid>
          </Grid>
        )}

        <AppInput
          label="Notes (Optional)"
          value={assignmentForm.notes}
          onChange={(e) =>
            onChangeForm((p) => ({ ...p, notes: e.target.value }))
          }
          fullWidth
        />
      </Stack>
    </Modal>
  );
}

export function ConflictConfirmModal({ conflictPrompt, onOverwrite, onClose }) {
  return (
    <Modal
      open={conflictPrompt.open}
      onClose={onClose}
      title="Existing Assignment Conflict"
      description={conflictPrompt.message}
      startIcon={WarningAmberRounded}
      maxWidth="sm"
      actions={
        <>
          <AppButton variant="secondary" onClick={onClose}>
            Cancel
          </AppButton>
          <AppButton variant="danger" onClick={onOverwrite}>
            Overwrite Existing
          </AppButton>
        </>
      }
    >
      <Stack spacing={2}>
        <Paper
          variant="outlined"
          sx={{
            p: 2,
            maxHeight: 180,
            overflowY: 'auto',
            borderRadius: '10px',
            bgcolor: colors.status.danger.light,
            borderColor: colors.status.danger.border,
          }}
        >
          <Typography
            variant="subtitle2"
            sx={{ fontWeight: 700, color: colors.status.danger.main }}
            gutterBottom
          >
            Conflicting Dates:
          </Typography>
          {conflictPrompt.existingAssignments?.map((item, i) => (
            <Typography
              key={i}
              variant="caption"
              sx={{
                display: 'block',
                color: colors.status.danger.text,
                fontWeight: 600,
              }}
            >
              • {item.date ? getTodayDateStr(item.date) : item}:{' '}
              {item.shiftTitle || 'Assigned'} in {item.dutyArea || 'Duty Area'}
            </Typography>
          ))}
        </Paper>
        <Typography variant="body2" sx={{ color: colors.secondaryText }}>
          Choose whether to keep existing assignments or overwrite all
          conflicting dates with the new shift assignment.
        </Typography>
      </Stack>
    </Modal>
  );
}

export function ShareReviewModal({
  open,
  reviewerSearch,
  filteredReviewerEmployees,
  selectedReviewerIds,
  loading,
  onChangeSearch,
  onToggleReviewer,
  onSave,
  onClose,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Share Roster for Review"
      startIcon={ShareOutlined}
      maxWidth="sm"
      actions={
        <>
          <AppButton onClick={onClose} variant="secondary">
            Cancel
          </AppButton>
          <AppButton variant="primary" onClick={onSave} loading={loading}>
            Share with Selected ({selectedReviewerIds.length})
          </AppButton>
        </>
      }
    >
      <Stack spacing={2} sx={{ pt: 1 }}>
        <Typography variant="body2" sx={{ color: colors.secondaryText }}>
          Select active employees who have permission to create or modify rosters.
        </Typography>

        <AppInput
          size="small"
          placeholder="Search employee..."
          value={reviewerSearch}
          onChange={(e) => onChangeSearch(e.target.value)}
          startIcon={SearchRounded}
        />

        <Paper variant="outlined" sx={{ maxHeight: 260, overflowY: 'auto', borderRadius: '10px' }}>
          <List dense>
            {filteredReviewerEmployees.length === 0 && (
              <ListItemText
                sx={{ p: 2 }}
                primary="No roster managers found"
                secondary="Only active employees with roster management access can be selected."
              />
            )}
            {filteredReviewerEmployees.map((emp) => {
              const uId = String(emp.userId._id);
              const isChecked = selectedReviewerIds.includes(uId);

              return (
                <ListItemButton key={emp._id} onClick={() => onToggleReviewer(uId)}>
                  <Checkbox
                    checked={isChecked}
                    edge="start"
                    tabIndex={-1}
                    disableRipple
                  />
                  <ListItemText
                    primary={`${emp.firstName} ${emp.lastName}`}
                    secondary={`${emp.employeeId || 'Staff'} • ${emp.positionId?.name || 'Position'}`}
                  />
                </ListItemButton>
              );
            })}
          </List>
        </Paper>
      </Stack>
    </Modal>
  );
}

export function FeedbackModal({
  open,
  activeRoster,
  newCommentText,
  canManage,
  onChangeComment,
  onAddComment,
  onResolveComment,
  onClose,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Roster Review Feedback Comments"
      startIcon={CommentOutlined}
      maxWidth="sm"
      actions={
        <>
          <AppButton onClick={onClose} variant="secondary">
            Close
          </AppButton>
          <AppButton
            variant="primary"
            onClick={onAddComment}
            disabled={!newCommentText.trim()}
          >
            Post Comment
          </AppButton>
        </>
      }
    >
      <Stack spacing={2} sx={{ pt: 1 }}>
        <Box sx={{ maxHeight: 260, overflowY: 'auto' }}>
          {activeRoster?.comments?.length === 0 ? (
            <Typography
              variant="body2"
              sx={{ color: colors.secondaryText, fontStyle: 'italic', py: 2, textAlign: 'center' }}
            >
              No feedback comments yet.
            </Typography>
          ) : (
            <Stack spacing={1.5}>
              {activeRoster?.comments?.map((c) => (
                <Paper
                  key={c._id}
                  variant="outlined"
                  sx={{
                    p: 1.5,
                    borderRadius: '10px',
                    bgcolor: c.resolved ? colors.status.success.light : colors.background,
                    borderColor: c.resolved ? colors.status.success.border : colors.border,
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                    <Box>
                      <Typography variant="subtitle2" fontWeight={700}>
                        {c.userId?.name || 'Reviewer'}
                      </Typography>
                      <Typography variant="body2">{c.comment}</Typography>
                      <Typography variant="caption" sx={{ color: colors.secondaryText }}>
                        {new Date(c.createdAt).toLocaleString()}
                      </Typography>
                    </Box>
                    {canManage && !c.resolved && (
                      <AppButton
                        size="small"
                        variant="text"
                        startIcon={<CheckRounded />}
                        onClick={() => onResolveComment(c._id)}
                      >
                        Resolve
                      </AppButton>
                    )}
                    {c.resolved && (
                      <Chip label="Resolved" size="small" color="success" sx={{ height: 22 }} />
                    )}
                  </Stack>
                </Paper>
              ))}
            </Stack>
          )}
        </Box>

        <Divider />

        <AppInput
          label="Add Review Feedback"
          placeholder="e.g. Please change Nurse A from NICU morning to PICU morning on 15 Sep."
          value={newCommentText}
          onChange={(e) => onChangeComment(e.target.value)}
          multiline
          rows={2}
          fullWidth
        />
      </Stack>
    </Modal>
  );
}

export function RemoveDutyModal({
  removeDutyModal,
  onChangeScope,
  onConfirm,
  onClose,
}) {
  return (
    <Modal
      open={removeDutyModal.open}
      onClose={onClose}
      title="Remove Duty"
      description="Select which scheduled assignment dates to remove."
      maxWidth="xs"
      actions={
        <>
          <AppButton variant="secondary" onClick={onClose}>
            Cancel
          </AppButton>
          <AppButton variant="danger" onClick={onConfirm}>
            Remove Duty
          </AppButton>
        </>
      }
    >
      {removeDutyModal.assignment && (
        <Stack spacing={2}>
          <Box sx={uiStyles.modalInfoPanel}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: colors.foreground }}>
              {removeDutyModal.assignment.employeeId?.name ||
                removeDutyModal.assignment.employeeName ||
                'Employee'}
            </Typography>
            <Typography variant="body2" sx={{ color: colors.secondaryText, mt: 0.5 }}>
              <strong>Duty:</strong> {removeDutyModal.assignment.shiftTitle} →{' '}
              {removeDutyModal.assignment.dutyArea}
            </Typography>
            <Typography variant="body2" sx={{ color: colors.secondaryText, mt: 0.25 }}>
              <strong>Date:</strong>{' '}
              {removeDutyModal.assignment.date
                ? formatDate(removeDutyModal.assignment.date)
                : '—'}
            </Typography>
          </Box>

          <Typography variant="body2" sx={{ fontWeight: 600, color: colors.foreground }}>
            How would you like to remove this duty?
          </Typography>

          <RadioGroup
            value={removeDutyModal.scope}
            onChange={(e) => onChangeScope(e.target.value)}
          >
            <FormControlLabel
              value="THIS_DATE"
              control={<Radio size="small" color="primary" />}
              label={
                <Typography variant="body2" sx={{ fontWeight: 500, color: colors.foreground }}>
                  This date only
                </Typography>
              }
            />
            <FormControlLabel
              value="ALL_APPLICABLE_DATES"
              control={<Radio size="small" color="primary" />}
              label={
                <Typography variant="body2" sx={{ fontWeight: 500, color: colors.foreground }}>
                  This duty for all applicable dates
                </Typography>
              }
            />
          </RadioGroup>
        </Stack>
      )}
    </Modal>
  );
}

export function RosterConfirmDialogs({
  publishEditConfirm,
  deleteConfirm,
  onConfirmPublishEdit,
  onClosePublishEdit,
  onConfirmDelete,
  onCloseDelete,
}) {
  return (
    <>
      <ConfirmDialog
        open={publishEditConfirm.open}
        title="Update Published Roster?"
        description="This roster is already published. Any modifications to shift assignments will be visible to employees immediately."
        confirmText="Update Roster"
        onConfirm={onConfirmPublishEdit}
        onClose={onClosePublishEdit}
      />

      <ConfirmDialog
        open={deleteConfirm.open}
        title={deleteConfirm.title || 'Confirm Delete'}
        description={deleteConfirm.description || 'This action cannot be undone.'}
        confirmText="Delete"
        cancelText="Cancel"
        danger={true}
        onConfirm={onConfirmDelete}
        onClose={onCloseDelete}
      />
    </>
  );
}
