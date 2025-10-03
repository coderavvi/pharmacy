import Sidebar from '../components/Sidebar.jsx';
import Navbar from '../components/Navbar.jsx';
import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';

import axios from '../utils/axios.js';
import { useToast } from '../utils/toast.jsx';

export default function Report() {
  const { user, logout } = useContext(AuthContext);
  const [dispensed, setDispensed] = useState([]);
  const [billing, setBilling] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    setLoading(true);
    Promise.all([
      axios.get('/reports/dispensed'),
      axios.get('/reports/billing'),
    ])
      .then(([disp, bill]) => {
        setDispensed(disp.data.report || []);
        setBilling(bill.data.report || []);
      })
      .catch(() => toast('Failed to fetch reports', 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role={user?.role} />
      <div className="flex-1 flex flex-col">
        <Navbar user={user} onLogout={logout} />
        <main className="p-6">
          <h2 className="text-xl font-bold mb-4">Reports</h2>
          {loading ? (
            <div>Loading...</div>
          ) : (
            <>
              <h3 className="text-lg font-semibold mb-2 mt-4">
                Dispensed Drugs Report
              </h3>
              {dispensed.length === 0 ? (
                <div>No dispensed drugs found.</div>
              ) : (
                <div className="overflow-x-auto mb-6">
                  <table className="min-w-full bg-white rounded shadow">
                    <thead>
                      <tr>
                        <th className="px-4 py-2">ID</th>
                        <th className="px-4 py-2">Drug ID</th>
                        <th className="px-4 py-2">Patient</th>
                        <th className="px-4 py-2">Quantity</th>
                        <th className="px-4 py-2">Cost</th>
                        <th className="px-4 py-2">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dispensed.map((r) => (
                        <tr key={r.id} className="border-t">
                          <td className="px-4 py-2">{r.id}</td>
                          <td className="px-4 py-2">{r.drug_id}</td>
                          <td className="px-4 py-2">{r.patient_name}</td>
                          <td className="px-4 py-2">{r.quantity_dispensed}</td>
                          <td className="px-4 py-2">{r.cost}</td>
                          <td className="px-4 py-2">
                            {new Date(r.created_at).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <h3 className="text-lg font-semibold mb-2 mt-4">
                Billing Report
              </h3>
              {billing.length === 0 ? (
                <div>No billing records found.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full bg-white rounded shadow">
                    <thead>
                      <tr>
                        <th className="px-4 py-2">Date</th>
                        <th className="px-4 py-2">Drug ID</th>
                        <th className="px-4 py-2">Patient</th>
                        <th className="px-4 py-2">Cost</th>
                      </tr>
                    </thead>
                    <tbody>
                      {billing.map((r, i) => (
                        <tr key={i} className="border-t">
                          <td className="px-4 py-2">
                            {new Date(r.created_at).toLocaleString()}
                          </td>
                          <td className="px-4 py-2">{r.drug_id}</td>
                          <td className="px-4 py-2">{r.patient_name}</td>
                          <td className="px-4 py-2">{r.cost}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
