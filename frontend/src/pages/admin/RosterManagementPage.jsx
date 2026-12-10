import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  InputLabel,
  List,
  ListItem,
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
} from "@mui/material";
import {
  AddRounded,
  CalendarMonthRounded,
  CheckRounded,
  CloseRounded,
  CommentOutlined,
  CopyAllRounded,
  DeleteOutlineRounded,
  DownloadOutlined,
  EditOutlined,
  EventNoteRounded,
  PhoneOutlined,
  PublishRounded,
  RefreshRounded,
  ScheduleRounded,
  SearchRounded,
  ShareOutlined,
  ToggleOffRounded,
  ToggleOnRounded,
  VisibilityOutlined,
  WarningAmberRounded,
} from "@mui/icons-material";

import AppLayout from "../../wrapper/AppLayout";
import { AppButton, AppInput, MainContentLoader, PageHeader } from "../../components/common";
import StatusBadge from "../../components/StatusBadge";
import GlassCard from "../../components/GlassCard";
import Modal from "../../components/Modal";
import { UnifiedCalendar } from "../../components/calendar";
import { generateFrontendRosterPDF } from "../../utils/rosterPdfGenerator";
import ConfirmDialog from "../../components/ConfirmDialog";
import { useSnackbar } from "../../theme/SnackbarProvider";
import { colors } from "../../theme/tokens";
import EmptyState from "../../components/EmptyState";
import InitialsAvatar from "../../components/InitialsAvatar";
import RosterEmployeeDropdown from "../../components/RosterEmployeeDropdown";

import rosterService from "../../services/roster.service";
import employeeService from "../../services/employee.service";
import authService from "../../services/auth.service";
import { hasPermission, PERMISSIONS } from "../../utils/permissions";
import {
  formatDate,
  formatTime12h,
  getTodayDateStr,
  parseLocalDateStr,
} from "../../utils/dateUtils";

const createRosterItemId = (prefix) =>
  `${prefix}-${globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`}`;

const getRosterDateKey = (date) => {
  if (!date) return "";
  if (typeof date === "string") {
    const match = date.match(/^(\d{4}-\d{2}-\d{2})/);
    if (match) return match[1];
  }
  return getTodayDateStr(new Date(date));
};

const rosterTabsSx = {
  "& .MuiTab-root": {
    textTransform: "none",
    fontWeight: 700,
    fontSize: "0.925rem",
    minHeight: 44,
    color: colors.secondaryText,
    "&.Mui-selected": { color: colors.foreground },
  },
  "& .MuiTabs-indicator": { backgroundColor: colors.primary, height: 3 },
};

const rosterMainTabsSx = {
  minHeight: 46,
  p: 0.5,
  "& .MuiTabs-indicator": { display: "none" },
  "& .MuiTab-root": {
    minHeight: 40,
    borderRadius: 2,
    textTransform: "none",
    fontWeight: 600,
    fontSize: "0.875rem",
    color: colors.secondaryText,
    "&.Mui-selected": {
      color: colors.foreground,
      bgcolor: colors.card,
      boxShadow: "0 1px 3px rgba(15,23,42,0.08)",
    },
  },
};

const rosterPageSx = {
  "& .MuiTypography-root": { letterSpacing: "normal" },
  "& .MuiTypography-h4": { fontSize: { xs: "1.6rem", sm: "1.85rem" }, fontWeight: 700 },
  "& .MuiTypography-h5": { fontWeight: 700 },
  "& .MuiTypography-h6": { fontWeight: 700 },
  "& .MuiTypography-subtitle1": { fontWeight: 600 },
  "& .MuiDialogTitle-root": { fontWeight: 700, fontSize: "1.1rem" },
  "& .MuiTypography-overline": { textTransform: "none", letterSpacing: 0.2 },
  "& .MuiButton-root": {
    minHeight: 38,
    borderRadius: "10px",
    textTransform: "none",
    fontWeight: 600,
    boxShadow: "none",
    "&:hover": { boxShadow: "none" },
  },
  "& .MuiChip-root": { borderRadius: "8px", fontWeight: 600 },
  "& .MuiPaper-root": { borderRadius: "14px" },
};

const rosterCardSx = {
  p: 3,
  height: "100%",
  display: "flex",
  flexDirection: "column",
  borderRadius: "14px",
  border: `1px solid ${colors.border}`,
  boxShadow: "0 1px 3px rgba(15,23,42,0.04)",
};


export default function RosterManagementPage() {
  const canManage = useMemo(() => hasPermission(PERMISSIONS.ROSTER_MANAGE), []);

  const canViewWorkforce = useMemo(
    () => hasPermission(PERMISSIONS.ROSTER_VIEW) || canManage,
    [canManage],
  );

  // Active Main Tab: 'published-matrix' | 'drafts' | 'history' | 'templates' | 'my-roster'
  const [activeTab, setActiveTab] = useState(
    canManage ? "drafts" : "published-matrix",
  );

  // Loading & Toast States
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // Data Collections
  const [rosters, setRosters] = useState([]);
  const [historyRosters, setHistoryRosters] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [matrixTemplates, setMatrixTemplates] = useState([]);
  const [templateKind, setTemplateKind] = useState("layouts");
  const [matrixModalOpen, setMatrixModalOpen] = useState(false);
  const [editingMatrixTemplate, setEditingMatrixTemplate] = useState(null);
  const [matrixForm, setMatrixForm] = useState({
    name: "",
    description: "",
    rosterTemplateId: "",
    assignments: [],
  });
  const [myRosterAssignments, setMyRosterAssignments] = useState([]);
  const [myRosterLoading, setMyRosterLoading] = useState(false);
  const [myRosterError, setMyRosterError] = useState("");
  const [myRosterSelectedDate, setMyRosterSelectedDate] = useState(() =>
    getTodayDateStr(),
  );
  const [activeEmployees, setActiveEmployees] = useState([]);
  const [isRosterEligible, setIsRosterEligible] = useState(false);

  // Selected Active Roster (for Matrix View & Editing)
  const [activeRoster, setActiveRoster] = useState(null);
  const [activeRosterDate, setActiveRosterDate] = useState("");
  const [userSelectedRosterId, setUserSelectedRosterId] = useState(null);
  const activeRosterRef = useRef(null);
  const userSelectedRosterIdRef = useRef(null);

  useEffect(() => {
    activeRosterRef.current = activeRoster;
  }, [activeRoster]);

  useEffect(() => {
    userSelectedRosterIdRef.current = userSelectedRosterId;
  }, [userSelectedRosterId]);

  // Roster Builder Modal (Create/Edit)
  const [rosterModalOpen, setRosterModalOpen] = useState(false);
  const [editingRoster, setEditingRoster] = useState(null);
  const [rosterForm, setRosterForm] = useState({
    templateId: "",
    title: "",
    startDate: "",
    endDate: "",
    columns: [
      {
        id: "col-1",
        title: "MORNING",
        startTime: "08:00",
        endTime: "14:00",
        order: 1,
      },
      {
        id: "col-2",
        title: "AFTERNOON",
        startTime: "14:00",
        endTime: "20:00",
        order: 2,
      },
      {
        id: "col-3",
        title: "NIGHT",
        startTime: "20:00",
        endTime: "08:00",
        order: 3,
      },
    ],
    dutyAreas: [
      {
        id: "da-1",
        name: "GENERAL WARD FEMALE + MALE + DAY CARE WARD",
        order: 1,
      },
      { id: "da-2", name: "PRIVATE WARD + LABOUR ROOM (2ND FLOOR)", order: 2 },
      { id: "da-3", name: "NICU 2ND FLOOR", order: 3 },
      { id: "da-4", name: "PICU", order: 4 },
      { id: "da-5", name: "ICU 3RD FLOOR + PRIVATE WARD", order: 5 },
      { id: "da-6", name: "OT", order: 6 },
    ],
  });

  // Template Builder Modal (Create/Edit Template)
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [templateForm, setTemplateForm] = useState({
    name: "",
    description: "",
    columns: [
      {
        id: "col-1",
        title: "MORNING",
        startTime: "08:00",
        endTime: "16:00",
        order: 1,
      },
      {
        id: "col-2",
        title: "EVENING",
        startTime: "16:00",
        endTime: "00:00",
        order: 2,
      },
      {
        id: "col-3",
        title: "NIGHT",
        startTime: "00:00",
        endTime: "08:00",
        order: 3,
      },
    ],
    dutyAreas: [
      { id: "da-1", name: "ICU", order: 1 },
      { id: "da-2", name: "EMERGENCY", order: 2 },
      { id: "da-3", name: "OPD", order: 3 },
      { id: "da-4", name: "OT", order: 4 },
    ],
    isActive: true,
  });

  // PDF Download State
  const [downloading, setDownloading] = useState(false);

  // Add / Edit Assignment Modal
  const [assignmentModalOpen, setAssignmentModalOpen] = useState(false);
  const [assignmentMode, setAssignmentMode] = useState("range"); // 'range' | 'single'
  const [assignmentTarget, setAssignmentTarget] = useState({
    dutyArea: "",
    shift: null,
    editingAssignment: null,
  });
  const [assignmentForm, setAssignmentForm] = useState({
    employeeId: "",
    date: "",
    columnId: "",
    shiftTitle: "",
    startTime: "",
    endTime: "",
    dutyArea: "",
    notes: "",
  });
  const [rangeForm, setRangeForm] = useState({
    startDate: "",
    endDate: "",
  });
  const [selectedShiftColumnIds, setSelectedShiftColumnIds] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [conflictPrompt, setConflictPrompt] = useState({
    open: false,
    message: "",
    existingAssignments: [],
  });

  // Share for Review Modal
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [selectedReviewerIds, setSelectedReviewerIds] = useState([]);
  const [reviewerSearch, setReviewerSearch] = useState("");

  // Review Feedback Drawer / Modal
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [newCommentText, setNewCommentText] = useState("");

  // Confirmation for Published Roster Edit
  const [publishEditConfirm, setPublishEditConfirm] = useState({
    open: false,
    pendingAction: null,
  });

  // Delete Confirm Dialog
  const [deleteConfirm, setDeleteConfirm] = useState({
    open: false,
    type: "",
    id: "",
    title: "",
  });

  // Flexible Roster Duty Removal Modal (THIS_DATE | FROM_DATE_TO_ROSTER_END)
  const [removeDutyModal, setRemoveDutyModal] = useState({
    open: false,
    assignment: null,
    scope: "THIS_DATE",
  });

  const { showSnackbar: showToast } = useSnackbar();

  // --- Data Fetching ---
  const handleOpenRosterDetails = useCallback(async (rosterId, isExplicit = true) => {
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
        const startIso = getTodayDateStr(rosterData.startDate);
        setActiveRosterDate(startIso);
      }
      setSelectedReviewerIds(
        rosterData.sharedWith?.map((u) => u._id || u) || [],
      );
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to load roster details",
        "error",
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const fetchRosters = useCallback(async () => {
    try {
      setLoading(true);
      const res = await rosterService.getRosters();
      const list = res.data || [];
      setRosters(list);

      // Auto-select first current active published roster (endDate >= today) for matrix view ONLY if none selected by user
      const activePublished = list.filter((r) => {
        if (r.status !== "PUBLISHED") return false;
        const endIso = r.endDate ? getTodayDateStr(r.endDate) : "";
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
      showToast(
        err.response?.data?.message || "Failed to load rosters",
        "error",
      );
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
        err.response?.data?.message || "Failed to load roster history",
        "error",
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
      console.error("Failed to load roster templates:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMatrixTemplates = useCallback(async () => {
    try {
      const res = await rosterService.getMatrixTemplates({ includeInactive: true });
      setMatrixTemplates(res.data || []);
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to load matrix templates", "error");
    }
  }, [showToast]);

  const fetchMyRoster = useCallback(async () => {
    setMyRosterLoading(true);
    setMyRosterError("");
    try {
      const response = await rosterService.getMyRoster("all");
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
      const anchorAssignment = firstUpcoming || assignments[assignments.length - 1];
      setMyRosterSelectedDate(
        getRosterDateKey(anchorAssignment?.date) || today,
      );
    } catch (err) {
      setMyRosterAssignments([]);
      setMyRosterError(
        err.response?.data?.message || "Could not load your roster. Please try again.",
      );
    } finally {
      setMyRosterLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    authService.me()
      .then((response) => {
        if (isMounted) {
          setIsRosterEligible(Boolean(response?.data?.data?.rosterEligible));
        }
      })
      .catch(() => {
        if (isMounted) setIsRosterEligible(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const fetchActiveEmployees = useCallback(async () => {
    try {
      const pageSize = 100;
      const getPageData = (res) => res?.data?.data || res?.data || {};
      const firstResponse = await employeeService.listEmployees({
        status: "ACTIVE",
        page: 1,
        limit: pageSize,
      });
      const firstPage = getPageData(firstResponse);
      const employees = Array.isArray(firstPage.employees)
        ? firstPage.employees
        : Array.isArray(firstPage.data)
          ? firstPage.data
          : [];
      const totalPages = firstPage.pagination?.totalPages || firstPage.totalPages || 1;

      if (totalPages > 1) {
        const remainingPages = await Promise.all(
          Array.from({ length: totalPages - 1 }, (_, index) =>
            employeeService.listEmployees({
              status: "ACTIVE",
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
      console.error("Failed to load active employees:", err);
      setActiveEmployees([]);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    const init = async () => {
      try {
        if (canViewWorkforce) {
          await Promise.allSettled([
            fetchRosters(),
            fetchHistory(),
            fetchTemplates(),
            fetchMatrixTemplates(),
            fetchActiveEmployees(),
          ]);
        }
        await fetchMyRoster();
      } finally {
        if (isMounted) setInitialLoading(false);
      }
    };
    init();
    return () => {
      isMounted = false;
    };
  }, [
    canViewWorkforce,
    fetchRosters,
    fetchHistory,
    fetchTemplates,
    fetchMatrixTemplates,
    fetchActiveEmployees,
    fetchMyRoster,
  ]);

  // --- Roster Builder (Create / Edit) ---
  const handleOpenNewRoster = () => {
    setEditingRoster(null);
    const today = getTodayDateStr();
    const tenDays = getTodayDateStr(new Date(Date.now() + 9 * 86400000));
    setRosterForm({
      templateId: "",
      matrixTemplateId: "",
      title: "HOSPITAL NURSING ROSTER",
      startDate: today,
      endDate: tenDays,
      columns: [
        {
          id: `col-${Date.now()}-1`,
          title: "MORNING",
          startTime: "08:00",
          endTime: "14:00",
          order: 1,
        },
        {
          id: `col-${Date.now()}-2`,
          title: "AFTERNOON",
          startTime: "14:00",
          endTime: "20:00",
          order: 2,
        },
        {
          id: `col-${Date.now()}-3`,
          title: "NIGHT",
          startTime: "20:00",
          endTime: "08:00",
          order: 3,
        },
      ],
      dutyAreas: [
        {
          id: `da-${Date.now()}-1`,
          name: "GENERAL WARD FEMALE + GENERAL WARD MALE + DAY CARE WARD",
          order: 1,
        },
        {
          id: `da-${Date.now()}-2`,
          name: "PRIVATE WARD + LABOUR ROOM (2ND FLOOR)",
          order: 2,
        },
        { id: `da-${Date.now()}-3`, name: "NICU 2ND FLOOR", order: 3 },
        { id: `da-${Date.now()}-4`, name: "PICU", order: 4 },
        {
          id: `da-${Date.now()}-5`,
          name: "ICU 3RD FLOOR + PRIVATE WARD",
          order: 5,
        },
        { id: `da-${Date.now()}-6`, name: "OT", order: 6 },
      ],
    });
    setRosterModalOpen(true);
  };

  const handleSelectMatrixForRoster = (matrixId) => {
    if (!matrixId) {
      setRosterForm((p) => ({ ...p, matrixTemplateId: "", templateId: "" }));
      return;
    }
    const matrix = matrixTemplates.find((item) => item._id === matrixId);
    if (matrix) {
      setRosterForm((p) => ({
        ...p,
        matrixTemplateId: matrix._id,
        templateId: "",
        columns: matrix.columns?.map((column) => ({ ...column })) || p.columns,
        dutyAreas: matrix.dutyAreas?.map((area) => ({ ...area })) || p.dutyAreas,
      }));
    }
  };

  const handleOpenNewMatrixTemplate = () => {
    setEditingMatrixTemplate(null);
    setMatrixForm({
      name: "",
      description: "",
      rosterTemplateId: templates.find((item) => item.isActive)?._id || "",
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
      const employee = item.employeeId && typeof item.employeeId === "object" ? item.employeeId : null;
      return [{
        rowKey: `existing-${index}`,
        employeeId: employee?._id || item.employeeId || "",
        selectedEmployee: employee,
        columnId: item.columnId,
        dutyAreaId: item.dutyAreaId,
        notes: item.notes || "",
      }];
    });
    setMatrixForm({
      name: matrix.name || "",
      description: matrix.description || "",
      rosterTemplateId: matrix.rosterTemplateId,
      assignments,
    });
    setMatrixModalOpen(true);
  };

  const handleSaveMatrixTemplate = async () => {
    if (!matrixForm.name.trim() || !matrixForm.rosterTemplateId) {
      showToast("Name and roster layout are required", "warning");
      return;
    }
    if (matrixForm.assignments.length === 0) {
      showToast("Add at least one assigned duty to the matrix template", "warning");
      return;
    }
    if (matrixForm.assignments.some((item) => !item.employeeId || !item.columnId || !item.dutyAreaId)) {
      showToast("Complete or remove each duty assignment before saving", "warning");
      return;
    }
    const payload = {
      ...matrixForm,
      assignments: matrixForm.assignments.map(({ employeeId, columnId, dutyAreaId, notes }) => ({ employeeId, columnId, dutyAreaId, notes })),
    };
    try {
      setLoading(true);
      if (editingMatrixTemplate) {
        await rosterService.updateMatrixTemplate(editingMatrixTemplate._id, payload);
        showToast("Matrix template updated", "success");
      } else {
        await rosterService.createMatrixTemplate(payload);
        showToast("Matrix template created", "success");
      }
      setMatrixModalOpen(false);
      await fetchMatrixTemplates();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to save matrix template", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenEditRoster = (roster) => {
    if (!roster) return;
    setEditingRoster(roster);
    const startStr = roster.startDate ? getTodayDateStr(roster.startDate) : "";
    const endStr = roster.endDate ? getTodayDateStr(roster.endDate) : "";
    setRosterForm({
      templateId: roster.templateId || "",
      matrixTemplateId: "",
      title: roster.title || "",
      startDate: startStr,
      endDate: endStr,
      columns:
        Array.isArray(roster.columns) && roster.columns.length > 0
          ? roster.columns.map((c) => ({ ...c }))
          : [
              {
                id: `col-${Date.now()}-1`,
                title: "MORNING",
                startTime: "08:00",
                endTime: "14:00",
                order: 1,
              },
              {
                id: `col-${Date.now()}-2`,
                title: "AFTERNOON",
                startTime: "14:00",
                endTime: "20:00",
                order: 2,
              },
              {
                id: `col-${Date.now()}-3`,
                title: "NIGHT",
                startTime: "20:00",
                endTime: "08:00",
                order: 3,
              },
            ],
      dutyAreas:
        Array.isArray(roster.dutyAreas) && roster.dutyAreas.length > 0
          ? roster.dutyAreas.map((d) => ({ ...d }))
          : [
              { id: `da-${Date.now()}-1`, name: "GENERAL WARD", order: 1 },
              { id: `da-${Date.now()}-2`, name: "ICU", order: 2 },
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
      showToast("Title, start date, and end date are required", "warning");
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
          showToast("Roster updated successfully", "success");
          handleOpenRosterDetails(editingRoster._id);
        } else {
          const res = await rosterService.createRoster(payload);
          showToast("Draft roster created successfully", "success");
          if (res.data?._id) {
            handleOpenRosterDetails(res.data._id);
            setActiveTab("published-matrix");
          }
        }
        setRosterModalOpen(false);
        fetchRosters();
        if (canViewWorkforce) {
          fetchHistory();
        }
      } catch (err) {
        showToast(
          err.response?.data?.message || "Failed to save roster",
          "error",
        );
      } finally {
        setLoading(false);
      }
    };

    if (editingRoster && editingRoster.status === "PUBLISHED") {
      setPublishEditConfirm({
        open: true,
        pendingAction: saveProc,
      });
    } else {
      await saveProc();
    }
  };

  // --- Template Management (Create / Edit / Duplicate / Activate / Deactivate) ---
  const handleOpenNewTemplate = () => {
    setEditingTemplate(null);
    setTemplateForm({
      name: "",
      description: "",
      columns: [
        {
          id: `col-${Date.now()}-1`,
          title: "MORNING",
          startTime: "08:00",
          endTime: "16:00",
          order: 1,
        },
        {
          id: `col-${Date.now()}-2`,
          title: "EVENING",
          startTime: "16:00",
          endTime: "00:00",
          order: 2,
        },
        {
          id: `col-${Date.now()}-3`,
          title: "NIGHT",
          startTime: "00:00",
          endTime: "08:00",
          order: 3,
        },
      ],
      dutyAreas: [
        { id: `da-${Date.now()}-1`, name: "ICU", order: 1 },
        { id: `da-${Date.now()}-2`, name: "EMERGENCY", order: 2 },
        { id: `da-${Date.now()}-3`, name: "OPD", order: 3 },
        { id: `da-${Date.now()}-4`, name: "OT", order: 4 },
      ],
      isActive: true,
    });
    setTemplateModalOpen(true);
  };

  const handleOpenEditTemplate = (t) => {
    setEditingTemplate(t);
    setTemplateForm({
      name: t.name || "",
      description: t.description || "",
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
      showToast("Template name is required", "warning");
      return;
    }
    try {
      setLoading(true);
      if (editingTemplate) {
        await rosterService.updateTemplate(editingTemplate._id, templateForm);
        showToast("Template updated successfully", "success");
      } else {
        await rosterService.createTemplate(templateForm);
        showToast("Template created successfully", "success");
      }
      setTemplateModalOpen(false);
      fetchTemplates();
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to save template",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDuplicateTemplate = async (tId) => {
    try {
      setLoading(true);
      await rosterService.duplicateTemplate(tId);
      showToast("Template duplicated successfully", "success");
      fetchTemplates();
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to duplicate template",
        "error",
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
          "info",
        );
      } else {
        await rosterService.updateTemplate(t._id, { isActive: true });
        showToast(`Template "${t.name}" activated`, "success");
      }
      fetchTemplates();
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to update template status",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  // --- PDF Generation ---
  const handleDownloadPDF = async () => {
    if (!activeRoster) return;
    try {
      setDownloading(true);
      showToast("Generating official hospital PDF layout...", "info");
      await generateFrontendRosterPDF(activeRoster);
      showToast("Roster PDF downloaded successfully!", "success");
    } catch (err) {
      console.error("PDF Generation error:", err);
      showToast("Failed to generate PDF download", "error");
    } finally {
      setDownloading(false);
    }
  };

  // --- Staff Assignment Flow (Single & Date Range) ---
  const handleOpenAddAssignment = (dutyAreaName, shiftCol) => {
    if (!activeRosterDate) {
      showToast("Please select a date first", "warning");
      return;
    }
    setSelectedEmployee(null);
    setAssignmentTarget({
      dutyArea: dutyAreaName,
      shift: shiftCol,
      editingAssignment: null,
    });
    setAssignmentMode("range");
    const initialColId = shiftCol ? (shiftCol.id || shiftCol._id) : "";
    setSelectedShiftColumnIds(initialColId ? [initialColId] : []);
    setAssignmentForm({
      employeeId: "",
      date: activeRosterDate,
      columnId: initialColId,
      shiftTitle: shiftCol?.title || "",
      startTime: shiftCol?.startTime || "08:00",
      endTime: shiftCol?.endTime || "16:00",
      dutyArea: dutyAreaName,
      notes: "",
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
    if (ass.employeeId && typeof ass.employeeId === "object") {
      setSelectedEmployee(ass.employeeId);
    } else if (ass.employeeId) {
      employeeService
        .getEmployee(ass.employeeId)
        .then((res) => {
          const emp = res?.data?.data || res?.data;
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
    setAssignmentMode("single");
    setSelectedShiftColumnIds(ass.columnId ? [ass.columnId] : []);
    setAssignmentForm({
      employeeId: ass.employeeId?._id || ass.employeeId || "",
      date: getTodayDateStr(ass.date),
      columnId: ass.columnId,
      shiftTitle: ass.shiftTitle,
      startTime: ass.startTime || "08:00",
      endTime: ass.endTime || "16:00",
      dutyArea: ass.dutyArea,
      notes: ass.notes || "",
    });
    setAssignmentModalOpen(true);
  };

  const handleSaveAssignment = async (overwriteConflicts = false) => {
    if (!assignmentForm.employeeId) {
      showToast("Please select an employee", "warning");
      return;
    }

    const proceedWithSave = async () => {
      const saveProc = async () => {
        try {
          setLoading(true);

          if (assignmentTarget.editingAssignment) {
            // Edit existing single date assignment -> marks isOverride: true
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
              "Assignment updated successfully (single date override)",
              "success",
            );
          } else if (assignmentMode === "range") {
            // Bulk Multi-Shift Range Assignment
            if (selectedShiftColumnIds.length === 0) {
              showToast("Please select at least one shift column", "warning");
              setLoading(false);
              return;
            }
            if (!rangeForm.startDate || !rangeForm.endDate) {
              showToast("Please select start and end dates", "warning");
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
              `Bulk duty assigned successfully (${res.data?.count || res.data?.length || "multiple"} shifts created)`,
              "success",
            );
          } else {
            // Single Date Assignment
            await rosterService.addAssignment(activeRoster._id, assignmentForm);
            showToast("Staff assigned to duty shift", "success");
          }

          setAssignmentModalOpen(false);
          setConflictPrompt({
            open: false,
            message: "",
            existingAssignments: [],
          });
          handleOpenRosterDetails(activeRoster._id);
          fetchRosters();
        } catch (err) {
          if (
            err.response?.status === 409 &&
            err.response?.data?.existingAssignments
          ) {
            // Open conflict handling confirmation
            setConflictPrompt({
              open: true,
              message:
                err.response.data.message ||
                "Some dates in this range already have assignments.",
              existingAssignments: err.response.data.existingAssignments,
            });
          } else if (
            err.response?.status === 409 &&
            (err.response?.data?.code === "SHIFT_OVERLAP" ||
              err.response?.data?.code === "DUPLICATE_ASSIGNMENT" ||
              err.response?.data?.code === "BUSINESS_CONFLICT" ||
              err.response?.data?.conflicts?.length > 0)
          ) {
            showToast(
              err.response?.data?.message ||
                "Shift overlap or duplicate conflict detected. No assignments were created.",
              "error",
            );
          } else {
            showToast(
              err.response?.data?.message || "Failed to save duty assignment",
              "error",
            );
          }
        } finally {
          setLoading(false);
        }
      };

      if (activeRoster && activeRoster.status === "PUBLISHED") {
        setPublishEditConfirm({
          open: true,
          pendingAction: saveProc,
        });
      } else {
        await saveProc();
      }
    };

    await proceedWithSave();
  };

  const handleOpenRemoveDutyModal = (ass) => {
    setRemoveDutyModal({
      open: true,
      assignment: ass,
      scope: "THIS_DATE",
    });
  };

  const handleConfirmRemoveDuty = async () => {
    const { assignment, scope } = removeDutyModal;
    if (!assignment) return;
    setRemoveDutyModal((prev) => ({ ...prev, open: false }));
    await handleDeleteAssignment(assignment._id, scope);
  };

  const handleDeleteAssignment = async (assignmentId, scope = "THIS_DATE") => {
    const deleteProc = async () => {
      try {
        setLoading(true);
        await rosterService.removeAssignment(
          activeRoster._id,
          assignmentId,
          scope,
        );
        showToast(
          scope === "FROM_DATE_TO_ROSTER_END" ||
            scope === "ALL_APPLICABLE_DATES"
            ? "Duty removed for all applicable dates"
            : "Duty assignment removed",
          "success",
        );
        handleOpenRosterDetails(activeRoster._id);
        fetchRosters();
      } catch (err) {
        showToast(
          err.response?.data?.message || "Failed to delete assignment",
          "error",
        );
      } finally {
        setLoading(false);
      }
    };

    if (activeRoster.status === "PUBLISHED") {
      setPublishEditConfirm({
        open: true,
        pendingAction: deleteProc,
      });
    } else {
      await deleteProc();
    }
  };

  // --- Publish Roster ---
  const handlePublishRoster = async (rosterId) => {
    try {
      setLoading(true);
      await rosterService.publishRoster(rosterId);
      showToast(
        "Roster published successfully! Changes are visible to all employees.",
        "success",
      );
      if (activeRoster && activeRoster._id === rosterId) {
        handleOpenRosterDetails(rosterId);
      }
      fetchRosters();
      fetchHistory();
      fetchMyRoster();
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to publish roster",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  // --- Review Sharing ---
  const handleSaveShareReview = async () => {
    try {
      setLoading(true);
      await rosterService.shareRosterForReview(
        activeRoster._id,
        selectedReviewerIds.filter((userId) => reviewerUserIds.has(String(userId))),
      );
      showToast("Roster shared for review successfully", "success");
      setShareModalOpen(false);
      handleOpenRosterDetails(activeRoster._id);
      fetchRosters();
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to share roster for review",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  // --- Review Feedback Comment ---
  const handleAddComment = async () => {
    if (!newCommentText.trim()) return;
    try {
      setLoading(true);
      await rosterService.addReviewComment(activeRoster._id, newCommentText);
      showToast("Feedback comment added", "success");
      setNewCommentText("");
      handleOpenRosterDetails(activeRoster._id);
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to post comment",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResolveComment = async (commentId) => {
    try {
      setLoading(true);
      await rosterService.resolveReviewComment(activeRoster._id, commentId);
      showToast("Comment marked resolved", "success");
      handleOpenRosterDetails(activeRoster._id);
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to resolve comment",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  // --- Delete Roster ---
  const handleConfirmDelete = async () => {
    const { type, id } = deleteConfirm;
    try {
      setLoading(true);
      if (type === "roster") {
        await rosterService.deleteRoster(id);
        showToast("Draft Roster deleted", "info");
        if (activeRoster && activeRoster._id === id) {
          setActiveRoster(null);
        }
        fetchRosters();
      } else if (type === "template") {
        await rosterService.deleteTemplate(id);
        showToast("Roster Template deleted permanently", "info");
        fetchTemplates();
      } else if (type === "matrixTemplate") {
        await rosterService.deleteMatrixTemplate(id);
        showToast("Matrix template deleted permanently", "info");
        await fetchMatrixTemplates();
      }
      setDeleteConfirm({ open: false, type: "", id: "", title: "" });
    } catch (err) {
      showToast(err.response?.data?.message || "Delete failed", "error");
    } finally {
      setLoading(false);
    }
  };

  // Computed Date Range for Active Roster Matrix
  const activeRosterDates = useMemo(() => {
    if (!activeRoster?.startDate || !activeRoster?.endDate) return [];
    const list = [];
    const start = parseLocalDateStr(activeRoster.startDate);
    const end = parseLocalDateStr(activeRoster.endDate);
    if (!start || !end) return [];
    const cur = new Date(
      start.getFullYear(),
      start.getMonth(),
      start.getDate(),
    );
    const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());
    while (cur <= endDay) {
      list.push(getTodayDateStr(cur));
      cur.setDate(cur.getDate() + 1);
    }
    return list;
  }, [activeRoster]);

  // Compute Assignments Map for active selected date in matrix view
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

  // Existing assignments for the selected employee on the target date (for multi-shift support)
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
      const assDateStr = getTodayDateStr(ass.date);
      return assDateStr === targetDateStr;
    });
  }, [
    activeRoster?.assignments,
    assignmentForm.employeeId,
    assignmentForm.date,
    activeRosterDate,
    assignmentTarget.editingAssignment,
  ]);

  // Bulk Multi-Shift preview counts
  const selectedDaysCount = useMemo(() => {
    if (!rangeForm.startDate || !rangeForm.endDate) return 0;
    try {
      const s = new Date(rangeForm.startDate + "T00:00:00");
      const e = new Date(rangeForm.endDate + "T00:00:00");
      const diff = Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1;
      return diff > 0 ? diff : 0;
    } catch {
      return 0;
    }
  }, [rangeForm.startDate, rangeForm.endDate]);

  const totalAssignmentsCount = useMemo(() => {
    return selectedDaysCount * selectedShiftColumnIds.length;
  }, [selectedDaysCount, selectedShiftColumnIds.length]);

  // Transform My Roster into Calendar Events for UnifiedCalendar
  const myRosterCalendarEvents = useMemo(() => {
    return myRosterAssignments.map((ass) => ({
      id: ass.id || ass._id,
      title: `${ass.shiftTitle} (${formatTime12h(ass.startTime)} - ${formatTime12h(ass.endTime)}) - ${ass.dutyArea}`,
      startDate: parseLocalDateStr(getRosterDateKey(ass.date)),
      endDate: parseLocalDateStr(getRosterDateKey(ass.date)),
      type: "duty_roster",
      dutyArea: ass.dutyArea,
      shiftTitle: ass.shiftTitle,
      times: `${formatTime12h(ass.startTime)} to ${formatTime12h(ass.endTime)}`,
      status: "published",
    }));
  }, [myRosterAssignments]);

  const selectedMyRosterAssignments = useMemo(() => {
    return myRosterAssignments.filter(
      (assignment) => getRosterDateKey(assignment.date) === myRosterSelectedDate,
    );
  }, [myRosterAssignments, myRosterSelectedDate]);

  const nextMyRosterAssignment = useMemo(() => {
    const today = getTodayDateStr();
    return myRosterAssignments.find(
      (assignment) => getRosterDateKey(assignment.date) >= today,
    );
  }, [myRosterAssignments]);

  // Format Header Month & Year (e.g., SEPTEMBER 2026)
  const headerMonthYearStr = useMemo(() => {
    if (!activeRoster?.startDate) return "DUTY ROSTER";
    const d = new Date(activeRoster.startDate);
    const month = d.toLocaleDateString("en-US", { month: "long" });
    const year = d.getFullYear();
    return `${month} (${year})`;
  }, [activeRoster]);

  // Format Header Period Range (e.g., 11/09/26 TO 20/09/26)
  const headerPeriodStr = useMemo(() => {
    if (!activeRoster?.startDate || !activeRoster?.endDate) return "";
    const formatD = (dStr) => {
      const d = new Date(dStr);
      const day = String(d.getDate()).padStart(2, "0");
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const year = String(d.getFullYear()).slice(-2);
      return `${day}/${month}/${year}`;
    };
    return `${formatD(activeRoster.startDate)} TO ${formatD(activeRoster.endDate)}`;
  }, [activeRoster]);

  const draftsList = useMemo(
    () => rosters.filter((r) => r.status === "DRAFT"),
    [rosters],
  );

  const activePublishedRosters = useMemo(() => {
    const todayStr = getTodayDateStr();
    return rosters.filter((r) => {
      if (r.status !== "PUBLISHED") return false;
      const endIso = r.endDate ? getTodayDateStr(r.endDate) : "";
      return endIso >= todayStr;
    });
  }, [rosters]);

  const reviewerEmployees = useMemo(
    () => activeEmployees.filter((employee) => {
      const user = employee.userId && typeof employee.userId === "object"
        ? employee.userId
        : null;
      return user && user.status === "active" && (
        user.role === "admin" ||
        user.permissions?.includes(PERMISSIONS.ROSTER_MANAGE)
      );
    }),
    [activeEmployees],
  );

  const reviewerUserIds = new Set(
    reviewerEmployees.map((employee) => String(employee.userId._id)),
  );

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

  const matrixLayout = templates.find((item) => item._id === matrixForm.rosterTemplateId);
  const selectedMatrixTemplate = matrixTemplates.find((item) => item._id === rosterForm.matrixTemplateId);

  if (initialLoading) {
    return (
      <AppLayout title={activeTab === "my-roster" ? "My Roster" : "Hospital Duty Roster"}>
        <MainContentLoader />
      </AppLayout>
    );
  }

  return (
    <AppLayout title={activeTab === "my-roster" ? "My Roster" : "Hospital Duty Roster"}>
      <Box sx={rosterPageSx}>
      <PageHeader
        title={activeTab === "my-roster" ? "My Roster" : "Hospital Duty Roster"}
        description={
          activeTab === "my-roster"
            ? "See your upcoming duties and review your past shifts."
            : "Plan shifts, assign staff, and manage reusable roster templates."
        }
        actions={
          activeTab === "my-roster" ? (
            <AppButton
              variant="outlined"
              size="small"
              startIcon={<RefreshRounded />}
              onClick={fetchMyRoster}
              loading={myRosterLoading}
            >
              Refresh
            </AppButton>
          ) : canManage && (
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
              <AppButton
                variant="outlined"
                startIcon={<ScheduleRounded />}
                onClick={() => setActiveTab("templates")}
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
            </Stack>
          )
        }
      />

      {/* Top Navigation Tabs */}
      <Paper
        variant="outlined"
        sx={{
          mb: 3,
          p: 0.5,
          borderRadius: 3,
          bgcolor: colors.lightGrayBg,
          borderColor: colors.border,
        }}
      >
        <Tabs
          value={activeTab}
          onChange={(e, val) => {
            setActiveTab(val);
            if (val === "history" && canViewWorkforce) {
              fetchHistory();
            }
            if (val === "my-roster") {
              fetchMyRoster();
            }
            if (val === "published-matrix") {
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
          sx={rosterMainTabsSx}
        >
          {canViewWorkforce && (
            <Tab
              icon={<PublishRounded />}
              iconPosition="start"
              label="Roster Matrix"
              value="published-matrix"
            />
          )}
          {(canManage || canViewWorkforce) && (
            <Tab
              icon={<EditOutlined />}
              iconPosition="start"
              label={`Draft Rosters (${draftsList.length})`}
              value="drafts"
            />
          )}
          {canViewWorkforce && (
            <Tab
              icon={<EventNoteRounded />}
              iconPosition="start"
              label={`Roster History (${historyRosters.length})`}
              value="history"
            />
          )}
          {canManage && (
            <Tab
              icon={<ScheduleRounded />}
              iconPosition="start"
              label={`Templates (${templates.length + matrixTemplates.length})`}
              value="templates"
            />
          )}
          {isRosterEligible && (
            <Tab
              icon={<CalendarMonthRounded />}
              iconPosition="start"
              label="My Roster"
              value="my-roster"
            />
          )}
        </Tabs>
      </Paper>

      {/* ─── TAB 1: PUBLISHED ROSTER MATRIX ─── */}
      {activeTab === "published-matrix" && (
        <Box>
          {activeRoster ? (
            <Box>
              {/* SELECT ACTIVE ROSTER DROPDOWN FOR MULTIPLE ACTIVE ROSTERS */}
              {activeRoster.status === "PUBLISHED" &&
                activePublishedRosters.length > 0 &&
                !activeRoster.isHistorical && (
                  <Paper
                    sx={{
                      p: 1.5,
                      px: 2,
                      mb: 2.5,
                      borderRadius: 2,
                      border: `1px solid ${colors.border}`,
                      bgcolor: colors.lightGrayBg,
                    }}
                  >
                    <Stack
                      direction="row"
                      spacing={2}
                      alignItems="center"
                      sx={{ flexWrap: "wrap" }}
                    >
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        fontWeight="600"
                      >
                        Select roster
                      </Typography>
                      <FormControl size="small" sx={{ minWidth: 320 }}>
                        <Select
                          value={activeRoster?._id || ""}
                          onChange={(e) =>
                            handleOpenRosterDetails(e.target.value)
                          }
                          sx={{
                            bgcolor: "#FFFFFF",
                            fontWeight: 600,
                            fontSize: "0.875rem",
                          }}
                        >
                          {activePublishedRosters.map((r) => (
                            <MenuItem key={r._id} value={r._id}>
                              <Typography variant="body2" fontWeight="600">
                                {r.title} ({formatDate(r.startDate)} -{" "}
                                {formatDate(r.endDate)})
                              </Typography>
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Stack>
                  </Paper>
                )}

              {/* Roster summary and actions */}
              <Paper
                variant="outlined"
                sx={{ p: { xs: 2, sm: 2.5 }, mb: 2.5, borderColor: colors.border }}
              >
                <Stack
                  direction={{ xs: "column", lg: "row" }}
                  justifyContent="space-between"
                  alignItems={{ xs: "stretch", lg: "center" }}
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
                      <Typography variant="h5" fontWeight={700}>
                        {headerMonthYearStr}
                      </Typography>
                      {activeRoster.isHistorical ? (
                        <Chip label="Historical" size="small" variant="outlined" />
                      ) : (
                        <StatusBadge status={activeRoster.status} />
                      )}
                    </Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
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
                    {(activeRoster.comments?.length > 0 || activeRoster.status === "DRAFT") && (
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<CommentOutlined />}
                        onClick={() => setFeedbackModalOpen(true)}
                      >
                        {activeRoster.comments?.length > 0
                          ? `Feedback (${activeRoster.comments.length})`
                          : "Add feedback"}
                      </Button>
                    )}

                    {canManage && !activeRoster.isHistorical && (
                      <>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<ShareOutlined />}
                          onClick={() => {
                            setSelectedReviewerIds(
                              (activeRoster.sharedWith || [])
                                .map((user) => String(user._id || user))
                                .filter((userId) => reviewerUserIds.has(userId)),
                            );
                            setShareModalOpen(true);
                          }}
                        >
                          Share for review
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<EditOutlined />}
                          onClick={() => handleOpenEditRoster(activeRoster)}
                        >
                          Edit details
                        </Button>
                        {activeRoster.status === "DRAFT" && (
                          <Button
                            size="small"
                            variant="outlined"
                            color="error"
                            startIcon={<DeleteOutlineRounded />}
                            onClick={() =>
                              setDeleteConfirm({
                                open: true,
                                type: "roster",
                                id: activeRoster._id,
                                title: activeRoster.title,
                                description:
                                  "This draft roster and its assignments will be permanently deleted. This action cannot be undone.",
                              })
                            }
                          >
                            Delete draft
                          </Button>
                        )}
                      </>
                    )}

                    {(activeRoster.status === "PUBLISHED" || activeRoster.isHistorical || canManage) && (
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<DownloadOutlined />}
                        onClick={handleDownloadPDF}
                        disabled={downloading}
                      >
                        {downloading ? "Preparing…" : "Download PDF"}
                      </Button>
                    )}
                  </Stack>
                </Stack>
              </Paper>

              {/* Date selector */}
              <Paper
                variant="outlined"
                sx={{ p: 1.5, mb: 2, borderColor: colors.border }}
              >
                <Stack spacing={1.25}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    Viewing roster for {formatDate(activeRosterDate, {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </Typography>
                  <Stack
                    direction="row"
                    spacing={0.75}
                    sx={{
                      overflowX: "auto",
                      pb: 0.5,
                      scrollbarWidth: "thin",
                      "& > button": { flex: "0 0 auto" },
                    }}
                  >
                    {activeRosterDates.map((dateStr) => (
                      <Button
                        key={dateStr}
                        size="small"
                        variant={activeRosterDate === dateStr ? "contained" : "outlined"}
                        color={activeRosterDate === dateStr ? "primary" : "inherit"}
                        onClick={() => setActiveRosterDate(dateStr)}
                        aria-pressed={activeRosterDate === dateStr}
                        sx={{
                          minWidth: 56,
                          px: 1.25,
                          borderColor: colors.border,
                          display: "flex",
                          flexDirection: "column",
                          lineHeight: 1.15,
                        }}
                      >
                        <Box component="span" sx={{ fontSize: "0.68rem", opacity: 0.8 }}>
                          {formatDate(dateStr, { weekday: "short" })}
                        </Box>
                        <Box component="span" sx={{ fontSize: "0.9rem", fontWeight: 700 }}>
                          {formatDate(dateStr, { day: "numeric" })}
                        </Box>
                      </Button>
                    ))}
                  </Stack>
                </Stack>
              </Paper>

              {/* REAL HOSPITAL ROSTER MATRIX GRID */}
              {Array.isArray(activeRoster.columns) &&
              activeRoster.columns.length > 0 ? (
                <TableContainer
                  component={Paper}
                  sx={{
                    borderRadius: 2,
                    border: `1px solid ${colors.border}`,
                    boxShadow: "0 1px 3px rgba(15,23,42,0.04)",
                    overflowX: "auto",
                    width: "100%",
                  }}
                >
                  <Table
                    sx={{
                      borderCollapse: "collapse",
                      width: "100%",
                      minWidth: Math.max(
                        850,
                        (activeRoster.columns.length || 4) * 160,
                      ),
                    }}
                  >
                    <TableHead>
                      <TableRow sx={{ bgcolor: colors.lightGrayBg }}>
                        {activeRoster.columns.map((col) => (
                          <TableCell
                            key={col.id || col.title}
                            align="center"
                            sx={{
                              bgcolor: colors.lightGrayBg,
                              color: colors.foreground,
                              borderRight: `1px solid ${colors.borderSoft}`,
                              borderBottom: `1px solid ${colors.border}`,
                              py: 1.5,
                              px: 2,
                              minWidth: 160,
                              whiteSpace: "nowrap",
                            }}
                          >
                            <Typography
                              variant="subtitle1"
                              fontWeight="700"
                              sx={{
                                color: colors.foreground,
                                letterSpacing: 0.1,
                              }}
                            >
                              {col.title}
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{
                                color: colors.secondaryText,
                                fontWeight: 600,
                                display: "block",
                                mt: 0.25,
                              }}
                            >
                              {formatTime12h(col.startTime)} –{" "}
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
                            const cellAssignments =
                              assignmentsByCell[cellKey] || [];

                            return (
                              <TableCell
                                key={col.id || col.title}
                                sx={{
                                  verticalAlign: "top",
                                  p: 2,
                                  width: `${100 / (activeRoster.columns.length || 1)}%`,
                                  borderRight: `1px solid ${colors.borderSoft}`,
                                  bgcolor: "#FFFFFF",
                                }}
                              >
                                {/* DUTY AREA HEADING INSIDE EACH SHIFT CELL */}
                                <Box
                                  sx={{
                                    bgcolor: colors.lightGrayBg,
                                    p: 1,
                                    px: 1.25,
                                    mb: 1.5,
                                    borderRadius: 1,
                                    border: `1px solid ${colors.border}`,
                                    borderLeft: `3px solid ${colors.primary}`,
                                  }}
                                >
                                  <Typography
                                    variant="subtitle2"
                                    fontWeight="700"
                                    sx={{
                                      color: colors.foreground,
                                      letterSpacing: 0.1,
                                      fontSize: "0.825rem",
                                    }}
                                  >
                                    {da.name}
                                  </Typography>
                                </Box>

                                <Stack spacing={1}>
                                  {cellAssignments.map((ass) => {
                                    const emp = ass.employeeId;
                                    const rawFirstName = typeof emp === "object" ? emp?.firstName : "";
                                    const rawLastName = typeof emp === "object" ? emp?.lastName : "";
                                    const fullName = typeof emp === "object"
                                      ? `${rawFirstName || ""} ${rawLastName || ""}`.trim() || emp?.name || "UNKNOWN STAFF"
                                      : (typeof ass.fullName === "string" ? ass.fullName : "UNKNOWN STAFF");
                                    const phone = typeof emp === "object" ? (emp?.phone || emp?.mobile || null) : null;
                                    const avatarSrc = typeof emp === "object" ? (emp?.avatarUrl || emp?.avatar || emp?.profileImage || null) : null;
                                    const isCustomTime =
                                      ass.startTime !== col.startTime ||
                                      ass.endTime !== col.endTime;

                                    return (
                                      <Box
                                        key={ass._id}
                                        sx={{
                                          p: 1.25,
                                          borderLeft: ass.isOverride
                                            ? "4px solid #D97706"
                                            : "4px solid #0284C7",
                                          bgcolor: "#F8FAFC",
                                          border: "1px solid #E2E8F0",
                                          borderLeftWidth: "4px",
                                          borderRadius: 1,
                                          position: "relative",
                                        }}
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
                                              handleOpenEditAssignment(ass)
                                            }
                                            sx={{
                                              cursor:
                                                canManage &&
                                                !activeRoster?.isHistorical
                                                  ? "pointer"
                                                  : "default",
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
                                                  fontWeight="600"
                                                  noWrap
                                                  sx={{ color: "#0F172A" }}
                                                >
                                                  {fullName}
                                                </Typography>
                                                {ass.isOverride && (
                                                  <Chip
                                                    label="Override"
                                                    size="small"
                                                    color="warning"
                                                    sx={{
                                                      height: 16,
                                                      fontSize: "0.625rem",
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
                                                    sx={{ fontSize: "0.75rem", color: "text.secondary" }}
                                                  />
                                                  <Typography
                                                    variant="caption"
                                                    noWrap
                                                    sx={{
                                                      color: "text.secondary",
                                                      fontWeight: 600,
                                                      fontSize: "0.75rem",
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
                                                  fontWeight="700"
                                                  color="primary"
                                                  sx={{ display: "block", mt: 0.25 }}
                                                >
                                                  {formatTime12h(ass.startTime)}{" "}
                                                  TO {formatTime12h(ass.endTime)}
                                                </Typography>
                                              )}
                                              {ass.notes && (
                                                <Typography
                                                  variant="caption"
                                                  color="text.secondary"
                                                  sx={{
                                                    display: "block",
                                                    fontStyle: "italic",
                                                    mt: 0.25,
                                                  }}
                                                >
                                                  Note: {ass.notes}
                                                </Typography>
                                              )}
                                            </Box>
                                          </Stack>

                                          {canManage &&
                                            !activeRoster?.isHistorical && (
                                              <IconButton
                                                size="small"
                                                color="error"
                                                onClick={() =>
                                                  handleOpenRemoveDutyModal(ass)
                                                }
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
                                      color="text.secondary"
                                      sx={{
                                        fontStyle: "italic",
                                        display: "block",
                                        py: 0.5,
                                      }}
                                    >
                                      No Staff Assigned
                                    </Typography>
                                  )}

                                  {canManage && !activeRoster?.isHistorical && (
                                    <Button
                                      size="small"
                                      variant="outlined"
                                      startIcon={
                                        <AddRounded fontSize="small" />
                                      }
                                      onClick={() =>
                                        handleOpenAddAssignment(da.name, col)
                                      }
                                      sx={{
                                        textTransform: "none",
                                        mt: 1,
                                        fontWeight: 700,
                                        width: "100%",
                                        justifyContent: "flex-start",
                                      }}
                                    >
                                      + Add Employee
                                    </Button>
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
                <Alert severity="warning">
                  Roster shift matrix definition not found.
                </Alert>
              )}
            </Box>
          ) : (
            <EmptyState
              icon={EventNoteRounded}
              title="No Roster Published Yet"
              description={
                canManage
                  ? "No published roster is active. Create a new roster draft and publish it when ready."
                  : "No published roster is available yet."
              }
              action={
                canManage && (
                  <Button
                    variant="contained"
                    startIcon={<AddRounded />}
                    onClick={handleOpenNewRoster}
                  >
                    Create Roster
                  </Button>
                )
              }
            />
          )}
        </Box>
      )}

      {/* ─── TAB 2: DRAFT ROSTERS ─── */}
      {activeTab === "drafts" && (canManage || canViewWorkforce) && (
        <Grid container spacing={3}>
          {draftsList.length === 0 ? (
            <Grid xs={12}>
              <EmptyState
                icon={EditOutlined}
                title={canManage ? "No Active Draft Rosters" : "No Drafts Shared With You"}
                description={canManage ? "Create a new hospital duty roster draft." : "Draft rosters shared with you for review will appear here."}
                action={
                  canManage && (
                    <Button variant="contained" onClick={handleOpenNewRoster}>
                      Create Roster
                    </Button>
                  )
                }
              />
            </Grid>
          ) : (
            draftsList.map((r) => (
              <Grid xs={12} md={6} lg={4} key={r._id}>
                <GlassCard
                  sx={{
                    ...rosterCardSx,
                  }}
                >
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="flex-start"
                    mb={2}
                  >
                    <Box>
                      <Typography variant="h6" fontWeight="bold">
                        {r.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Period: {new Date(r.startDate).toLocaleDateString()} to{" "}
                        {new Date(r.endDate).toLocaleDateString()}
                      </Typography>
                    </Box>
                    <StatusBadge status={r.status} />
                  </Stack>

                  <Typography variant="body2" color="text.secondary" mb={2}>
                    Assigned Entries:{" "}
                    <strong>{r.assignments?.length || 0}</strong> • Shared
                    Reviewers: <strong>{r.sharedWith?.length || 0}</strong>
                  </Typography>

                  <Stack spacing={1} sx={{ mt: "auto" }}>
                    <Button
                      variant="contained"
                      color="primary"
                      startIcon={canManage ? <EditOutlined /> : <VisibilityOutlined />}
                      onClick={() => {
                        handleOpenRosterDetails(r._id);
                        setActiveTab("published-matrix");
                      }}
                    >
                      {canManage ? "Open Draft Matrix" : "Review Draft Matrix"}
                    </Button>
                    {canManage && <Stack direction="row" spacing={1}>
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={<EditOutlined />}
                        onClick={() => handleOpenEditRoster(r)}
                        fullWidth
                      >
                        Edit
                      </Button>
                      <Button
                        variant="outlined"
                        color="error"
                        size="small"
                        startIcon={<DeleteOutlineRounded />}
                        onClick={() =>
                          setDeleteConfirm({
                            open: true,
                            type: "roster",
                            id: r._id,
                            title: r.title,
                            description:
                              "This draft roster and its assignments will be permanently deleted. This action cannot be undone.",
                          })
                        }
                        fullWidth
                      >
                        Delete
                      </Button>
                    </Stack>}
                    {canManage && <Stack direction="row" spacing={1}>
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={<ShareOutlined />}
                        onClick={() => {
                          setActiveRoster(r);
                          setSelectedReviewerIds(
                            (r.sharedWith || [])
                              .map((user) => String(user._id || user))
                              .filter((userId) => reviewerUserIds.has(userId)),
                          );
                          setShareModalOpen(true);
                        }}
                        fullWidth
                      >
                        Share for Review
                      </Button>
                      <Button
                        variant="contained"
                        color="success"
                        size="small"
                        startIcon={<PublishRounded />}
                        onClick={() => handlePublishRoster(r._id)}
                        fullWidth
                      >
                        Publish
                      </Button>
                    </Stack>}
                  </Stack>
                </GlassCard>
              </Grid>
            ))
          )}
        </Grid>
      )}

      {/* ─── TAB 3: ROSTER HISTORY ─── */}
      {activeTab === "history" && canViewWorkforce && (
        <Grid container spacing={3}>
          {historyRosters.length === 0 ? (
            <Grid xs={12}>
              <EmptyState
                icon={EventNoteRounded}
                title="No Previous Rosters Available"
                description="There are no previously published historical rosters."
              />
            </Grid>
          ) : (
            historyRosters.map((hr) => (
              <Grid xs={12} md={6} lg={4} key={hr._id}>
                <GlassCard
                  sx={{
                    ...rosterCardSx,
                  }}
                >
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="flex-start"
                    mb={2}
                  >
                    <Box>
                      <Typography variant="h6" fontWeight="bold">
                        {hr.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Period: {formatDate(hr.startDate)} to{" "}
                        {formatDate(hr.endDate)}
                      </Typography>
                    </Box>
                    <Chip
                      label="Historical"
                      size="small"
                      variant="outlined"
                      color="default"
                    />
                  </Stack>

                  <Typography variant="body2" color="text.secondary" mb={2}>
                    Published:{" "}
                    <strong>
                      {hr.publishedAt
                        ? formatDate(hr.publishedAt)
                        : "Previous Period"}
                    </strong>
                  </Typography>

                  <Stack spacing={1} sx={{ mt: "auto" }}>
                    <Button
                      variant="contained"
                      color="primary"
                      startIcon={<VisibilityOutlined />}
                      onClick={() => {
                        handleOpenRosterDetails(hr._id);
                        setActiveTab("published-matrix");
                      }}
                    >
                      View
                    </Button>
                  </Stack>
                </GlassCard>
              </Grid>
            ))
          )}
        </Grid>
      )}

      {/* ─── TAB 4: ROSTER TEMPLATES ─── */}
      {activeTab === "templates" && canManage && (
        <Box>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            mb={3}
          >
            <Box>
              <Typography variant="h6" fontWeight="bold">
                {templateKind === "layouts" ? "Roster Layout Templates" : "Assigned Matrix Templates"}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {templateKind === "layouts"
                  ? "Save reusable shift columns and duty-area layouts."
                  : "Choose a roster layout and assign staff in the matrix. The same assignments repeat across the roster dates."}
              </Typography>
            </Box>
            <AppButton
              variant="primary"
              startIcon={<AddRounded />}
              onClick={templateKind === "layouts" ? handleOpenNewTemplate : handleOpenNewMatrixTemplate}
            >
              {templateKind === "layouts" ? "Create Layout Template" : "Create Matrix Template"}
            </AppButton>
          </Stack>

          <Tabs value={templateKind} onChange={(e, value) => setTemplateKind(value)} sx={{ ...rosterTabsSx, mb: 2 }}>
            <Tab value="layouts" label={`Roster Layouts (${templates.length})`} />
            <Tab value="matrices" label={`Assigned Matrices (${matrixTemplates.length})`} />
          </Tabs>

          {templateKind === "layouts" && (templates.length === 0 ? (
            <EmptyState
              icon={ScheduleRounded}
              title="No Roster Templates Created"
              description="Save time by creating reusable roster templates for ICU, Nursing, Emergency, etc."
              action={
                <Button
                  variant="contained"
                  startIcon={<AddRounded />}
                  onClick={handleOpenNewTemplate}
                >
                  Create Layout Template
                </Button>
              }
            />
          ) : (
            <Grid container spacing={3}>
              {templates.map((t) => (
                <Grid xs={12} md={6} lg={4} key={t._id}>
                  <GlassCard
                    sx={{
                      ...rosterCardSx,
                    }}
                  >
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="flex-start"
                      mb={1.5}
                    >
                      <Box>
                        <Typography variant="h6" fontWeight="bold">
                          {t.name}
                        </Typography>
                        {t.description && (
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ display: "block", mt: 0.5 }}
                          >
                            {t.description}
                          </Typography>
                        )}
                      </Box>
                      <Chip
                        label={t.isActive ? "Active" : "Inactive"}
                        color={t.isActive ? "success" : "default"}
                        size="small"
                        sx={{ fontWeight: 700 }}
                      />
                    </Stack>

                    <Typography variant="body2" color="text.secondary" mb={2}>
                      Shift Columns: <strong>{t.columns?.length || 0}</strong> •
                      Duty Areas: <strong>{t.dutyAreas?.length || 0}</strong>
                    </Typography>

                    <Stack spacing={1} sx={{ mt: "auto" }}>
                      <Stack direction="row" spacing={1}>
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<EditOutlined />}
                          onClick={() => handleOpenEditTemplate(t)}
                          fullWidth
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<CopyAllRounded />}
                          onClick={() => handleDuplicateTemplate(t._id)}
                          fullWidth
                        >
                          Copy
                        </Button>
                      </Stack>
                      <Stack direction="row" spacing={1}>
                        <Button
                          variant="contained"
                          color={t.isActive ? "warning" : "success"}
                          size="small"
                          startIcon={
                            t.isActive ? (
                              <ToggleOffRounded />
                            ) : (
                              <ToggleOnRounded />
                            )
                          }
                          onClick={() => handleToggleTemplateStatus(t)}
                          fullWidth
                        >
                          {t.isActive ? "Deactivate" : "Activate"}
                        </Button>
                        <Button
                          variant="outlined"
                          color="error"
                          size="small"
                          startIcon={<DeleteOutlineRounded />}
                          onClick={() =>
                            setDeleteConfirm({
                              open: true,
                              type: "template",
                              id: t._id,
                              title: t.name,
                              description: `Are you sure you want to delete template "${t.name}"?`,
                            })
                          }
                          fullWidth
                        >
                          Delete
                        </Button>
                      </Stack>
                    </Stack>
                  </GlassCard>
                </Grid>
              ))}
            </Grid>
          ))}

          {templateKind === "matrices" && (matrixTemplates.length === 0 ? (
            <EmptyState
              icon={CalendarMonthRounded}
              title="No Assigned Matrix Templates"
              description="Choose a roster layout and assign staff once. The matrix can be reused across any roster date range."
              action={<Button variant="contained" startIcon={<AddRounded />} onClick={handleOpenNewMatrixTemplate}>Create Matrix Template</Button>}
            />
          ) : (
            <Grid container spacing={3}>
              {matrixTemplates.map((matrix) => (
                <Grid xs={12} md={6} lg={4} key={matrix._id}>
                  <GlassCard sx={rosterCardSx}>
                    <Typography variant="h6" fontWeight="bold">{matrix.name}</Typography>
                    {matrix.description && <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{matrix.description}</Typography>}
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                      Layout: <strong>{matrix.rosterTemplateName}</strong><br />
                      Assigned duties: <strong>{matrix.assignments?.length || 0}</strong>
                    </Typography>
                    <Stack direction="row" spacing={1} sx={{ mt: "auto", pt: 2 }}>
                      <Button variant="outlined" startIcon={<EditOutlined />} onClick={() => handleOpenEditMatrixTemplate(matrix)} fullWidth>Edit</Button>
                      <Button variant="outlined" color="error" startIcon={<DeleteOutlineRounded />} onClick={() => setDeleteConfirm({ open: true, type: "matrixTemplate", id: matrix._id, title: matrix.name, description: `Delete matrix template "${matrix.name}"? Existing rosters created from it will not be affected.` })} fullWidth>Delete</Button>
                    </Stack>
                  </GlassCard>
                </Grid>
              ))}
            </Grid>
          ))}
        </Box>
      )}

      {/* ─── TAB 5: MY ROSTER ─── */}
      {activeTab === "my-roster" && (
        <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: 2 }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "stretch", md: "center" }}
            spacing={2}
            sx={{ mb: 2.5 }}
          >
            <Box>
              <Typography variant="h6" fontWeight="bold">
                Your duty schedule
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Upcoming and past duties in one calendar. Select a date to see your shifts.
              </Typography>
            </Box>
            <Chip
              label={`${myRosterAssignments.length} total ${myRosterAssignments.length === 1 ? "duty" : "duties"}`}
              variant="outlined"
              sx={{ alignSelf: { xs: "flex-start", sm: "center" } }}
            />
          </Stack>

          {myRosterError && (
            <Alert
              severity="error"
              sx={{ mb: 2 }}
              action={
                <Button
                  color="inherit"
                  size="small"
                  onClick={fetchMyRoster}
                  disabled={myRosterLoading}
                >
                  Retry
                </Button>
              }
            >
              {myRosterError}
            </Alert>
          )}

          {myRosterLoading ? (
            <Stack
              alignItems="center"
              justifyContent="center"
              spacing={1.5}
              sx={{ minHeight: 280, color: "text.secondary" }}
            >
              <CircularProgress size={30} />
              <Typography variant="body2">Loading your roster…</Typography>
            </Stack>
          ) : myRosterError ? null : myRosterAssignments.length === 0 ? (
            <EmptyState
              icon={CalendarMonthRounded}
              title="No published duties yet"
              description="Your upcoming and past shifts will appear here when published rosters assign duties to you."
              sx={{ py: 6 }}
            />
          ) : (
            <Stack spacing={2.5}>
              {nextMyRosterAssignment && (
                <Paper
                  variant="outlined"
                  sx={{
                    p: { xs: 2, sm: 2.5 },
                    borderRadius: 2,
                    borderColor: "primary.light",
                    bgcolor: "action.hover",
                  }}
                >
                  <Typography variant="overline" color="primary.dark" fontWeight={800}>
                    Next duty
                  </Typography>
                  <Typography variant="h6" fontWeight={800} sx={{ mt: 0.25 }}>
                    {nextMyRosterAssignment.shiftTitle} · {nextMyRosterAssignment.dutyArea}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {formatDate(getRosterDateKey(nextMyRosterAssignment.date), {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                    {" · "}
                    {formatTime12h(nextMyRosterAssignment.startTime)} – {formatTime12h(nextMyRosterAssignment.endTime)}
                  </Typography>
                  {nextMyRosterAssignment.rosterTitle && (
                    <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                      {nextMyRosterAssignment.rosterTitle}
                    </Typography>
                  )}
                </Paper>
              )}

              <Grid container spacing={2.5} alignItems="flex-start">
                <Grid xs={12} lg={7}>
                  <Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: 2 }}>
                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      justifyContent="space-between"
                      alignItems={{ xs: "flex-start", sm: "center" }}
                      spacing={0.5}
                      sx={{ mb: 2 }}
                    >
                      <Typography variant="subtitle1" fontWeight={800}>
                        {myRosterSelectedDate
                          ? formatDate(myRosterSelectedDate, {
                              weekday: "long",
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })
                          : "Selected day"}
                      </Typography>
                      <Chip
                        size="small"
                        label={`${selectedMyRosterAssignments.length} ${selectedMyRosterAssignments.length === 1 ? "duty" : "duties"}`}
                        color={selectedMyRosterAssignments.length ? "primary" : "default"}
                        variant={selectedMyRosterAssignments.length ? "filled" : "outlined"}
                      />
                    </Stack>

                    {selectedMyRosterAssignments.length === 0 ? (
                      <EmptyState
                        icon={CalendarMonthRounded}
                        title="No duty on this date"
                        description="Choose a date with a marker on the calendar to see your assigned shifts."
                        sx={{ py: 4 }}
                      />
                    ) : (
                      <Stack spacing={1.25}>
                        {selectedMyRosterAssignments.map((assignment) => (
                          <Paper
                            key={assignment.id || assignment._id}
                            variant="outlined"
                            sx={{ p: 1.75, borderRadius: 1.5, bgcolor: "background.default" }}
                          >
                            <Stack
                              direction={{ xs: "column", sm: "row" }}
                              justifyContent="space-between"
                              alignItems={{ xs: "flex-start", sm: "center" }}
                              spacing={1}
                            >
                              <Box>
                                <Typography variant="subtitle2" fontWeight={800}>
                                  {assignment.shiftTitle}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  {assignment.dutyArea}
                                </Typography>
                              </Box>
                              <Chip
                                icon={<ScheduleRounded fontSize="small" />}
                                label={`${formatTime12h(assignment.startTime)} – ${formatTime12h(assignment.endTime)}`}
                                size="small"
                                color="primary"
                                variant="outlined"
                              />
                            </Stack>
                            {assignment.rosterTitle && (
                              <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                                {assignment.rosterTitle}
                              </Typography>
                            )}
                            {assignment.notes && (
                              <Typography variant="body2" sx={{ mt: 1 }}>
                                {assignment.notes}
                              </Typography>
                            )}
                          </Paper>
                        ))}
                      </Stack>
                    )}
                  </Paper>
                </Grid>
                <Grid xs={12} lg={5}>
                  <UnifiedCalendar
                    key={`my-roster-cal-${myRosterCalendarEvents[0]?.startDate || "empty"}`}
                    events={myRosterCalendarEvents}
                    initialDate={parseLocalDateStr(myRosterSelectedDate) || new Date()}
                    selectedDate={myRosterSelectedDate}
                    onDateSelect={(dateStr) => setMyRosterSelectedDate(dateStr)}
                    initialView="month"
                  />
                </Grid>
              </Grid>
            </Stack>
          )}
        </Paper>
      )}

      {/* ─── MODAL 1: CREATE / EDIT ROSTER BUILDER (WITH TEMPLATE SELECTION) ─── */}
      <Modal
        open={rosterModalOpen}
        onClose={() => setRosterModalOpen(false)}
        title={
          editingRoster
            ? "Edit Roster Details"
            : "Create Hospital Roster"
        }
        maxWidth="md"
        actions={
          <>
            <Button
              onClick={() => setRosterModalOpen(false)}
              variant="outlined"
              color="inherit"
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleSaveRoster}
              disabled={loading}
            >
              {editingRoster ? "Save Changes" : "Create Draft Roster"}
            </Button>
          </>
        }
      >
        <Stack spacing={3} sx={{ pt: 1 }}>
          <AppInput
            label="Roster Title"
            value={rosterForm.title}
            onChange={(e) =>
              setRosterForm((p) => ({ ...p, title: e.target.value }))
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
                  setRosterForm((p) => ({ ...p, startDate: e.target.value }))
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
                  setRosterForm((p) => ({ ...p, endDate: e.target.value }))
                }
                required
              />
            </Grid>
          </Grid>

          {!editingRoster && matrixTemplates.some((item) => item.isActive) && (
            <FormControl fullWidth>
              <InputLabel>Assigned Matrix Template (Optional)</InputLabel>
              <Select
                value={rosterForm.matrixTemplateId || ""}
                label="Assigned Matrix Template (Optional)"
                onChange={(e) => handleSelectMatrixForRoster(e.target.value)}
              >
                <MenuItem value=""><em>Build a custom roster matrix</em></MenuItem>
                {matrixTemplates.filter((matrix) => matrix.isActive).map((matrix) => (
                  <MenuItem key={matrix._id} value={matrix._id}>
                    {matrix.name} ({matrix.assignments?.length || 0} duties)
                  </MenuItem>
                ))}
              </Select>
              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.75 }}>
                These assignments will be copied to every date between the roster start and end dates. You can edit individual dates after creation.
              </Typography>
            </FormControl>
          )}

          {!editingRoster && selectedMatrixTemplate && (
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: "#F8FAFC" }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
                <Box>
                  <Typography variant="subtitle2" fontWeight={800}>{selectedMatrixTemplate.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {selectedMatrixTemplate.rosterTemplateName} · {selectedMatrixTemplate.columns?.length || 0} shifts · {selectedMatrixTemplate.dutyAreas?.length || 0} duty areas · {selectedMatrixTemplate.assignments?.length || 0} assigned duties
                  </Typography>
                </Box>
                <Button size="small" onClick={() => handleSelectMatrixForRoster("")}>Clear</Button>
              </Stack>
            </Paper>
          )}

          {/* Configurable Shift Columns */}
          {!rosterForm.matrixTemplateId && <>
          <Box>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              mb={1}
            >
              <Typography variant="subtitle1" fontWeight="bold">
                Configurable Shift Columns
              </Typography>
              <Button
                size="small"
                startIcon={<AddRounded />}
                onClick={() =>
                  setRosterForm((p) => ({
                    ...p,
                    columns: [
                      ...p.columns,
                      {
                        id: createRosterItemId("col"),
                        title: `SHIFT ${p.columns.length + 1}`,
                        startTime: "08:00",
                        endTime: "16:00",
                        order: p.columns.length + 1,
                      },
                    ],
                  }))
                }
              >
                Add Shift
              </Button>
            </Stack>
            <Stack spacing={1.5}>
              {rosterForm.columns.map((col, idx) => (
                <Paper key={col.id} variant="outlined" sx={{ p: 1.5 }}>
                  <Grid container spacing={2} alignItems="center">
                    <Grid xs={12} sm={4}>
                      <AppInput
                        label="Shift Title"
                        size="small"
                        fullWidth
                        value={col.title}
                        onChange={(e) => {
                          const cols = [...rosterForm.columns];
                          cols[idx].title = e.target.value;
                          setRosterForm((p) => ({ ...p, columns: cols }));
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
                          cols[idx].startTime = e.target.value;
                          setRosterForm((p) => ({ ...p, columns: cols }));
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
                          cols[idx].endTime = e.target.value;
                          setRosterForm((p) => ({ ...p, columns: cols }));
                        }}
                      />
                    </Grid>
                    <Grid xs={2} sm={2} align="right">
                      <IconButton
                        color="error"
                        size="small"
                        disabled={rosterForm.columns.length <= 1}
                        onClick={() =>
                          setRosterForm((p) => ({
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

          {/* Configurable Duty Area Rows */}
          <Box>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              mb={1}
            >
              <Typography variant="subtitle1" fontWeight="bold">
                Duty Area Rows
              </Typography>
              <Button
                size="small"
                startIcon={<AddRounded />}
                onClick={() =>
                  setRosterForm((p) => ({
                    ...p,
                    dutyAreas: [
                      ...p.dutyAreas,
                      {
                        id: createRosterItemId("da"),
                        name: `DUTY AREA ${p.dutyAreas.length + 1}`,
                        order: p.dutyAreas.length + 1,
                      },
                    ],
                  }))
                }
              >
                Add Row
              </Button>
            </Stack>
            <Stack spacing={1.5}>
              {rosterForm.dutyAreas.map((da, idx) => (
                <Paper key={da.id} variant="outlined" sx={{ p: 1.5 }}>
                  <Grid container spacing={2} alignItems="center">
                    <Grid xs={10}>
                      <AppInput
                        label="Duty Area Name"
                        size="small"
                        fullWidth
                        value={da.name}
                        onChange={(e) => {
                          const das = [...rosterForm.dutyAreas];
                          das[idx].name = e.target.value;
                          setRosterForm((p) => ({ ...p, dutyAreas: das }));
                        }}
                      />
                    </Grid>
                    <Grid xs={2} align="right">
                      <IconButton
                        color="error"
                        size="small"
                        disabled={rosterForm.dutyAreas.length <= 1}
                        onClick={() =>
                          setRosterForm((p) => ({
                            ...p,
                            dutyAreas: p.dutyAreas.filter(
                              (d) => d.id !== da.id,
                            ),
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
          </>}
        </Stack>
      </Modal>

      {/* ─── MODAL: CREATE / EDIT ASSIGNED MATRIX TEMPLATE ─── */}
      <Modal
        open={matrixModalOpen}
        onClose={() => setMatrixModalOpen(false)}
        title={editingMatrixTemplate ? "Edit Assigned Matrix Template" : "Create Assigned Matrix Template"}
        maxWidth="lg"
        actions={
          <>
            <Button variant="outlined" color="inherit" onClick={() => setMatrixModalOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleSaveMatrixTemplate} disabled={loading}>Save Matrix Template</Button>
          </>
        }
      >
        <Stack spacing={2.5} sx={{ pt: 1 }}>
          <AppInput label="Matrix Template Name" value={matrixForm.name} onChange={(e) => setMatrixForm((p) => ({ ...p, name: e.target.value }))} required fullWidth />
          <AppInput label="Description (Optional)" value={matrixForm.description} onChange={(e) => setMatrixForm((p) => ({ ...p, description: e.target.value }))} fullWidth />
          <FormControl fullWidth>
            <InputLabel>Roster Layout Template</InputLabel>
            <Select
              value={matrixForm.rosterTemplateId}
              label="Roster Layout Template"
              onChange={(e) => setMatrixForm((p) => ({ ...p, rosterTemplateId: e.target.value, assignments: [] }))}
            >
              {templates.filter((item) => item.isActive).map((item) => (
                <MenuItem key={item._id} value={item._id}>{item.name} ({item.columns?.length || 0} shifts, {item.dutyAreas?.length || 0} duty areas)</MenuItem>
              ))}
            </Select>
          </FormControl>
          {!templates.some((item) => item.isActive) && <Alert severity="warning">Create and activate a roster layout template before creating a matrix template.</Alert>}
          <Alert severity="info">This assigned matrix has no expiration dates. Its duties are copied to every date in the roster range you enter when creating a roster. You can change individual dates in the roster matrix afterward.</Alert>
          <Divider />
          <Typography variant="subtitle1" fontWeight="bold">Assigned Duties ({matrixForm.assignments.length})</Typography>
          {matrixLayout ? (
            <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 520 }}>
              <Table stickyHeader size="small" sx={{ minWidth: 760 }}>
                <TableHead><TableRow>
                  <TableCell sx={{ minWidth: 180, fontWeight: 700 }}>Duty Area</TableCell>
                  {matrixLayout.columns.map((column) => <TableCell key={column.id} sx={{ minWidth: 250, fontWeight: 700 }}>{column.title}<Typography variant="caption" display="block" color="text.secondary">{column.startTime}–{column.endTime}</Typography></TableCell>)}
                </TableRow></TableHead>
                <TableBody>
                  {matrixLayout.dutyAreas.map((area) => <TableRow key={area.id}>
                    <TableCell sx={{ fontWeight: 700 }}>{area.name}</TableCell>
                    {matrixLayout.columns.map((column) => {
                      const cellAssignments = matrixForm.assignments.filter((item) => item.dutyAreaId === area.id && item.columnId === column.id);
                      return <TableCell key={column.id} sx={{ verticalAlign: "top" }}>
                        <Stack spacing={1}>
                          {cellAssignments.map((assignment) => (
                            <Stack key={assignment.rowKey} direction="row" spacing={0.5} alignItems="center">
                              <Box sx={{ flex: 1, minWidth: 0 }}>
                                <RosterEmployeeDropdown
                                  value={assignment.employeeId}
                                  selectedEmployee={assignment.selectedEmployee}
                                  onChange={(employeeId, employeeObj) => setMatrixForm((p) => ({
                                    ...p,
                                    assignments: p.assignments.map((item) => item.rowKey === assignment.rowKey ? { ...item, employeeId, selectedEmployee: employeeObj || null } : item),
                                  }))}
                                  disabled={loading}
                                  required
                                />
                              </Box>
                              <IconButton size="small" color="error" aria-label="Remove assignment" onClick={() => setMatrixForm((p) => ({ ...p, assignments: p.assignments.filter((item) => item.rowKey !== assignment.rowKey) }))}><CloseRounded fontSize="small" /></IconButton>
                            </Stack>
                          ))}
                          <Button size="small" startIcon={<AddRounded />} onClick={() => setMatrixForm((p) => ({
                            ...p,
                            assignments: [...p.assignments, {
                              rowKey: createRosterItemId(`cell-${area.id}-${column.id}`),
                              employeeId: "",
                              selectedEmployee: null,
                              columnId: column.id,
                              dutyAreaId: area.id,
                              notes: "",
                            }],
                          }))}>Add Employee</Button>
                        </Stack>
                      </TableCell>;
                    })}
                  </TableRow>)}
                </TableBody>
              </Table>
            </TableContainer>
          ) : <Alert severity="warning">Select a roster layout template to load its duty matrix.</Alert>}
        </Stack>
      </Modal>

      {/* ─── MODAL 2: CREATE / EDIT ROSTER LAYOUT TEMPLATE ─── */}
      <Modal
        open={templateModalOpen}
        onClose={() => setTemplateModalOpen(false)}
        title={
          editingTemplate ? "Edit Roster Template" : "Create Roster Template"
        }
        maxWidth="md"
        actions={
          <>
            <Button
              onClick={() => setTemplateModalOpen(false)}
              variant="outlined"
              color="inherit"
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleSaveTemplate}
              disabled={loading}
            >
              {editingTemplate ? "Save Layout Template" : "Create Layout Template"}
            </Button>
          </>
        }
      >
        <Stack spacing={3} sx={{ pt: 1 }}>
          <AppInput
            label="Template Name"
            value={templateForm.name}
            onChange={(e) =>
              setTemplateForm((p) => ({ ...p, name: e.target.value }))
            }
            placeholder="e.g. ICU 3 Shift Template"
            fullWidth
            required
          />

          <AppInput
            label="Description (Optional)"
            value={templateForm.description}
            onChange={(e) =>
              setTemplateForm((p) => ({ ...p, description: e.target.value }))
            }
            placeholder="e.g. Standard 3-shift pattern for Intensive Care Unit"
            fullWidth
          />

          {/* Shift Columns Config */}
          <Box>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              mb={1}
            >
              <Typography variant="subtitle1" fontWeight="bold">
                Template Shift Columns
              </Typography>
              <Button
                size="small"
                startIcon={<AddRounded />}
                onClick={() =>
                  setTemplateForm((p) => ({
                    ...p,
                    columns: [
                      ...p.columns,
                      {
                        id: createRosterItemId("col"),
                        title: `SHIFT ${p.columns.length + 1}`,
                        startTime: "08:00",
                        endTime: "16:00",
                        order: p.columns.length + 1,
                      },
                    ],
                  }))
                }
              >
                Add Shift
              </Button>
            </Stack>
            <Stack spacing={1.5}>
              {templateForm.columns.map((col, idx) => (
                <Paper key={col.id} variant="outlined" sx={{ p: 1.5 }}>
                  <Grid container spacing={2} alignItems="center">
                    <Grid xs={12} sm={4}>
                      <AppInput
                        label="Shift Title"
                        size="small"
                        fullWidth
                        value={col.title}
                        onChange={(e) => {
                          const cols = [...templateForm.columns];
                          cols[idx].title = e.target.value;
                          setTemplateForm((p) => ({ ...p, columns: cols }));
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
                          cols[idx].startTime = e.target.value;
                          setTemplateForm((p) => ({ ...p, columns: cols }));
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
                          cols[idx].endTime = e.target.value;
                          setTemplateForm((p) => ({ ...p, columns: cols }));
                        }}
                      />
                    </Grid>
                    <Grid xs={2} sm={2} align="right">
                      <IconButton
                        color="error"
                        size="small"
                        disabled={templateForm.columns.length <= 1}
                        onClick={() =>
                          setTemplateForm((p) => ({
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

          {/* Duty Areas Config */}
          <Box>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              mb={1}
            >
              <Typography variant="subtitle1" fontWeight="bold">
                Template Duty Areas
              </Typography>
              <Button
                size="small"
                startIcon={<AddRounded />}
                onClick={() =>
                  setTemplateForm((p) => ({
                    ...p,
                    dutyAreas: [
                      ...p.dutyAreas,
                      {
                        id: createRosterItemId("da"),
                        name: `DUTY AREA ${p.dutyAreas.length + 1}`,
                        order: p.dutyAreas.length + 1,
                      },
                    ],
                  }))
                }
              >
                Add Duty Area
              </Button>
            </Stack>
            <Stack spacing={1.5}>
              {templateForm.dutyAreas.map((da, idx) => (
                <Paper key={da.id} variant="outlined" sx={{ p: 1.5 }}>
                  <Grid container spacing={2} alignItems="center">
                    <Grid xs={10}>
                      <AppInput
                        label="Duty Area Name"
                        size="small"
                        fullWidth
                        value={da.name}
                        onChange={(e) => {
                          const das = [...templateForm.dutyAreas];
                          das[idx].name = e.target.value;
                          setTemplateForm((p) => ({ ...p, dutyAreas: das }));
                        }}
                      />
                    </Grid>
                    <Grid xs={2} align="right">
                      <IconButton
                        color="error"
                        size="small"
                        disabled={templateForm.dutyAreas.length <= 1}
                        onClick={() =>
                          setTemplateForm((p) => ({
                            ...p,
                            dutyAreas: p.dutyAreas.filter(
                              (d) => d.id !== da.id,
                            ),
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

      {/* ─── MODAL 3: ASSIGN STAFF (SINGLE OR RANGE) ─── */}
      <Modal
        open={assignmentModalOpen}
        onClose={() => setAssignmentModalOpen(false)}
        title={`Assign Staff to ${assignmentTarget.dutyArea}`}
        maxWidth="sm"
        actions={
          <>
            <Button
              onClick={() => setAssignmentModalOpen(false)}
              variant="outlined"
              color="inherit"
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={() => handleSaveAssignment(false)}
              disabled={
                loading ||
                (assignmentMode === "range" &&
                  !assignmentTarget.editingAssignment &&
                  selectedShiftColumnIds.length === 0)
              }
            >
              {assignmentMode === "range" && !assignmentTarget.editingAssignment
                ? `Apply Bulk Duty (${totalAssignmentsCount})`
                : "Assign Staff"}
            </Button>
          </>
        }
      >
        <Stack spacing={2.5} sx={{ pt: 1 }}>
          {!assignmentTarget.editingAssignment && (
            <Tabs
              value={assignmentMode}
              onChange={(e, val) => setAssignmentMode(val)}
              variant="fullWidth"
              sx={rosterTabsSx}
            >
              <Tab label="Apply Date Range (Auto-Assign)" value="range" />
              <Tab label="Single Date Only" value="single" />
            </Tabs>
          )}

          <RosterEmployeeDropdown
            value={assignmentForm.employeeId}
            onChange={(employeeId, employeeObj) => {
              setAssignmentForm((p) => ({ ...p, employeeId }));
              if (employeeObj) {
                setSelectedEmployee(employeeObj);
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
                p: 1.5,
                borderRadius: "10px",
                bgcolor: "#F8FAFC",
                borderColor: "#E2E8F0",
                display: "flex",
                alignItems: "center",
                gap: 1.5,
              }}
            >
              <InitialsAvatar
                name={`${selectedEmployeeInfo.firstName || ""} ${selectedEmployeeInfo.lastName || ""}`}
                src={selectedEmployeeInfo.avatarUrl}
                size={38}
                sx={{ bgcolor: colors.primary }}
              />
              <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    {selectedEmployeeInfo.firstName}{" "}
                    {selectedEmployeeInfo.lastName}
                  </Typography>
                  <Chip
                    label={selectedEmployeeInfo.employeeId || "Staff"}
                    size="small"
                    sx={{
                      fontSize: "0.68rem",
                      height: 20,
                      fontWeight: 600,
                      bgcolor: "#E2E8F0",
                    }}
                  />
                  {selectedEmployeeInfo.gender && (
                    <Chip
                      label={selectedEmployeeInfo.gender.toUpperCase()}
                      size="small"
                      variant="outlined"
                      sx={{
                        fontSize: "0.62rem",
                        height: 20,
                        borderColor: "#CBD5E1",
                      }}
                    />
                  )}
                </Stack>
                <Stack
                  direction="row"
                  spacing={1.5}
                  alignItems="center"
                  sx={{ mt: 0.3 }}
                >
                  <Typography variant="caption" color="text.secondary">
                    Position:{" "}
                    <strong>
                      {selectedEmployeeInfo.positionId?.name || "Staff"}
                    </strong>
                  </Typography>
                  {selectedEmployeeInfo.phone && (
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <PhoneOutlined
                        sx={{ fontSize: 13, color: "text.secondary" }}
                      />
                      <Typography variant="caption" color="text.secondary">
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
                borderRadius: "10px",
                bgcolor: "#F0FDF4",
                borderColor: "#86EFAC",
              }}
            >
              <Stack spacing={1}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <ScheduleRounded sx={{ fontSize: 18, color: "success.main" }} />
                  <Typography variant="caption" sx={{ fontWeight: 700, color: "success.dark" }}>
                    Already assigned on {assignmentForm.date || activeRosterDate} ({selectedEmpExistingShifts.length} shift{selectedEmpExistingShifts.length > 1 ? "s" : ""}):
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
                      sx={{ fontWeight: 600, fontSize: "0.72rem", bgcolor: "#FFFFFF" }}
                    />
                  ))}
                </Stack>
                <Typography variant="caption" sx={{ color: "text.secondary", fontSize: "0.7rem" }}>
                  Multi-shift assignment supported. Non-overlapping shifts can be assigned; overlapping times will be rejected.
                </Typography>
              </Stack>
            </Paper>
          )}

          {assignmentMode === "range" &&
            !assignmentTarget.editingAssignment && (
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
                      sx={{
                        fontWeight: 600,
                        color: "text.secondary",
                        letterSpacing: 0.1,
                      }}
                    >
                      Date Range
                    </Typography>
                    {activeRoster?.startDate && activeRoster?.endDate && (
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => {
                          setRangeForm({
                            startDate: getTodayDateStr(activeRoster.startDate),
                            endDate: getTodayDateStr(activeRoster.endDate),
                          });
                        }}
                        sx={{
                          fontSize: "0.72rem",
                          py: 0.2,
                          px: 1,
                          textTransform: "none",
                        }}
                      >
                        Select Entire Roster ({getTodayDateStr(activeRoster.startDate)} – {getTodayDateStr(activeRoster.endDate)})
                      </Button>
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
                          setRangeForm((p) => ({ ...p, startDate: e.target.value }))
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
                          setRangeForm((p) => ({ ...p, endDate: e.target.value }))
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
                      color: "text.secondary",
                      letterSpacing: 0.1,
                      display: "block",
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
                          color={isSelected ? "primary" : "default"}
                          variant={isSelected ? "filled" : "outlined"}
                          onClick={() => {
                            setSelectedShiftColumnIds((prev) =>
                              prev.includes(colId)
                                ? prev.filter((id) => id !== colId)
                                : [...prev, colId]
                            );
                          }}
                          sx={{
                            fontWeight: isSelected ? 700 : 500,
                            fontSize: "0.78rem",
                            py: 0.5,
                          }}
                        />
                      );
                    })}
                  </Stack>
                  {selectedShiftColumnIds.length === 0 && (
                    <Typography
                      variant="caption"
                      color="error.main"
                      sx={{ mt: 0.5, display: "block" }}
                    >
                      Please select at least one shift column.
                    </Typography>
                  )}
                </Box>

                <Paper
                  variant="outlined"
                  sx={{
                    p: 1.75,
                    borderRadius: "10px",
                    bgcolor: "#F8FAFC",
                    borderColor: "#CBD5E1",
                  }}
                >
                  <Stack spacing={1}>
                    <Stack
                      direction="row"
                      alignItems="center"
                      justifyContent="space-between"
                    >
                      <Typography
                        variant="subtitle2"
                        sx={{ fontWeight: 700, color: "text.primary" }}
                      >
                        Bulk Multi-Shift Assignment Live Preview
                      </Typography>
                      <Chip
                        label={`${totalAssignmentsCount} Duty Slot${totalAssignmentsCount !== 1 ? "s" : ""}`}
                        color={totalAssignmentsCount > 0 ? "primary" : "default"}
                        size="small"
                        sx={{ fontWeight: 700 }}
                      />
                    </Stack>
                    <Divider />
                    <Grid container spacing={1}>
                      <Grid xs={6}>
                        <Typography variant="caption" color="text.secondary">
                          Staff:
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {selectedEmployeeInfo
                            ? `${selectedEmployeeInfo.firstName} ${selectedEmployeeInfo.lastName}`
                            : "Select staff above"}
                        </Typography>
                      </Grid>
                      <Grid xs={6}>
                        <Typography variant="caption" color="text.secondary">
                          Duty Area:
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {assignmentForm.dutyArea ||
                            assignmentTarget.dutyArea ||
                            "Default Area"}
                        </Typography>
                      </Grid>
                      <Grid xs={6}>
                        <Typography variant="caption" color="text.secondary">
                          Date Span:
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {rangeForm.startDate && rangeForm.endDate
                            ? `${rangeForm.startDate} to ${rangeForm.endDate} (${selectedDaysCount} day${selectedDaysCount !== 1 ? "s" : ""})`
                            : "—"}
                        </Typography>
                      </Grid>
                      <Grid xs={6}>
                        <Typography variant="caption" color="text.secondary">
                          Selected Shifts:
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {selectedShiftColumnIds.length > 0
                            ? (activeRoster?.columns || [])
                                .filter((c) =>
                                  selectedShiftColumnIds.includes(c.id || c._id),
                                )
                                .map((c) => c.title)
                                .join(", ")
                            : "None"}
                        </Typography>
                      </Grid>
                    </Grid>
                    <Typography
                      variant="caption"
                      sx={{
                        color: "text.secondary",
                        fontSize: "0.72rem",
                        fontStyle: "italic",
                        mt: 0.5,
                      }}
                    >
                      Strict All-or-Nothing check: Employment-date issues, duplicate assignments, or overlapping shifts reject the entire batch (0 assignments saved).
                    </Typography>
                  </Stack>
                </Paper>
              </Stack>
            )}

          {/* Show Custom Shift Times only for Single Date mode or when editing */}
          {(assignmentMode === "single" || assignmentTarget.editingAssignment) && (
            <Grid container spacing={2}>
              <Grid xs={6}>
                <AppInput
                  label="Start Time"
                  type="time"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  value={assignmentForm.startTime}
                  onChange={(e) =>
                    setAssignmentForm((p) => ({
                      ...p,
                      startTime: e.target.value,
                    }))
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
                    setAssignmentForm((p) => ({ ...p, endTime: e.target.value }))
                  }
                />
              </Grid>
            </Grid>
          )}

          <AppInput
            label="Notes (Optional)"
            value={assignmentForm.notes}
            onChange={(e) =>
              setAssignmentForm((p) => ({ ...p, notes: e.target.value }))
            }
            fullWidth
          />
        </Stack>
      </Modal>

      {/* CONFLICT CONFIRMATION MODAL FOR RANGE ASSIGNMENT */}
      <Dialog
        open={conflictPrompt.open}
        onClose={() =>
          setConflictPrompt({
            open: false,
            message: "",
            existingAssignments: [],
          })
        }
        slotProps={{
          backdrop: {
            onClick: () =>
              setConflictPrompt({
                open: false,
                message: "",
                existingAssignments: [],
              }),
          },
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            setConflictPrompt({
              open: false,
              message: "",
              existingAssignments: [],
            });
          }
        }}
      >
        <DialogTitle
          sx={{
            fontWeight: 700,
            color: "error.main",
            display: "flex",
            alignItems: "center",
            gap: 1,
          }}
        >
          <WarningAmberRounded color="error" /> Existing Assignment Conflict
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" mb={2}>
            {conflictPrompt.message}
          </Typography>
          <Paper
            variant="outlined"
            sx={{ p: 2, maxH: 180, overflowY: "auto", bgcolor: "#FEF2F2" }}
          >
            <Typography
              variant="subtitle2"
              fontWeight={700}
              color="error"
              gutterBottom
            >
              Conflicting Dates:
            </Typography>
            {conflictPrompt.existingAssignments?.map((item, i) => (
              <Typography
                key={i}
                variant="caption"
                sx={{ display: "block", color: "#991B1B", fontWeight: 600 }}
              >
                • {item.date ? getTodayDateStr(item.date) : item}:{" "}
                {item.shiftTitle || "Assigned"} in{" "}
                {item.dutyArea || "Duty Area"}
              </Typography>
            ))}
          </Paper>
          <Typography variant="body2" color="text.secondary" mt={2}>
            Choose whether to keep existing assignments or overwrite all
            conflicting dates with the new shift assignment.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() =>
              setConflictPrompt({
                open: false,
                message: "",
                existingAssignments: [],
              })
            }
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="warning"
            onClick={() => handleSaveAssignment(true)}
          >
            Overwrite Existing
          </Button>
        </DialogActions>
      </Dialog>

      {/* ─── MODAL 4: SHARE ROSTER FOR REVIEW ─── */}
      <Modal
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        title="Share Roster for Review"
        maxWidth="sm"
        actions={
          <>
            <Button
              onClick={() => setShareModalOpen(false)}
              variant="outlined"
              color="inherit"
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleSaveShareReview}
              disabled={loading}
            >
              Share with Selected ({selectedReviewerIds.length})
            </Button>
          </>
        }
      >
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Select active employees who have permission to create or modify rosters.
          </Typography>

          <AppInput
            size="small"
            placeholder="Search employee..."
            value={reviewerSearch}
            onChange={(e) => setReviewerSearch(e.target.value)}
            startIcon={SearchRounded}
          />

          <Paper variant="outlined" sx={{ maxHeight: 260, overflowY: "auto" }}>
            <List size="small">
              {filteredReviewerEmployees.length === 0 && (
                <ListItem>
                  <ListItemText
                    primary="No roster managers found"
                    secondary="Only active employees with roster management access can be selected."
                  />
                </ListItem>
              )}
              {filteredReviewerEmployees.map((emp) => {
                const uId = String(emp.userId._id);
                const isChecked = selectedReviewerIds.includes(uId);

                return (
                  <ListItem
                    key={emp._id}
                    button
                    onClick={() => {
                      setSelectedReviewerIds((prev) =>
                        prev.includes(uId)
                          ? prev.filter((id) => id !== uId)
                          : [...prev, uId],
                      );
                    }}
                  >
                    <Checkbox
                      checked={isChecked}
                      edge="start"
                      tabIndex={-1}
                      disableRipple
                    />
                    <ListItemText
                      primary={`${emp.firstName} ${emp.lastName}`}
                      secondary={`${emp.employeeId || "Staff"} • ${emp.positionId?.name || "Position"}`}
                    />
                  </ListItem>
                );
              })}
            </List>
          </Paper>
        </Stack>
      </Modal>

      {/* ─── MODAL 5: REVIEW FEEDBACK COMMENTS ─── */}
      <Modal
        open={feedbackModalOpen}
        onClose={() => setFeedbackModalOpen(false)}
        title="Roster Review Feedback Comments"
        maxWidth="sm"
        actions={
          <>
            <Button
              onClick={() => setFeedbackModalOpen(false)}
              variant="outlined"
              color="inherit"
            >
              Close
            </Button>
            <Button
              variant="contained"
              onClick={handleAddComment}
              disabled={!newCommentText.trim()}
            >
              Post Comment
            </Button>
          </>
        }
      >
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Box sx={{ maxHeight: 260, overflowY: "auto" }}>
            {activeRoster?.comments?.length === 0 ? (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ fontStyle: "italic", py: 2, textAlign: "center" }}
              >
                No feedback comments yet.
              </Typography>
            ) : (
              <Stack spacing={1.5}>
                {activeRoster?.comments?.map((c) => (
                  <Paper
                    key={c._id}
                    variant="outlined"
                    sx={{ p: 1.5, bgcolor: c.resolved ? "#F0FDF4" : "#F8FAFC" }}
                  >
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="flex-start"
                    >
                      <Box>
                        <Typography variant="subtitle2" fontWeight="bold">
                          {c.userId?.name || "Reviewer"}
                        </Typography>
                        <Typography variant="body2">{c.comment}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(c.createdAt).toLocaleString()}
                        </Typography>
                      </Box>
                      {canManage && !c.resolved && (
                        <Button
                          size="small"
                          startIcon={<CheckRounded />}
                          onClick={() => handleResolveComment(c._id)}
                        >
                          Resolve
                        </Button>
                      )}
                      {c.resolved && (
                        <Chip
                          label="Resolved"
                          size="small"
                          color="success"
                          sx={{ height: 20 }}
                        />
                      )}
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            )}
          </Box>

          <Divider />

          <Typography variant="subtitle2" fontWeight="bold">
            Add Review Feedback:
          </Typography>
          <AppInput
            placeholder="e.g. Please change Nurse A from NICU morning to PICU morning on 15 Sep."
            value={newCommentText}
            onChange={(e) => setNewCommentText(e.target.value)}
            multiline
            rows={2}
            fullWidth
          />
        </Stack>
      </Modal>

      {/* Confirmation Dialog for Editing Published Roster */}
      <ConfirmDialog
        open={publishEditConfirm.open}
        title="Update Published Roster?"
        description="This roster is already published. Any modifications to shift assignments will be visible to employees immediately."
        confirmText="Update Roster"
        onConfirm={() => {
          const act = publishEditConfirm.pendingAction;
          setPublishEditConfirm({ open: false, pendingAction: null });
          if (act) act();
        }}
        onClose={() =>
          setPublishEditConfirm({ open: false, pendingAction: null })
        }
      />

      {/* Global Delete Confirmation */}
      <ConfirmDialog
        open={deleteConfirm.open}
        title={deleteConfirm.title || "Confirm Delete"}
        description={deleteConfirm.description || "This action cannot be undone."}
        confirmText="Delete"
        cancelText="Cancel"
        danger={true}
        onConfirm={handleConfirmDelete}
        onClose={() =>
          setDeleteConfirm({
            open: false,
            type: "",
            id: "",
            title: "",
            description: "",
          })
        }
      />

      {/* Duty Removal Confirmation Modal */}
      <Dialog
        open={removeDutyModal.open}
        onClose={() => setRemoveDutyModal((prev) => ({ ...prev, open: false }))}
        maxWidth="xs"
        fullWidth
        slotProps={{
          backdrop: {
            onClick: () =>
              setRemoveDutyModal((prev) => ({ ...prev, open: false })),
          },
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            setRemoveDutyModal((prev) => ({ ...prev, open: false }));
          }
        }}
        PaperProps={{
          sx: { borderRadius: "16px", p: 1 },
        }}
      >
        <DialogTitle
          sx={{ fontWeight: 700, color: "#0F172A", fontSize: "1.1rem", pb: 1 }}
        >
          Remove Duty
        </DialogTitle>
        <DialogContent>
          {removeDutyModal.assignment && (
            <Stack spacing={2} sx={{ mt: 1 }}>
              <Box
                sx={{
                  backgroundColor: "#F8FAFC",
                  border: "1px solid #E2E8F0",
                  borderRadius: "10px",
                  p: 2,
                }}
              >
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 700, color: "#0F172A" }}
                >
                  {removeDutyModal.assignment.employeeId?.name ||
                    removeDutyModal.assignment.employeeName ||
                    "Employee"}
                </Typography>
                <Typography variant="body2" sx={{ color: "#475569", mt: 0.5 }}>
                  <strong>Duty:</strong> {removeDutyModal.assignment.shiftTitle}{" "}
                  → {removeDutyModal.assignment.dutyArea}
                </Typography>
                <Typography variant="body2" sx={{ color: "#475569", mt: 0.25 }}>
                  <strong>Date:</strong>{" "}
                  {removeDutyModal.assignment.date
                    ? new Date(
                        removeDutyModal.assignment.date,
                      ).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })
                    : "—"}
                </Typography>
              </Box>

              <Typography
                variant="body2"
                sx={{ fontWeight: 600, color: "#1E293B" }}
              >
                How would you like to remove this duty?
              </Typography>

              <RadioGroup
                value={removeDutyModal.scope}
                onChange={(e) =>
                  setRemoveDutyModal((prev) => ({
                    ...prev,
                    scope: e.target.value,
                  }))
                }
              >
                <FormControlLabel
                  value="THIS_DATE"
                  control={<Radio size="small" color="primary" />}
                  label={
                    <Typography
                      variant="body2"
                      sx={{ fontWeight: 500, color: "#0F172A" }}
                    >
                      This date only
                    </Typography>
                  }
                />
                <FormControlLabel
                  value="ALL_APPLICABLE_DATES"
                  control={<Radio size="small" color="primary" />}
                  label={
                    <Typography
                      variant="body2"
                      sx={{ fontWeight: 500, color: "#0F172A" }}
                    >
                      This duty for all applicable dates
                    </Typography>
                  }
                />
              </RadioGroup>
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, pt: 1 }}>
          <Button
            variant="outlined"
            onClick={() =>
              setRemoveDutyModal((prev) => ({ ...prev, open: false }))
            }
            sx={{ textTransform: "none", borderRadius: "8px", fontWeight: 600 }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmRemoveDuty}
            sx={{
              textTransform: "none",
              borderRadius: "8px",
              fontWeight: 700,
              px: 2.5,
            }}
          >
            Remove Duty
          </Button>
        </DialogActions>
      </Dialog>
      </Box>
    </AppLayout>
  );
}
