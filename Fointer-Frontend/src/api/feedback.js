import api from '../shared/services/http/client';

export const fetchFeedbackCategories = async () => {
  const response = await api.get('/feedback/categories');
  return response.data;
};

export const submitFeedback = async (payload) => {
  const response = await api.post('/feedback', payload);
  return response.data;
};
