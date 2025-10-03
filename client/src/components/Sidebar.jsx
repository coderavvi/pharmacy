import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: '🏠', admin: true },
  { to: '/admin/inventory', label: 'Inventory', icon: '💊', admin: true },
  { to: '/admin/requests', label: 'Requests', icon: '📦', admin: true },
  { to: '/admin/reports', label: 'Reports', icon: '📊', admin: true },
  { to: '/admin/staff', label: 'Staff', icon: '👥', admin: true },
  { to: '/staff/dashboard', label: 'Dashboard', icon: '🏠', staff: true },
  { to: '/staff/dispense', label: 'Dispense', icon: '💊', staff: true },
  { to: '/staff/requests', label: 'Requests', icon: '📦', staff: true },
];

export default function Sidebar({ role }) {
  return (
    <aside className="h-screen w-56 bg-white border-r flex flex-col p-4">
      <div className="text-2xl font-bold mb-8 text-primary">Sick Bay</div>
      <nav className="flex-1 flex flex-col gap-2">
        {navItems
          .filter((item) => item[role])
          .map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded hover:bg-primary/10 transition ${
                  isActive ? 'bg-primary/10 text-primary' : 'text-gray-700'
                }`
              }
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
      </nav>
    </aside>
  );
}
