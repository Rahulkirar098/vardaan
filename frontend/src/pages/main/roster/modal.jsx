import {
  Box,
  Chip,
  FormControlLabel,
  Grid,
  List,
  ListItemButton,
  ListItemText,
  Paper,
  Stack,
} from '@mui/material';
import {
  AddRounded,
  CalendarMonthRounded,
  CheckRounded,
  CloseRounded,
  CommentOutlined,
  ContentCopyRounded,
  DeleteOutlineRounded,
  EditOutlined,
  PersonAddRounded,
  PhoneOutlined,
  ScheduleRounded,
  ShareOutlined,
  WarningAmberRounded,
} from '@mui/icons-material';

import { RosterEmployeeDropdown } from '../../../components/features';
import { colors, uiStyles } from '../../../theme/tokens';
import { formatDate, getTodayDateStr } from '../../../utils/date';
import { createRosterItemId, rosterStyles as sx } from './styles';
import {
  AppAlert,
  AppButton,
  AppCheckbox,
  AppDataTable,
  AppDatePicker,
  AppDivider,
  AppIconButton,
  AppInput,
  AppRadio,
  AppRadioGroup,
  AppSearchInput,
  AppSelect,
  AppTab,
  AppTabs,
  AppText,
  ConfirmDialog,
  InitialsAvatar,
  Modal,
} from '../../../components/common';

export function RosterBuilderModal({
  open,
  editingRoster,
  rosterForm,
  templates = [],
  matrixTemplates,
  selectedMatrixTemplate,
  loading,
  onChangeForm,
  onSelectTemplate,
  onSelectMatrixTemplate,
  onSave,
  onClose,
}) {
  const activeLayoutTemplates = templates.filter((t) => t.isActive);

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
          <Grid size={{ xs: 12, sm: 6 }}>
            <AppDatePicker
              label="Start Date"
              fullWidth
              value={rosterForm.startDate}
              onChange={(e) =>
                onChangeForm((p) => ({ ...p, startDate: e.target.value }))
              }
              required
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <AppDatePicker
              label="End Date"
              fullWidth
              value={rosterForm.endDate}
              onChange={(e) =>
                onChangeForm((p) => ({ ...p, endDate: e.target.value }))
              }
              required
            />
          </Grid>
        </Grid>

        {!editingRoster && matrixTemplates.some((item) => item.isActive !== false) && (
          <AppSelect
            label="Assigned Matrix Template (Optional)"
            value={rosterForm.matrixTemplateId || ''}
            onChange={(e) => onSelectMatrixTemplate(e.target.value)}
            options={[
              { value: '', label: 'Build or pick a layout template' },
              ...matrixTemplates
                .filter((matrix) => matrix.isActive !== false)
                .map((matrix) => ({
                  value: matrix._id,
                  label: `${matrix.name} (${matrix.assignments?.length || 0} duties)`,
                })),
            ]}
            helperText="These assignments will be copied to every date between the roster start and end dates. You can edit individual dates after creation."
            fullWidth
          />
        )}

        {!editingRoster &&
          !rosterForm.matrixTemplateId &&
          activeLayoutTemplates.length > 0 &&
          onSelectTemplate && (
            <AppSelect
              label="Roster Layout Template (Optional)"
              value={rosterForm.templateId || ''}
              onChange={(e) => onSelectTemplate(e.target.value)}
              options={[
                { value: '', label: 'Custom shift columns & duty areas' },
                ...activeLayoutTemplates.map((tpl) => ({
                  value: tpl._id,
                  label: `${tpl.name} (${tpl.columns?.length || 0} shifts, ${tpl.dutyAreas?.length || 0} areas)`,
                })),
              ]}
              helperText="Pre-fills shift columns and duty area rows, which you can customize below."
              fullWidth
            />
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
                <AppText variant="subtitle2" fontWeight={700}>
                  {selectedMatrixTemplate.name}
                </AppText>
                <AppText variant="body2" sx={{ color: colors.secondaryText }}>
                  {selectedMatrixTemplate.rosterTemplateName} ·{' '}
                  {selectedMatrixTemplate.columns?.length || 0} shifts ·{' '}
                  {selectedMatrixTemplate.dutyAreas?.length || 0} duty areas ·{' '}
                  {selectedMatrixTemplate.assignments?.length || 0} assigned duties
                </AppText>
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
                <AppText variant="subtitle1" fontWeight={700}>
                  Configurable Shift Columns
                </AppText>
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
                      <Grid size={{ xs: 12, sm: 4 }}>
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
                      <Grid size={{ xs: 5, sm: 3 }}>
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
                      <Grid size={{ xs: 5, sm: 3 }}>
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
                      <Grid size={{ xs: 2, sm: 2 }} sx={{ textAlign: 'right' }}>
                        <AppIconButton
                          color="error"
                          size="small"
                          aria-label={`Remove shift ${col.title || idx + 1}`}
                          disabled={rosterForm.columns.length <= 1}
                          onClick={() =>
                            onChangeForm((p) => ({
                              ...p,
                              columns: p.columns.filter((c) => c.id !== col.id),
                            }))
                          }
                        >
                          <DeleteOutlineRounded fontSize="small" />
                        </AppIconButton>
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
                <AppText variant="subtitle1" fontWeight={700}>
                  Duty Area Rows
                </AppText>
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
                      <Grid size={{ xs: 10 }}>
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
                      <Grid size={{ xs: 2 }} sx={{ textAlign: 'right' }}>
                        <AppIconButton
                          color="error"
                          size="small"
                          aria-label={`Remove duty area ${da.name || idx + 1}`}
                          disabled={rosterForm.dutyAreas.length <= 1}
                          onClick={() =>
                            onChangeForm((p) => ({
                              ...p,
                              dutyAreas: p.dutyAreas.filter((d) => d.id !== da.id),
                            }))
                          }
                        >
                          <DeleteOutlineRounded fontSize="small" />
                        </AppIconButton>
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
        <AppSelect
          label="Roster Layout Template"
          value={matrixForm.rosterTemplateId}
          onChange={(e) =>
            onChangeForm((p) => ({
              ...p,
              rosterTemplateId: e.target.value,
              assignments: [],
            }))
          }
          options={templates
            .filter((item) => item.isActive)
            .map((item) => ({
              value: item._id,
              label: `${item.name} (${item.columns?.length || 0} shifts, ${item.dutyAreas?.length || 0} duty areas)`,
            }))}
          fullWidth
        />

        {!templates.some((item) => item.isActive) && (
          <AppAlert severity="warning" sx={{ borderRadius: '10px' }}>
            Create and activate a roster layout template before creating a
            matrix template.
          </AppAlert>
        )}

        <AppAlert severity="info" sx={{ borderRadius: '10px' }}>
          This assigned matrix has no expiration dates. Its duties are copied
          to every date in the roster range you enter when creating a roster. You
          can change individual dates in the roster matrix afterward.
        </AppAlert>

        <AppDivider />

        <AppText variant="subtitle1" fontWeight={700}>
          Assigned Duties ({matrixForm.assignments.length})
        </AppText>

        {matrixLayout ? (
          <AppDataTable
            stickyHeader
            size="small"
            maxHeight={540}
            showSerialNumber={false}
            pagination={false}
            minWidth={Math.max(
              920,
              200 + (matrixLayout.columns?.length || 1) * 320,
            )}
            getRowKey={(area) => area.id}
            rows={matrixLayout.dutyAreas || []}
            columns={[
              {
                key: '__dutyArea__',
                label: 'Duty Area',
                minWidth: 200,
                headerSx: { fontWeight: 700, color: colors.textPrimary },
                cellSx: { fontWeight: 700, whiteSpace: 'normal' },
                render: (area) => area.name,
              },
              ...(matrixLayout.columns || []).map((column) => ({
                key: column.id,
                minWidth: 320,
                headerSx: { fontWeight: 700, color: colors.textPrimary },
                cellSx: { verticalAlign: 'top', whiteSpace: 'normal' },
                renderHeader: () => (
                  <>
                    {column.title}
                    <AppText
                      variant="caption"
                      display="block"
                      sx={{ color: colors.secondaryText }}
                    >
                      {column.startTime}–{column.endTime}
                    </AppText>
                  </>
                ),
                render: (area) => {
                  const cellAssignments = matrixForm.assignments.filter(
                    (item) =>
                      item.dutyAreaId === area.id &&
                      item.columnId === column.id,
                  );
                  return (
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
                          <AppIconButton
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
                          </AppIconButton>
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
                  );
                },
              })),
            ]}
          />
        ) : (
          <AppAlert severity="warning" sx={{ borderRadius: '10px' }}>
            Select a roster layout template to load its duty matrix.
          </AppAlert>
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
            <AppText variant="subtitle1" fontWeight={700}>
              Template Shift Columns
            </AppText>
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
                  <Grid size={{ xs: 12, sm: 4 }}>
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
                  <Grid size={{ xs: 5, sm: 3 }}>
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
                  <Grid size={{ xs: 5, sm: 3 }}>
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
                  <Grid size={{ xs: 2, sm: 2 }} sx={{ textAlign: 'right' }}>
                    <AppIconButton
                      color="error"
                      size="small"
                      aria-label={`Remove shift ${col.title || idx + 1}`}
                      disabled={templateForm.columns.length <= 1}
                      onClick={() =>
                        onChangeForm((p) => ({
                          ...p,
                          columns: p.columns.filter((c) => c.id !== col.id),
                        }))
                      }
                    >
                      <DeleteOutlineRounded fontSize="small" />
                    </AppIconButton>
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
            <AppText variant="subtitle1" fontWeight={700}>
              Template Duty Areas
            </AppText>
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
                  <Grid size={{ xs: 10 }}>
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
                  <Grid size={{ xs: 2 }} sx={{ textAlign: 'right' }}>
                    <AppIconButton
                      color="error"
                      size="small"
                      aria-label={`Remove duty area ${da.name || idx + 1}`}
                      disabled={templateForm.dutyAreas.length <= 1}
                      onClick={() =>
                        onChangeForm((p) => ({
                          ...p,
                          dutyAreas: p.dutyAreas.filter((d) => d.id !== da.id),
                        }))
                      }
                    >
                      <DeleteOutlineRounded fontSize="small" />
                    </AppIconButton>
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
  selectedEmpLeaveWarnings = [],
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
  const isEditing = Boolean(assignmentTarget.editingAssignment);
  const rosterColumns = activeRoster?.columns || [];
  const rosterDutyAreas = activeRoster?.dutyAreas || [];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        isEditing
          ? `Edit Duty • ${assignmentForm.dutyArea || assignmentTarget.dutyArea}`
          : `Assign Staff to ${assignmentTarget.dutyArea}`
      }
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
              !isEditing &&
              selectedShiftColumnIds.length === 0
            }
          >
            {isEditing
              ? 'Save Override'
              : assignmentMode === 'range'
                ? `Apply Bulk Duty (${totalAssignmentsCount})`
                : 'Assign Staff'}
          </AppButton>
        </>
      }
    >
      <Stack spacing={2.5} sx={{ pt: 1 }}>
        {!isEditing && (
          <Box sx={sx.tabsBarWrap}>
            <AppTabs
              value={assignmentMode}
              onChange={(_, val) => onChangeMode(val)}
              variant="fullWidth"
              sx={sx.tabsSx}
            >
              <AppTab label="Apply Date Range (Auto-Assign)" value="range" />
              <AppTab label="Single Date Only" value="single" />
            </AppTabs>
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
                <AppText variant="subtitle2" sx={{ fontWeight: 700 }}>
                  {selectedEmployeeInfo.firstName} {selectedEmployeeInfo.lastName}
                </AppText>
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
                <AppText variant="caption" sx={{ color: colors.secondaryText }}>
                  Position: <strong>{selectedEmployeeInfo.positionId?.name || 'Staff'}</strong>
                </AppText>
                {selectedEmployeeInfo.phone && (
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <PhoneOutlined sx={{ fontSize: 13, color: colors.secondaryText }} />
                    <AppText variant="caption" sx={{ color: colors.secondaryText }}>
                      {selectedEmployeeInfo.phone}
                    </AppText>
                  </Stack>
                )}
              </Stack>
            </Box>
          </Paper>
        )}

        {selectedEmpLeaveWarnings.length > 0 && (
          <AppAlert severity="warning" sx={{ borderRadius: '10px' }}>
            <AppText variant="caption" sx={{ fontWeight: 700, display: 'block' }}>
              Leave Alert: This employee has{' '}
              {selectedEmpLeaveWarnings.length} leave{' '}
              {selectedEmpLeaveWarnings.length === 1 ? 'entry' : 'entries'} in the
              selected period:
            </AppText>
            {selectedEmpLeaveWarnings.slice(0, 3).map((lv, idx) => (
              <AppText key={idx} variant="caption" sx={{ display: 'block' }}>
                • {formatDate(lv.startDate)}
                {lv.endDate && lv.endDate !== lv.startDate
                  ? ` to ${formatDate(lv.endDate)}`
                  : ''}{' '}
                ({lv.leaveType} — {lv.status})
              </AppText>
            ))}
          </AppAlert>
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
                <AppText variant="caption" sx={{ fontWeight: 700, color: colors.status.success.text }}>
                  {assignmentMode === 'range' && !isEditing
                    ? `Existing assignments across selected dates (${selectedEmpExistingShifts.length}):`
                    : `Already assigned on ${assignmentForm.date || activeRosterDate} (${selectedEmpExistingShifts.length} shift${selectedEmpExistingShifts.length > 1 ? 's' : ''}):`}
                </AppText>
              </Stack>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {selectedEmpExistingShifts.slice(0, 8).map((s, idx) => (
                  <Chip
                    key={s._id || idx}
                    size="small"
                    color="success"
                    variant="outlined"
                    label={`${getTodayDateStr(s.date)} · ${s.shiftTitle} (${s.startTime} – ${s.endTime}) • ${s.dutyArea}`}
                    sx={{ fontWeight: 600, fontSize: '0.72rem', bgcolor: colors.card }}
                  />
                ))}
              </Stack>
              <AppText variant="caption" sx={{ color: colors.secondaryText, fontSize: '0.72rem' }}>
                Non-overlapping shifts are supported; conflicting or overlapping times
                can be reviewed before overwriting.
              </AppText>
            </Stack>
          </Paper>
        )}

        {assignmentMode === 'range' && !isEditing && (
          <Stack spacing={2}>
            {rosterDutyAreas.length > 0 && (
              <AppSelect
                label="Duty Area"
                value={assignmentForm.dutyArea || assignmentTarget.dutyArea}
                onChange={(e) =>
                  onChangeForm((p) => ({ ...p, dutyArea: e.target.value }))
                }
                options={rosterDutyAreas.map((da) => ({
                  value: da.name,
                  label: da.name,
                }))}
                fullWidth
              />
            )}
            <Box>
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                sx={{ mb: 1 }}
              >
                <AppText
                  variant="caption"
                  sx={{ fontWeight: 600, color: colors.secondaryText }}
                >
                  Date Range
                </AppText>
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
                <Grid size={{ xs: 12, sm: 6 }}>
                  <AppDatePicker
                    label="From Date"
                    fullWidth
                    value={rangeForm.startDate}
                    onChange={(e) =>
                      onChangeRangeForm((p) => ({ ...p, startDate: e.target.value }))
                    }
                    required
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <AppDatePicker
                    label="To Date"
                    fullWidth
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
              <AppText
                variant="caption"
                sx={{
                  fontWeight: 600,
                  color: colors.secondaryText,
                  display: 'block',
                  mb: 1,
                }}
              >
                Select Shift Columns ({selectedShiftColumnIds.length} selected)
              </AppText>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {rosterColumns.map((col) => {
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
                <AppText
                  variant="caption"
                  color="error.main"
                  sx={{ mt: 0.5, display: 'block' }}
                >
                  Please select at least one shift column.
                </AppText>
              )}
            </Box>

            <Paper variant="outlined" sx={uiStyles.modalInfoPanel}>
              <Stack spacing={1}>
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                  <AppText variant="subtitle2" fontWeight={700}>
                    Bulk Multi-Shift Assignment Live Preview
                  </AppText>
                  <Chip
                    label={`${totalAssignmentsCount} Duty Slot${totalAssignmentsCount !== 1 ? 's' : ''}`}
                    color={totalAssignmentsCount > 0 ? 'primary' : 'default'}
                    size="small"
                    sx={{ fontWeight: 700 }}
                  />
                </Stack>
                <AppDivider />
                <Grid container spacing={1}>
                  <Grid size={{ xs: 6 }}>
                    <AppText variant="caption" sx={{ color: colors.secondaryText }}>
                      Staff:
                    </AppText>
                    <AppText variant="body2" fontWeight={600}>
                      {selectedEmployeeInfo
                        ? `${selectedEmployeeInfo.firstName} ${selectedEmployeeInfo.lastName}`
                        : 'Select staff above'}
                    </AppText>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <AppText variant="caption" sx={{ color: colors.secondaryText }}>
                      Duty Area:
                    </AppText>
                    <AppText variant="body2" fontWeight={600}>
                      {assignmentForm.dutyArea || assignmentTarget.dutyArea || 'Default Area'}
                    </AppText>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <AppText variant="caption" sx={{ color: colors.secondaryText }}>
                      Date Span:
                    </AppText>
                    <AppText variant="body2" fontWeight={600}>
                      {rangeForm.startDate && rangeForm.endDate
                        ? `${rangeForm.startDate} to ${rangeForm.endDate} (${selectedDaysCount} day${selectedDaysCount !== 1 ? 's' : ''})`
                        : '—'}
                    </AppText>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <AppText variant="caption" sx={{ color: colors.secondaryText }}>
                      Selected Shifts:
                    </AppText>
                    <AppText variant="body2" fontWeight={600}>
                      {selectedShiftColumnIds.length > 0
                        ? rosterColumns
                            .filter((c) => selectedShiftColumnIds.includes(c.id || c._id))
                            .map((c) => c.title)
                            .join(', ')
                        : 'None'}
                    </AppText>
                  </Grid>
                </Grid>
                <AppText
                  variant="caption"
                  sx={{ color: colors.secondaryText, fontSize: '0.72rem', fontStyle: 'italic' }}
                >
                  Conflicts with existing duties open a confirmation dialog where you
                  can choose to overwrite them.
                </AppText>
              </Stack>
            </Paper>
          </Stack>
        )}

        {(assignmentMode === 'single' || isEditing) && (
          <Stack spacing={2}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <AppDatePicker
                  label="Duty Date"
                  fullWidth
                  value={assignmentForm.date}
                  min={activeRoster?.startDate ? getTodayDateStr(activeRoster.startDate) : undefined}
                  max={activeRoster?.endDate ? getTodayDateStr(activeRoster.endDate) : undefined}
                  onChange={(e) =>
                    onChangeForm((p) => ({ ...p, date: e.target.value }))
                  }
                  required
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <AppSelect
                  label="Duty Area"
                  value={assignmentForm.dutyArea}
                  onChange={(e) =>
                    onChangeForm((p) => ({ ...p, dutyArea: e.target.value }))
                  }
                  options={rosterDutyAreas.map((da) => ({
                    value: da.name,
                    label: da.name,
                  }))}
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <AppSelect
                  label="Shift Column"
                  value={assignmentForm.columnId}
                  onChange={(e) => {
                    const col = rosterColumns.find(
                      (c) => (c.id || c._id) === e.target.value,
                    );
                    onChangeForm((p) => ({
                      ...p,
                      columnId: e.target.value,
                      shiftTitle: col?.title || p.shiftTitle,
                      startTime: col?.startTime || p.startTime,
                      endTime: col?.endTime || p.endTime,
                    }));
                  }}
                  options={rosterColumns.map((col) => ({
                    value: col.id || col._id,
                    label: `${col.title} (${col.startTime} – ${col.endTime})`,
                  }))}
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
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
              <Grid size={{ xs: 6 }}>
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
          </Stack>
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
          <AppText
            variant="subtitle2"
            sx={{ fontWeight: 700, color: colors.status.danger.main }}
            gutterBottom
          >
            Conflicting Dates:
          </AppText>
          {conflictPrompt.existingAssignments?.map((item, i) => (
            <AppText
              key={i}
              variant="caption"
              sx={{
                display: 'block',
                color: colors.status.danger.text,
                fontWeight: 600,
              }}
            >
              • {item.date ? getTodayDateStr(item.date) : item}:{' '}
              {item.conflictingShiftTitle || item.shiftTitle || 'Assigned'}
              {item.dutyArea ? ` in ${item.dutyArea}` : ''}
              {item.rosterTitle ? ` (${item.rosterTitle})` : ''}
              {item.conflictingTimes ? ` (${item.conflictingTimes})` : ''}
            </AppText>
          ))}
        </Paper>
        <AppText variant="body2" sx={{ color: colors.secondaryText }}>
          Choose whether to keep existing assignments or overwrite all
          conflicting dates with the new shift assignment.
        </AppText>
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
        <AppText variant="body2" sx={{ color: colors.secondaryText }}>
          Select active staff who have Roster View or Roster Management permission to
          review and comment on this draft.
        </AppText>

        <AppSearchInput
          size="small"
          placeholder="Search employee..."
          value={reviewerSearch}
          onChange={(e) => onChangeSearch(e.target.value)}
        />

        <Paper variant="outlined" sx={{ maxHeight: 260, overflowY: 'auto', borderRadius: '10px' }}>
          <List dense>
            {filteredReviewerEmployees.length === 0 && (
              <ListItemText
                sx={{ p: 2 }}
                primary="No eligible reviewers found"
                secondary="Active employees with Roster View or Management permission can be selected."
              />
            )}
            {filteredReviewerEmployees.map((emp) => {
              const uId = String(emp.userId._id);
              const isChecked = selectedReviewerIds.includes(uId);

              return (
                <ListItemButton key={emp._id} onClick={() => onToggleReviewer(uId)}>
                  <AppCheckbox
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
  loading = false,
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
            loading={loading}
            disabled={loading || !newCommentText.trim()}
          >
            Post Comment
          </AppButton>
        </>
      }
    >
      <Stack spacing={2} sx={{ pt: 1 }}>
        <Box sx={{ maxHeight: 260, overflowY: 'auto' }}>
          {activeRoster?.comments?.length === 0 ? (
            <AppText
              variant="body2"
              sx={{ color: colors.secondaryText, fontStyle: 'italic', py: 2, textAlign: 'center' }}
            >
              No feedback comments yet.
            </AppText>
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
                      <AppText variant="subtitle2" fontWeight={700}>
                        {c.userId?.name || 'Reviewer'}
                      </AppText>
                      <AppText variant="body2">{c.comment}</AppText>
                      <AppText variant="caption" sx={{ color: colors.secondaryText }}>
                        {new Date(c.createdAt).toLocaleString()}
                      </AppText>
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

        <AppDivider />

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
            <AppText variant="subtitle2" sx={{ fontWeight: 700, color: colors.foreground }}>
              {removeDutyModal.assignment.employeeId &&
              typeof removeDutyModal.assignment.employeeId === 'object'
                ? `${removeDutyModal.assignment.employeeId.firstName || ''} ${removeDutyModal.assignment.employeeId.lastName || ''}`.trim() ||
                  removeDutyModal.assignment.employeeId.name ||
                  removeDutyModal.assignment.employeeName ||
                  'Employee'
                : removeDutyModal.assignment.employeeName || 'Employee'}
            </AppText>
            <AppText variant="body2" sx={{ color: colors.secondaryText, mt: 0.5 }}>
              <strong>Duty:</strong> {removeDutyModal.assignment.shiftTitle} →{' '}
              {removeDutyModal.assignment.dutyArea}
            </AppText>
            <AppText variant="body2" sx={{ color: colors.secondaryText, mt: 0.25 }}>
              <strong>Date:</strong>{' '}
              {removeDutyModal.assignment.date
                ? formatDate(removeDutyModal.assignment.date)
                : '—'}
            </AppText>
          </Box>

          <AppText variant="body2" sx={{ fontWeight: 600, color: colors.foreground }}>
            How would you like to remove this duty?
          </AppText>

          <AppRadioGroup
            value={removeDutyModal.scope}
            onChange={(e) => onChangeScope(e.target.value)}
          >
            <FormControlLabel
              value="THIS_DATE"
              control={<AppRadio size="small" color="primary" />}
              label={
                <AppText variant="body2" sx={{ fontWeight: 500, color: colors.foreground }}>
                  This date only
                </AppText>
              }
            />
            <FormControlLabel
              value="FROM_DATE_TO_ROSTER_END"
              control={<AppRadio size="small" color="primary" />}
              label={
                <AppText variant="body2" sx={{ fontWeight: 500, color: colors.foreground }}>
                  From this date through end of roster
                </AppText>
              }
            />
            <FormControlLabel
              value="ALL_APPLICABLE_DATES"
              control={<AppRadio size="small" color="primary" />}
              label={
                <AppText variant="body2" sx={{ fontWeight: 500, color: colors.foreground }}>
                  This duty for all applicable dates
                </AppText>
              }
            />
          </AppRadioGroup>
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

export function CloneRosterModal({
  open,
  cloneForm,
  loading,
  onChangeForm,
  onConfirm,
  onClose,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Clone Roster to New Draft"
      description="Copy shift columns, duty areas, and optionally map existing staff assignments onto a new date range."
      startIcon={ContentCopyRounded}
      maxWidth="sm"
      actions={
        <>
          <AppButton variant="secondary" onClick={onClose}>
            Cancel
          </AppButton>
          <AppButton variant="primary" onClick={onConfirm} loading={loading}>
            Clone to Draft
          </AppButton>
        </>
      }
    >
      <Stack spacing={2.5} sx={{ pt: 1 }}>
        <AppInput
          label="New Draft Title"
          value={cloneForm.title}
          onChange={(e) =>
            onChangeForm((p) => ({ ...p, title: e.target.value }))
          }
          required
          fullWidth
        />
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <AppDatePicker
              label="Start Date"
              value={cloneForm.startDate}
              onChange={(e) =>
                onChangeForm((p) => ({ ...p, startDate: e.target.value }))
              }
              required
              fullWidth
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <AppDatePicker
              label="End Date"
              value={cloneForm.endDate}
              onChange={(e) =>
                onChangeForm((p) => ({ ...p, endDate: e.target.value }))
              }
              required
              fullWidth
            />
          </Grid>
        </Grid>
        <FormControlLabel
          control={
            <AppCheckbox
              checked={Boolean(cloneForm.includeAssignments)}
              onChange={(e) =>
                onChangeForm((p) => ({
                  ...p,
                  includeAssignments: e.target.checked,
                }))
              }
            />
          }
          label={
            <AppText variant="body2">
              Copy scheduled staff assignments (mapped by day offset into new period)
            </AppText>
          }
        />
      </Stack>
    </Modal>
  );
}
