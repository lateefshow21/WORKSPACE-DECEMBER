import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { AuthLayout } from '../layouts/AuthLayout';

// Auth pages
import { LoginPage } from '../features/auth/pages/Login';
import { RegisterPage } from '../features/auth/pages/Register';

// Patient pages
import { PatientDashboard } from '../features/patient/PatientDashboard';
import { MyAppointments } from '../features/patient/pages/MyAppointments';
import { BookAppointment } from '../features/patient/pages/BookAppointment';
import { MyPrescriptions } from '../features/patient/pages/MyPrescriptions';

// Doctor pages
import { DoctorDashboard } from '../features/doctor/DoctorDashboard';
import { MySchedule } from '../features/doctor/pages/MySchedule';
import { WritePrescription } from '../features/doctor/pages/WritePrescription';

// Clinic Admin pages
import { ClinicAdminDashboard } from '../features/clinicAdmin/ClinicAdminDashboard';

// Pharmacist pages
import { PharmacistDashboard } from '../features/pharmacist/PharmacistDashboard';

// Super Admin pages
import { SuperAdminDashboard } from '../features/superAdmin/SuperAdminDashboard';

export function AppRoutes() {
  return (
    <Routes>
      {/* Public — Auth */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Patient routes */}
      <Route element={<ProtectedRoute allowedRoles={['patient']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/patient" element={<PatientDashboard />} />
          <Route path="/patient/appointments" element={<MyAppointments />} />
          <Route path="/patient/appointments/book" element={<BookAppointment />} />
          <Route path="/patient/prescriptions" element={<MyPrescriptions />} />
        </Route>
      </Route>

      {/* Doctor routes */}
      <Route element={<ProtectedRoute allowedRoles={['doctor']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/doctor" element={<DoctorDashboard />} />
          <Route path="/doctor/schedule" element={<MySchedule />} />
          <Route path="/doctor/prescriptions/write" element={<WritePrescription />} />
        </Route>
      </Route>

      {/* Nurse routes */}
      <Route element={<ProtectedRoute allowedRoles={['nurse']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/nurse" element={<div>Nurse Dashboard</div>} />
        </Route>
      </Route>

      {/* Pharmacist routes */}
      <Route element={<ProtectedRoute allowedRoles={['pharmacist']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/pharmacist" element={<PharmacistDashboard />} />
        </Route>
      </Route>

      {/* Clinic Admin routes */}
      <Route element={<ProtectedRoute allowedRoles={['clinicAdmin']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/clinic-admin" element={<ClinicAdminDashboard />} />
        </Route>
      </Route>

      {/* Super Admin routes */}
      <Route element={<ProtectedRoute allowedRoles={['superAdmin']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/super-admin" element={<SuperAdminDashboard />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
