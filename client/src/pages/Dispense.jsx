import Sidebar from '../components/Sidebar.jsx';
import Navbar from '../components/Navbar.jsx';
import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';
import axios from '../utils/axios.js';
import { useToast } from '../utils/toast.jsx';
import { Input } from '../components/FormInputs.jsx';

export default function Dispense() {
  const { user, logout } = useContext(AuthContext);
  const [drugs, setDrugs] = useState([]);
  const [form, setForm] = useState({
    drug_id: '',
    patient_name: '',
    quantity_dispensed: '',
    cost: '',
  });
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  useEffect(() => {
    axios
      .get('/drugs')
      .then((res) => setDrugs(res.data.drugs))
      .catch(() => toast('Failed to fetch drugs', 'error'));
  }, [toast]);

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post('/dispenses', {
        ...form,
        quantity_dispensed: Number(form.quantity_dispensed),
        cost: Number(form.cost),
      });
      toast('Drug dispensed', 'success');
      setForm({
        drug_id: '',
        patient_name: '',
        quantity_dispensed: '',
        cost: '',
      });
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to dispense', 'error');
    }
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role={user?.role} />
      <div className="flex-1 flex flex-col">
        <Navbar user={user} onLogout={logout} />
        <main className="p-6 max-w-lg mx-auto">
          <h2 className="text-xl font-bold mb-4">Dispense Drug</h2>
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-4 bg-white rounded shadow p-6"
          >
            <label className="block text-gray-700 font-medium">Drug</label>
            <select
              name="drug_id"
              value={form.drug_id}
              onChange={handleChange}
              required
              className="mb-2 px-3 py-2 border rounded"
            >
              <option value="">Select drug</option>
              {drugs.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.dosage})
                </option>
              ))}
            </select>
            <Input
              label="Patient Name"
              name="patient_name"
              value={form.patient_name}
              onChange={handleChange}
              required
            />
            <Input
              label="Quantity Dispensed"
              name="quantity_dispensed"
              type="number"
              min="1"
              value={form.quantity_dispensed}
              onChange={handleChange}
              required
            />
            <Input
              label="Cost"
              name="cost"
              type="number"
              min="0"
              value={form.cost}
              onChange={handleChange}
              required
            />
            <button
              type="submit"
              className="w-full py-2 rounded bg-primary text-white font-semibold hover:bg-primary/90 transition"
              disabled={loading}
            >
              {loading ? 'Dispensing...' : 'Dispense'}
            </button>
          </form>
        </main>
      </div>
    </div>
  );
}
