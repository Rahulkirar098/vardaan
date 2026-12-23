import React from 'react';
import { RefreshControl, View } from 'react-native';
import { LayoutGrid, Plus, RefreshCw } from 'lucide-react-native';
import {
  AppAlert,
  AppButton,
  AppCard,
  AppContainer,
  AppErrorState,
  AppIcon,
  AppSkeleton,
  AppTabs,
  AppText,
  type AppTabItem,
} from '../../../components/common';
import { useAppSelector } from '../../../redux';
import {
  addAssignment,
  addBulkRangeAssignment,
  addReviewComment,
  createMatrixTemplate,
  createRoster,
  createTemplate,
  deactivateTemplate,
  deleteMatrixTemplate,
  deleteRoster,
  deleteTemplate,
  duplicateTemplate,
  getCurrentUser,
  getMatrixTemplates,
  getMyRoster,
  getRoster,
  getRosterHistory,
  getRosters,
  getTemplates,
  listEmployees,
  normalizeApiError,
  publishRoster,
  removeAssignment,
  resolveReviewComment,
  shareRosterForReview,
  updateAssignment,
  updateMatrixTemplate,
  updateRoster,
  updateTemplate,
  type ConflictAssignmentInfo,
  type EmployeeRecord,
  type MyRosterAssignment,
  type RemovalScope,
  type RosterAssignmentRecord,
  type RosterColumn,
  type RosterMatrixTemplateRecord,
  type RosterRecord,
  type RosterTemplateRecord,
} from '../../../services/api';
import { colors } from '../../../theme';
import {
  canAccessRule,
  exportRosterSchedule,
  getLocalDateKey,
  MONTHS_LONG,
  PERMISSIONS,
  useFocusRefetch,
} from '../../../utils';
import {
  createRosterItemId,
  DEFAULT_ROSTER_COLUMNS,
  DEFAULT_ROSTER_DUTY_AREAS,
  DEFAULT_TEMPLATE_COLUMNS,
  DEFAULT_TEMPLATE_DUTY_AREAS,
  DraftsTab,
  formatShortPeriodDate,
  getRosterDateKey,
  HistoryTab,
  MyRosterTab,
  parseLocalDateKey,
  PublishedMatrixTab,
  TemplatesTab,
  type TemplateKind,
} from './components';
import {
  AssignmentModal,
  ConflictConfirmModal,
  FeedbackModal,
  MatrixTemplateModal,
  RemoveDutyModal,
  RosterBuilderModal,
  RosterConfirmModal,
  ShareReviewModal,
  TemplateBuilderModal,
  type AssignmentFormState,
  type MatrixFormState,
  type RosterFormState,
  type TemplateFormState,
} from './modal';
import styles from './styles';

type RosterTabKey =
  | 'published-matrix'
  | 'drafts'
  | 'history'
  | 'templates'
  | 'my-roster';

interface DeleteConfirmState {
  visible: boolean;
  type: 'roster' | 'template' | 'matrixTemplate' | '';
  id: string;
  title: string;
  description: string;
}

function RosterScreen() {
  const user = useAppSelector(state => state.auth.user);
  const isMountedRef = React.useRef(true);

  React.useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const canManage = React.useMemo(
    () =>
      canAccessRule(
        {
          allowedRoles: ['admin', 'employee'],
          requiredModule: 'hrms',
          requiredPermission: PERMISSIONS.ROSTER_MANAGE,
        },
        user?.role,
        user?.permissions,
        user?.modules,
      ),
    [user?.modules, user?.permissions, user?.role],
  );

  const canViewWorkforce = React.useMemo(
    () =>
      canAccessRule(
        {
          allowedRoles: ['admin', 'employee'],
          requiredModule: 'hrms',
          requiredPermission: PERMISSIONS.ROSTER_VIEW,
        },
        user?.role,
        user?.permissions,
        user?.modules,
      ) || canManage,
    [canManage, user?.modules, user?.permissions, user?.role],
  );

  const [isRosterEligible, setIsRosterEligible] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<RosterTabKey>(() =>
    canManage ? 'drafts' : canViewWorkforce ? 'published-matrix' : 'my-roster',
  );

  const [initialLoading, setInitialLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<{
    variant: 'success' | 'info' | 'warning' | 'error';
    message: string;
  } | null>(null);

  const [rosters, setRosters] = React.useState<RosterRecord[]>([]);
  const [historyRosters, setHistoryRosters] = React.useState<RosterRecord[]>([]);
  const [templates, setTemplates] = React.useState<RosterTemplateRecord[]>([]);
  const [matrixTemplates, setMatrixTemplates] = React.useState<
    RosterMatrixTemplateRecord[]
  >([]);
  const [templateKind, setTemplateKind] =
    React.useState<TemplateKind>('layouts');
  const [activeEmployees, setActiveEmployees] = React.useState<EmployeeRecord[]>(
    [],
  );

  const [myRosterAssignments, setMyRosterAssignments] = React.useState<
    MyRosterAssignment[]
  >([]);
  const [myRosterLoading, setMyRosterLoading] = React.useState(false);
  const [myRosterError, setMyRosterError] = React.useState<string | null>(null);
  const [myRosterSelectedDate, setMyRosterSelectedDate] = React.useState(() =>
    getLocalDateKey(new Date()),
  );

  const [activeRoster, setActiveRoster] = React.useState<RosterRecord | null>(
    null,
  );
  const [activeRosterDate, setActiveRosterDate] = React.useState('');
  const activeRosterRef = React.useRef<RosterRecord | null>(null);
  const userSelectedRosterIdRef = React.useRef<string | null>(null);

  const [rosterModalVisible, setRosterModalVisible] = React.useState(false);
  const [editingRoster, setEditingRoster] = React.useState<RosterRecord | null>(
    null,
  );
  const [rosterModalError, setRosterModalError] = React.useState<string | null>(
    null,
  );
  const [rosterForm, setRosterForm] = React.useState<RosterFormState>({
    templateId: '',
    matrixTemplateId: '',
    title: '',
    startDate: '',
    endDate: '',
    columns: DEFAULT_ROSTER_COLUMNS,
    dutyAreas: DEFAULT_ROSTER_DUTY_AREAS,
  });

  const [templateModalVisible, setTemplateModalVisible] = React.useState(false);
  const [editingTemplate, setEditingTemplate] =
    React.useState<RosterTemplateRecord | null>(null);
  const [templateModalError, setTemplateModalError] = React.useState<
    string | null
  >(null);
  const [templateForm, setTemplateForm] = React.useState<TemplateFormState>({
    name: '',
    description: '',
    columns: DEFAULT_TEMPLATE_COLUMNS,
    dutyAreas: DEFAULT_TEMPLATE_DUTY_AREAS,
    isActive: true,
  });

  const [matrixModalVisible, setMatrixModalVisible] = React.useState(false);
  const [editingMatrixTemplate, setEditingMatrixTemplate] =
    React.useState<RosterMatrixTemplateRecord | null>(null);
  const [matrixModalError, setMatrixModalError] = React.useState<string | null>(
    null,
  );
  const [matrixForm, setMatrixForm] = React.useState<MatrixFormState>({
    name: '',
    description: '',
    rosterTemplateId: '',
    assignments: [],
  });

  const [assignmentModalVisible, setAssignmentModalVisible] =
    React.useState(false);
  const [assignmentMode, setAssignmentMode] = React.useState<'range' | 'single'>(
    'range',
  );
  const [editingAssignment, setEditingAssignment] =
    React.useState<RosterAssignmentRecord | null>(null);
  const [assignmentModalError, setAssignmentModalError] = React.useState<
    string | null
  >(null);
  const [assignmentForm, setAssignmentForm] = React.useState<AssignmentFormState>(
    {
      employeeId: '',
      date: '',
      columnId: '',
      shiftTitle: '',
      startTime: '',
      endTime: '',
      dutyArea: '',
      notes: '',
    },
  );
  const [rangeForm, setRangeForm] = React.useState({
    startDate: '',
    endDate: '',
  });
  const [selectedShiftColumnIds, setSelectedShiftColumnIds] = React.useState<
    string[]
  >([]);
  const [conflictPrompt, setConflictPrompt] = React.useState<{
    visible: boolean;
    message: string;
    existingAssignments: ConflictAssignmentInfo[];
  }>({ visible: false, message: '', existingAssignments: [] });

  const [shareModalVisible, setShareModalVisible] = React.useState(false);
  const [selectedReviewerIds, setSelectedReviewerIds] = React.useState<
    string[]
  >([]);
  const [reviewerSearch, setReviewerSearch] = React.useState('');

  const [feedbackModalVisible, setFeedbackModalVisible] = React.useState(false);
  const [newCommentText, setNewCommentText] = React.useState('');

  const [removeDutyState, setRemoveDutyState] = React.useState<{
    visible: boolean;
    assignment: RosterAssignmentRecord | null;
    scope: RemovalScope;
  }>({ visible: false, assignment: null, scope: 'THIS_DATE' });

  const [publishEditConfirm, setPublishEditConfirm] = React.useState<{
    visible: boolean;
    pendingAction: (() => Promise<void>) | null;
  }>({ visible: false, pendingAction: null });

  const [deleteConfirm, setDeleteConfirm] = React.useState<DeleteConfirmState>({
    visible: false,
    type: '',
    id: '',
    title: '',
    description: '',
  });
  const [exportingSchedule, setExportingSchedule] = React.useState(false);

  const showToast = React.useCallback(
    (
      message: string,
      variant: 'success' | 'info' | 'warning' | 'error' = 'info',
    ) => {
      setFeedback({ message, variant });
    },
    [],
  );

  const handleOpenRosterDetails = React.useCallback(
    async (rosterId: string, isExplicit = true) => {
      try {
        if (isExplicit) {
          userSelectedRosterIdRef.current = rosterId;
        }
        const res = await getRoster(rosterId);
        if (!isMountedRef.current) return;
        const rosterData = res?.data;
        if (rosterData) {
          activeRosterRef.current = rosterData;
          setActiveRoster(rosterData);
          if (rosterData.startDate) {
            setActiveRosterDate(getRosterDateKey(rosterData.startDate));
          }
          setSelectedReviewerIds(
            (rosterData.sharedWith || []).map(u =>
              typeof u === 'object' ? String(u._id || u.id) : String(u),
            ),
          );
        }
      } catch (err) {
        if (isMountedRef.current) {
          showToast(normalizeApiError(err).message, 'error');
        }
      }
    },
    [showToast],
  );

  const fetchRosters = React.useCallback(async () => {
    const res = await getRosters();
    if (!isMountedRef.current) return;
    const list = Array.isArray(res?.data) ? res.data : [];
    setRosters(list);

    const todayStr = getLocalDateKey(new Date());
    const activePublished = list.filter(
      r =>
        r.status === 'PUBLISHED' &&
        getRosterDateKey(r.endDate) >= todayStr,
    );
    if (
      activePublished.length > 0 &&
      !activeRosterRef.current &&
      !userSelectedRosterIdRef.current
    ) {
      await handleOpenRosterDetails(activePublished[0]._id, false);
    }
  }, [handleOpenRosterDetails]);

  const fetchHistory = React.useCallback(async () => {
    const res = await getRosterHistory();
    if (!isMountedRef.current) return;
    setHistoryRosters(Array.isArray(res?.data) ? res.data : []);
  }, []);

  const fetchTemplates = React.useCallback(async () => {
    const res = await getTemplates({ includeInactive: true });
    if (!isMountedRef.current) return;
    setTemplates(Array.isArray(res?.data) ? res.data : []);
  }, []);

  const fetchMatrixTemplates = React.useCallback(async () => {
    const res = await getMatrixTemplates({ includeInactive: true });
    if (!isMountedRef.current) return;
    setMatrixTemplates(Array.isArray(res?.data) ? res.data : []);
  }, []);

  const fetchActiveEmployees = React.useCallback(async () => {
    try {
      const pageSize = 100;
      const firstResponse = await listEmployees({
        status: 'ACTIVE',
        page: 1,
        limit: pageSize,
      });
      if (!isMountedRef.current) return;
      const firstPage = firstResponse?.data;
      const employees = [...(firstPage?.employees ?? firstPage?.data ?? [])];
      const totalPages =
        firstPage?.pagination?.totalPages ?? firstPage?.totalPages ?? 1;

      if (totalPages > 1) {
        const rest = await Promise.all(
          Array.from({ length: totalPages - 1 }, (_, i) =>
            listEmployees({
              status: 'ACTIVE',
              page: i + 2,
              limit: pageSize,
            }),
          ),
        );
        rest.forEach(resp => {
          const pageList = resp?.data?.employees ?? resp?.data?.data ?? [];
          employees.push(...pageList);
        });
      }

      if (isMountedRef.current) {
        setActiveEmployees(employees);
      }
    } catch {
      if (isMountedRef.current) {
        setActiveEmployees([]);
      }
    }
  }, []);

  const fetchMyRoster = React.useCallback(async () => {
    setMyRosterLoading(true);
    setMyRosterError(null);
    try {
      const response = await getMyRoster('all');
      if (!isMountedRef.current) return;
      const assignments = Array.isArray(response?.data) ? response.data : [];
      setMyRosterAssignments(assignments);
      const today = getLocalDateKey(new Date());
      const firstUpcoming = assignments.find(
        item => getRosterDateKey(item.date) >= today,
      );
      const anchor = firstUpcoming || assignments[assignments.length - 1];
      setMyRosterSelectedDate(getRosterDateKey(anchor?.date) || today);
    } catch (err) {
      if (isMountedRef.current) {
        setMyRosterAssignments([]);
        setMyRosterError(normalizeApiError(err).message);
      }
    } finally {
      if (isMountedRef.current) {
        setMyRosterLoading(false);
      }
    }
  }, []);

  const loadAll = React.useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        }
        setError(null);

        const mePromise = getCurrentUser({ useCache: true })
          .then(res => {
            const eligible = Boolean(res?.data?.rosterEligible);
            if (isMountedRef.current) {
              setIsRosterEligible(eligible);
            }
            return eligible;
          })
          .catch(() => {
            if (isMountedRef.current) {
              setIsRosterEligible(false);
            }
            return false;
          });

        const workforcePromises: Promise<unknown>[] = [];
        if (canViewWorkforce) {
          workforcePromises.push(fetchRosters(), fetchHistory());
        }
        if (canManage) {
          workforcePromises.push(
            fetchTemplates(),
            fetchMatrixTemplates(),
            fetchActiveEmployees(),
          );
        }

        const [eligible, results] = await Promise.all([
          mePromise,
          Promise.allSettled(workforcePromises),
        ]);

        if (canViewWorkforce && results[0]?.status === 'rejected') {
          setError(normalizeApiError(results[0].reason).message);
        }

        if (eligible) {
          await fetchMyRoster().catch(() => {});
        }
      } finally {
        if (isMountedRef.current) {
          setInitialLoading(false);
          setRefreshing(false);
        }
      }
    },
    [
      canManage,
      canViewWorkforce,
      fetchActiveEmployees,
      fetchHistory,
      fetchMatrixTemplates,
      fetchMyRoster,
      fetchRosters,
      fetchTemplates,
    ],
  );

  const focusReload = React.useCallback(() => {
    loadAll(false);
  }, [loadAll]);

  useFocusRefetch(focusReload);

  const handleOpenNewRoster = React.useCallback(() => {
    setEditingRoster(null);
    setRosterModalError(null);
    const today = getLocalDateKey(new Date());
    const tenDays = getLocalDateKey(new Date(Date.now() + 9 * 86400000));
    setRosterForm({
      templateId: '',
      matrixTemplateId: '',
      title: 'HOSPITAL NURSING ROSTER',
      startDate: today,
      endDate: tenDays,
      columns: DEFAULT_ROSTER_COLUMNS.map((c, idx) => ({
        ...c,
        id: createRosterItemId(`col-${idx}`),
      })),
      dutyAreas: DEFAULT_ROSTER_DUTY_AREAS.map((d, idx) => ({
        ...d,
        id: createRosterItemId(`da-${idx}`),
      })),
    });
    setRosterModalVisible(true);
  }, []);

  const handleOpenEditRoster = React.useCallback((roster: RosterRecord) => {
    setEditingRoster(roster);
    setRosterModalError(null);
    setRosterForm({
      templateId: roster.templateId || '',
      matrixTemplateId: '',
      title: roster.title || '',
      startDate: getRosterDateKey(roster.startDate),
      endDate: getRosterDateKey(roster.endDate),
      columns:
        roster.columns?.length > 0
          ? roster.columns.map(c => ({ ...c }))
          : DEFAULT_ROSTER_COLUMNS,
      dutyAreas:
        roster.dutyAreas?.length > 0
          ? roster.dutyAreas.map(d => ({ ...d }))
          : DEFAULT_ROSTER_DUTY_AREAS,
    });
    setRosterModalVisible(true);
  }, []);

  const handleSelectMatrixForRoster = React.useCallback(
    (matrixId: string) => {
      if (!matrixId) {
        setRosterForm(prev => ({
          ...prev,
          matrixTemplateId: '',
          templateId: '',
        }));
        return;
      }
      const matrix = matrixTemplates.find(m => m._id === matrixId);
      if (matrix) {
        setRosterForm(prev => ({
          ...prev,
          matrixTemplateId: matrix._id,
          templateId: '',
          columns:
            matrix.columns?.length > 0
              ? matrix.columns.map(c => ({ ...c }))
              : prev.columns,
          dutyAreas:
            matrix.dutyAreas?.length > 0
              ? matrix.dutyAreas.map(d => ({ ...d }))
              : prev.dutyAreas,
        }));
      }
    },
    [matrixTemplates],
  );

  const handleSaveRoster = React.useCallback(async () => {
    if (
      !rosterForm.title.trim() ||
      !rosterForm.startDate ||
      !rosterForm.endDate
    ) {
      setRosterModalError('Title, start date, and end date are required.');
      return;
    }

    const payload = {
      title: rosterForm.title.trim(),
      startDate: rosterForm.startDate,
      endDate: rosterForm.endDate,
      templateId: rosterForm.templateId || undefined,
      matrixTemplateId: rosterForm.matrixTemplateId || undefined,
      columns: rosterForm.columns,
      dutyAreas: rosterForm.dutyAreas,
    };

    const saveProc = async () => {
      try {
        setSubmitting(true);
        setRosterModalError(null);
        if (editingRoster) {
          await updateRoster(editingRoster._id, payload);
          showToast('Roster updated successfully', 'success');
          await handleOpenRosterDetails(editingRoster._id);
        } else {
          const res = await createRoster(payload);
          showToast('Draft roster created successfully', 'success');
          if (res?.data?._id) {
            await handleOpenRosterDetails(res.data._id);
            setActiveTab('published-matrix');
          }
        }
        setRosterModalVisible(false);
        await fetchRosters();
        if (canViewWorkforce) {
          await fetchHistory();
        }
      } catch (err) {
        setRosterModalError(normalizeApiError(err).message);
      } finally {
        setSubmitting(false);
      }
    };

    if (editingRoster && editingRoster.status === 'PUBLISHED') {
      setPublishEditConfirm({ visible: true, pendingAction: saveProc });
    } else {
      await saveProc();
    }
  }, [
    canViewWorkforce,
    editingRoster,
    fetchHistory,
    fetchRosters,
    handleOpenRosterDetails,
    rosterForm,
    showToast,
  ]);

  const handleOpenNewTemplate = React.useCallback(() => {
    setEditingTemplate(null);
    setTemplateModalError(null);
    setTemplateForm({
      name: '',
      description: '',
      columns: DEFAULT_TEMPLATE_COLUMNS.map((c, idx) => ({
        ...c,
        id: createRosterItemId(`col-${idx}`),
      })),
      dutyAreas: DEFAULT_TEMPLATE_DUTY_AREAS.map((d, idx) => ({
        ...d,
        id: createRosterItemId(`da-${idx}`),
      })),
      isActive: true,
    });
    setTemplateModalVisible(true);
  }, []);

  const handleOpenEditTemplate = React.useCallback(
    (tpl: RosterTemplateRecord) => {
      setEditingTemplate(tpl);
      setTemplateModalError(null);
      setTemplateForm({
        name: tpl.name || '',
        description: tpl.description || '',
        columns: tpl.columns?.map(c => ({ ...c })) || [],
        dutyAreas: tpl.dutyAreas?.map(d => ({ ...d })) || [],
        isActive: tpl.isActive !== false,
      });
      setTemplateModalVisible(true);
    },
    [],
  );

  const handleSaveTemplate = React.useCallback(async () => {
    if (!templateForm.name.trim()) {
      setTemplateModalError('Template name is required.');
      return;
    }
    try {
      setSubmitting(true);
      setTemplateModalError(null);
      if (editingTemplate) {
        await updateTemplate(editingTemplate._id, templateForm);
        showToast('Template updated successfully', 'success');
      } else {
        await createTemplate(templateForm);
        showToast('Template created successfully', 'success');
      }
      setTemplateModalVisible(false);
      await fetchTemplates();
    } catch (err) {
      setTemplateModalError(normalizeApiError(err).message);
    } finally {
      setSubmitting(false);
    }
  }, [editingTemplate, fetchTemplates, showToast, templateForm]);

  const handleDuplicateTemplate = React.useCallback(
    async (templateId: string) => {
      try {
        setSubmitting(true);
        await duplicateTemplate(templateId);
        showToast('Template duplicated successfully', 'success');
        await fetchTemplates();
      } catch (err) {
        showToast(normalizeApiError(err).message, 'error');
      } finally {
        setSubmitting(false);
      }
    },
    [fetchTemplates, showToast],
  );

  const handleToggleTemplateStatus = React.useCallback(
    async (tpl: RosterTemplateRecord) => {
      try {
        setSubmitting(true);
        if (tpl.isActive) {
          await deactivateTemplate(tpl._id);
          showToast(`Template "${tpl.name}" deactivated`, 'info');
        } else {
          await updateTemplate(tpl._id, { isActive: true });
          showToast(`Template "${tpl.name}" activated`, 'success');
        }
        await fetchTemplates();
      } catch (err) {
        showToast(normalizeApiError(err).message, 'error');
      } finally {
        setSubmitting(false);
      }
    },
    [fetchTemplates, showToast],
  );

  const handleOpenNewMatrixTemplate = React.useCallback(() => {
    setEditingMatrixTemplate(null);
    setMatrixModalError(null);
    setMatrixForm({
      name: '',
      description: '',
      rosterTemplateId: templates.find(t => t.isActive)?._id || '',
      assignments: [],
    });
    setMatrixModalVisible(true);
  }, [templates]);

  const handleOpenEditMatrixTemplate = React.useCallback(
    (matrix: RosterMatrixTemplateRecord) => {
      setEditingMatrixTemplate(matrix);
      setMatrixModalError(null);
      const seen = new Set<string>();
      const assignments = (matrix.assignments || []).flatMap((item, idx) => {
        const empId =
          typeof item.employeeId === 'object'
            ? String(item.employeeId._id || item.employeeId.id || '')
            : String(item.employeeId || '');
        const key = `${empId}:${item.columnId}:${item.dutyAreaId}`;
        if (!empId || seen.has(key)) return [];
        seen.add(key);
        return [
          {
            rowKey: `existing-${idx}`,
            employeeId: empId,
            columnId: item.columnId,
            dutyAreaId: item.dutyAreaId,
            notes: item.notes || '',
          },
        ];
      });
      const templateId =
        typeof matrix.rosterTemplateId === 'object'
          ? matrix.rosterTemplateId._id
          : matrix.rosterTemplateId;
      setMatrixForm({
        name: matrix.name || '',
        description: matrix.description || '',
        rosterTemplateId: templateId || '',
        assignments,
      });
      setMatrixModalVisible(true);
    },
    [],
  );

  const handleSaveMatrixTemplate = React.useCallback(async () => {
    if (!matrixForm.name.trim() || !matrixForm.rosterTemplateId) {
      setMatrixModalError('Name and roster layout are required.');
      return;
    }
    if (matrixForm.assignments.length === 0) {
      setMatrixModalError(
        'Add at least one assigned duty to the matrix template.',
      );
      return;
    }
    if (
      matrixForm.assignments.some(
        row => !row.employeeId || !row.columnId || !row.dutyAreaId,
      )
    ) {
      setMatrixModalError('Complete every assignment row before saving.');
      return;
    }

    const payload = {
      name: matrixForm.name.trim(),
      description: matrixForm.description.trim(),
      rosterTemplateId: matrixForm.rosterTemplateId,
      assignments: matrixForm.assignments.map(
        ({ employeeId, columnId, dutyAreaId, notes }) => ({
          employeeId,
          columnId,
          dutyAreaId,
          notes,
        }),
      ),
    };

    try {
      setSubmitting(true);
      setMatrixModalError(null);
      if (editingMatrixTemplate) {
        await updateMatrixTemplate(editingMatrixTemplate._id, payload);
        showToast('Matrix template updated', 'success');
      } else {
        await createMatrixTemplate(payload);
        showToast('Matrix template created', 'success');
      }
      setMatrixModalVisible(false);
      await fetchMatrixTemplates();
    } catch (err) {
      setMatrixModalError(normalizeApiError(err).message);
    } finally {
      setSubmitting(false);
    }
  }, [editingMatrixTemplate, fetchMatrixTemplates, matrixForm, showToast]);

  const handleExportSchedule = React.useCallback(async () => {
    if (!activeRoster || exportingSchedule) {
      return;
    }
    try {
      setExportingSchedule(true);
      await exportRosterSchedule(activeRoster);
    } catch (err) {
      showToast(normalizeApiError(err).message, 'error');
    } finally {
      setExportingSchedule(false);
    }
  }, [activeRoster, exportingSchedule, showToast]);

  const handleOpenAddAssignment = React.useCallback(
    (dutyAreaName: string, shiftCol: RosterColumn) => {
      if (!activeRosterDate) {
        showToast('Please select a date first', 'warning');
        return;
      }
      setEditingAssignment(null);
      setAssignmentModalError(null);
      setAssignmentMode('range');
      const colId = shiftCol.id || shiftCol._id || '';
      setSelectedShiftColumnIds(colId ? [colId] : []);
      setAssignmentForm({
        employeeId: '',
        date: activeRosterDate,
        columnId: colId,
        shiftTitle: shiftCol.title,
        startTime: shiftCol.startTime || '08:00',
        endTime: shiftCol.endTime || '16:00',
        dutyArea: dutyAreaName,
        notes: '',
      });
      setRangeForm({
        startDate: activeRoster?.startDate
          ? getRosterDateKey(activeRoster.startDate)
          : activeRosterDate,
        endDate: activeRoster?.endDate
          ? getRosterDateKey(activeRoster.endDate)
          : activeRosterDate,
      });
      setAssignmentModalVisible(true);
    },
    [
      activeRoster?.endDate,
      activeRoster?.startDate,
      activeRosterDate,
      showToast,
    ],
  );

  const handleOpenEditAssignment = React.useCallback(
    (ass: RosterAssignmentRecord) => {
      setEditingAssignment(ass);
      setAssignmentModalError(null);
      setAssignmentMode('single');
      setSelectedShiftColumnIds(ass.columnId ? [ass.columnId] : []);
      const empId =
        ass.employeeId && typeof ass.employeeId === 'object'
          ? String(ass.employeeId._id || ass.employeeId.id || '')
          : String(ass.employeeId || '');
      setAssignmentForm({
        employeeId: empId,
        date: getRosterDateKey(ass.date),
        columnId: ass.columnId,
        shiftTitle: ass.shiftTitle,
        startTime: ass.startTime || '08:00',
        endTime: ass.endTime || '16:00',
        dutyArea: ass.dutyArea,
        notes: ass.notes || '',
      });
      setAssignmentModalVisible(true);
    },
    [],
  );

  const handleSaveAssignment = React.useCallback(
    async (overwriteConflicts = false) => {
      if (!activeRoster) return;
      if (!assignmentForm.employeeId) {
        setAssignmentModalError('Please select an employee.');
        return;
      }

      const saveProc = async () => {
        try {
          setSubmitting(true);
          setAssignmentModalError(null);

          if (editingAssignment) {
            await updateAssignment(activeRoster._id, editingAssignment._id, {
              employeeId: assignmentForm.employeeId,
              startTime: assignmentForm.startTime,
              endTime: assignmentForm.endTime,
              notes: assignmentForm.notes,
            });
            showToast('Assignment updated (single date override)', 'success');
          } else if (assignmentMode === 'range') {
            if (selectedShiftColumnIds.length === 0) {
              setAssignmentModalError('Select at least one shift column.');
              return;
            }
            if (!rangeForm.startDate || !rangeForm.endDate) {
              setAssignmentModalError('Select start and end dates.');
              return;
            }
            await addBulkRangeAssignment(activeRoster._id, {
              employeeId: assignmentForm.employeeId,
              startDate: rangeForm.startDate,
              endDate: rangeForm.endDate,
              shiftColumnIds: selectedShiftColumnIds,
              dutyArea: assignmentForm.dutyArea,
              notes: assignmentForm.notes || null,
              overwriteConflicts,
              allOrNothing: true,
            });
            showToast('Bulk duty assigned successfully', 'success');
          } else {
            await addAssignment(activeRoster._id, assignmentForm);
            showToast('Staff assigned to duty shift', 'success');
          }

          setAssignmentModalVisible(false);
          setConflictPrompt({
            visible: false,
            message: '',
            existingAssignments: [],
          });
          await handleOpenRosterDetails(activeRoster._id);
          await fetchRosters();
        } catch (err) {
          const normalized = normalizeApiError(err);
          const details =
            normalized.details && typeof normalized.details === 'object'
              ? (normalized.details as {
                  existingAssignments?: ConflictAssignmentInfo[];
                })
              : null;

          if (
            normalized.statusCode === 409 &&
            Array.isArray(details?.existingAssignments)
          ) {
            setConflictPrompt({
              visible: true,
              message:
                normalized.message ||
                'Some dates in this range already have assignments.',
              existingAssignments: details.existingAssignments,
            });
          } else {
            setAssignmentModalError(normalized.message);
          }
        } finally {
          setSubmitting(false);
        }
      };

      if (activeRoster.status === 'PUBLISHED') {
        setPublishEditConfirm({ visible: true, pendingAction: saveProc });
      } else {
        await saveProc();
      }
    },
    [
      activeRoster,
      assignmentForm,
      assignmentMode,
      editingAssignment,
      fetchRosters,
      handleOpenRosterDetails,
      rangeForm.endDate,
      rangeForm.startDate,
      selectedShiftColumnIds,
      showToast,
    ],
  );

  const handleConfirmRemoveDuty = React.useCallback(async () => {
    const { assignment, scope } = removeDutyState;
    if (!assignment || !activeRoster) return;
    setRemoveDutyState(prev => ({ ...prev, visible: false }));

    const deleteProc = async () => {
      try {
        setSubmitting(true);
        await removeAssignment(activeRoster._id, assignment._id, scope);
        showToast(
          scope === 'THIS_DATE'
            ? 'Duty assignment removed'
            : 'Duty removed for all applicable dates',
          'success',
        );
        await handleOpenRosterDetails(activeRoster._id);
        await fetchRosters();
      } catch (err) {
        showToast(normalizeApiError(err).message, 'error');
      } finally {
        setSubmitting(false);
      }
    };

    if (activeRoster.status === 'PUBLISHED') {
      setPublishEditConfirm({ visible: true, pendingAction: deleteProc });
    } else {
      await deleteProc();
    }
  }, [
    activeRoster,
    fetchRosters,
    handleOpenRosterDetails,
    removeDutyState,
    showToast,
  ]);

  const handlePublishRoster = React.useCallback(
    async (rosterId: string) => {
      try {
        setSubmitting(true);
        await publishRoster(rosterId);
        showToast(
          'Roster published successfully! Staff can now view their duties.',
          'success',
        );
        if (activeRoster && activeRoster._id === rosterId) {
          await handleOpenRosterDetails(rosterId);
        }
        await Promise.allSettled([
          fetchRosters(),
          fetchHistory(),
          fetchMyRoster(),
        ]);
      } catch (err) {
        showToast(normalizeApiError(err).message, 'error');
      } finally {
        setSubmitting(false);
      }
    },
    [
      activeRoster,
      fetchHistory,
      fetchMyRoster,
      fetchRosters,
      handleOpenRosterDetails,
      showToast,
    ],
  );

  const reviewerEmployees = React.useMemo(
    () =>
      activeEmployees.filter(employee => {
        const empUser =
          employee.userId && typeof employee.userId === 'object'
            ? employee.userId
            : null;
        return Boolean(
          empUser &&
            empUser.status === 'active' &&
            (empUser.role === 'admin' ||
              empUser.permissions?.includes(PERMISSIONS.ROSTER_MANAGE)),
        );
      }),
    [activeEmployees],
  );

  const reviewerUserIds = React.useMemo(
    () =>
      new Set(
        reviewerEmployees.map(e =>
          String(e.userId?._id || e.userId?.id || ''),
        ),
      ),
    [reviewerEmployees],
  );

  const handleSaveShareReview = React.useCallback(async () => {
    if (!activeRoster) return;
    try {
      setSubmitting(true);
      await shareRosterForReview(
        activeRoster._id,
        selectedReviewerIds.filter(id => reviewerUserIds.has(String(id))),
      );
      showToast('Roster shared for review', 'success');
      setShareModalVisible(false);
      await handleOpenRosterDetails(activeRoster._id);
      await fetchRosters();
    } catch (err) {
      showToast(normalizeApiError(err).message, 'error');
    } finally {
      setSubmitting(false);
    }
  }, [
    activeRoster,
    fetchRosters,
    handleOpenRosterDetails,
    reviewerUserIds,
    selectedReviewerIds,
    showToast,
  ]);

  const handleAddComment = React.useCallback(async () => {
    if (!activeRoster || !newCommentText.trim()) return;
    try {
      setSubmitting(true);
      await addReviewComment(activeRoster._id, newCommentText.trim());
      setNewCommentText('');
      showToast('Feedback comment posted', 'success');
      await handleOpenRosterDetails(activeRoster._id);
    } catch (err) {
      showToast(normalizeApiError(err).message, 'error');
    } finally {
      setSubmitting(false);
    }
  }, [activeRoster, handleOpenRosterDetails, newCommentText, showToast]);

  const handleResolveComment = React.useCallback(
    async (commentId: string) => {
      if (!activeRoster) return;
      try {
        setSubmitting(true);
        await resolveReviewComment(activeRoster._id, commentId);
        showToast('Comment marked resolved', 'success');
        await handleOpenRosterDetails(activeRoster._id);
      } catch (err) {
        showToast(normalizeApiError(err).message, 'error');
      } finally {
        setSubmitting(false);
      }
    },
    [activeRoster, handleOpenRosterDetails, showToast],
  );

  const handleConfirmDelete = React.useCallback(async () => {
    const { type, id } = deleteConfirm;
    if (!type || !id) return;
    try {
      setSubmitting(true);
      if (type === 'roster') {
        await deleteRoster(id);
        showToast('Draft roster deleted', 'info');
        if (activeRoster?._id === id) {
          activeRosterRef.current = null;
          setActiveRoster(null);
        }
        await fetchRosters();
      } else if (type === 'template') {
        await deleteTemplate(id);
        showToast('Layout template deleted', 'info');
        await fetchTemplates();
      } else if (type === 'matrixTemplate') {
        await deleteMatrixTemplate(id);
        showToast('Matrix template deleted', 'info');
        await fetchMatrixTemplates();
      }
      setDeleteConfirm({
        visible: false,
        type: '',
        id: '',
        title: '',
        description: '',
      });
    } catch (err) {
      showToast(normalizeApiError(err).message, 'error');
    } finally {
      setSubmitting(false);
    }
  }, [
    activeRoster?._id,
    deleteConfirm,
    fetchMatrixTemplates,
    fetchRosters,
    fetchTemplates,
    showToast,
  ]);

  const draftsList = React.useMemo(
    () => rosters.filter(r => r.status === 'DRAFT'),
    [rosters],
  );

  const activePublishedRosters = React.useMemo(() => {
    const todayStr = getLocalDateKey(new Date());
    return rosters.filter(
      r =>
        r.status === 'PUBLISHED' &&
        getRosterDateKey(r.endDate) >= todayStr,
    );
  }, [rosters]);

  const activeRosterDates = React.useMemo(() => {
    const start = parseLocalDateKey(activeRoster?.startDate);
    const end = parseLocalDateKey(activeRoster?.endDate);
    if (!start || !end) return [];
    const list: string[] = [];
    const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());
    while (cur <= endDay) {
      list.push(getLocalDateKey(cur));
      cur.setDate(cur.getDate() + 1);
    }
    return list;
  }, [activeRoster?.endDate, activeRoster?.startDate]);

  const assignmentsByCell = React.useMemo(() => {
    const map: Record<string, RosterAssignmentRecord[]> = {};
    if (!activeRoster?.assignments || !activeRosterDate) return map;
    activeRoster.assignments.forEach(ass => {
      if (getRosterDateKey(ass.date) === activeRosterDate) {
        const key = `${ass.dutyArea}__${ass.shiftTitle}`;
        if (!map[key]) map[key] = [];
        map[key].push(ass);
      }
    });
    return map;
  }, [activeRoster?.assignments, activeRosterDate]);

  const headerMonthYearStr = React.useMemo(() => {
    const start = parseLocalDateKey(activeRoster?.startDate);
    if (!start) return 'DUTY ROSTER';
    return `${MONTHS_LONG[start.getMonth()]} (${start.getFullYear()})`;
  }, [activeRoster?.startDate]);

  const headerPeriodStr = React.useMemo(() => {
    if (!activeRoster?.startDate || !activeRoster?.endDate) return '';
    return `${formatShortPeriodDate(activeRoster.startDate)} TO ${formatShortPeriodDate(activeRoster.endDate)}`;
  }, [activeRoster?.endDate, activeRoster?.startDate]);

  const tabs = React.useMemo<AppTabItem[]>(() => {
    const list: AppTabItem[] = [];
    if (canViewWorkforce) {
      list.push({ label: 'Roster Matrix', value: 'published-matrix' });
    }
    if (canManage || canViewWorkforce) {
      list.push({
        label: `Drafts (${draftsList.length})`,
        value: 'drafts',
      });
    }
    if (canViewWorkforce) {
      list.push({
        label: `History (${historyRosters.length})`,
        value: 'history',
      });
    }
    if (canManage) {
      list.push({
        label: `Templates (${templates.length + matrixTemplates.length})`,
        value: 'templates',
      });
    }
    if (isRosterEligible || !canViewWorkforce) {
      list.push({ label: 'My Roster', value: 'my-roster' });
    }
    return list;
  }, [
    canManage,
    canViewWorkforce,
    draftsList.length,
    historyRosters.length,
    isRosterEligible,
    matrixTemplates.length,
    templates.length,
  ]);

  const handleTabChange = React.useCallback(
    (nextVal: string) => {
      const next = nextVal as RosterTabKey;
      setActiveTab(next);
      if (next === 'history' && canViewWorkforce) {
        fetchHistory().catch(() => {});
      } else if (next === 'my-roster') {
        fetchMyRoster().catch(() => {});
      } else if (next === 'published-matrix') {
        if (activeRoster?.isHistorical || !activeRoster) {
          if (activePublishedRosters.length > 0) {
            handleOpenRosterDetails(activePublishedRosters[0]._id).catch(
              () => {},
            );
          } else if (activeRoster?.isHistorical) {
            activeRosterRef.current = null;
            userSelectedRosterIdRef.current = null;
            setActiveRoster(null);
          }
        }
      }
    },
    [
      activePublishedRosters,
      activeRoster,
      canViewWorkforce,
      fetchHistory,
      fetchMyRoster,
      handleOpenRosterDetails,
    ],
  );

  return (
    <>
      <AppContainer
        backgroundColor="background"
        contentContainerStyle={styles.scrollContent}
        edges={['left', 'right', 'bottom']}
        paddingHorizontal="lg"
        refreshControl={
          <RefreshControl
            colors={[colors.primary]}
            onRefresh={() => loadAll(true)}
            refreshing={refreshing}
            tintColor={colors.primary}
          />
        }
        scrollable
        showsVerticalScrollIndicator={false}
        testID="roster-screen"
      >
        <View style={styles.content}>
          <AppCard
            padding="lg"
            style={styles.cardSurface}
            testID="roster-header-card"
            variant="outlined"
          >
            <View style={styles.rowBetweenWrap}>
              <View style={styles.flexText}>
                <AppText variant="h2" weight="bold">
                  {activeTab === 'my-roster' ? 'My Roster' : 'Hospital Duty Roster'}
                </AppText>
                <AppText variant="bodySmall" color="textSecondary">
                  {activeTab === 'my-roster'
                    ? 'See your upcoming duties and review your past shifts.'
                    : 'Plan shifts, assign staff, and manage reusable roster templates.'}
                </AppText>
              </View>

              <View style={styles.actionRow}>
                {activeTab === 'my-roster' ? (
                  <AppButton
                    title="Refresh"
                    variant="outline"
                    size="small"
                    leftIcon={
                      <AppIcon icon={RefreshCw} size="sm" color={colors.primary} />
                    }
                    onPress={fetchMyRoster}
                    disabled={myRosterLoading}
                    testID="my-roster-refresh-btn"
                  />
                ) : canManage ? (
                  <>
                    <AppButton
                      title="Templates"
                      variant="outline"
                      size="small"
                      leftIcon={
                        <AppIcon
                          icon={LayoutGrid}
                          size="sm"
                          color={colors.primary}
                        />
                      }
                      onPress={() => setActiveTab('templates')}
                      testID="roster-templates-shortcut-btn"
                    />
                    <AppButton
                      title="Create Roster"
                      size="small"
                      leftIcon={
                        <AppIcon icon={Plus} size="sm" color={colors.white} />
                      }
                      onPress={handleOpenNewRoster}
                      testID="roster-create-btn"
                    />
                  </>
                ) : null}
              </View>
            </View>
          </AppCard>

        {feedback ? (
          <AppAlert
            variant={feedback.variant}
            message={feedback.message}
            onDismiss={() => setFeedback(null)}
          />
        ) : null}

        {initialLoading ? (
          <View style={styles.skeletonWrap}>
            <AppSkeleton variant="rectangular" height={72} />
            <AppSkeleton variant="rectangular" height={180} />
            <AppSkeleton variant="rectangular" height={180} />
          </View>
        ) : error && rosters.length === 0 ? (
          <AppErrorState
            title="Unable to load roster data"
            message={error}
            onRetry={() => loadAll(false)}
            testID="roster-error-state"
          />
        ) : (
          <>
            {tabs.length > 0 ? (
              <View style={styles.tabsContainer}>
                <AppTabs
                  tabs={tabs}
                  value={activeTab}
                  onChange={handleTabChange}
                  variant="pill"
                  testID="roster-tabs"
                />
              </View>
            ) : null}

            {activeTab === 'published-matrix' ? (
              <PublishedMatrixTab
                activeRoster={activeRoster}
                activePublishedRosters={activePublishedRosters}
                activeRosterDate={activeRosterDate}
                activeRosterDates={activeRosterDates}
                assignmentsByCell={assignmentsByCell}
                headerMonthYearStr={headerMonthYearStr}
                headerPeriodStr={headerPeriodStr}
                canManage={canManage}
                exporting={exportingSchedule}
                onExport={handleExportSchedule}
                onSelectRoster={id => handleOpenRosterDetails(id)}
                onSelectDate={setActiveRosterDate}
                onOpenFeedback={() => setFeedbackModalVisible(true)}
                onOpenShare={() => {
                  setSelectedReviewerIds(
                    (activeRoster?.sharedWith || [])
                      .map(u =>
                        typeof u === 'object'
                          ? String(u._id || u.id || '')
                          : String(u),
                      )
                      .filter(id => reviewerUserIds.has(id)),
                  );
                  setShareModalVisible(true);
                }}
                onOpenEditRoster={handleOpenEditRoster}
                onPublishRoster={handlePublishRoster}
                onDeleteDraft={r =>
                  setDeleteConfirm({
                    visible: true,
                    type: 'roster',
                    id: r._id,
                    title: `Delete "${r.title}"?`,
                    description:
                      'This draft roster and its assignments will be permanently deleted.',
                  })
                }
                onOpenEditAssignment={handleOpenEditAssignment}
                onOpenRemoveDuty={ass =>
                  setRemoveDutyState({
                    visible: true,
                    assignment: ass,
                    scope: 'THIS_DATE',
                  })
                }
                onOpenAddAssignment={handleOpenAddAssignment}
                onOpenNewRoster={handleOpenNewRoster}
              />
            ) : null}

            {activeTab === 'drafts' ? (
              <DraftsTab
                drafts={draftsList}
                canManage={canManage}
                onOpenMatrix={id => {
                  handleOpenRosterDetails(id);
                  setActiveTab('published-matrix');
                }}
                onEditRoster={handleOpenEditRoster}
                onPublishRoster={handlePublishRoster}
                onDeleteRoster={r =>
                  setDeleteConfirm({
                    visible: true,
                    type: 'roster',
                    id: r._id,
                    title: `Delete "${r.title}"?`,
                    description:
                      'This draft roster and its assignments will be permanently deleted.',
                  })
                }
                onCreateRoster={handleOpenNewRoster}
              />
            ) : null}

            {activeTab === 'history' ? (
              <HistoryTab
                historyRosters={historyRosters}
                onOpenRoster={id => {
                  handleOpenRosterDetails(id);
                  setActiveTab('published-matrix');
                }}
              />
            ) : null}

            {activeTab === 'templates' && canManage ? (
              <TemplatesTab
                templateKind={templateKind}
                templates={templates}
                matrixTemplates={matrixTemplates}
                onChangeTemplateKind={setTemplateKind}
                onOpenNewTemplate={handleOpenNewTemplate}
                onOpenEditTemplate={handleOpenEditTemplate}
                onDuplicateTemplate={handleDuplicateTemplate}
                onToggleTemplateStatus={handleToggleTemplateStatus}
                onDeleteTemplate={tpl =>
                  setDeleteConfirm({
                    visible: true,
                    type: 'template',
                    id: tpl._id,
                    title: `Delete "${tpl.name}"?`,
                    description:
                      'This layout template will be permanently deleted.',
                  })
                }
                onOpenNewMatrixTemplate={handleOpenNewMatrixTemplate}
                onOpenEditMatrixTemplate={handleOpenEditMatrixTemplate}
                onDeleteMatrixTemplate={matrix =>
                  setDeleteConfirm({
                    visible: true,
                    type: 'matrixTemplate',
                    id: matrix._id,
                    title: `Delete "${matrix.name}"?`,
                    description:
                      'This assigned matrix template will be permanently deleted.',
                  })
                }
              />
            ) : null}

            {activeTab === 'my-roster' ? (
              <MyRosterTab
                assignments={myRosterAssignments}
                selectedDate={myRosterSelectedDate}
                loading={myRosterLoading}
                error={myRosterError}
                onSelectDate={setMyRosterSelectedDate}
                onRetry={fetchMyRoster}
              />
            ) : null}
          </>
        )}
        </View>
      </AppContainer>

      <RosterBuilderModal
        visible={rosterModalVisible}
        editingRoster={editingRoster}
        rosterForm={rosterForm}
        setRosterForm={setRosterForm}
        templates={templates}
        matrixTemplates={matrixTemplates}
        onSelectMatrix={handleSelectMatrixForRoster}
        submitting={submitting}
        error={rosterModalError}
        onDismissError={() => setRosterModalError(null)}
        onClose={() => setRosterModalVisible(false)}
        onSubmit={handleSaveRoster}
      />

      <TemplateBuilderModal
        visible={templateModalVisible}
        editingTemplate={editingTemplate}
        templateForm={templateForm}
        setTemplateForm={setTemplateForm}
        submitting={submitting}
        error={templateModalError}
        onDismissError={() => setTemplateModalError(null)}
        onClose={() => setTemplateModalVisible(false)}
        onSubmit={handleSaveTemplate}
      />

      <MatrixTemplateModal
        visible={matrixModalVisible}
        editingMatrix={editingMatrixTemplate}
        matrixForm={matrixForm}
        setMatrixForm={setMatrixForm}
        templates={templates}
        activeEmployees={activeEmployees}
        submitting={submitting}
        error={matrixModalError}
        onDismissError={() => setMatrixModalError(null)}
        onClose={() => setMatrixModalVisible(false)}
        onSubmit={handleSaveMatrixTemplate}
      />

      <AssignmentModal
        visible={assignmentModalVisible}
        editingAssignment={editingAssignment}
        activeRoster={activeRoster}
        assignmentMode={assignmentMode}
        setAssignmentMode={setAssignmentMode}
        assignmentForm={assignmentForm}
        setAssignmentForm={setAssignmentForm}
        rangeForm={rangeForm}
        setRangeForm={setRangeForm}
        selectedShiftColumnIds={selectedShiftColumnIds}
        setSelectedShiftColumnIds={setSelectedShiftColumnIds}
        activeEmployees={activeEmployees}
        submitting={submitting}
        error={assignmentModalError}
        onDismissError={() => setAssignmentModalError(null)}
        onClose={() => setAssignmentModalVisible(false)}
        onSubmit={() => handleSaveAssignment(false)}
      />

      <ConflictConfirmModal
        visible={conflictPrompt.visible}
        message={conflictPrompt.message}
        existingAssignments={conflictPrompt.existingAssignments}
        submitting={submitting}
        onClose={() =>
          setConflictPrompt({
            visible: false,
            message: '',
            existingAssignments: [],
          })
        }
        onOverwrite={() => handleSaveAssignment(true)}
      />

      <ShareReviewModal
        visible={shareModalVisible}
        reviewerEmployees={reviewerEmployees}
        selectedReviewerIds={selectedReviewerIds}
        setSelectedReviewerIds={setSelectedReviewerIds}
        reviewerSearch={reviewerSearch}
        setReviewerSearch={setReviewerSearch}
        submitting={submitting}
        onClose={() => setShareModalVisible(false)}
        onSave={handleSaveShareReview}
      />

      <FeedbackModal
        visible={feedbackModalVisible}
        activeRoster={activeRoster}
        canManage={canManage}
        newCommentText={newCommentText}
        setNewCommentText={setNewCommentText}
        submitting={submitting}
        onAddComment={handleAddComment}
        onResolveComment={handleResolveComment}
        onClose={() => setFeedbackModalVisible(false)}
      />

      <RemoveDutyModal
        visible={removeDutyState.visible}
        assignment={removeDutyState.assignment}
        scope={removeDutyState.scope}
        onChangeScope={scope =>
          setRemoveDutyState(prev => ({ ...prev, scope }))
        }
        submitting={submitting}
        onClose={() =>
          setRemoveDutyState(prev => ({ ...prev, visible: false }))
        }
        onConfirm={handleConfirmRemoveDuty}
      />

      <RosterConfirmModal
        visible={publishEditConfirm.visible}
        title="Modify Published Roster?"
        description="This roster is already published. Saving changes updates live duties visible to staff."
        confirmLabel="Confirm Update"
        submitting={submitting}
        onClose={() =>
          setPublishEditConfirm({ visible: false, pendingAction: null })
        }
        onConfirm={async () => {
          const action = publishEditConfirm.pendingAction;
          setPublishEditConfirm({ visible: false, pendingAction: null });
          if (action) {
            await action();
          }
        }}
      />

      <RosterConfirmModal
        visible={deleteConfirm.visible}
        title={deleteConfirm.title || 'Confirm Delete'}
        description={deleteConfirm.description}
        confirmLabel="Delete"
        danger
        submitting={submitting}
        onClose={() =>
          setDeleteConfirm({
            visible: false,
            type: '',
            id: '',
            title: '',
            description: '',
          })
        }
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}

export default RosterScreen;
