import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import SkuMaster from './pages/SkuMaster';
import SupplierMaster from './pages/SupplierMaster';
import PurchaseOrderMaster from './pages/PurchaseOrderMaster';
import GrnMaster from './pages/GrnMaster';
import RouteMaster from './pages/RouteMaster';
import MrnMaster from './pages/MrnMaster';
import AodMaster from './pages/AodMaster';
import CustomerMaster from './pages/CustomerMaster';
import InvoiceMaster from './pages/InvoiceMaster';
import PriceCircularMaster from './pages/PriceCircularMaster';
import ReportMaster from './pages/ReportMaster';
import UserManagementMaster from './pages/UserManagementMaster';
import HomePage from './pages/HomePage';

/* Guard: redirect to /login if not authenticated */
function RequireAuth({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '100vh', background: '#f1f5f9',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div className="spinner" style={{ margin: '0 auto 12px' }}></div>
          <span style={{ color: '#64748b', fontSize: '0.9rem' }}>Loading…</span>
        </div>
      </div>
    );
  }
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

/* Guard: redirect away from login if already authenticated */
function GuestOnly({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated ? <Navigate to="/" replace /> : children;
}

function AppRoutes() {
  const { allowedRoutes, isAuthenticated } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
      <Route element={<RequireAuth><Layout /></RequireAuth>}>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/skus" element={<SkuMaster />} />
        <Route path="/suppliers" element={<SupplierMaster />} />
        <Route path="/purchase-orders" element={<PurchaseOrderMaster />} />
        <Route path="/grn" element={<GrnMaster />} />
        <Route path="/routes" element={<RouteMaster />} />
        <Route path="/mrns" element={<MrnMaster />} />
        <Route path="/aod" element={<AodMaster />} />
        <Route path="/customers" element={<CustomerMaster />} />
        <Route path="/invoices" element={<InvoiceMaster />} />
        <Route path="/price-circulars" element={<PriceCircularMaster />} />
        <Route path="/reports" element={<ReportMaster />} />
        <Route path="/user-management" element={<UserManagementMaster />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
