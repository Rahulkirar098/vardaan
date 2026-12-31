import React from 'react';
import { Pressable, View } from 'react-native';
import { Check, Plus, Trash2 } from 'lucide-react-native';
import {
  AppAlert,
  AppBadge,
  AppButton,
  AppCheckbox,
  AppConfirmDialog,
  AppDataTable,
  AppDatePicker,
  AppDivider,
  AppIcon,
  AppIconButton,
  AppInput,
  AppModal,
  AppRadio,
  AppRadioGroup,
  AppSearchInput,
  AppSelect,
  AppSwitch,
  AppText,
  AppTimePicker,
} from '../../../components/common';
import type {
  ConflictAssignmentInfo,
  EmployeeRecord,
  LeaveRecord,
  RemovalScope,
  RosterAssignmentRecord,
  RosterColumn,
  RosterDutyArea,
  RosterMatrixTemplateRecord,
  RosterRecord,
  RosterTemplateRecord,
} from '../../../services/api';
import { colors } from '../../../theme';
import {
  formatDisplayDate,
  formatTime12h,
  getLocalDateKey,
} from '../../../utils';
import {
  createRosterItemId,
  getAssignmentEmployeeName,
  getEmployeeDisplayLabel,
  getRosterDateKey,
  parseLocalDateKey,
} from './components';
import styles from './styles';

export interface RosterFormState {
  templateId: string;
  matrixTemplateId: string;
  title: string;
  startDate: string;
  endDate: string;
  columns: RosterColumn[];
  dutyAreas: RosterDutyArea[];
}

export interface TemplateFormState {
  name: string;
  description: string;
  columns: RosterColumn[];
  dutyAreas: RosterDutyArea[];
  isActive: boolean;
}

export interface MatrixAssignmentDraft {
  rowKey: string;
  employeeId: string;
  columnId: string;
  dutyAreaId: string;
  notes: string;
}

export interface MatrixFormState {
  name: string;
  description: string;
  rosterTemplateId: string;
  assignments: MatrixAssignmentDraft[];
}

export interface AssignmentFormState {
  employeeId: string;
  date: string;
  columnId: string;
  shiftTitle: string;
  startTime: string;
  endTime: string;
  dutyArea: string;
  notes: string;
}

export interface RosterBuilderModalProps {
  visible: boolean;
  editingRoster: RosterRecord | null;
  rosterForm: RosterFormState;
  setRosterForm: React.Dispatch<React.SetStateAction<RosterFormState>>;
  templates: readonly RosterTemplateRecord[];
  matrixTemplates: readonly RosterMatrixTemplateRecord[];
  onSelectMatrix: (matrixId: string) => void;
  submitting: boolean;
  error: string | null;
  onDismissError: () => void;
  onClose: () => void;
  onSubmit: () => void;
}

export function RosterBuilderModal({
  visible,
  editingRoster,
  rosterForm,
  setRosterForm,
  templates,
  matrixTemplates,
  onSelectMatrix,
  submitting,
  error,
  onDismissError,
  onClose,
  onSubmit,
}: RosterBuilderModalProps) {
  const activeTemplates = React.useMemo(
    () => templates.filter(t => t.isActive),
    [templates],
  );

  const layoutOptions = React.useMemo(
    () => [
      { label: 'Custom / None', value: '' },
      ...activeTemplates.map(t => ({ label: t.name, value: t._id })),
    ],
    [activeTemplates],
  );

  const matrixOptions = React.useMemo(
    () => [
      { label: 'None', value: '' },
      ...matrixTemplates
        .filter(m => m.isActive !== false)
        .map(m => ({ label: m.name, value: m._id })),
    ],
    [matrixTemplates],
  );

  const handleSelectTemplate = React.useCallback(
    (templateId: string) => {
      if (!templateId) {
        setRosterForm(prev => ({
          ...prev,
          templateId: '',
          matrixTemplateId: '',
        }));
        return;
      }
      const found = templates.find(t => t._id === templateId);
      if (found) {
        setRosterForm(prev => ({
          ...prev,
          templateId: found._id,
          matrixTemplateId: '',
          columns: found.columns.map(c => ({ ...c })),
          dutyAreas: found.dutyAreas.map(d => ({ ...d })),
        }));
      }
    },
    [setRosterForm, templates],
  );

  return (
    <AppModal
      visible={visible}
      onClose={onClose}
      title={editingRoster ? 'Edit Roster' : 'Create Draft Roster'}
      description="Configure roster dates, shift columns, and hospital duty areas."
      size="large"
      testID="roster-builder-modal"
      footer={
        <View style={styles.footerRow}>
          <AppButton
            title="Cancel"
            variant="outline"
            onPress={onClose}
            disabled={submitting}
          />
          <AppButton
            title={
              submitting
                ? 'Saving...'
                : editingRoster
                  ? 'Save Roster'
                  : 'Create Draft'
            }
            onPress={onSubmit}
            loading={submitting}
            disabled={submitting}
            testID="roster-builder-submit-btn"
          />
        </View>
      }
    >
      <View style={styles.sectionBody}>
        {error ? (
          <AppAlert
            variant="error"
            message={error}
            onDismiss={onDismissError}
          />
        ) : null}

        {!editingRoster ? (
          <>
            <AppSelect
              label="Apply Assigned Matrix Template (Optional)"
              value={rosterForm.matrixTemplateId}
              options={matrixOptions}
              onChange={val => onSelectMatrix(val ?? '')}
              placeholder="Choose a matrix template..."
            />
            <AppSelect
              label="Or Apply Layout Template (Optional)"
              value={rosterForm.templateId}
              options={layoutOptions}
              onChange={val => handleSelectTemplate(val ?? '')}
              placeholder="Choose a layout template..."
            />
          </>
        ) : null}

        <AppInput
          label="Roster Title"
          required
          value={rosterForm.title}
          onChangeText={title => setRosterForm(prev => ({ ...prev, title }))}
          placeholder="HOSPITAL NURSING ROSTER"
          testID="roster-title-input"
        />

        <View style={styles.pairRow}>
          <View style={styles.pairItem}>
            <AppDatePicker
              label="Start Date"
              required
              value={parseLocalDateKey(rosterForm.startDate)}
              onChange={date =>
                setRosterForm(prev => ({
                  ...prev,
                  startDate: date ? getLocalDateKey(date) : '',
                }))
              }
              testID="roster-start-date-picker"
            />
          </View>
          <View style={styles.pairItem}>
            <AppDatePicker
              label="End Date"
              required
              value={parseLocalDateKey(rosterForm.endDate)}
              onChange={date =>
                setRosterForm(prev => ({
                  ...prev,
                  endDate: date ? getLocalDateKey(date) : '',
                }))
              }
              minimumDate={parseLocalDateKey(rosterForm.startDate) ?? undefined}
              testID="roster-end-date-picker"
            />
          </View>
        </View>

        {!editingRoster && rosterForm.matrixTemplateId ? (
          <AppAlert
            variant="info"
            message="Columns, duty areas, and staff assignments will be initialized from the selected Assigned Matrix Template."
          />
        ) : (
          <>
            <AppDivider />

            <View style={styles.rowBetweenWrap}>
          <AppText variant="label" weight="bold">
            Shift Columns ({rosterForm.columns.length})
          </AppText>
          <AppButton
            title="Add Shift"
            variant="outline"
            size="small"
            leftIcon={<AppIcon icon={Plus} size="sm" color={colors.primary} />}
            onPress={() =>
              setRosterForm(prev => ({
                ...prev,
                columns: [
                  ...prev.columns,
                  {
                    id: createRosterItemId('col'),
                    title: `SHIFT ${prev.columns.length + 1}`,
                    startTime: '08:00',
                    endTime: '16:00',
                    order: prev.columns.length + 1,
                  },
                ],
              }))
            }
          />
        </View>

        {rosterForm.columns.map((col, idx) => (
          <View key={col.id} style={styles.builderBox}>
            <View style={styles.rowBetweenWrap}>
              <AppText variant="caption" weight="bold" color="textSecondary">
                Shift Column {idx + 1}
              </AppText>
              {rosterForm.columns.length > 1 ? (
                <AppIconButton
                  icon={Trash2}
                  iconSize="sm"
                  iconColor={colors.error}
                  variant="ghost"
                  size="small"
                  accessibilityLabel="Remove shift column"
                  onPress={() =>
                    setRosterForm(prev => ({
                      ...prev,
                      columns: prev.columns.filter((_, i) => i !== idx),
                    }))
                  }
                />
              ) : null}
            </View>
            <AppInput
              label="Shift Title"
              value={col.title}
              onChangeText={text =>
                setRosterForm(prev => ({
                  ...prev,
                  columns: prev.columns.map((c, i) =>
                    i === idx ? { ...c, title: text } : c,
                  ),
                }))
              }
            />
            <View style={styles.pairRow}>
              <View style={styles.pairItem}>
                <AppTimePicker
                  label="Start Time"
                  value={col.startTime}
                  onChange={val =>
                    setRosterForm(prev => ({
                      ...prev,
                      columns: prev.columns.map((c, i) =>
                        i === idx ? { ...c, startTime: val || '08:00' } : c,
                      ),
                    }))
                  }
                />
              </View>
              <View style={styles.pairItem}>
                <AppTimePicker
                  label="End Time"
                  value={col.endTime}
                  onChange={val =>
                    setRosterForm(prev => ({
                      ...prev,
                      columns: prev.columns.map((c, i) =>
                        i === idx ? { ...c, endTime: val || '16:00' } : c,
                      ),
                    }))
                  }
                />
              </View>
            </View>
          </View>
        ))}

        <AppDivider />

        <View style={styles.rowBetweenWrap}>
          <AppText variant="label" weight="bold">
            Duty Areas ({rosterForm.dutyAreas.length})
          </AppText>
          <AppButton
            title="Add Duty Area"
            variant="outline"
            size="small"
            leftIcon={<AppIcon icon={Plus} size="sm" color={colors.primary} />}
            onPress={() =>
              setRosterForm(prev => ({
                ...prev,
                dutyAreas: [
                  ...prev.dutyAreas,
                  {
                    id: createRosterItemId('da'),
                    name: `WARD ${prev.dutyAreas.length + 1}`,
                    order: prev.dutyAreas.length + 1,
                  },
                ],
              }))
            }
          />
        </View>

        {rosterForm.dutyAreas.map((area, idx) => (
          <View key={area.id} style={styles.builderBox}>
            <View style={styles.rowBetweenWrap}>
              <AppText variant="caption" weight="bold" color="textSecondary">
                Duty Area {idx + 1}
              </AppText>
              {rosterForm.dutyAreas.length > 1 ? (
                <AppIconButton
                  icon={Trash2}
                  iconSize="sm"
                  iconColor={colors.error}
                  variant="ghost"
                  size="small"
                  accessibilityLabel="Remove duty area"
                  onPress={() =>
                    setRosterForm(prev => ({
                      ...prev,
                      dutyAreas: prev.dutyAreas.filter((_, i) => i !== idx),
                    }))
                  }
                />
              ) : null}
            </View>
            <AppInput
              label="Area Name"
              value={area.name}
              onChangeText={name =>
                setRosterForm(prev => ({
                  ...prev,
                  dutyAreas: prev.dutyAreas.map((a, i) =>
                    i === idx ? { ...a, name } : a,
                  ),
                }))
              }
            />
          </View>
        ))}
          </>
        )}
      </View>
    </AppModal>
  );
}

export interface TemplateBuilderModalProps {
  visible: boolean;
  editingTemplate: RosterTemplateRecord | null;
  templateForm: TemplateFormState;
  setTemplateForm: React.Dispatch<React.SetStateAction<TemplateFormState>>;
  submitting: boolean;
  error: string | null;
  onDismissError: () => void;
  onClose: () => void;
  onSubmit: () => void;
}

export function TemplateBuilderModal({
  visible,
  editingTemplate,
  templateForm,
  setTemplateForm,
  submitting,
  error,
  onDismissError,
  onClose,
  onSubmit,
}: TemplateBuilderModalProps) {
  return (
    <AppModal
      visible={visible}
      onClose={onClose}
      title={
        editingTemplate ? 'Edit Layout Template' : 'Create Layout Template'
      }
      description="Define reusable shift columns and duty areas."
      size="large"
      testID="template-builder-modal"
      footer={
        <View style={styles.footerRow}>
          <AppButton
            title="Cancel"
            variant="outline"
            onPress={onClose}
            disabled={submitting}
          />
          <AppButton
            title={submitting ? 'Saving...' : 'Save Template'}
            onPress={onSubmit}
            loading={submitting}
            disabled={submitting}
            testID="template-builder-submit-btn"
          />
        </View>
      }
    >
      <View style={styles.sectionBody}>
        {error ? (
          <AppAlert
            variant="error"
            message={error}
            onDismiss={onDismissError}
          />
        ) : null}

        <AppInput
          label="Template Name"
          required
          value={templateForm.name}
          onChangeText={name => setTemplateForm(prev => ({ ...prev, name }))}
          placeholder="e.g. Standard Nursing Layout"
          testID="template-name-input"
        />

        <AppInput
          label="Description"
          value={templateForm.description}
          onChangeText={description =>
            setTemplateForm(prev => ({ ...prev, description }))
          }
          placeholder="Optional description"
        />

        <AppSwitch
          label="Active Template"
          description="Only active templates can be used for new rosters or matrix templates."
          value={templateForm.isActive}
          onValueChange={isActive =>
            setTemplateForm(prev => ({ ...prev, isActive }))
          }
        />

        <AppDivider />

        <View style={styles.rowBetweenWrap}>
          <AppText variant="label" weight="bold">
            Shift Columns ({templateForm.columns.length})
          </AppText>
          <AppButton
            title="Add Shift"
            variant="outline"
            size="small"
            leftIcon={<AppIcon icon={Plus} size="sm" color={colors.primary} />}
            onPress={() =>
              setTemplateForm(prev => ({
                ...prev,
                columns: [
                  ...prev.columns,
                  {
                    id: createRosterItemId('col'),
                    title: `SHIFT ${prev.columns.length + 1}`,
                    startTime: '08:00',
                    endTime: '16:00',
                    order: prev.columns.length + 1,
                  },
                ],
              }))
            }
          />
        </View>

        {templateForm.columns.map((col, idx) => (
          <View key={col.id} style={styles.builderBox}>
            <View style={styles.rowBetweenWrap}>
              <AppText variant="caption" weight="bold" color="textSecondary">
                Shift Column {idx + 1}
              </AppText>
              {templateForm.columns.length > 1 ? (
                <AppIconButton
                  icon={Trash2}
                  iconSize="sm"
                  iconColor={colors.error}
                  variant="ghost"
                  size="small"
                  accessibilityLabel="Remove shift column"
                  onPress={() =>
                    setTemplateForm(prev => ({
                      ...prev,
                      columns: prev.columns.filter((_, i) => i !== idx),
                    }))
                  }
                />
              ) : null}
            </View>
            <AppInput
              label="Shift Title"
              value={col.title}
              onChangeText={title =>
                setTemplateForm(prev => ({
                  ...prev,
                  columns: prev.columns.map((c, i) =>
                    i === idx ? { ...c, title } : c,
                  ),
                }))
              }
            />
            <View style={styles.pairRow}>
              <View style={styles.pairItem}>
                <AppTimePicker
                  label="Start Time"
                  value={col.startTime}
                  onChange={val =>
                    setTemplateForm(prev => ({
                      ...prev,
                      columns: prev.columns.map((c, i) =>
                        i === idx ? { ...c, startTime: val || '08:00' } : c,
                      ),
                    }))
                  }
                />
              </View>
              <View style={styles.pairItem}>
                <AppTimePicker
                  label="End Time"
                  value={col.endTime}
                  onChange={val =>
                    setTemplateForm(prev => ({
                      ...prev,
                      columns: prev.columns.map((c, i) =>
                        i === idx ? { ...c, endTime: val || '16:00' } : c,
                      ),
                    }))
                  }
                />
              </View>
            </View>
          </View>
        ))}

        <AppDivider />

        <View style={styles.rowBetweenWrap}>
          <AppText variant="label" weight="bold">
            Duty Areas ({templateForm.dutyAreas.length})
          </AppText>
          <AppButton
            title="Add Area"
            variant="outline"
            size="small"
            leftIcon={<AppIcon icon={Plus} size="sm" color={colors.primary} />}
            onPress={() =>
              setTemplateForm(prev => ({
                ...prev,
                dutyAreas: [
                  ...prev.dutyAreas,
                  {
                    id: createRosterItemId('da'),
                    name: `WARD ${prev.dutyAreas.length + 1}`,
                    order: prev.dutyAreas.length + 1,
                  },
                ],
              }))
            }
          />
        </View>

        {templateForm.dutyAreas.map((area, idx) => (
          <View key={area.id} style={styles.builderBox}>
            <View style={styles.rowBetweenWrap}>
              <AppText variant="caption" weight="bold" color="textSecondary">
                Duty Area {idx + 1}
              </AppText>
              {templateForm.dutyAreas.length > 1 ? (
                <AppIconButton
                  icon={Trash2}
                  iconSize="sm"
                  iconColor={colors.error}
                  variant="ghost"
                  size="small"
                  accessibilityLabel="Remove duty area"
                  onPress={() =>
                    setTemplateForm(prev => ({
                      ...prev,
                      dutyAreas: prev.dutyAreas.filter((_, i) => i !== idx),
                    }))
                  }
                />
              ) : null}
            </View>
            <AppInput
              label="Area Name"
              value={area.name}
              onChangeText={name =>
                setTemplateForm(prev => ({
                  ...prev,
                  dutyAreas: prev.dutyAreas.map((a, i) =>
                    i === idx ? { ...a, name } : a,
                  ),
                }))
              }
            />
          </View>
        ))}
      </View>
    </AppModal>
  );
}

export interface MatrixTemplateModalProps {
  visible: boolean;
  editingMatrix: RosterMatrixTemplateRecord | null;
  matrixForm: MatrixFormState;
  setMatrixForm: React.Dispatch<React.SetStateAction<MatrixFormState>>;
  templates: readonly RosterTemplateRecord[];
  activeEmployees: readonly EmployeeRecord[];
  submitting: boolean;
  error: string | null;
  onDismissError: () => void;
  onClose: () => void;
  onSubmit: () => void;
}

export function MatrixTemplateModal({
  visible,
  editingMatrix,
  matrixForm,
  setMatrixForm,
  templates,
  activeEmployees,
  submitting,
  error,
  onDismissError,
  onClose,
  onSubmit,
}: MatrixTemplateModalProps) {
  const activeLayouts = React.useMemo(
    () =>
      templates.filter(
        t => t.isActive || t._id === matrixForm.rosterTemplateId,
      ),
    [matrixForm.rosterTemplateId, templates],
  );

  const selectedLayout = React.useMemo(
    () => templates.find(t => t._id === matrixForm.rosterTemplateId) ?? null,
    [matrixForm.rosterTemplateId, templates],
  );

  const layoutOptions = React.useMemo(
    () => activeLayouts.map(t => ({ label: t.name, value: t._id })),
    [activeLayouts],
  );

  const employeeOptions = React.useMemo(
    () =>
      activeEmployees.map(e => ({
        label: getEmployeeDisplayLabel(e),
        value: e._id,
      })),
    [activeEmployees],
  );

  const dutyAreaOptions = React.useMemo(
    () =>
      (selectedLayout?.dutyAreas || []).map(a => ({
        label: a.name,
        value: a.id,
      })),
    [selectedLayout],
  );

  const shiftOptions = React.useMemo(
    () =>
      (selectedLayout?.columns || []).map(c => ({
        label: `${c.title} (${formatTime12h(c.startTime)}–${formatTime12h(c.endTime)})`,
        value: c.id,
      })),
    [selectedLayout],
  );

  return (
    <AppModal
      visible={visible}
      onClose={onClose}
      title={editingMatrix ? 'Edit Matrix Template' : 'Create Matrix Template'}
      description="Pre-assign staff to layout duty areas and shifts for fast roster generation."
      size="large"
      testID="matrix-template-modal"
      footer={
        <View style={styles.footerRow}>
          <AppButton
            title="Cancel"
            variant="outline"
            onPress={onClose}
            disabled={submitting}
          />
          <AppButton
            title={submitting ? 'Saving...' : 'Save Matrix Template'}
            onPress={onSubmit}
            loading={submitting}
            disabled={submitting}
            testID="matrix-template-submit-btn"
          />
        </View>
      }
    >
      <View style={styles.sectionBody}>
        {error ? (
          <AppAlert
            variant="error"
            message={error}
            onDismiss={onDismissError}
          />
        ) : null}

        <AppInput
          label="Matrix Template Name"
          required
          value={matrixForm.name}
          onChangeText={name => setMatrixForm(prev => ({ ...prev, name }))}
          placeholder="e.g. Week A ICU Team"
        />

        <AppInput
          label="Description"
          value={matrixForm.description}
          onChangeText={description =>
            setMatrixForm(prev => ({ ...prev, description }))
          }
          placeholder="Optional description"
        />

        <AppSelect
          label="Roster Layout Template"
          required
          value={matrixForm.rosterTemplateId}
          options={layoutOptions}
          onChange={val =>
            setMatrixForm(prev => ({
              ...prev,
              rosterTemplateId: val ?? '',
              assignments: [],
            }))
          }
          placeholder="Select an active layout..."
        />

        <AppDivider />

        <View style={styles.rowBetweenWrap}>
          <AppText variant="label" weight="bold">
            Pre-Assigned Duties ({matrixForm.assignments.length})
          </AppText>
          <AppButton
            title="Add Assignment"
            variant="outline"
            size="small"
            leftIcon={<AppIcon icon={Plus} size="sm" color={colors.primary} />}
            disabled={!selectedLayout}
            onPress={() =>
              setMatrixForm(prev => ({
                ...prev,
                assignments: [
                  ...prev.assignments,
                  {
                    rowKey: createRosterItemId('mtx'),
                    employeeId: '',
                    columnId: selectedLayout?.columns[0]?.id || '',
                    dutyAreaId: selectedLayout?.dutyAreas[0]?.id || '',
                    notes: '',
                  },
                ],
              }))
            }
          />
        </View>

        {matrixForm.assignments.map((row, idx) => (
          <View key={row.rowKey} style={styles.builderBox}>
            <View style={styles.rowBetweenWrap}>
              <AppText variant="caption" weight="bold" color="textSecondary">
                Assignment Row {idx + 1}
              </AppText>
              <AppIconButton
                icon={Trash2}
                iconSize="sm"
                iconColor={colors.error}
                variant="ghost"
                size="small"
                accessibilityLabel="Remove assignment row"
                onPress={() =>
                  setMatrixForm(prev => ({
                    ...prev,
                    assignments: prev.assignments.filter((_, i) => i !== idx),
                  }))
                }
              />
            </View>
            <AppSelect
              label="Employee"
              searchable
              value={row.employeeId}
              options={employeeOptions}
              onChange={val =>
                setMatrixForm(prev => ({
                  ...prev,
                  assignments: prev.assignments.map((r, i) =>
                    i === idx ? { ...r, employeeId: val ?? '' } : r,
                  ),
                }))
              }
              placeholder="Select employee..."
            />
            <AppSelect
              label="Duty Area"
              value={row.dutyAreaId}
              options={dutyAreaOptions}
              onChange={val =>
                setMatrixForm(prev => ({
                  ...prev,
                  assignments: prev.assignments.map((r, i) =>
                    i === idx ? { ...r, dutyAreaId: val ?? '' } : r,
                  ),
                }))
              }
            />
            <AppSelect
              label="Shift Column"
              value={row.columnId}
              options={shiftOptions}
              onChange={val =>
                setMatrixForm(prev => ({
                  ...prev,
                  assignments: prev.assignments.map((r, i) =>
                    i === idx ? { ...r, columnId: val ?? '' } : r,
                  ),
                }))
              }
            />
            <AppInput
              label="Notes"
              value={row.notes}
              onChangeText={notes =>
                setMatrixForm(prev => ({
                  ...prev,
                  assignments: prev.assignments.map((r, i) =>
                    i === idx ? { ...r, notes } : r,
                  ),
                }))
              }
              placeholder="Optional notes"
            />
          </View>
        ))}
      </View>
    </AppModal>
  );
}

export interface AssignmentModalProps {
  visible: boolean;
  editingAssignment: RosterAssignmentRecord | null;
  activeRoster: RosterRecord | null;
  assignmentMode: 'range' | 'single';
  setAssignmentMode: React.Dispatch<React.SetStateAction<'range' | 'single'>>;
  assignmentForm: AssignmentFormState;
  setAssignmentForm: React.Dispatch<React.SetStateAction<AssignmentFormState>>;
  rangeForm: { startDate: string; endDate: string };
  setRangeForm: React.Dispatch<
    React.SetStateAction<{ startDate: string; endDate: string }>
  >;
  selectedShiftColumnIds: string[];
  setSelectedShiftColumnIds: React.Dispatch<React.SetStateAction<string[]>>;
  activeEmployees: readonly EmployeeRecord[];
  existingShifts?: readonly RosterAssignmentRecord[];
  leaveWarnings?: readonly LeaveRecord[];
  submitting: boolean;
  error: string | null;
  onDismissError: () => void;
  onClose: () => void;
  onSubmit: () => void;
}

export function AssignmentModal({
  visible,
  editingAssignment,
  activeRoster,
  assignmentMode,
  setAssignmentMode,
  assignmentForm,
  setAssignmentForm,
  rangeForm,
  setRangeForm,
  selectedShiftColumnIds,
  setSelectedShiftColumnIds,
  activeEmployees,
  existingShifts = [],
  leaveWarnings = [],
  submitting,
  error,
  onDismissError,
  onClose,
  onSubmit,
}: AssignmentModalProps) {
  const employeeOptions = React.useMemo(
    () =>
      activeEmployees.map(e => ({
        label: getEmployeeDisplayLabel(e),
        value: e._id,
      })),
    [activeEmployees],
  );

  const rosterColumns = React.useMemo(
    () => activeRoster?.columns || [],
    [activeRoster?.columns],
  );
  const rosterDutyAreas = React.useMemo(
    () => activeRoster?.dutyAreas || [],
    [activeRoster?.dutyAreas],
  );

  const dutyAreaOptions = React.useMemo(
    () =>
      rosterDutyAreas.map(da => ({
        label: da.name,
        value: da.name,
      })),
    [rosterDutyAreas],
  );

  const shiftColumnOptions = React.useMemo(
    () =>
      rosterColumns.map(col => ({
        label: `${col.title} (${col.startTime} – ${col.endTime})`,
        value: col.id || col._id || '',
      })),
    [rosterColumns],
  );

  const toggleShiftColumn = React.useCallback(
    (colId: string) => {
      setSelectedShiftColumnIds(prev =>
        prev.includes(colId)
          ? prev.filter(id => id !== colId)
          : [...prev, colId],
      );
    },
    [setSelectedShiftColumnIds],
  );

  const selectedDaysCount = React.useMemo(() => {
    const start = parseLocalDateKey(rangeForm.startDate);
    const end = parseLocalDateKey(rangeForm.endDate);
    if (!start || !end) return 0;
    const diff = Math.round((end.getTime() - start.getTime()) / 86400000) + 1;
    return diff > 0 ? diff : 0;
  }, [rangeForm.endDate, rangeForm.startDate]);

  return (
    <AppModal
      visible={visible}
      onClose={onClose}
      title={editingAssignment ? 'Edit Duty Assignment' : 'Assign Staff to Duty'}
      description={
        editingAssignment
          ? 'Update date, shift, duty area, time override, or notes.'
          : `Duty Area: ${assignmentForm.dutyArea}`
      }
      size="large"
      testID="roster-assignment-modal"
      footer={
        <View style={styles.footerRow}>
          <AppButton
            title="Cancel"
            variant="outline"
            onPress={onClose}
            disabled={submitting}
          />
          <AppButton
            title={
              submitting
                ? 'Saving...'
                : editingAssignment
                  ? 'Save Override'
                  : assignmentMode === 'range'
                    ? 'Assign Range'
                    : 'Assign Single Date'
            }
            onPress={onSubmit}
            loading={submitting}
            disabled={submitting}
            testID="assignment-submit-btn"
          />
        </View>
      }
    >
      <View style={styles.sectionBody}>
        {error ? (
          <AppAlert
            variant="error"
            message={error}
            onDismiss={onDismissError}
          />
        ) : null}

        {!editingAssignment ? (
          <View style={styles.subTabsRow}>
            <AppButton
              title="Date Range (Bulk)"
              variant={assignmentMode === 'range' ? 'primary' : 'outline'}
              size="small"
              onPress={() => setAssignmentMode('range')}
              testID="assignment-mode-range"
            />
            <AppButton
              title="Single Date"
              variant={assignmentMode === 'single' ? 'primary' : 'outline'}
              size="small"
              onPress={() => setAssignmentMode('single')}
              testID="assignment-mode-single"
            />
          </View>
        ) : null}

        <AppSelect
          label="Employee"
          required
          searchable
          disabled={submitting}
          value={assignmentForm.employeeId}
          options={employeeOptions}
          onChange={val =>
            setAssignmentForm(prev => ({ ...prev, employeeId: val ?? '' }))
          }
          placeholder="Select roster-eligible employee..."
          testID="assignment-employee-select"
        />

        {leaveWarnings.length > 0 ? (
          <AppAlert
            variant="warning"
            message={`Leave Alert: ${leaveWarnings.length} leave entry overlap (${leaveWarnings
              .slice(0, 2)
              .map(
                lv =>
                  `${formatDisplayDate(getRosterDateKey(lv.startDate))} • ${lv.leaveType} (${lv.status})`,
              )
              .join(', ')}).`}
          />
        ) : null}

        {existingShifts.length > 0 ? (
          <AppAlert
            variant="info"
            message={`Existing shifts in selected window (${existingShifts.length}): ${existingShifts
              .slice(0, 3)
              .map(
                s =>
                  `${getRosterDateKey(s.date)} ${s.shiftTitle} (${s.startTime}–${s.endTime})`,
              )
              .join(' • ')}`}
          />
        ) : null}

        {!editingAssignment && assignmentMode === 'range' ? (
          <>
            {dutyAreaOptions.length > 0 ? (
              <AppSelect
                label="Duty Area"
                value={assignmentForm.dutyArea}
                options={dutyAreaOptions}
                onChange={val =>
                  setAssignmentForm(prev => ({
                    ...prev,
                    dutyArea: val || prev.dutyArea,
                  }))
                }
              />
            ) : null}
            {activeRoster?.startDate && activeRoster?.endDate ? (
              <AppButton
                title={`Select Entire Roster (${getRosterDateKey(activeRoster.startDate)} – ${getRosterDateKey(activeRoster.endDate)})`}
                variant="outline"
                size="small"
                onPress={() =>
                  setRangeForm({
                    startDate: getRosterDateKey(activeRoster.startDate),
                    endDate: getRosterDateKey(activeRoster.endDate),
                  })
                }
                testID="assignment-select-entire-roster-btn"
              />
            ) : null}
            <View style={styles.pairRow}>
              <View style={styles.pairItem}>
                <AppDatePicker
                  label="Range Start Date"
                  required
                  value={parseLocalDateKey(rangeForm.startDate)}
                  minimumDate={
                    parseLocalDateKey(activeRoster?.startDate) ?? undefined
                  }
                  maximumDate={
                    parseLocalDateKey(activeRoster?.endDate) ?? undefined
                  }
                  onChange={date =>
                    setRangeForm(prev => ({
                      ...prev,
                      startDate: date ? getLocalDateKey(date) : '',
                    }))
                  }
                />
              </View>
              <View style={styles.pairItem}>
                <AppDatePicker
                  label="Range End Date"
                  required
                  value={parseLocalDateKey(rangeForm.endDate)}
                  minimumDate={
                    parseLocalDateKey(rangeForm.startDate) ??
                    parseLocalDateKey(activeRoster?.startDate) ??
                    undefined
                  }
                  maximumDate={
                    parseLocalDateKey(activeRoster?.endDate) ?? undefined
                  }
                  onChange={date =>
                    setRangeForm(prev => ({
                      ...prev,
                      endDate: date ? getLocalDateKey(date) : '',
                    }))
                  }
                />
              </View>
            </View>

            <View style={styles.sectionBody}>
              <AppText variant="label" weight="bold">
                Shift Columns *
              </AppText>
              <View style={styles.chipGrid}>
                {rosterColumns.map(col => {
                  const colId = col.id || col._id || '';
                  const selected = selectedShiftColumnIds.includes(colId);
                  return (
                    <Pressable
                      key={colId}
                      onPress={() => toggleShiftColumn(colId)}
                      style={[
                        styles.selectableChip,
                        selected && styles.selectableChipActive,
                      ]}
                      testID={`assignment-shift-chip-${col.title}`}
                    >
                      <AppText
                        variant="caption"
                        weight="bold"
                        color={selected ? 'primary' : 'textPrimary'}
                      >
                        {col.title} ({formatTime12h(col.startTime)}–
                        {formatTime12h(col.endTime)})
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>
              <AppText variant="caption" color="textSecondary">
                Will assign {selectedDaysCount * selectedShiftColumnIds.length}{' '}
                shift
                {selectedDaysCount * selectedShiftColumnIds.length === 1
                  ? ''
                  : 's'}{' '}
                ({selectedDaysCount} day{selectedDaysCount === 1 ? '' : 's'} ×{' '}
                {selectedShiftColumnIds.length} shift
                {selectedShiftColumnIds.length === 1 ? '' : 's'}).
              </AppText>
            </View>
          </>
        ) : (
          <>
            <View style={styles.pairRow}>
              <View style={styles.pairItem}>
                <AppDatePicker
                  label="Duty Date"
                  required
                  value={parseLocalDateKey(assignmentForm.date)}
                  minimumDate={
                    parseLocalDateKey(activeRoster?.startDate) ?? undefined
                  }
                  maximumDate={
                    parseLocalDateKey(activeRoster?.endDate) ?? undefined
                  }
                  onChange={date =>
                    setAssignmentForm(prev => ({
                      ...prev,
                      date: date ? getLocalDateKey(date) : prev.date,
                    }))
                  }
                />
              </View>
              <View style={styles.pairItem}>
                <AppSelect
                  label="Duty Area"
                  value={assignmentForm.dutyArea}
                  options={dutyAreaOptions}
                  onChange={val =>
                    setAssignmentForm(prev => ({
                      ...prev,
                      dutyArea: val || prev.dutyArea,
                    }))
                  }
                />
              </View>
            </View>
            {shiftColumnOptions.length > 0 ? (
              <AppSelect
                label="Shift Column"
                value={assignmentForm.columnId}
                options={shiftColumnOptions}
                onChange={val => {
                  const col = rosterColumns.find(
                    c => (c.id || c._id) === val,
                  );
                  setAssignmentForm(prev => ({
                    ...prev,
                    columnId: val || prev.columnId,
                    shiftTitle: col?.title || prev.shiftTitle,
                    startTime: col?.startTime || prev.startTime,
                    endTime: col?.endTime || prev.endTime,
                  }));
                }}
              />
            ) : null}
            <View style={styles.pairRow}>
              <View style={styles.pairItem}>
                <AppTimePicker
                  label="Start Time"
                  value={assignmentForm.startTime}
                  onChange={val =>
                    setAssignmentForm(prev => ({
                      ...prev,
                      startTime: val || prev.startTime,
                    }))
                  }
                />
              </View>
              <View style={styles.pairItem}>
                <AppTimePicker
                  label="End Time"
                  value={assignmentForm.endTime}
                  onChange={val =>
                    setAssignmentForm(prev => ({
                      ...prev,
                      endTime: val || prev.endTime,
                    }))
                  }
                />
              </View>
            </View>
          </>
        )}

        <AppInput
          label="Duty Notes"
          value={assignmentForm.notes}
          onChangeText={notes => setAssignmentForm(prev => ({ ...prev, notes }))}
          placeholder="Optional instructions or handover notes"
        />
      </View>
    </AppModal>
  );
}

export interface ConflictConfirmModalProps {
  visible: boolean;
  message: string;
  existingAssignments: readonly ConflictAssignmentInfo[];
  submitting: boolean;
  onClose: () => void;
  onOverwrite: () => void;
}

export function ConflictConfirmModal({
  visible,
  message,
  existingAssignments,
  submitting,
  onClose,
  onOverwrite,
}: ConflictConfirmModalProps) {
  return (
    <AppModal
      visible={visible}
      onClose={onClose}
      title="Conflicting Shift Assignments Found"
      description={message}
      size="medium"
      testID="roster-conflict-modal"
      footer={
        <View style={styles.footerRow}>
          <AppButton
            title="Cancel"
            variant="outline"
            onPress={onClose}
            disabled={submitting}
          />
          <AppButton
            title={submitting ? 'Overwriting...' : 'Overwrite Conflicts'}
            variant="danger"
            onPress={onOverwrite}
            loading={submitting}
            disabled={submitting}
            testID="conflict-overwrite-btn"
          />
        </View>
      }
    >
      <AppDataTable
        columns={[
          {
            key: 'date',
            label: 'Date',
            render: item => (
              <AppText variant="bodySmall" weight="bold">
                {formatDisplayDate(getRosterDateKey(item.date))}
              </AppText>
            ),
          },
          {
            key: 'shiftTitle',
            label: 'Shift',
            render: item => (
              <AppText variant="bodySmall">
                {item.conflictingShiftTitle || item.shiftTitle || 'Existing Shift'}
                {item.conflictingTimes ? ` (${item.conflictingTimes})` : ''}
              </AppText>
            ),
          },
          {
            key: 'dutyArea',
            label: 'Details',
            render: item => (
              <AppText variant="caption" color="textSecondary">
                {[item.dutyArea, item.rosterTitle].filter(Boolean).join(' • ') ||
                  item.reason ||
                  'Conflict'}
              </AppText>
            ),
          },
        ]}
        getRowKey={(item, idx) => `${item.date}-${idx}`}
        pagination={false}
        rows={existingAssignments}
      />
    </AppModal>
  );
}

export interface ShareReviewModalProps {
  visible: boolean;
  reviewerEmployees: readonly EmployeeRecord[];
  selectedReviewerIds: string[];
  setSelectedReviewerIds: React.Dispatch<React.SetStateAction<string[]>>;
  reviewerSearch: string;
  setReviewerSearch: (val: string) => void;
  submitting: boolean;
  onClose: () => void;
  onSave: () => void;
}

export function ShareReviewModal({
  visible,
  reviewerEmployees,
  selectedReviewerIds,
  setSelectedReviewerIds,
  reviewerSearch,
  setReviewerSearch,
  submitting,
  onClose,
  onSave,
}: ShareReviewModalProps) {
  const filteredReviewers = React.useMemo(() => {
    const q = reviewerSearch.trim().toLowerCase();
    if (!q) return reviewerEmployees;
    return reviewerEmployees.filter(
      e =>
        `${e.firstName} ${e.lastName}`.toLowerCase().includes(q) ||
        Boolean(e.employeeId && e.employeeId.toLowerCase().includes(q)),
    );
  }, [reviewerEmployees, reviewerSearch]);

  const toggleReviewer = React.useCallback(
    (userId: string) => {
      setSelectedReviewerIds(prev =>
        prev.includes(userId)
          ? prev.filter(id => id !== userId)
          : [...prev, userId],
      );
    },
    [setSelectedReviewerIds],
  );

  return (
    <AppModal
      visible={visible}
      onClose={onClose}
      title="Share Roster for Review"
      description="Select active staff with Roster View or Management permission to review this roster."
      size="medium"
      testID="roster-share-modal"
      footer={
        <View style={styles.footerRow}>
          <AppButton
            title="Cancel"
            variant="outline"
            onPress={onClose}
            disabled={submitting}
          />
          <AppButton
            title={submitting ? 'Sharing...' : 'Save Reviewers'}
            onPress={onSave}
            loading={submitting}
            disabled={submitting}
            testID="share-save-btn"
          />
        </View>
      }
    >
      <View style={styles.sectionBody}>
        <AppSearchInput
          value={reviewerSearch}
          onChangeText={setReviewerSearch}
          onClear={() => setReviewerSearch('')}
          placeholder="Search reviewers by name or code..."
        />
        {filteredReviewers.length === 0 ? (
          <AppText variant="bodySmall" color="textSecondary">
            No eligible reviewers found.
          </AppText>
        ) : (
          filteredReviewers.map(emp => {
            const userId = String(emp.userId?._id || emp.userId?.id || '');
            if (!userId) return null;
            const checked = selectedReviewerIds.includes(userId);
            return (
              <Pressable
                key={userId}
                onPress={() => toggleReviewer(userId)}
                style={[styles.rosterPill, checked && styles.rosterPillActive]}
              >
                <AppCheckbox
                  checked={checked}
                  onChange={() => toggleReviewer(userId)}
                  label={`${emp.firstName} ${emp.lastName}`}
                  description={emp.positionId?.name || emp.email}
                />
              </Pressable>
            );
          })
        )}
      </View>
    </AppModal>
  );
}

export interface FeedbackModalProps {
  visible: boolean;
  activeRoster: RosterRecord | null;
  canManage: boolean;
  newCommentText: string;
  setNewCommentText: (val: string) => void;
  submitting: boolean;
  onAddComment: () => void;
  onResolveComment: (commentId: string) => void;
  onClose: () => void;
}

export function FeedbackModal({
  visible,
  activeRoster,
  canManage,
  newCommentText,
  setNewCommentText,
  submitting,
  onAddComment,
  onResolveComment,
  onClose,
}: FeedbackModalProps) {
  const comments = activeRoster?.comments || [];

  return (
    <AppModal
      visible={visible}
      onClose={onClose}
      title="Roster Review Feedback"
      description="Inspect feedback notes or post review comments for this roster."
      size="medium"
      testID="roster-feedback-modal"
      footer={
        <View style={styles.footerRow}>
          <AppButton title="Close" variant="outline" onPress={onClose} />
        </View>
      }
    >
      <View style={styles.sectionBody}>
        {comments.length === 0 ? (
          <AppText variant="bodySmall" color="textSecondary">
            No feedback comments posted yet.
          </AppText>
        ) : (
          comments.map(comment => {
            const populatedUser =
              typeof comment.userId === 'object' && comment.userId
                ? comment.userId
                : typeof comment.authorId === 'object' && comment.authorId
                  ? comment.authorId
                  : null;
            const author =
              comment.authorName ||
              populatedUser?.name ||
              populatedUser?.email ||
              'Reviewer';
            const resolved =
              typeof comment.resolved === 'boolean'
                ? comment.resolved
                : comment.status === 'RESOLVED';
            return (
              <View key={comment._id} style={styles.commentItem}>
                <View style={styles.rowBetweenWrap}>
                  <AppText variant="bodySmall" weight="bold">
                    {author}
                  </AppText>
                  <AppBadge
                    label={resolved ? 'Resolved' : 'Open'}
                    variant={resolved ? 'success' : 'warning'}
                  />
                </View>
                <AppText variant="bodySmall">{comment.comment}</AppText>
                {comment.createdAt ? (
                  <AppText variant="caption" color="textSecondary">
                    {new Date(comment.createdAt).toLocaleString()}
                  </AppText>
                ) : null}
                {canManage && !resolved ? (
                  <AppButton
                    title="Mark Resolved"
                    variant="outline"
                    size="small"
                    leftIcon={
                      <AppIcon icon={Check} size="sm" color={colors.primary} />
                    }
                    onPress={() => onResolveComment(comment._id)}
                    disabled={submitting}
                  />
                ) : null}
              </View>
            );
          })
        )}

        <AppDivider />
        <AppInput
          label="Add Feedback Comment"
          value={newCommentText}
          onChangeText={setNewCommentText}
          placeholder="Write a review note..."
        />
        <AppButton
          title={submitting ? 'Posting...' : 'Post Comment'}
          onPress={onAddComment}
          loading={submitting}
          disabled={submitting || !newCommentText.trim()}
          testID="feedback-post-btn"
        />
      </View>
    </AppModal>
  );
}

export interface RemoveDutyModalProps {
  visible: boolean;
  assignment: RosterAssignmentRecord | null;
  scope: RemovalScope;
  onChangeScope: (scope: RemovalScope) => void;
  submitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function RemoveDutyModal({
  visible,
  assignment,
  scope,
  onChangeScope,
  submitting,
  onClose,
  onConfirm,
}: RemoveDutyModalProps) {
  if (!assignment) return null;
  const staffName = getAssignmentEmployeeName(assignment);

  return (
    <AppModal
      visible={visible}
      onClose={onClose}
      title="Remove Duty Assignment"
      description={`Choose removal scope for ${staffName} (${assignment.shiftTitle}).`}
      size="medium"
      testID="remove-duty-modal"
      footer={
        <View style={styles.footerRow}>
          <AppButton
            title="Cancel"
            variant="outline"
            onPress={onClose}
            disabled={submitting}
          />
          <AppButton
            title={submitting ? 'Removing...' : 'Remove Duty'}
            variant="danger"
            onPress={onConfirm}
            loading={submitting}
            disabled={submitting}
            testID="remove-duty-confirm-btn"
          />
        </View>
      }
    >
      <AppRadioGroup
        value={scope}
        onChange={val => onChangeScope(val as RemovalScope)}
      >
        <AppRadio
          value="THIS_DATE"
          label="This date only"
          description={`Only ${formatDisplayDate(getRosterDateKey(assignment.date))}`}
        />
        <AppRadio
          value="FROM_DATE_TO_ROSTER_END"
          label="From this date onward"
          description="Remove matching shifts from this date through roster end"
        />
        <AppRadio
          value="ALL_APPLICABLE_DATES"
          label="All matching dates in roster"
          description="Remove all matching shift assignments across the entire roster"
        />
      </AppRadioGroup>
    </AppModal>
  );
}

export interface RosterConfirmModalProps {
  visible: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  danger?: boolean;
  submitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function RosterConfirmModal({
  visible,
  title,
  description,
  confirmLabel,
  danger = false,
  submitting,
  onClose,
  onConfirm,
}: RosterConfirmModalProps) {
  return (
    <AppConfirmDialog
      confirmLabel={confirmLabel}
      confirmTestID="roster-confirm-action-btn"
      description={description}
      destructive={danger}
      loading={submitting}
      loadingLabel="Please wait..."
      onClose={onClose}
      onConfirm={onConfirm}
      testID="roster-confirm-modal"
      title={title}
      visible={visible}
    />
  );
}

export interface CloneRosterFormState {
  title: string;
  startDate: string;
  endDate: string;
  includeAssignments: boolean;
}

export interface CloneRosterModalProps {
  visible: boolean;
  cloneForm: CloneRosterFormState;
  setCloneForm: React.Dispatch<React.SetStateAction<CloneRosterFormState>>;
  submitting: boolean;
  onClose: () => void;
  onSubmit: () => void;
}

export function CloneRosterModal({
  visible,
  cloneForm,
  setCloneForm,
  submitting,
  onClose,
  onSubmit,
}: CloneRosterModalProps) {
  return (
    <AppModal
      visible={visible}
      onClose={onClose}
      title="Clone Roster to New Draft"
      description="Copy columns, duty areas, and optionally map scheduled assignments onto a new period."
      size="medium"
      testID="roster-clone-modal"
      footer={
        <View style={styles.footerRow}>
          <AppButton
            title="Cancel"
            variant="outline"
            onPress={onClose}
            disabled={submitting}
          />
          <AppButton
            title={submitting ? 'Cloning...' : 'Clone to Draft'}
            onPress={onSubmit}
            loading={submitting}
            disabled={submitting}
            testID="roster-clone-submit-btn"
          />
        </View>
      }
    >
      <View style={styles.sectionBody}>
        <AppInput
          label="New Draft Title"
          required
          value={cloneForm.title}
          onChangeText={title => setCloneForm(prev => ({ ...prev, title }))}
          testID="roster-clone-title-input"
        />
        <View style={styles.pairRow}>
          <View style={styles.pairItem}>
            <AppDatePicker
              label="Start Date"
              required
              value={parseLocalDateKey(cloneForm.startDate)}
              onChange={date =>
                setCloneForm(prev => ({
                  ...prev,
                  startDate: date ? getLocalDateKey(date) : prev.startDate,
                }))
              }
            />
          </View>
          <View style={styles.pairItem}>
            <AppDatePicker
              label="End Date"
              required
              value={parseLocalDateKey(cloneForm.endDate)}
              minimumDate={parseLocalDateKey(cloneForm.startDate) ?? undefined}
              onChange={date =>
                setCloneForm(prev => ({
                  ...prev,
                  endDate: date ? getLocalDateKey(date) : prev.endDate,
                }))
              }
            />
          </View>
        </View>
        <AppCheckbox
          checked={cloneForm.includeAssignments}
          onChange={checked =>
            setCloneForm(prev => ({ ...prev, includeAssignments: checked }))
          }
          label="Copy staff assignments (mapped by day offset)"
        />
      </View>
    </AppModal>
  );
}
