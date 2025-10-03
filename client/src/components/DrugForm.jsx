import { useState } from 'react';

export default function DrugForm({ initial, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState(
    initial || { name: '', dosage: '', stock: '', unit: '', expiry_date: '' }
  );

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <input
        name="name"
        value={form.name}
        onChange={handleChange}
        placeholder="Drug Name"
        required
        className="border rounded px-3 py-2"
      />
      <input
        name="dosage"
        value={form.dosage}
        onChange={handleChange}
        placeholder="Dosage (e.g. 500mg)"
        required
        className="border rounded px-3 py-2"
      />
      <input
        name="stock"
        value={form.stock}
        onChange={handleChange}
        placeholder="Stock"
        type="number"
        min="0"
        required
        className="border rounded px-3 py-2"
      />
      <input
        name="unit"
        value={form.unit}
        onChange={handleChange}
        placeholder="Unit (e.g. tablets, ml)"
        required
        className="border rounded px-3 py-2"
      />
      <input
        name="expiry_date"
        value={form.expiry_date}
        onChange={handleChange}
        placeholder="Expiry Date (YYYY-MM-DD)"
        type="date"
        required
        className="border rounded px-3 py-2"
      />
      <div className="flex gap-2 mt-2">
        <button
          type="submit"
          className="bg-primary text-white px-4 py-2 rounded hover:bg-primary/90"
          disabled={loading}
        >
          {loading ? 'Saving...' : 'Save'}
        </button>
        <button
          type="button"
          className="bg-gray-200 px-4 py-2 rounded"
          onClick={onCancel}
          disabled={loading}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
