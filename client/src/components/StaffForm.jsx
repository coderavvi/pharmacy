import { useState } from 'react';
import { Input, Select } from './FormInputs.jsx';

export default function StaffForm({ onSubmit, loading }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role] = useState('staff'); // Only staff role allowed

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ name, email, password, role });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input
        label="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />
      <Input
        label="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <Input
        label="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      <button
        type="submit"
        className="w-full py-2 rounded bg-primary text-white font-semibold hover:bg-primary/90 transition"
        disabled={loading}
      >
        {loading ? 'Adding...' : 'Add Staff'}
      </button>
    </form>
  );
}
