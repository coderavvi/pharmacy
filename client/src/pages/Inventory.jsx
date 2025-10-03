import Sidebar from '../components/Sidebar.jsx';
import Navbar from '../components/Navbar.jsx';
import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';

import axios from '../utils/axios.js';
import { useToast } from '../utils/toast.jsx';
import DrugForm from '../components/DrugForm.jsx';

export default function Inventory() {
  const { user, logout } = useContext(AuthContext);
  const [drugs, setDrugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, mode: 'add', drug: null });
  const [actionLoading, setActionLoading] = useState(false);
  const toast = useToast();

  const fetchDrugs = () => {
    setLoading(true);
    axios
      .get('/drugs')
      .then((res) => setDrugs(res.data.drugs))
      .catch(() => toast('Failed to fetch drugs', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDrugs();
    // eslint-disable-next-line
  }, []);

  const handleAdd = () => setModal({ open: true, mode: 'add', drug: null });
  const handleEdit = (drug) => setModal({ open: true, mode: 'edit', drug });
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this drug?')) return;
    setActionLoading(true);
    try {
      await axios.delete(`/drugs/${id}`);
      toast('Drug deleted', 'success');
      fetchDrugs();
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to delete', 'error');
    }
    setActionLoading(false);
  };

  const handleModalSubmit = async (form) => {
    setActionLoading(true);
    try {
      if (modal.mode === 'add') {
        await axios.post('/drugs', { ...form, stock: Number(form.stock) });
        toast('Drug added', 'success');
      } else {
        await axios.put(`/drugs/${modal.drug.id}`, {
          ...form,
          stock: Number(form.stock),
        });
        toast('Drug updated', 'success');
      }
      setModal({ open: false, mode: 'add', drug: null });
      fetchDrugs();
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to save', 'error');
    }
    setActionLoading(false);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role={user?.role} />
      <div className="flex-1 flex flex-col">
        <Navbar user={user} onLogout={logout} />
        <main className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Inventory</h2>
            {user?.role === 'admin' && (
              <button
                className="bg-primary text-white px-4 py-2 rounded hover:bg-primary/90"
                onClick={handleAdd}
              >
                Add Drug
              </button>
            )}
          </div>
          {loading ? (
            <div>Loading...</div>
          ) : drugs.length === 0 ? (
            <div>No drugs found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white rounded shadow">
                <thead>
                  <tr>
                    <th className="px-4 py-2">ID</th>
                    <th className="px-4 py-2">Name</th>
                    <th className="px-4 py-2">Dosage</th>
                    <th className="px-4 py-2">Stock</th>
                    <th className="px-4 py-2">Unit</th>
                    <th className="px-4 py-2">Expiry</th>
                    {user?.role === 'admin' && (
                      <th className="px-4 py-2">Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {drugs.map((d) => (
                    <tr key={d.id} className="border-t">
                      <td className="px-4 py-2">{d.id}</td>
                      <td className="px-4 py-2">{d.name}</td>
                      <td className="px-4 py-2">{d.dosage}</td>
                      <td className="px-4 py-2">{d.stock}</td>
                      <td className="px-4 py-2">{d.unit}</td>
                      <td className="px-4 py-2">{d.expiry_date}</td>
                      {user?.role === 'admin' && (
                        <td className="px-4 py-2 flex gap-2">
                          <button
                            className="bg-yellow-400 text-white px-2 py-1 rounded text-xs hover:bg-yellow-500"
                            onClick={() => handleEdit(d)}
                            disabled={actionLoading}
                          >
                            Edit
                          </button>
                          <button
                            className="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600"
                            onClick={() => handleDelete(d.id)}
                            disabled={actionLoading}
                          >
                            Delete
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {modal.open && (
            <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
              <div className="bg-white rounded shadow-lg p-6 w-full max-w-md relative">
                <h3 className="text-lg font-bold mb-2">
                  {modal.mode === 'add' ? 'Add Drug' : 'Edit Drug'}
                </h3>
                <DrugForm
                  initial={modal.mode === 'edit' ? modal.drug : undefined}
                  onSubmit={handleModalSubmit}
                  onCancel={() =>
                    setModal({ open: false, mode: 'add', drug: null })
                  }
                  loading={actionLoading}
                />
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
