import client from './api/client';

export const rosterService = {
  // --- Assigned matrix templates ---
  getMatrixTemplates: async (params) => {
    const response = await client.get('/v1/hrms/roster-matrix-templates', { params });
    return response.data;
  },
  createMatrixTemplate: async (data) => {
    const response = await client.post('/v1/hrms/roster-matrix-templates', data);
    return response.data;
  },
  updateMatrixTemplate: async (id, data) => {
    const response = await client.put(`/v1/hrms/roster-matrix-templates/${id}`, data);
    return response.data;
  },
  deleteMatrixTemplate: async (id) => {
    const response = await client.delete(`/v1/hrms/roster-matrix-templates/${id}`);
    return response.data;
  },
  // --- Templates ---
  getRosterTemplates: async (params) => {
    const response = await client.get('/v1/hrms/roster-templates', { params });
    return response.data;
  },

  getRosterTemplate: async (id) => {
    const response = await client.get(`/v1/hrms/roster-templates/${id}`);
    return response.data;
  },

  createRosterTemplate: async (data) => {
    const response = await client.post('/v1/hrms/roster-templates', data);
    return response.data;
  },

  updateRosterTemplate: async (id, data) => {
    const response = await client.put(`/v1/hrms/roster-templates/${id}`, data);
    return response.data;
  },

  duplicateRosterTemplate: async (id) => {
    const response = await client.post(`/v1/hrms/roster-templates/${id}/duplicate`);
    return response.data;
  },

  deactivateRosterTemplate: async (id) => {
    const response = await client.patch(`/v1/hrms/roster-templates/${id}/deactivate`);
    return response.data;
  },

  deleteRosterTemplate: async (id) => {
    const response = await client.delete(`/v1/hrms/roster-templates/${id}`);
    return response.data;
  },

  // --- Rosters ---
  getRosters: async (params) => {
    const response = await client.get('/v1/hrms/rosters', { params });
    return response.data;
  },

  getRoster: async (id) => {
    const response = await client.get(`/v1/hrms/rosters/${id}`);
    return response.data;
  },

  getRosterHistory: async (params) => {
    const response = await client.get('/v1/hrms/rosters/history', { params });
    return response.data;
  },

  createRoster: async (data) => {
    const response = await client.post('/v1/hrms/rosters', data);
    return response.data;
  },

  updateRoster: async (id, data) => {
    const response = await client.put(`/v1/hrms/rosters/${id}`, data);
    return response.data;
  },

  deleteRoster: async (id) => {
    const response = await client.delete(`/v1/hrms/rosters/${id}`);
    return response.data;
  },

  publishRoster: async (id) => {
    const response = await client.post(`/v1/hrms/rosters/${id}/publish`);
    return response.data;
  },

  // --- Review Sharing & Feedback ---
  shareRosterForReview: async (id, userIds) => {
    const response = await client.post(`/v1/hrms/rosters/${id}/share`, { userIds });
    return response.data;
  },

  addReviewComment: async (id, comment) => {
    const response = await client.post(`/v1/hrms/rosters/${id}/comments`, { comment });
    return response.data;
  },

  resolveReviewComment: async (id, commentId) => {
    const response = await client.patch(`/v1/hrms/rosters/${id}/comments/${commentId}/resolve`);
    return response.data;
  },

  // --- Assignments ---
  addAssignment: async (rosterId, data) => {
    const response = await client.post(`/v1/hrms/rosters/${rosterId}/assignments`, data);
    return response.data;
  },

  addBulkRangeAssignment: async (rosterId, data) => {
    const response = await client.post(`/v1/hrms/rosters/${rosterId}/assignments/bulk-range`, data);
    return response.data;
  },

  updateAssignment: async (rosterId, assignmentId, data) => {
    const response = await client.put(`/v1/hrms/rosters/${rosterId}/assignments/${assignmentId}`, data);
    return response.data;
  },

  deleteAssignment: async (rosterId, assignmentId, scope = "THIS_DATE") => {
    const response = await client.delete(`/v1/hrms/rosters/${rosterId}/assignments/${assignmentId}`, {
      params: { scope },
    });
    return response.data;
  },

  // --- My Roster ---
  getMyRoster: async (tabOrParams) => {
    const params = typeof tabOrParams === 'string' ? { tab: tabOrParams } : tabOrParams;
    const response = await client.get('/v1/hrms/rosters/my-roster', { params });
    return response.data;
  }
};

// Aliases for convenience
rosterService.getTemplates = rosterService.getRosterTemplates;
rosterService.getTemplate = rosterService.getRosterTemplate;
rosterService.createTemplate = rosterService.createRosterTemplate;
rosterService.updateTemplate = rosterService.updateRosterTemplate;
rosterService.duplicateTemplate = rosterService.duplicateRosterTemplate;
rosterService.deactivateTemplate = rosterService.deactivateRosterTemplate;
rosterService.deleteTemplate = rosterService.deleteRosterTemplate;
rosterService.removeAssignment = rosterService.deleteAssignment;

export default rosterService;
