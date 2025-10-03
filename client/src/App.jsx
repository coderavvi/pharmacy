import { useContext, useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AuthContext } from './context/AuthContext.jsx';
import { Input } from './components/FormInputs.jsx';
import { useToast, ToastProvider } from './utils/toast.jsx';
import PharmacistDashboard from './pages/PharmacistDashboard.jsx';
import StaffDashboard from './pages/StaffDashboard.jsx';
import Inventory from './pages/Inventory.jsx';
import Requests from './pages/Requests.jsx';
import Report from './pages/Report.jsx';
import Staff from './pages/Staff.jsx';
import Dispense from './pages/Dispense.jsx';

function LoginPage() {
  const { login, loading } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');
  const toast = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!email || !password) {
      setFormError('Email and password are required');
      return;
    }
    const res = await login(email, password);
    if (res.success) {
      toast('Login successful', 'success');
      // Use the returned user/role for immediate redirect
      if (res.user?.role === 'admin') navigate('/admin/dashboard');
      else if (res.user?.role === 'staff') navigate('/staff/dashboard');
      else navigate('/');
    } else {
      toast(res.message || 'Login failed', 'error');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <div className="mb-8 flex flex-col items-center">
        <span className="text-5xl mb-2" role="img" aria-label="pharmacy">💊</span>
        <h1 className="text-2xl md:text-3xl font-extrabold text-primary text-center mb-1">
          Ahmadu Bello University Sick Bay Pharmacy
        </h1>
      </div>
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded shadow p-8 w-full max-w-md flex flex-col gap-4"
      >
        <h2 className="text-2xl font-bold mb-2 text-center text-primary">
          Pharmacy Login
        </h2>
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoFocus
        />
        <Input
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {formError && <div className="text-red-600 text-sm">{formError}</div>}
        <button
          type="submit"
          className="w-full py-2 rounded bg-primary text-white font-semibold hover:bg-primary/90 transition"
          disabled={loading}
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
    </div>
  );
}
function ProtectedRoute({ children, role }) {
  const { user, role: userRole, loading } = useContext(AuthContext);
  if (loading) return null;
  if (!user) return <Navigate to="/login" />;
  if (role && userRole !== role) return <Navigate to="/login" />;
  return children;
}

function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        {/* Admin routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute role="admin">
              <PharmacistDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/inventory"
          element={
            <ProtectedRoute role="admin">
              <Inventory />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/requests"
          element={
            <ProtectedRoute role="admin">
              <Requests />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/reports"
          element={
            <ProtectedRoute role="admin">
              <Report />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/staff"
          element={
            <ProtectedRoute role="admin">
              <Staff />
            </ProtectedRoute>
          }
        />
        {/* Staff routes */}
        <Route
          path="/staff/dashboard"
          element={
            <ProtectedRoute role="staff">
              <StaffDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff/requests"
          element={
            <ProtectedRoute role="staff">
              <Requests />
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff/dispense"
          element={
            <ProtectedRoute role="staff">
              <Dispense />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </ToastProvider>
  );
}

export default App;
