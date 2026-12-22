import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Box, Stack } from '@mui/material';
import { AddRounded, RefreshRounded, ScheduleRounded } from '@mui/icons-material';

import {
  employeeService,
  getCurrentUser,
  normalizeApiError,
  rosterService,
} from '../../../services/api';
import { useSnackbar } from '../../../theme/useSnackbar';
import { useFocusRefetch } from '../../../utils';
import { getTodayDateStr, parseLocalDateStr } from '../../../utils/dateUtils';
import { hasPermission, PERMISSIONS } from '../../../utils/permissions';
import { generateFrontendRosterPDF } from '../../../utils/rosterPdfGenerator';
import {
  DraftsTab,
  HistoryTab,
  MyRosterTab,
  PublishedMatrixTab,
  TemplatesTab,
} from './components';
import {
  AssignmentModal,
  ConflictConfirmModal,
  FeedbackModal,
  MatrixTemplateModal,
  RemoveDutyModal,
  RosterBuilderModal,
  RosterConfirmDialogs,
  ShareReviewModal,
  TemplateBuilderModal,
} from './modal';
import {
  DEFAULT_ROSTER_COLUMNS,
  DEFAULT_ROSTER_DUTY_AREAS,
  DEFAULT_TEMPLATE_COLUMNS,
  DEFAULT_TEMPLATE_DUTY_AREAS,
  getRosterDateKey,
  rosterStyles as sx,
} from './style';
import {
  AppButton,
  AppTab,
  AppTabs,
  MainContentLoader,
  PageHeader,
} from '../../../components/common';

export default function RosterManagementPage() {
  const canManage = useMemo(() => hasPermission(PERMISSIONS.ROSTER_MANAGE), []);
  const canViewWorkforce = useMemo(
    () => hasPermission(PERMISSIONS.ROSTER_VIEW) || canManage,
    [canManage],
  );

  const [activeTab, setActiveTab] = useState(
    canManage ? 'drafts' : 'published-matrix',
  );
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const hasLoadedRef = useRef(false);

  const [rosters, setRosters] = useState([]);
  const [historyRosters, setHistoryRosters] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [matrixTemplates, setMatrixTemplates] = useState([]);
  const [templateKind, setTemplateKind] = useState('layouts');
  const [matrixModalOpen, setMatrixModalOpen] = useState(false);
  const [editingMatrixTemplate, setEditingMatrixTemplate] = useState(null);
  const [matrixForm, setMatrixForm] = useState({
    name: '',
    description: '',
    rosterTemplateId: '',
    assignments: [],
  });
  const [activeEmployees, setActiveEmployees] = useState([]);
  const [isRosterEligible, setIsRosterEligible] = useState(false);

  const [myRosterAssignments, setMyRosterAssignments] = useState([]);
  const [myRosterLoading, setMyRosterLoading] = useState(false);
  const [myRosterError, setMyRosterError] = useState('');
  const [myRosterSelectedDate, setMyRosterSelectedDate] = useState(() =>
    getTodayDateStr(),
  );

  const [activeRoster, setActiveRoster] = useState(null);
  const [activeRosterDate, setActiveRosterDate] = useState('');
  const [userSelectedRosterId, setUserSelectedRosterId] = useState(null);
  const activeRosterRef = useRef(null);
  const userSelectedRosterIdRef = useRef(null);

  useEffect(() => {
    activeRosterRef.current = activeRoster;
  }, [activeRoster]);

  useEffect(() => {
    userSelectedRosterIdRef.current = userSelectedRosterId;
  }, [userSelectedRosterId]);

  const [rosterModalOpen, setRosterModalOpen] = useState(false);
  const [editingRoster, setEditingRoster] = useState(null);
  const [rosterForm, setRosterForm] = useState({
    templateId: '',
    matrixTemplateId: '',
    title: '',
    startDate: '',
    endDate: '',
    columns: DEFAULT_ROSTER_COLUMNS,
    dutyAreas: DEFAULT_ROSTER_DUTY_AREAS,
  });

  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [templateForm, setTemplateForm] = useState({
    name: '',
    description: '',
    columns: DEFAULT_TEMPLATE_COLUMNS,
    dutyAreas: DEFAULT_TEMPLATE_DUTY_AREAS,
    isActive: true,
  });

  const [downloading, setDownloading] = useState(false);

  const [assignmentModalOpen, setAssignmentModalOpen] = useState(false);
  const [assignmentMode, setAssignmentMode] = useState('range');
  const [assignmentTarget, setAssignmentTarget] = useState({
    dutyArea: '',
    shift: null,
    editingAssignment: null,
  });
  const [assignmentForm, setAssignmentForm] = useState({
    employeeId: '',
    date: '',
    columnId: '',
    shiftTitle: '',
    startTime: '',
    endTime: '',
    dutyArea: '',
    notes: '',
  });
  const [rangeForm, setRangeForm] = useState({ startDate: '', endDate: '' });
  const [selectedShiftColumnIds, setSelectedShiftColumnIds] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [conflictPrompt, setConflictPrompt] = useState({
    open: false,
    message: '',
    existingAssignments: [],
  });

  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [selectedReviewerIds, setSelectedReviewerIds] = useState([]);
  const [reviewerSearch, setReviewerSearch] = useState('');

  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [newCommentText, setNewCommentText] = useState('');

  const [publishEditConfirm, setPublishEditConfirm] = useState({
    open: false,
    pendingAction: null,
  });
  const [deleteConfirm, setDeleteConfirm] = useState({
    open: false,
    type: '',
    id: '',
    title: '',
    description: '',
  });
  const [removeDutyModal, setRemoveDutyModal] = useState({
    open: false,
    assignment: null,
    scope: 'THIS_DATE',
  });

  const { showSnackbar: showToast } = useSnackbar();

  const handleOpenRosterDetails = useCallback(
    async (rosterId, isExplicit = true) => {
      try {
        setLoading(true);
        if (isExplicit) {
          userSelectedRosterIdRef.current = rosterId;
          setUserSelectedRosterId(rosterId);
        }
        const res = await rosterService.getRoster(rosterId);
        const rosterData = res.data;
        activeRosterRef.current = rosterData;
        setActiveRoster(rosterData);
        if (rosterData.startDate) {
          setActiveRosterDate(getTodayDateStr(rosterData.startDate));
        }
        setSelectedReviewerIds(
          rosterData.sharedWith?.map((u) => u._id || u) || [],
        );
      } catch (err) {
        showToast(
          normalizeApiError(err).message || 'Failed to load roster details',
          'error',
        );
      } finally {
        setLoading(false);
      }
    },
    [showToast],
  );

  const fetchRosters = useCallback(async () => {
    try {
      setLoading(true);
      const res = await rosterService.getRosters();
      const list = res.data || [];
      setRosters(list);

      const activePublished = list.filter((r) => {
        if (r.status !== 'PUBLISHED') return false;
        const endIso = r.endDate ? getTodayDateStr(r.endDate) : '';
        return endIso >= getTodayDateStr();
      });
      if (
        activePublished.length > 0 &&
        !activeRosterRef.current &&
        !userSelectedRosterIdRef.current
      ) {
        handleOpenRosterDetails(activePublished[0]._id, false);
      }
    } catch (err) {
      showToast(normalizeApiError(err).message || 'Failed to load rosters', 'error');
    } finally {
      setLoading(false);
    }
  }, [handleOpenRosterDetails, showToast]);

  const fetchHistory = useCallback(async () => {
    try {
      setLoading(true);
      const res = await rosterService.getRosterHistory();
      setHistoryRosters(res.data || []);
    } catch (err) {
      showToast(
        normalizeApiError(err).message || 'Failed to load roster history',
        'error',
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const fetchTemplates = useCallback(async () => {
    try {
      setLoading(true);
      const res = await rosterService.getTemplates({ includeInactive: true });
      setTemplates(res.data || []);
    } catch (err) {
      console.error('Failed to load roster templates:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMatrixTemplates = useCallback(async () => {
    try {
      const res = await rosterService.getMatrixTemplates({
        includeInactive: true,
      });
      setMatrixTemplates(res.data || []);
    } catch (err) {
      showToast(
        normalizeApiError(err).message || 'Failed to load matrix templates',
        'error',
      );
    }
  }, [showToast]);

  const fetchMyRoster = useCallback(async () => {
    setMyRosterLoading(true);
    setMyRosterError('');
    try {
      const response = await rosterService.getMyRoster('all');
      const assignments = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response)
          ? response
          : [];

      setMyRosterAssignments(assignments);
      const today = getTodayDateStr();
      const firstUpcoming = assignments.find(
        (assignment) => getRosterDateKey(assignment.date) >= today,
      );
      const anchorAssignment =
        firstUpcoming || assignments[assignments.length - 1];
      setMyRosterSelectedDate(
        getRosterDateKey(anchorAssignment?.date) || today,
      );
    } catch (err) {
      setMyRosterAssignments([]);
      setMyRosterError(
        normalizeApiError(err).message ||
          'Could not load your roster. Please try again.',
      );
    } finally {
      setMyRosterLoading(false);
    }
  }, []);

  const fetchActiveEmployees = useCallback(async () => {
    try {
      const pageSize = 100;
      const getPageData = (res) => res?.data || {};
      const firstResponse = await employeeService.listEmployees({
        status: 'ACTIVE',
        page: 1,
        limit: pageSize,
      });
      const firstPage = getPageData(firstResponse);
      const employees = Array.isArray(firstPage.employees)
        ? firstPage.employees
        : Array.isArray(firstPage.data)
          ? firstPage.data
          : [];
      const totalPages =
        firstPage.pagination?.totalPages || firstPage.totalPages || 1;

      if (totalPages > 1) {
        const remainingPages = await Promise.all(
          Array.from({ length: totalPages - 1 }, (_, index) =>
            employeeService.listEmployees({
              status: 'ACTIVE',
              page: index + 2,
              limit: pageSize,
            }),
          ),
        );
        remainingPages.forEach((response) => {
          const page = getPageData(response);
          const pageEmployees = page.employees || page.data || [];
          if (Array.isArray(pageEmployees)) employees.push(...pageEmployees);
        });
      }

      setActiveEmployees(employees);
    } catch (err) {
      console.error('Failed to load active employees:', err);
      setActiveEmployees([]);
    }
  }, []);

  const loadAll = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      }
      try {
        const mePromise = getCurrentUser({ useCache: !isRefresh })
          .then((response) => {
            const eligible = Boolean(response?.data?.rosterEligible);
            setIsRosterEligible(eligible);
            return eligible;
          })
          .catch(() => {
            setIsRosterEligible(false);
            return false;
          });

        const promises = [];
        if (canViewWorkforce) {
          promises.push(fetchRosters(), fetchHistory());
        }
        if (canManage) {
          promises.push(
            fetchTemplates(),
            fetchMatrixTemplates(),
            fetchActiveEmployees(),
          );
        }

        const [eligible] = await Promise.all([
          mePromise,
          Promise.allSettled(promises),
        ]);

        if (eligible) {
          await fetchMyRoster();
        }
        hasLoadedRef.current = true;
      } finally {
        setInitialLoading(false);
        setRefreshing(false);
      }
    },
    [
      canManage,
      canViewWorkforce,
      fetchRosters,
      fetchHistory,
      fetchTemplates,
      fetchMatrixTemplates,
      fetchActiveEmployees,
      fetchMyRoster,
    ],
  );

  const refetchAll = useCallback(() => {
    loadAll(false);
  }, [loadAll]);

  useFocusRefetch(refetchAll);

  const handleOpenNewRoster = () => {
    setEditingRoster(null);
    const today = getTodayDateStr();
    const tenDays = getTodayDateStr(new Date(Date.now() + 9 * 86400000));
    setRosterForm({
      templateId: '',
      matrixTemplateId: '',
      title: 'HOSPITAL NURSING ROSTER',
      startDate: today,
      endDate: tenDays,
      columns: DEFAULT_ROSTER_COLUMNS.map((c, idx) => ({
        ...c,
        id: `col-${Date.now()}-${idx + 1}`,
      })),
      dutyAreas: DEFAULT_ROSTER_DUTY_AREAS.map((d, idx) => ({
        ...d,
        id: `da-${Date.now()}-${idx + 1}`,
      })),
    });
    setRosterModalOpen(true);
  };

  const handleSelectMatrixForRoster = (matrixId) => {
    if (!matrixId) {
      setRosterForm((p) => ({ ...p, matrixTemplateId: '', templateId: '' }));
      return;
    }
    const matrix = matrixTemplates.find((item) => item._id === matrixId);
    if (matrix) {
      setRosterForm((p) => ({
        ...p,
        matrixTemplateId: matrix._id,
        templateId: '',
        columns: matrix.columns?.map((column) => ({ ...column })) || p.columns,
        dutyAreas: matrix.dutyAreas?.map((area) => ({ ...area })) || p.dutyAreas,
      }));
    }
  };

  const handleOpenNewMatrixTemplate = () => {
    setEditingMatrixTemplate(null);
    setMatrixForm({
      name: '',
      description: '',
      rosterTemplateId: templates.find((item) => item.isActive)?._id || '',
      assignments: [],
    });
    setMatrixModalOpen(true);
  };

  const handleOpenEditMatrixTemplate = (matrix) => {
    setEditingMatrixTemplate(matrix);
    const seenAssignments = new Set();
    const assignments = (matrix.assignments || []).flatMap((item, index) => {
      const key = `${item.employeeId?._id || item.employeeId}:${item.columnId}:${item.dutyAreaId}`;
      if (seenAssignments.has(key)) return [];
      seenAssignments.add(key);
      const employee =
        item.employeeId && typeof item.employeeId === 'object'
          ? item.employeeId
          : null;
      return [
        {
          rowKey: `existing-${index}`,
          employeeId: employee?._id || item.employeeId || '',
          selectedEmployee: employee,
          columnId: item.columnId,
          dutyAreaId: item.dutyAreaId,
          notes: item.notes || '',
        },
      ];
    });
    setMatrixForm({
      name: matrix.name || '',
      description: matrix.description || '',
      rosterTemplateId: matrix.rosterTemplateId,
      assignments,
    });
    setMatrixModalOpen(true);
  };

  const handleSaveMatrixTemplate = async () => {
    if (!matrixForm.name.trim() || !matrixForm.rosterTemplateId) {
      showToast('Name and roster layout are required', 'warning');
      return;
    }
    if (matrixForm.assignments.length === 0) {
      showToast('Add at least one assigned duty to the matrix template', 'warning');
      return;
    }
    if (
      matrixForm.assignments.some(
        (item) => !item.employeeId || !item.columnId || !item.dutyAreaId,
      )
    ) {
      showToast('Complete or remove each duty assignment before saving', 'warning');
      return;
    }
    const payload = {
      ...matrixForm,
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
      setLoading(true);
      if (editingMatrixTemplate) {
        await rosterService.updateMatrixTemplate(
          editingMatrixTemplate._id,
          payload,
        );
        showToast('Matrix template updated', 'success');
      } else {
        await rosterService.createMatrixTemplate(payload);
        showToast('Matrix template created', 'success');
      }
      setMatrixModalOpen(false);
      await fetchMatrixTemplates();
    } catch (err) {
      showToast(
        normalizeApiError(err).message || 'Failed to save matrix template',
        'error',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleOpenEditRoster = (roster) => {
    if (!roster) return;
    setEditingRoster(roster);
    const startStr = roster.startDate ? getTodayDateStr(roster.startDate) : '';
    const endStr = roster.endDate ? getTodayDateStr(roster.endDate) : '';
    setRosterForm({
      templateId: roster.templateId || '',
      matrixTemplateId: '',
      title: roster.title || '',
      startDate: startStr,
      endDate: endStr,
      columns:
        Array.isArray(roster.columns) && roster.columns.length > 0
          ? roster.columns.map((c) => ({ ...c }))
          : DEFAULT_ROSTER_COLUMNS.map((c, idx) => ({
              ...c,
              id: `col-${Date.now()}-${idx + 1}`,
            })),
      dutyAreas:
        Array.isArray(roster.dutyAreas) && roster.dutyAreas.length > 0
          ? roster.dutyAreas.map((d) => ({ ...d }))
          : [
              { id: `da-${Date.now()}-1`, name: 'GENERAL WARD', order: 1 },
              { id: `da-${Date.now()}-2`, name: 'ICU', order: 2 },
            ],
    });
    setRosterModalOpen(true);
  };

  const handleSaveRoster = async () => {
    if (
      !rosterForm.title.trim() ||
      !rosterForm.startDate ||
      !rosterForm.endDate
    ) {
      showToast('Title, start date, and end date are required', 'warning');
      return;
    }

    const payload = {
      ...rosterForm,
      templateId: rosterForm.templateId || undefined,
      matrixTemplateId: rosterForm.matrixTemplateId || undefined,
    };

    const saveProc = async () => {
      try {
        setLoading(true);
        if (editingRoster) {
          await rosterService.updateRoster(editingRoster._id, payload);
          showToast('Roster updated successfully', 'success');
          handleOpenRosterDetails(editingRoster._id);
        } else {
          const res = await rosterService.createRoster(payload);
          showToast('Draft roster created successfully', 'success');
          if (res.data?._id) {
            handleOpenRosterDetails(res.data._id);
            setActiveTab('published-matrix');
          }
        }
        setRosterModalOpen(false);
        fetchRosters();
        if (canViewWorkforce) {
          fetchHistory();
        }
      } catch (err) {
        showToast(
          normalizeApiError(err).message || 'Failed to save roster',
          'error',
        );
      } finally {
        setLoading(false);
      }
    };

    if (editingRoster && editingRoster.status === 'PUBLISHED') {
      setPublishEditConfirm({ open: true, pendingAction: saveProc });
    } else {
      await saveProc();
    }
  };

  const handleOpenNewTemplate = () => {
    setEditingTemplate(null);
    setTemplateForm({
      name: '',
      description: '',
      columns: DEFAULT_TEMPLATE_COLUMNS.map((c, idx) => ({
        ...c,
        id: `col-${Date.now()}-${idx + 1}`,
      })),
      dutyAreas: DEFAULT_TEMPLATE_DUTY_AREAS.map((d, idx) => ({
        ...d,
        id: `da-${Date.now()}-${idx + 1}`,
      })),
      isActive: true,
    });
    setTemplateModalOpen(true);
  };

  const handleOpenEditTemplate = (t) => {
    setEditingTemplate(t);
    setTemplateForm({
      name: t.name || '',
      description: t.description || '',
      columns: Array.isArray(t.columns) ? t.columns.map((c) => ({ ...c })) : [],
      dutyAreas: Array.isArray(t.dutyAreas)
        ? t.dutyAreas.map((d) => ({ ...d }))
        : [],
      isActive: t.isActive !== false,
    });
    setTemplateModalOpen(true);
  };

  const handleSaveTemplate = async () => {
    if (!templateForm.name.trim()) {
      showToast('Template name is required', 'warning');
      return;
    }
    try {
      setLoading(true);
      if (editingTemplate) {
        await rosterService.updateTemplate(editingTemplate._id, templateForm);
        showToast('Template updated successfully', 'success');
      } else {
        await rosterService.createTemplate(templateForm);
        showToast('Template created successfully', 'success');
      }
      setTemplateModalOpen(false);
      fetchTemplates();
    } catch (err) {
      showToast(
        normalizeApiError(err).message || 'Failed to save template',
        'error',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDuplicateTemplate = async (tId) => {
    try {
      setLoading(true);
      await rosterService.duplicateTemplate(tId);
      showToast('Template duplicated successfully', 'success');
      fetchTemplates();
    } catch (err) {
      showToast(
        normalizeApiError(err).message || 'Failed to duplicate template',
        'error',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTemplateStatus = async (t) => {
    try {
      setLoading(true);
      if (t.isActive) {
        await rosterService.deactivateTemplate(t._id);
        showToast(
          `Template "${t.name}" deactivated (unavailable for new rosters)`,
          'info',
        );
      } else {
        await rosterService.updateTemplate(t._id, { isActive: true });
        showToast(`Template "${t.name}" activated`, 'success');
      }
      fetchTemplates();
    } catch (err) {
      showToast(
        normalizeApiError(err).message || 'Failed to update template status',
        'error',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!activeRoster) return;
    try {
      setDownloading(true);
      showToast('Generating official hospital PDF layout...', 'info');
      await generateFrontendRosterPDF(activeRoster);
      showToast('Roster PDF downloaded successfully!', 'success');
    } catch (err) {
      console.error('PDF Generation error:', err);
      showToast('Failed to generate PDF download', 'error');
    } finally {
      setDownloading(false);
    }
  };

  const handleOpenAddAssignment = (dutyAreaName, shiftCol) => {
    if (!activeRosterDate) {
      showToast('Please select a date first', 'warning');
      return;
    }
    setSelectedEmployee(null);
    setAssignmentTarget({
      dutyArea: dutyAreaName,
      shift: shiftCol,
      editingAssignment: null,
    });
    setAssignmentMode('range');
    const initialColId = shiftCol ? shiftCol.id || shiftCol._id : '';
    setSelectedShiftColumnIds(initialColId ? [initialColId] : []);
    setAssignmentForm({
      employeeId: '',
      date: activeRosterDate,
      columnId: initialColId,
      shiftTitle: shiftCol?.title || '',
      startTime: shiftCol?.startTime || '08:00',
      endTime: shiftCol?.endTime || '16:00',
      dutyArea: dutyAreaName,
      notes: '',
    });
    setRangeForm({
      startDate: activeRoster?.startDate
        ? getTodayDateStr(activeRoster.startDate)
        : activeRosterDate,
      endDate: activeRoster?.endDate
        ? getTodayDateStr(activeRoster.endDate)
        : activeRosterDate,
    });
    setAssignmentModalOpen(true);
  };

  const handleOpenEditAssignment = (ass) => {
    if (ass.employeeId && typeof ass.employeeId === 'object') {
      setSelectedEmployee(ass.employeeId);
    } else if (ass.employeeId) {
      employeeService
        .getEmployee(ass.employeeId)
        .then((res) => {
          const emp = res?.data;
          if (emp) setSelectedEmployee(emp);
        })
        .catch(() => {});
    } else {
      setSelectedEmployee(null);
    }

    setAssignmentTarget({
      dutyArea: ass.dutyArea,
      shift: {
        id: ass.columnId,
        title: ass.shiftTitle,
        startTime: ass.startTime,
        endTime: ass.endTime,
      },
      editingAssignment: ass,
    });
    setAssignmentMode('single');
    setSelectedShiftColumnIds(ass.columnId ? [ass.columnId] : []);
    setAssignmentForm({
      employeeId: ass.employeeId?._id || ass.employeeId || '',
      date: getTodayDateStr(ass.date),
      columnId: ass.columnId,
      shiftTitle: ass.shiftTitle,
      startTime: ass.startTime || '08:00',
      endTime: ass.endTime || '16:00',
      dutyArea: ass.dutyArea,
      notes: ass.notes || '',
    });
    setAssignmentModalOpen(true);
  };

  const handleSaveAssignment = async (overwriteConflicts = false) => {
    if (!assignmentForm.employeeId) {
      showToast('Please select an employee', 'warning');
      return;
    }

    const saveProc = async () => {
      try {
        setLoading(true);

        if (assignmentTarget.editingAssignment) {
          await rosterService.updateAssignment(
            activeRoster._id,
            assignmentTarget.editingAssignment._id,
            {
              employeeId: assignmentForm.employeeId,
              startTime: assignmentForm.startTime,
              endTime: assignmentForm.endTime,
              notes: assignmentForm.notes,
            },
          );
          showToast(
            'Assignment updated successfully (single date override)',
            'success',
          );
        } else if (assignmentMode === 'range') {
          if (selectedShiftColumnIds.length === 0) {
            showToast('Please select at least one shift column', 'warning');
            setLoading(false);
            return;
          }
          if (!rangeForm.startDate || !rangeForm.endDate) {
            showToast('Please select start and end dates', 'warning');
            setLoading(false);
            return;
          }

          const payload = {
            employeeId: assignmentForm.employeeId,
            startDate: rangeForm.startDate,
            endDate: rangeForm.endDate,
            shiftColumnIds: selectedShiftColumnIds,
            dutyArea: assignmentForm.dutyArea || assignmentTarget.dutyArea,
            notes: assignmentForm.notes || null,
            overwriteConflicts,
            allOrNothing: true,
          };
          const res = await rosterService.addBulkRangeAssignment(
            activeRoster._id,
            payload,
          );
          showToast(
            `Bulk duty assigned successfully (${res.data?.count || res.data?.length || 'multiple'} shifts created)`,
            'success',
          );
        } else {
          await rosterService.addAssignment(activeRoster._id, assignmentForm);
          showToast('Staff assigned to duty shift', 'success');
        }

        setAssignmentModalOpen(false);
        setConflictPrompt({ open: false, message: '', existingAssignments: [] });
        handleOpenRosterDetails(activeRoster._id);
        fetchRosters();
      } catch (err) {
        const normalized = normalizeApiError(err);
        if (
          normalized.statusCode === 409 &&
          normalized.details?.existingAssignments
        ) {
          setConflictPrompt({
            open: true,
            message:
              normalized.message ||
              'Some dates in this range already have assignments.',
            existingAssignments: normalized.details.existingAssignments,
          });
        } else if (
          normalized.statusCode === 409 &&
          (normalized.details?.code === 'SHIFT_OVERLAP' ||
            normalized.details?.code === 'DUPLICATE_ASSIGNMENT' ||
            normalized.details?.code === 'BUSINESS_CONFLICT' ||
            normalized.details?.conflicts?.length > 0)
        ) {
          showToast(
            normalized.message ||
              'Shift overlap or duplicate conflict detected. No assignments were created.',
            'error',
          );
        } else {
          showToast(
            normalized.message || 'Failed to save duty assignment',
            'error',
          );
        }
      } finally {
        setLoading(false);
      }
    };

    if (activeRoster && activeRoster.status === 'PUBLISHED') {
      setPublishEditConfirm({ open: true, pendingAction: saveProc });
    } else {
      await saveProc();
    }
  };

  const handleOpenRemoveDutyModal = (ass) => {
    setRemoveDutyModal({ open: true, assignment: ass, scope: 'THIS_DATE' });
  };

  const handleDeleteAssignment = async (assignmentId, scope = 'THIS_DATE') => {
    const deleteProc = async () => {
      try {
        setLoading(true);
        await rosterService.removeAssignment(activeRoster._id, assignmentId, scope);
        showToast(
          scope === 'FROM_DATE_TO_ROSTER_END' ||
            scope === 'ALL_APPLICABLE_DATES'
            ? 'Duty removed for all applicable dates'
            : 'Duty assignment removed',
          'success',
        );
        handleOpenRosterDetails(activeRoster._id);
        fetchRosters();
      } catch (err) {
        showToast(
          normalizeApiError(err).message || 'Failed to delete assignment',
          'error',
        );
      } finally {
        setLoading(false);
      }
    };

    if (activeRoster.status === 'PUBLISHED') {
      setPublishEditConfirm({ open: true, pendingAction: deleteProc });
    } else {
      await deleteProc();
    }
  };

  const handleConfirmRemoveDuty = async () => {
    const { assignment, scope } = removeDutyModal;
    if (!assignment) return;
    setRemoveDutyModal((prev) => ({ ...prev, open: false }));
    await handleDeleteAssignment(assignment._id, scope);
  };

  const handlePublishRoster = async (rosterId) => {
    try {
      setLoading(true);
      await rosterService.publishRoster(rosterId);
      showToast(
        'Roster published successfully! Changes are visible to all employees.',
        'success',
      );
      if (activeRoster && activeRoster._id === rosterId) {
        handleOpenRosterDetails(rosterId);
      }
      fetchRosters();
      fetchHistory();
      fetchMyRoster();
    } catch (err) {
      showToast(
        normalizeApiError(err).message || 'Failed to publish roster',
        'error',
      );
    } finally {
      setLoading(false);
    }
  };

  const reviewerEmployees = useMemo(
    () =>
      activeEmployees.filter((employee) => {
        const user =
          employee.userId && typeof employee.userId === 'object'
            ? employee.userId
            : null;
        return (
          user &&
          user.status === 'active' &&
          (user.role === 'admin' ||
            user.permissions?.includes(PERMISSIONS.ROSTER_MANAGE))
        );
      }),
    [activeEmployees],
  );

  const reviewerUserIds = useMemo(
    () => new Set(reviewerEmployees.map((employee) => String(employee.userId._id))),
    [reviewerEmployees],
  );

  const handleSaveShareReview = async () => {
    try {
      setLoading(true);
      await rosterService.shareRosterForReview(
        activeRoster._id,
        selectedReviewerIds.filter((userId) => reviewerUserIds.has(String(userId))),
      );
      showToast('Roster shared for review successfully', 'success');
      setShareModalOpen(false);
      handleOpenRosterDetails(activeRoster._id);
      fetchRosters();
    } catch (err) {
      showToast(
        normalizeApiError(err).message || 'Failed to share roster for review',
        'error',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!newCommentText.trim()) return;
    try {
      setLoading(true);
      await rosterService.addReviewComment(activeRoster._id, newCommentText);
      showToast('Feedback comment added', 'success');
      setNewCommentText('');
      handleOpenRosterDetails(activeRoster._id);
    } catch (err) {
      showToast(
        normalizeApiError(err).message || 'Failed to post comment',
        'error',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResolveComment = async (commentId) => {
    try {
      setLoading(true);
      await rosterService.resolveReviewComment(activeRoster._id, commentId);
      showToast('Comment marked resolved', 'success');
      handleOpenRosterDetails(activeRoster._id);
    } catch (err) {
      showToast(
        normalizeApiError(err).message || 'Failed to resolve comment',
        'error',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    const { type, id } = deleteConfirm;
    try {
      setLoading(true);
      if (type === 'roster') {
        await rosterService.deleteRoster(id);
        showToast('Draft Roster deleted', 'info');
        if (activeRoster && activeRoster._id === id) {
          setActiveRoster(null);
        }
        fetchRosters();
      } else if (type === 'template') {
        await rosterService.deleteTemplate(id);
        showToast('Roster Template deleted permanently', 'info');
        fetchTemplates();
      } else if (type === 'matrixTemplate') {
        await rosterService.deleteMatrixTemplate(id);
        showToast('Matrix template deleted permanently', 'info');
        await fetchMatrixTemplates();
      }
      setDeleteConfirm({ open: false, type: '', id: '', title: '', description: '' });
    } catch (err) {
      showToast(normalizeApiError(err).message || 'Delete failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const activeRosterDates = useMemo(() => {
    if (!activeRoster?.startDate || !activeRoster?.endDate) return [];
    const list = [];
    const start = parseLocalDateStr(activeRoster.startDate);
    const end = parseLocalDateStr(activeRoster.endDate);
    if (!start || !end) return [];
    const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());
    while (cur <= endDay) {
      list.push(getTodayDateStr(cur));
      cur.setDate(cur.getDate() + 1);
    }
    return list;
  }, [activeRoster]);

  const assignmentsByCell = useMemo(() => {
    if (!activeRoster?.assignments || !activeRosterDate) return {};
    const map = {};
    activeRoster.assignments.forEach((ass) => {
      const assDate = getTodayDateStr(ass.date);
      if (assDate === activeRosterDate) {
        const key = `${ass.dutyArea}__${ass.shiftTitle}`;
        if (!map[key]) map[key] = [];
        map[key].push(ass);
      }
    });
    return map;
  }, [activeRoster, activeRosterDate]);

  const selectedEmpExistingShifts = useMemo(() => {
    if (!activeRoster?.assignments || !assignmentForm.employeeId) return [];
    const targetDateStr = assignmentForm.date || activeRosterDate;
    if (!targetDateStr) return [];

    const editingId = assignmentTarget.editingAssignment?._id?.toString();
    const selEmpId = assignmentForm.employeeId.toString();

    return activeRoster.assignments.filter((ass) => {
      if (editingId && ass._id?.toString() === editingId) return false;
      const empId = ass.employeeId?._id?.toString() || ass.employeeId?.toString();
      if (empId !== selEmpId) return false;
      return getTodayDateStr(ass.date) === targetDateStr;
    });
  }, [
    activeRoster,
    assignmentForm.employeeId,
    assignmentForm.date,
    activeRosterDate,
    assignmentTarget.editingAssignment,
  ]);

  const selectedDaysCount = useMemo(() => {
    if (!rangeForm.startDate || !rangeForm.endDate) return 0;
    try {
      const s = new Date(`${rangeForm.startDate}T00:00:00`);
      const e = new Date(`${rangeForm.endDate}T00:00:00`);
      const diff = Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1;
      return diff > 0 ? diff : 0;
    } catch {
      return 0;
    }
  }, [rangeForm.startDate, rangeForm.endDate]);

  const totalAssignmentsCount = selectedDaysCount * selectedShiftColumnIds.length;

  const myRosterCalendarEvents = useMemo(
    () =>
      myRosterAssignments.map((ass) => ({
        id: ass.id || ass._id,
        title: `${ass.shiftTitle} - ${ass.dutyArea}`,
        startDate: parseLocalDateStr(getRosterDateKey(ass.date)),
        endDate: parseLocalDateStr(getRosterDateKey(ass.date)),
        type: 'duty_roster',
        dutyArea: ass.dutyArea,
        shiftTitle: ass.shiftTitle,
        status: 'published',
      })),
    [myRosterAssignments],
  );

  const selectedMyRosterAssignments = useMemo(
    () =>
      myRosterAssignments.filter(
        (assignment) => getRosterDateKey(assignment.date) === myRosterSelectedDate,
      ),
    [myRosterAssignments, myRosterSelectedDate],
  );

  const nextMyRosterAssignment = useMemo(() => {
    const today = getTodayDateStr();
    return myRosterAssignments.find(
      (assignment) => getRosterDateKey(assignment.date) >= today,
    );
  }, [myRosterAssignments]);

  const headerMonthYearStr = useMemo(() => {
    if (!activeRoster?.startDate) return 'DUTY ROSTER';
    const d = new Date(activeRoster.startDate);
    const month = d.toLocaleDateString('en-US', { month: 'long' });
    return `${month} (${d.getFullYear()})`;
  }, [activeRoster]);

  const headerPeriodStr = useMemo(() => {
    if (!activeRoster?.startDate || !activeRoster?.endDate) return '';
    const formatD = (dStr) => {
      const d = new Date(dStr);
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const year = String(d.getFullYear()).slice(-2);
      return `${day}/${month}/${year}`;
    };
    return `${formatD(activeRoster.startDate)} TO ${formatD(activeRoster.endDate)}`;
  }, [activeRoster]);

  const draftsList = useMemo(
    () => rosters.filter((r) => r.status === 'DRAFT'),
    [rosters],
  );

  const activePublishedRosters = useMemo(() => {
    const todayStr = getTodayDateStr();
    return rosters.filter((r) => {
      if (r.status !== 'PUBLISHED') return false;
      const endIso = r.endDate ? getTodayDateStr(r.endDate) : '';
      return endIso >= todayStr;
    });
  }, [rosters]);

  const filteredReviewerEmployees = useMemo(() => {
    const q = reviewerSearch.toLowerCase().trim();
    if (!q) return reviewerEmployees;
    return reviewerEmployees.filter(
      (e) =>
        `${e.firstName} ${e.lastName}`.toLowerCase().includes(q) ||
        (e.employeeId && e.employeeId.toLowerCase().includes(q)),
    );
  }, [reviewerEmployees, reviewerSearch]);

  const selectedEmployeeInfo = useMemo(() => {
    if (!assignmentForm.employeeId) return null;
    if (
      selectedEmployee &&
      String(selectedEmployee._id) === String(assignmentForm.employeeId)
    ) {
      return selectedEmployee;
    }
    return (
      activeEmployees.find(
        (e) => String(e._id) === String(assignmentForm.employeeId),
      ) || null
    );
  }, [activeEmployees, assignmentForm.employeeId, selectedEmployee]);

  const matrixLayout = templates.find(
    (item) => item._id === matrixForm.rosterTemplateId,
  );
  const selectedMatrixTemplate = matrixTemplates.find(
    (item) => item._id === rosterForm.matrixTemplateId,
  );

  if (initialLoading) {
    return <MainContentLoader />;
  }

  return (
    <>
      <PageHeader
        title={activeTab === 'my-roster' ? 'My Roster' : 'Hospital Duty Roster'}
        description={
          activeTab === 'my-roster'
            ? 'See your upcoming duties and review your past shifts.'
            : 'Plan shifts, assign staff, and manage reusable roster templates.'
        }
        actions={
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ alignItems: 'center' }}>
            <AppButton
              variant="outlined"
              size="small"
              startIcon={<RefreshRounded />}
              onClick={() =>
                activeTab === 'my-roster' ? fetchMyRoster() : loadAll(true)
              }
              loading={activeTab === 'my-roster' ? myRosterLoading : refreshing}
            >
              Refresh
            </AppButton>
            {activeTab !== 'my-roster' && canManage && (
              <>
                <AppButton
                  variant="outlined"
                  startIcon={<ScheduleRounded />}
                  onClick={() => setActiveTab('templates')}
                >
                  Manage Templates
                </AppButton>
                <AppButton
                  variant="primary"
                  startIcon={<AddRounded />}
                  onClick={handleOpenNewRoster}
                >
                  Create Roster
                </AppButton>
              </>
            )}
          </Stack>
        }
      />

      <Box sx={sx.tabsBarWrap}>
        <AppTabs
          value={activeTab}
          onChange={(_, val) => {
            setActiveTab(val);
            if (val === 'history' && canViewWorkforce) {
              fetchHistory();
            }
            if (val === 'my-roster') {
              fetchMyRoster();
            }
            if (val === 'published-matrix') {
              if (activeRoster?.isHistorical || !activeRoster) {
                if (activePublishedRosters.length > 0) {
                  handleOpenRosterDetails(activePublishedRosters[0]._id);
                } else if (activeRoster?.isHistorical) {
                  activeRosterRef.current = null;
                  userSelectedRosterIdRef.current = null;
                  setActiveRoster(null);
                  setUserSelectedRosterId(null);
                }
              }
            }
          }}
          variant="scrollable"
          scrollButtons="auto"
          sx={sx.tabsSx}
        >
          {canViewWorkforce && (
            <AppTab label="Roster Matrix" value="published-matrix" />
          )}
          {(canManage || canViewWorkforce) && (
            <AppTab label={`Draft Rosters (${draftsList.length})`} value="drafts" />
          )}
          {canViewWorkforce && (
            <AppTab
              label={`Roster History (${historyRosters.length})`}
              value="history"
            />
          )}
          {canManage && (
            <AppTab
              label={`Templates (${templates.length + matrixTemplates.length})`}
              value="templates"
            />
          )}
          {isRosterEligible && <AppTab label="My Roster" value="my-roster" />}
        </AppTabs>
      </Box>

      {activeTab === 'published-matrix' && (
        <PublishedMatrixTab
          activeRoster={activeRoster}
          activePublishedRosters={activePublishedRosters}
          activeRosterDate={activeRosterDate}
          activeRosterDates={activeRosterDates}
          assignmentsByCell={assignmentsByCell}
          headerMonthYearStr={headerMonthYearStr}
          headerPeriodStr={headerPeriodStr}
          canManage={canManage}
          downloading={downloading}
          onSelectRoster={handleOpenRosterDetails}
          onSelectDate={setActiveRosterDate}
          onOpenFeedback={() => setFeedbackModalOpen(true)}
          onOpenShare={() => {
            setSelectedReviewerIds(
              (activeRoster.sharedWith || [])
                .map((user) => String(user._id || user))
                .filter((userId) => reviewerUserIds.has(userId)),
            );
            setShareModalOpen(true);
          }}
          onOpenEditRoster={handleOpenEditRoster}
          onDeleteDraft={(r) =>
            setDeleteConfirm({
              open: true,
              type: 'roster',
              id: r._id,
              title: r.title,
              description:
                'This draft roster and its assignments will be permanently deleted. This action cannot be undone.',
            })
          }
          onDownloadPDF={handleDownloadPDF}
          onOpenEditAssignment={handleOpenEditAssignment}
          onOpenRemoveDuty={handleOpenRemoveDutyModal}
          onOpenAddAssignment={handleOpenAddAssignment}
          onOpenNewRoster={handleOpenNewRoster}
        />
      )}

      {activeTab === 'drafts' && (canManage || canViewWorkforce) && (
        <DraftsTab
          draftsList={draftsList}
          canManage={canManage}
          onOpenNewRoster={handleOpenNewRoster}
          onOpenMatrix={(id) => {
            handleOpenRosterDetails(id);
            setActiveTab('published-matrix');
          }}
          onOpenEditRoster={handleOpenEditRoster}
          onDeleteDraft={(r) =>
            setDeleteConfirm({
              open: true,
              type: 'roster',
              id: r._id,
              title: r.title,
              description:
                'This draft roster and its assignments will be permanently deleted. This action cannot be undone.',
            })
          }
          onShareRoster={(r) => {
            setActiveRoster(r);
            setSelectedReviewerIds(
              (r.sharedWith || [])
                .map((user) => String(user._id || user))
                .filter((userId) => reviewerUserIds.has(userId)),
            );
            setShareModalOpen(true);
          }}
          onPublishRoster={handlePublishRoster}
        />
      )}

      {activeTab === 'history' && canViewWorkforce && (
        <HistoryTab
          historyRosters={historyRosters}
          onViewRoster={(id) => {
            handleOpenRosterDetails(id);
            setActiveTab('published-matrix');
          }}
        />
      )}

      {activeTab === 'templates' && canManage && (
        <TemplatesTab
          templateKind={templateKind}
          templates={templates}
          matrixTemplates={matrixTemplates}
          onChangeTemplateKind={setTemplateKind}
          onOpenNewTemplate={handleOpenNewTemplate}
          onOpenEditTemplate={handleOpenEditTemplate}
          onDuplicateTemplate={handleDuplicateTemplate}
          onToggleTemplateStatus={handleToggleTemplateStatus}
          onDeleteTemplate={(t) =>
            setDeleteConfirm({
              open: true,
              type: 'template',
              id: t._id,
              title: t.name,
              description: `Are you sure you want to delete template "${t.name}"?`,
            })
          }
          onOpenNewMatrixTemplate={handleOpenNewMatrixTemplate}
          onOpenEditMatrixTemplate={handleOpenEditMatrixTemplate}
          onDeleteMatrixTemplate={(matrix) =>
            setDeleteConfirm({
              open: true,
              type: 'matrixTemplate',
              id: matrix._id,
              title: matrix.name,
              description: `Delete matrix template "${matrix.name}"? Existing rosters created from it will not be affected.`,
            })
          }
        />
      )}

      {activeTab === 'my-roster' && (
        <MyRosterTab
          myRosterAssignments={myRosterAssignments}
          myRosterCalendarEvents={myRosterCalendarEvents}
          myRosterSelectedDate={myRosterSelectedDate}
          selectedMyRosterAssignments={selectedMyRosterAssignments}
          nextMyRosterAssignment={nextMyRosterAssignment}
          myRosterLoading={myRosterLoading}
          myRosterError={myRosterError}
          onRetry={fetchMyRoster}
          onSelectDate={setMyRosterSelectedDate}
        />
      )}

      <RosterBuilderModal
        open={rosterModalOpen}
        editingRoster={editingRoster}
        rosterForm={rosterForm}
        matrixTemplates={matrixTemplates}
        selectedMatrixTemplate={selectedMatrixTemplate}
        loading={loading}
        onChangeForm={setRosterForm}
        onSelectMatrixTemplate={handleSelectMatrixForRoster}
        onSave={handleSaveRoster}
        onClose={() => setRosterModalOpen(false)}
      />

      <MatrixTemplateModal
        open={matrixModalOpen}
        editingMatrixTemplate={editingMatrixTemplate}
        matrixForm={matrixForm}
        templates={templates}
        matrixLayout={matrixLayout}
        loading={loading}
        onChangeForm={setMatrixForm}
        onSave={handleSaveMatrixTemplate}
        onClose={() => setMatrixModalOpen(false)}
      />

      <TemplateBuilderModal
        open={templateModalOpen}
        editingTemplate={editingTemplate}
        templateForm={templateForm}
        loading={loading}
        onChangeForm={setTemplateForm}
        onSave={handleSaveTemplate}
        onClose={() => setTemplateModalOpen(false)}
      />

      <AssignmentModal
        open={assignmentModalOpen}
        activeRoster={activeRoster}
        activeRosterDate={activeRosterDate}
        assignmentMode={assignmentMode}
        assignmentTarget={assignmentTarget}
        assignmentForm={assignmentForm}
        rangeForm={rangeForm}
        selectedShiftColumnIds={selectedShiftColumnIds}
        selectedEmployeeInfo={selectedEmployeeInfo}
        selectedEmpExistingShifts={selectedEmpExistingShifts}
        selectedDaysCount={selectedDaysCount}
        totalAssignmentsCount={totalAssignmentsCount}
        loading={loading}
        onChangeMode={setAssignmentMode}
        onChangeForm={setAssignmentForm}
        onChangeRangeForm={setRangeForm}
        onSelectEmployee={setSelectedEmployee}
        onToggleShiftColumn={(colId) =>
          setSelectedShiftColumnIds((prev) =>
            prev.includes(colId)
              ? prev.filter((id) => id !== colId)
              : [...prev, colId],
          )
        }
        onSave={handleSaveAssignment}
        onClose={() => setAssignmentModalOpen(false)}
      />

      <ConflictConfirmModal
        conflictPrompt={conflictPrompt}
        onOverwrite={() => handleSaveAssignment(true)}
        onClose={() =>
          setConflictPrompt({ open: false, message: '', existingAssignments: [] })
        }
      />

      <ShareReviewModal
        open={shareModalOpen}
        reviewerSearch={reviewerSearch}
        filteredReviewerEmployees={filteredReviewerEmployees}
        selectedReviewerIds={selectedReviewerIds}
        loading={loading}
        onChangeSearch={setReviewerSearch}
        onToggleReviewer={(uId) =>
          setSelectedReviewerIds((prev) =>
            prev.includes(uId) ? prev.filter((id) => id !== uId) : [...prev, uId],
          )
        }
        onSave={handleSaveShareReview}
        onClose={() => setShareModalOpen(false)}
      />

      <FeedbackModal
        open={feedbackModalOpen}
        activeRoster={activeRoster}
        newCommentText={newCommentText}
        canManage={canManage}
        onChangeComment={setNewCommentText}
        onAddComment={handleAddComment}
        onResolveComment={handleResolveComment}
        onClose={() => setFeedbackModalOpen(false)}
      />

      <RosterConfirmDialogs
        publishEditConfirm={publishEditConfirm}
        deleteConfirm={deleteConfirm}
        onConfirmPublishEdit={() => {
          const act = publishEditConfirm.pendingAction;
          setPublishEditConfirm({ open: false, pendingAction: null });
          if (act) act();
        }}
        onClosePublishEdit={() =>
          setPublishEditConfirm({ open: false, pendingAction: null })
        }
        onConfirmDelete={handleConfirmDelete}
        onCloseDelete={() =>
          setDeleteConfirm({
            open: false,
            type: '',
            id: '',
            title: '',
            description: '',
          })
        }
      />

      <RemoveDutyModal
        removeDutyModal={removeDutyModal}
        onChangeScope={(scope) =>
          setRemoveDutyModal((prev) => ({ ...prev, scope }))
        }
        onConfirm={handleConfirmRemoveDuty}
        onClose={() =>
          setRemoveDutyModal((prev) => ({ ...prev, open: false }))
        }
      />
    </>
  );
}
