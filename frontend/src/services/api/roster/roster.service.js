import { API_ENDPOINTS, apiClient, normalizeApiError } from '../provider';

export async function getMyRoster(tabOrParams = 'current') {
  try {
    const params =
      typeof tabOrParams === 'string' ? { tab: tabOrParams } : tabOrParams;
    const response = await apiClient.get(API_ENDPOINTS.hrms.roster.myRoster, {
      params,
    });
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getRosters(params) {
  try {
    const response = await apiClient.get(API_ENDPOINTS.hrms.roster.base, {
      params,
    });
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getRoster(id) {
  try {
    const response = await apiClient.get(API_ENDPOINTS.hrms.roster.byId(id));
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getRosterHistory(params) {
  try {
    const response = await apiClient.get(API_ENDPOINTS.hrms.roster.history, {
      params,
    });
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function createRoster(payload) {
  try {
    const response = await apiClient.post(
      API_ENDPOINTS.hrms.roster.base,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function duplicateRoster(id, payload) {
  try {
    const response = await apiClient.post(
      API_ENDPOINTS.hrms.roster.duplicate(id),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateRoster(id, payload) {
  try {
    const response = await apiClient.put(
      API_ENDPOINTS.hrms.roster.byId(id),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function deleteRoster(id) {
  try {
    const response = await apiClient.delete(API_ENDPOINTS.hrms.roster.byId(id));
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function publishRoster(id) {
  try {
    const response = await apiClient.post(
      API_ENDPOINTS.hrms.roster.publish(id),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function shareRosterForReview(id, userIds) {
  try {
    const response = await apiClient.post(API_ENDPOINTS.hrms.roster.share(id), {
      userIds,
    });
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function addReviewComment(id, comment) {
  try {
    const response = await apiClient.post(
      API_ENDPOINTS.hrms.roster.comments(id),
      { comment },
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function resolveReviewComment(id, commentId) {
  try {
    const response = await apiClient.patch(
      API_ENDPOINTS.hrms.roster.resolveComment(id, commentId),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function addAssignment(rosterId, payload) {
  try {
    const response = await apiClient.post(
      API_ENDPOINTS.hrms.roster.assignments(rosterId),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function addBulkRangeAssignment(rosterId, payload) {
  try {
    const response = await apiClient.post(
      API_ENDPOINTS.hrms.roster.bulkRangeAssignments(rosterId),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateAssignment(rosterId, assignmentId, payload) {
  try {
    const response = await apiClient.put(
      API_ENDPOINTS.hrms.roster.assignmentById(rosterId, assignmentId),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function removeAssignment(
  rosterId,
  assignmentId,
  scope = 'THIS_DATE',
) {
  try {
    const response = await apiClient.delete(
      API_ENDPOINTS.hrms.roster.assignmentById(rosterId, assignmentId),
      { params: { scope } },
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getTemplates(params) {
  try {
    const response = await apiClient.get(API_ENDPOINTS.hrms.roster.templates, {
      params,
    });
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getTemplate(id) {
  try {
    const response = await apiClient.get(
      API_ENDPOINTS.hrms.roster.templateById(id),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function createTemplate(payload) {
  try {
    const response = await apiClient.post(
      API_ENDPOINTS.hrms.roster.templates,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateTemplate(id, payload) {
  try {
    const response = await apiClient.put(
      API_ENDPOINTS.hrms.roster.templateById(id),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function duplicateTemplate(id) {
  try {
    const response = await apiClient.post(
      API_ENDPOINTS.hrms.roster.duplicateTemplate(id),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function deactivateTemplate(id) {
  try {
    const response = await apiClient.patch(
      API_ENDPOINTS.hrms.roster.deactivateTemplate(id),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function deleteTemplate(id) {
  try {
    const response = await apiClient.delete(
      API_ENDPOINTS.hrms.roster.templateById(id),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getMatrixTemplates(params) {
  try {
    const response = await apiClient.get(
      API_ENDPOINTS.hrms.roster.matrixTemplates,
      { params },
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function createMatrixTemplate(payload) {
  try {
    const response = await apiClient.post(
      API_ENDPOINTS.hrms.roster.matrixTemplates,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateMatrixTemplate(id, payload) {
  try {
    const response = await apiClient.put(
      API_ENDPOINTS.hrms.roster.matrixTemplateById(id),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function deleteMatrixTemplate(id) {
  try {
    const response = await apiClient.delete(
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
  deleteAssignment: removeAssignment,
  getTemplates,
  getRosterTemplates: getTemplates,
  getTemplate,
  getRosterTemplate: getTemplate,
  createTemplate,
  createRosterTemplate: createTemplate,
  updateTemplate,
  updateRosterTemplate: updateTemplate,
  duplicateTemplate,
  duplicateRosterTemplate: duplicateTemplate,
  deactivateTemplate,
  deactivateRosterTemplate: deactivateTemplate,
  deleteTemplate,
  deleteRosterTemplate: deleteTemplate,
  getMatrixTemplates,
  createMatrixTemplate,
  updateMatrixTemplate,
  deleteMatrixTemplate,
};
