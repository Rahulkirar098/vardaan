import { API_ENDPOINTS, apiClient, normalizeApiError } from '../provider';
import type {
  AddBulkRangeAssignmentPayload,
  AddRosterAssignmentPayload,
  CreateMatrixTemplatePayload,
  CreateRosterPayload,
  CreateRosterTemplatePayload,
  DuplicateRosterPayload,
  MatrixTemplateDetailResponse,
  MatrixTemplateListResponse,
  MyRosterResponse,
  MyRosterTab,
  RemovalScope,
  RosterActionMessageResponse,
  RosterDetailResponse,
  RosterListResponse,
  RosterMutationResponse,
  RosterTemplateDetailResponse,
  RosterTemplateListResponse,
  UpdateMatrixTemplatePayload,
  UpdateRosterAssignmentPayload,
  UpdateRosterPayload,
  UpdateRosterTemplatePayload,
} from './roster.types';

export async function getMyRoster(
  tab: MyRosterTab = 'current',
): Promise<MyRosterResponse> {
  try {
    const response = await apiClient.get<MyRosterResponse>(
      API_ENDPOINTS.hrms.roster.myRoster,
      { params: { tab } },
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getRosters(
  params?: Record<string, unknown>,
): Promise<RosterListResponse> {
  try {
    const response = await apiClient.get<RosterListResponse>(
      API_ENDPOINTS.hrms.roster.base,
      { params },
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getRoster(id: string): Promise<RosterDetailResponse> {
  try {
    const response = await apiClient.get<RosterDetailResponse>(
      API_ENDPOINTS.hrms.roster.byId(id),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getRosterHistory(
  params?: Record<string, unknown>,
): Promise<RosterListResponse> {
  try {
    const response = await apiClient.get<RosterListResponse>(
      API_ENDPOINTS.hrms.roster.history,
      { params },
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function createRoster(
  payload: CreateRosterPayload,
): Promise<RosterDetailResponse> {
  try {
    const response = await apiClient.post<RosterDetailResponse>(
      API_ENDPOINTS.hrms.roster.base,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function duplicateRoster(
  id: string,
  payload: DuplicateRosterPayload,
): Promise<RosterDetailResponse> {
  try {
    const response = await apiClient.post<RosterDetailResponse>(
      API_ENDPOINTS.hrms.roster.duplicate(id),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateRoster(
  id: string,
  payload: UpdateRosterPayload,
): Promise<RosterDetailResponse> {
  try {
    const response = await apiClient.put<RosterDetailResponse>(
      API_ENDPOINTS.hrms.roster.byId(id),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function deleteRoster(
  id: string,
): Promise<RosterActionMessageResponse> {
  try {
    const response = await apiClient.delete<RosterActionMessageResponse>(
      API_ENDPOINTS.hrms.roster.byId(id),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function publishRoster(
  id: string,
): Promise<RosterDetailResponse> {
  try {
    const response = await apiClient.post<RosterDetailResponse>(
      API_ENDPOINTS.hrms.roster.publish(id),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function shareRosterForReview(
  id: string,
  userIds: string[],
): Promise<RosterMutationResponse> {
  try {
    const response = await apiClient.post<RosterMutationResponse>(
      API_ENDPOINTS.hrms.roster.share(id),
      { userIds },
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function addReviewComment(
  id: string,
  comment: string,
): Promise<RosterMutationResponse> {
  try {
    const response = await apiClient.post<RosterMutationResponse>(
      API_ENDPOINTS.hrms.roster.comments(id),
      { comment },
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function resolveReviewComment(
  id: string,
  commentId: string,
): Promise<RosterMutationResponse> {
  try {
    const response = await apiClient.patch<RosterMutationResponse>(
      API_ENDPOINTS.hrms.roster.resolveComment(id, commentId),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function addAssignment(
  rosterId: string,
  payload: AddRosterAssignmentPayload,
): Promise<RosterMutationResponse> {
  try {
    const response = await apiClient.post<RosterMutationResponse>(
      API_ENDPOINTS.hrms.roster.assignments(rosterId),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function addBulkRangeAssignment(
  rosterId: string,
  payload: AddBulkRangeAssignmentPayload,
): Promise<RosterMutationResponse> {
  try {
    const response = await apiClient.post<RosterMutationResponse>(
      API_ENDPOINTS.hrms.roster.bulkRangeAssignments(rosterId),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateAssignment(
  rosterId: string,
  assignmentId: string,
  payload: UpdateRosterAssignmentPayload,
): Promise<RosterMutationResponse> {
  try {
    const response = await apiClient.put<RosterMutationResponse>(
      API_ENDPOINTS.hrms.roster.assignmentById(rosterId, assignmentId),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function removeAssignment(
  rosterId: string,
  assignmentId: string,
  scope: RemovalScope = 'THIS_DATE',
): Promise<RosterActionMessageResponse> {
  try {
    const response = await apiClient.delete<RosterActionMessageResponse>(
      API_ENDPOINTS.hrms.roster.assignmentById(rosterId, assignmentId),
      { params: { scope } },
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getTemplates(
  params?: Record<string, unknown>,
): Promise<RosterTemplateListResponse> {
  try {
    const response = await apiClient.get<RosterTemplateListResponse>(
      API_ENDPOINTS.hrms.roster.templates,
      { params },
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getTemplate(
  id: string,
): Promise<RosterTemplateDetailResponse> {
  try {
    const response = await apiClient.get<RosterTemplateDetailResponse>(
      API_ENDPOINTS.hrms.roster.templateById(id),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function createTemplate(
  payload: CreateRosterTemplatePayload,
): Promise<RosterTemplateDetailResponse> {
  try {
    const response = await apiClient.post<RosterTemplateDetailResponse>(
      API_ENDPOINTS.hrms.roster.templates,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateTemplate(
  id: string,
  payload: UpdateRosterTemplatePayload,
): Promise<RosterTemplateDetailResponse> {
  try {
    const response = await apiClient.put<RosterTemplateDetailResponse>(
      API_ENDPOINTS.hrms.roster.templateById(id),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function duplicateTemplate(
  id: string,
): Promise<RosterTemplateDetailResponse> {
  try {
    const response = await apiClient.post<RosterTemplateDetailResponse>(
      API_ENDPOINTS.hrms.roster.duplicateTemplate(id),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function deactivateTemplate(
  id: string,
): Promise<RosterTemplateDetailResponse> {
  try {
    const response = await apiClient.patch<RosterTemplateDetailResponse>(
      API_ENDPOINTS.hrms.roster.deactivateTemplate(id),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function deleteTemplate(
  id: string,
): Promise<RosterActionMessageResponse> {
  try {
    const response = await apiClient.delete<RosterActionMessageResponse>(
      API_ENDPOINTS.hrms.roster.templateById(id),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getMatrixTemplates(
  params?: Record<string, unknown>,
): Promise<MatrixTemplateListResponse> {
  try {
    const response = await apiClient.get<MatrixTemplateListResponse>(
      API_ENDPOINTS.hrms.roster.matrixTemplates,
      { params },
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function createMatrixTemplate(
  payload: CreateMatrixTemplatePayload,
): Promise<MatrixTemplateDetailResponse> {
  try {
    const response = await apiClient.post<MatrixTemplateDetailResponse>(
      API_ENDPOINTS.hrms.roster.matrixTemplates,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateMatrixTemplate(
  id: string,
  payload: UpdateMatrixTemplatePayload,
): Promise<MatrixTemplateDetailResponse> {
  try {
    const response = await apiClient.put<MatrixTemplateDetailResponse>(
      API_ENDPOINTS.hrms.roster.matrixTemplateById(id),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function deleteMatrixTemplate(
  id: string,
): Promise<RosterActionMessageResponse> {
  try {
    const response = await apiClient.delete<RosterActionMessageResponse>(
      API_ENDPOINTS.hrms.roster.matrixTemplateById(id),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export const rosterService = {
  getMyRoster,
  getRosters,
  getRoster,
  getRosterHistory,
  createRoster,
  duplicateRoster,
  updateRoster,
  deleteRoster,
  publishRoster,
  shareRosterForReview,
  addReviewComment,
  resolveReviewComment,
  addAssignment,
  addBulkRangeAssignment,
  updateAssignment,
  removeAssignment,
  getTemplates,
  getTemplate,
  createTemplate,
  updateTemplate,
  duplicateTemplate,
  deactivateTemplate,
  deleteTemplate,
  getMatrixTemplates,
  createMatrixTemplate,
  updateMatrixTemplate,
  deleteMatrixTemplate,
} as const;
