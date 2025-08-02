import api from './api';

export const ticketService = {
  getTickets: async (params = {}) => {
    const response = await api.get('/tickets', { params });
    return response.data;
  },

  getTicket: async (id) => {
    const response = await api.get(`/tickets/${id}`);
    return response.data;
  },

  createTicket: async (formData) => {
    const response = await api.post('/tickets', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  updateTicket: async (id, data) => {
    const response = await api.put(`/tickets/${id}`, data);
    return response.data;
  },

  voteTicket: async (id, type) => {
    const response = await api.post(`/tickets/${id}/vote`, { type });
    return response.data;
  },

  addComment: async (ticketId, content, isInternal = false) => {
    const response = await api.post(`/tickets/${ticketId}/comments`, {
      content,
      isInternal
    });
    return response.data;
  },

  getAgents: async () => {
    const response = await api.get('/users/agents');
    return response.data;
  }
};
