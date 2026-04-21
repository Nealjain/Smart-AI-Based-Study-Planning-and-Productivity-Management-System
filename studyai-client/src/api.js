import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth
export const register = (data) => api.post('/auth/register', data);
export const login    = (data) => api.post('/auth/login', data);

// User
export const getMe           = ()     => api.get('/users/me');
export const updateProfile   = (data) => api.put('/users/profile', data);
export const updateSchedule  = (data) => api.put('/users/schedule', data);

// Subjects
export const getSubjects   = ()     => api.get('/subjects');
export const addSubject    = (data) => api.post('/subjects', data);
export const updateSubject = (id, data) => api.put(`/subjects/${id}`, data);
export const deleteSubject = (id)   => api.delete(`/subjects/${id}`);

// Sessions
export const generateSessions = (data) => api.post('/sessions/generate', data);
export const getSessions       = ()     => api.get('/sessions');
export const toggleSession     = (id)   => api.put(`/sessions/${id}/toggle`);

// Groq AI Analysis
export const getGroqAnalysis        = ()  => api.post('/analysis/groq');
export const getAnalysisHistory     = ()  => api.get('/analysis/history');
export const getScheduleSuggestion  = ()  => api.post('/analysis/schedule-suggestion');

// Study Logs — what you actually studied
export const getStudyLogs    = ()     => api.get('/studylogs');
export const addStudyLog     = (data) => api.post('/studylogs', data);
export const deleteStudyLog  = (id)   => api.delete(`/studylogs/${id}`);

// Reset user data
export const resetUserData = () => api.delete('/users/reset');
