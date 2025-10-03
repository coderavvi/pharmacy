export default function Navbar({ user, onLogout }) {
  return (
    <header className="w-full h-16 bg-white border-b flex items-center justify-between px-6">
      <div className="font-semibold text-lg text-primary">
        Pharmacy Inventory
      </div>
      <div className="flex items-center gap-4">
        <span className="text-gray-700">{user?.name}</span>
        <button
          className="px-3 py-1 rounded bg-primary text-white hover:bg-primary/90 transition"
          onClick={onLogout}
        >
          Logout
        </button>
      </div>
    </header>
  );
}
