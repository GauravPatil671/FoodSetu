import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ToastContainer } from './components/ui/ToastContainer';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DonorOverviewPage } from './pages/donor/DonorOverviewPage';
import { MyDonationsPage } from './pages/donor/MyDonationsPage';
import { AddDonationPage } from './pages/donor/AddDonationPage';
import { DonationHistoryPage } from './pages/donor/DonationHistoryPage';
import { NgoOverviewPage } from './pages/ngo/NgoOverviewPage';
import { BrowseDonationsPage } from './pages/ngo/BrowseDonationsPage';
import { LiveRescueMapPage } from './pages/ngo/LiveRescueMapPage';
import { DonationDetailsPage } from './pages/ngo/DonationDetailsPage';
import { MyClaimsPage } from './pages/ngo/MyClaimsPage';
import { CollectionHistoryPage } from './pages/ngo/CollectionHistoryPage';
import { ProfilePage } from './pages/shared/ProfilePage';
import { NotificationsPage } from './pages/shared/NotificationsPage';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { NotFoundPage } from './pages/NotFoundPage';

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Donor Dashboard Routes */}
          <Route path="/donor" element={<DashboardLayout requiredRole="donor" />}>
            <Route index element={<DonorOverviewPage />} />
            <Route path="map" element={<LiveRescueMapPage />} />
            <Route path="donations" element={<MyDonationsPage />} />
            <Route path="add" element={<AddDonationPage />} />
            <Route path="history" element={<DonationHistoryPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          {/* NGO / Recipient Dashboard Routes */}
          <Route path="/ngo" element={<DashboardLayout requiredRole="ngo" />}>
            <Route index element={<NgoOverviewPage />} />
            <Route path="browse" element={<BrowseDonationsPage />} />
            <Route path="map" element={<LiveRescueMapPage />} />
            <Route path="donations/:id" element={<DonationDetailsPage />} />
            <Route path="claims" element={<MyClaimsPage />} />
            <Route path="history" element={<CollectionHistoryPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          {/* Admin Console Routes (no public navigation button) */}
          <Route path="/admin" element={<DashboardLayout requiredRole="admin" />}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          {/* Convenience Redirects */}
          <Route path="/dashboard" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <ToastContainer />
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
