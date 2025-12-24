import { api } from './axios';
import type { AxiosResponse } from 'axios';

// ── Types ─────────────────────────────────────────────────────────────────────
export interface ApiResponse<T> {
  status: 'success' | 'fail' | 'error';
  message?: string;
  data: T;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other';
  clinicId?: string;
}

export interface BookAppointmentDto {
  clinicId: string;
  doctorId: string;
  scheduledAt: string;
  reason: string;
  type?: 'video' | 'text' | 'inPerson';
  durationMinutes?: number;
}

// ── Auth API ──────────────────────────────────────────────────────────────────
export const authApi = {
  login: (dto: LoginDto) => api.post<ApiResponse<{ user: unknown; tokens: { accessToken: string; refreshToken: string } }>>('/auth/login', dto),
  register: (dto: RegisterDto) => api.post<ApiResponse<{ user: unknown; tokens: { accessToken: string; refreshToken: string } }>>('/auth/register', dto),
  me: () => api.get<ApiResponse<{ user: unknown }>>('/auth/me'),
  logout: () => api.post('/auth/logout'),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token: string, password: string, confirmPassword: string) =>
    api.patch(`/auth/reset-password/${token}`, { password, confirmPassword }),
  refreshToken: (refreshToken: string) =>
    api.post('/auth/refresh-token', { refreshToken }),
};

// ── Appointment API ───────────────────────────────────────────────────────────
export const appointmentApi = {
  list: (params?: Record<string, unknown>) => api.get('/appointments', { params }),
  getById: (id: string) => api.get(`/appointments/${id}`),
  book: (dto: BookAppointmentDto) => api.post('/appointments', dto),
  confirm: (id: string) => api.patch(`/appointments/${id}/confirm`),
  cancel: (id: string, reason?: string) => api.patch(`/appointments/${id}/cancel`, { reason }),
};

// ── Consultation API ──────────────────────────────────────────────────────────
export const consultationApi = {
  list: (params?: Record<string, unknown>) => api.get('/consultations', { params }),
  getById: (id: string) => api.get(`/consultations/${id}`),
  start: (appointmentId: string) => api.post('/consultations/start', { appointmentId }),
  end: (id: string, notes: string, diagnosis: string) =>
    api.patch(`/consultations/${id}/end`, { notes, diagnosis }),
  joinAsNurse: (id: string) => api.patch(`/consultations/${id}/join-nurse`),
};

// ── Prescription API ──────────────────────────────────────────────────────────
export const prescriptionApi = {
  list: (params?: Record<string, unknown>) => api.get('/prescriptions', { params }),
  getById: (id: string) => api.get(`/prescriptions/${id}`),
  create: (data: unknown) => api.post('/prescriptions', data),
  sendToPharmacy: (id: string) => api.patch(`/prescriptions/${id}/send`),
};

// ── Pharmacy API ──────────────────────────────────────────────────────────────
export const pharmacyApi = {
  getQueue: (params?: Record<string, unknown>) => api.get('/pharmacy/queue', { params }),
  getOrder: (id: string) => api.get(`/pharmacy/orders/${id}`),
  verify: (orderId: string) => api.patch(`/pharmacy/orders/${orderId}/verify`),
  dispense: (orderId: string) => api.patch(`/pharmacy/orders/${orderId}/dispense`),
  assignDelivery: (orderId: string, data: unknown) =>
    api.patch(`/pharmacy/orders/${orderId}/delivery`, data),
};

// ── Notification API ──────────────────────────────────────────────────────────
export const notificationApi = {
  list: (page = 1, limit = 20) => api.get('/notifications', { params: { page, limit } }),
  markRead: (id: string) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
};

// ── Clinic API ────────────────────────────────────────────────────────────────
export const clinicApi = {
  list: () => api.get('/clinics'),
  getById: (id: string) => api.get(`/clinics/${id}`),
  update: (id: string, data: unknown) => api.patch(`/clinics/${id}`, data),
  getStaff: (id: string) => api.get(`/clinics/${id}/staff`),
  addStaff: (id: string, data: unknown) => api.post(`/clinics/${id}/staff`, data),
  getStats: (id: string) => api.get(`/clinics/${id}/stats`),
};

// ── Analytics API ─────────────────────────────────────────────────────────────
export const analyticsApi = {
  doctorStats: () => api.get('/analytics/doctor'),
  clinicStats: (clinicId: string) => api.get(`/analytics/clinic/${clinicId}`),
  platformStats: () => api.get('/analytics/platform'),
};
