import Sidebar from '../components/Sidebar.jsx';
import Navbar from '../components/Navbar.jsx';
import DashboardCards from '../components/DashboardCards.jsx';
import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';
import axios from '../utils/axios.js';

export default function PharmacistDashboard() {
  const { user, logout } = useContext(AuthContext);
  const [cards, setCards] = useState([
    { label: 'Total Drugs', value: '—', icon: '💊' },
    { label: 'Low Stock', value: '—', icon: '⚠️' },
    { label: 'Requests', value: '—', icon: '📦' },
    { label: 'Expired', value: '—', icon: '⏰' },
  ]);

  useEffect(() => {
    async function fetchMetrics() {
      try {
        const [drugsRes, reqsRes] = await Promise.all([
          axios.get('/drugs'),
          axios.get('/requests'),
        ]);
        const drugs = drugsRes.data.drugs || [];
        const requests = reqsRes.data.requests || [];
        const now = new Date();
        const expired = drugs.filter(
          (d) => d.expiry_date && new Date(d.expiry_date) < now
        ).length;
        const lowStock = drugs.filter(
          (d) => d.stock !== undefined && Number(d.stock) <= 10
        ).length;
        setCards([
          { label: 'Total Drugs', value: drugs.length, icon: '💊' },
          { label: 'Low Stock', value: lowStock, icon: '⚠️' },
          { label: 'Requests', value: requests.length, icon: '📦' },
          { label: 'Expired', value: expired, icon: '⏰' },
        ]);
      } catch (err) {
        // fallback to placeholder
      }
    }
    fetchMetrics();
  }, []);
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="admin" />
      <div className="flex-1 flex flex-col">
        <Navbar user={user} onLogout={logout} />
        <main className="p-6">
          <DashboardCards cards={cards} />
          <div className="mt-8">Welcome, {user?.name} (Admin)</div>
          {/* Add more admin dashboard content here */}
        </main>
      </div>
    </div>
  );
}
