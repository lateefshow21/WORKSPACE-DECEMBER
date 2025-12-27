export const ROLES = {
  PATIENT: 'patient',
  DOCTOR: 'doctor',
  NURSE: 'nurse',
  PHARMACIST: 'pharmacist',
  CLINIC_ADMIN: 'clinicAdmin',
  SUPER_ADMIN: 'superAdmin',
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const APPOINTMENT_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
  COMPLETED: 'completed',
  NO_SHOW: 'noShow',
  RESCHEDULED: 'rescheduled',
} as const;

export type AppointmentStatus = (typeof APPOINTMENT_STATUS)[keyof typeof APPOINTMENT_STATUS];

export const CONSULTATION_STATUS = {
  WAITING: 'waiting',
  IN_PROGRESS: 'inProgress',
  COMPLETED: 'completed',
  ABANDONED: 'abandoned',
} as const;

export type ConsultationStatus = (typeof CONSULTATION_STATUS)[keyof typeof CONSULTATION_STATUS];

export const CONSULTATION_TYPE = {
  VIDEO: 'video',
  TEXT: 'text',
  IN_PERSON: 'inPerson',
} as const;

export const PRESCRIPTION_STATUS = {
  DRAFT: 'draft',
  SENT: 'sent',
  RECEIVED: 'received',
  DISPENSED: 'dispensed',
  REJECTED: 'rejected',
} as const;

export const PHARMACY_ORDER_STATUS = {
  QUEUED: 'queued',
  VERIFIED: 'verified',
  DISPENSING: 'dispensing',
  READY: 'ready',
  OUT_FOR_DELIVERY: 'outForDelivery',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
} as const;

export const SUBSCRIPTION_TIER = {
  FREE: 'free',
  BASIC: 'basic',
  PRO: 'pro',
  ENTERPRISE: 'enterprise',
} as const;

export const NOTIFICATION_TYPE = {
  APPOINTMENT_BOOKED: 'appointmentBooked',
  APPOINTMENT_REMINDER: 'appointmentReminder',
  APPOINTMENT_CANCELLED: 'appointmentCancelled',
  PRESCRIPTION_READY: 'prescriptionReady',
  CONSULTATION_STARTED: 'consultationStarted',
  PAYMENT_RECEIVED: 'paymentReceived',
  SYSTEM: 'system',
} as const;

export const PAYMENT_STATUS = {
  PENDING: 'pending',
  SUCCESS: 'success',
  FAILED: 'failed',
  REFUNDED: 'refunded',
} as const;

export const PAYMENT_PROVIDER = {
  PAYSTACK: 'paystack',
  FLUTTERWAVE: 'flutterwave',
} as const;
