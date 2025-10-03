import Sidebar from '../components/Sidebar.jsx';
import Navbar from '../components/Navbar.jsx';
import DashboardCards from '../components/DashboardCards.jsx';
import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';
import axios from '../utils/axios.js';

export default function StaffDashboard() {
  const { user, logout } = useContext(AuthContext);
  const [cards, setCards] = useState([
    { label: 'Dispenses', value: '—', icon: '💊' },
    { label: 'Requests', value: '—', icon: '📦' },
  ]);

  useEffect(() => {
    async function fetchMetrics() {
      try {
        // Fetch all dispenses and requests, then filter by user.id
        const [dispRes, reqRes] = await Promise.all([
          axios.get('/dispenses'),
          axios.get('/requests'),
        ]);
        const dispenses = (dispRes.data.dispenses || []).filter(
          (d) => d.staff_id === user.id
        );
        const requests = (reqRes.data.requests || []).filter(
          (r) => r.staff_id === user.id
        );
        setCards([
          { label: 'Dispenses', value: dispenses.length, icon: '💊' },
          { label: 'Requests', value: requests.length, icon: '📦' },
        ]);
      } catch (err) {
        // fallback to placeholder
      }
    }
    if (user?.id) fetchMetrics();
  }, [user]);
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="staff" />
      <div className="flex-1 flex flex-col">
        <Navbar user={user} onLogout={logout} />
        <main className="p-6">
          <DashboardCards cards={cards} />
          <div className="mt-8">Welcome, {user?.name} (Staff)</div>
          {/* Add more staff dashboard content here */}
        </main>
      </div>
    </div>
  );
}
