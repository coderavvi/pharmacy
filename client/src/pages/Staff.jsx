import Sidebar from '../components/Sidebar.jsx';
import Navbar from '../components/Navbar.jsx';

import Modal from '../components/Modal.jsx';
import StaffForm from '../components/StaffForm.jsx';
import axios from '../utils/axios.js';
import { useToast } from '../utils/toast.jsx';
import { useEffect, useState, useContext } from 'react';
import Table from '../components/Table.jsx';
import { AuthContext } from '../context/AuthContext.jsx';

export default function Staff() {
  const { user, logout } = useContext(AuthContext);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState({ open: false, mode: 'add', staff: null });
  const [confirmDelete, setConfirmDelete] = useState({
    open: false,
    staff: null,
  });
  const [actionLoading, setActionLoading] = useState(false);
  const toast = useToast();

  const fetchStaff = async () => {
    try {
      const res = await axios.get('/users');
      setStaff(res.data.users.filter((u) => u.role === 'staff'));
    } catch (err) {
      toast('Failed to fetch staff', 'error');
    }
  };

  useEffect(() => {
    fetchStaff();
    // eslint-disable-next-line
  }, []);

  const handleAdd = () => setModal({ open: true, mode: 'add', staff: null });
  const handleEdit = (staffObj) =>
    setModal({ open: true, mode: 'edit', staff: staffObj });
  const handleDelete = (staffObj) => {
    setConfirmDelete({ open: true, staff: staffObj });
  };

  const confirmDeleteStaff = async () => {
    if (!confirmDelete.staff) return;
    setActionLoading(true);
    try {
      await axios.delete(`/users/${confirmDelete.staff.id}`);
      toast('Staff deleted', 'success');
      fetchStaff();
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to delete', 'error');
    }
    setActionLoading(false);
    setConfirmDelete({ open: false, staff: null });
  };

  const handleModalSubmit = async (form) => {
    setActionLoading(true);
    try {
      if (modal.mode === 'add') {
        await axios.post('/users', form);
        toast('Staff added', 'success');
      } else {
        await axios.put(`/users/${modal.staff.id}`, form);
        toast('Staff updated', 'success');
      }
      setModal({ open: false, mode: 'add', staff: null });
      fetchStaff();
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to save', 'error');
    }
    setActionLoading(false);
  };

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role' },
    { key: 'created_at', label: 'Created At' },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex gap-2">
          <button
            className="bg-yellow-400 text-white px-2 py-1 rounded text-xs hover:bg-yellow-500"
            onClick={() => handleEdit(row)}
            disabled={actionLoading}
          >
            Edit
          </button>
          {user?.role === 'admin' && (
            <button
              className="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600"
              onClick={() => handleDelete(row)}
              disabled={actionLoading}
            >
              Delete
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role={user?.role} />
      <div className="flex-1 flex flex-col">
        <Navbar user={user} onLogout={logout} />
        <main className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Staff Management</h2>
            <button
              className="px-4 py-2 rounded bg-primary text-white font-semibold hover:bg-primary/90"
              onClick={handleAdd}
            >
              Add Staff
            </button>
          </div>
          <Table
            columns={columns}
            data={staff.map((s) => ({ ...s, actions: null }))}
          />
          {modal.open && (
            <Modal
              open={modal.open}
              onClose={() =>
                setModal({ open: false, mode: 'add', staff: null })
              }
              title={modal.mode === 'add' ? 'Add Staff' : 'Edit Staff'}
            >
              <StaffForm
                onSubmit={handleModalSubmit}
                loading={actionLoading}
                initial={modal.mode === 'edit' ? modal.staff : undefined}
              />
            </Modal>
          )}
          {confirmDelete.open && (
            <Modal
              open={confirmDelete.open}
              onClose={() => setConfirmDelete({ open: false, staff: null })}
              title="Confirm Delete"
            >
              <div className="mb-4">
                Are you sure you want to delete{' '}
                <b>{confirmDelete.staff?.name}</b>?
              </div>
              <div className="flex gap-2 justify-end">
                <button
                  className="px-4 py-2 rounded bg-gray-200 text-gray-700 hover:bg-gray-300"
                  onClick={() => setConfirmDelete({ open: false, staff: null })}
                  disabled={actionLoading}
                >
                  Cancel
                </button>
                <button
                  className="px-4 py-2 rounded bg-red-500 text-white hover:bg-red-600"
                  onClick={confirmDeleteStaff}
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </Modal>
          )}
        </main>
      </div>
    </div>
  );
}
