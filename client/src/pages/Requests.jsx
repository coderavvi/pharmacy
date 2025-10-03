import Sidebar from '../components/Sidebar.jsx';
import Navbar from '../components/Navbar.jsx';
import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';
import axios from '../utils/axios.js';
import { useToast } from '../utils/toast.jsx';

export default function Requests() {
  const { user, logout } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [drugs, setDrugs] = useState([]);
  const [form, setForm] = useState({ drug_id: '', quantity_requested: '' });
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();

  const fetchRequests = () => {
    setLoading(true);
    axios
      .get('/requests')
      .then((res) => setRequests(res.data.requests))
      .catch(() => toast('Failed to fetch requests', 'error'))
      .finally(() => setLoading(false));
  };

  const handleStatusChange = async (id, status) => {
    try {
      await axios.put(`/requests/${id}`, { status });
      toast('Status updated', 'success');
      fetchRequests();
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to update status', 'error');
    }
  };

  useEffect(() => {
    fetchRequests();
    if (user?.role === 'staff') {
      axios.get('/drugs').then((res) => setDrugs(res.data.drugs));
    }
    // eslint-disable-next-line
  }, []);

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axios.post('/requests', {
        ...form,
        quantity_requested: Number(form.quantity_requested),
      });
      toast('Request submitted', 'success');
      setForm({ drug_id: '', quantity_requested: '' });
      fetchRequests();
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to request', 'error');
    }
    setSubmitting(false);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role={user?.role} />
      <div className="flex-1 flex flex-col">
        <Navbar user={user} onLogout={logout} />
        <main className="p-6">
          <h2 className="text-xl font-bold mb-4">Drug Requests</h2>
          {user?.role === 'staff' && (
            <form onSubmit={handleSubmit} className="flex gap-4 mb-6 items-end">
              <div>
                <label className="block text-gray-700 font-medium mb-1">
                  Drug
                </label>
                <select
                  name="drug_id"
                  value={form.drug_id}
                  onChange={handleChange}
                  required
                  className="px-3 py-2 border rounded"
                >
                  <option value="">Select drug</option>
                  {drugs.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.dosage})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-gray-700 font-medium mb-1">
                  Quantity
                </label>
                <input
                  name="quantity_requested"
                  type="number"
                  min="1"
                  value={form.quantity_requested}
                  onChange={handleChange}
                  required
                  className="px-3 py-2 border rounded"
                />
              </div>
              <button
                type="submit"
                className="bg-primary text-white px-4 py-2 rounded hover:bg-primary/90"
                disabled={submitting}
              >
                {submitting ? 'Requesting...' : 'Request Drug'}
              </button>
            </form>
          )}
          {loading ? (
            <div>Loading...</div>
          ) : requests.length === 0 ? (
            <div>No requests found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white rounded shadow">
                <thead>
                  <tr>
                    <th className="px-4 py-2">ID</th>
                    <th className="px-4 py-2">Drug</th>
                    <th className="px-4 py-2">Dosage</th>
                    <th className="px-4 py-2">Requested By</th>
                    <th className="px-4 py-2">Quantity</th>
                    <th className="px-4 py-2">Status</th>
                    <th className="px-4 py-2">Date</th>
                    {user?.role === 'admin' && (
                      <th className="px-4 py-2">Manage</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {requests.map((r) => (
                    <tr key={r.id} className="border-t">
                      <td className="px-4 py-2">{r.id}</td>
                      <td className="px-4 py-2">{r.drug_name}</td>
                      <td className="px-4 py-2">{r.drug_dosage}</td>
                      <td className="px-4 py-2">
                        {r.staff_name || r.requested_by_name}
                      </td>
                      <td className="px-4 py-2">
                        {r.quantity_requested || r.quantity}
                      </td>
                      <td className="px-4 py-2">{r.status}</td>
                      <td className="px-4 py-2">
                        {new Date(r.created_at).toLocaleString()}
                      </td>
                      {user?.role === 'admin' && (
                        <td className="px-4 py-2">
                          <select
                            value={r.status}
                            onChange={(e) =>
                              handleStatusChange(r.id, e.target.value)
                            }
                            className="border rounded px-2 py-1"
                          >
                            <option value="processing">Processing</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                          </select>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
