export function Input({ label, ...props }) {
  return (
    <div className="mb-4">
      <label className="block mb-1 text-gray-700 font-medium">{label}</label>
      <input
        className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-primary"
        {...props}
      />
    </div>
  );
}

export function Select({ label, children, ...props }) {
  return (
    <div className="mb-4">
      <label className="block mb-1 text-gray-700 font-medium">{label}</label>
      <select
        className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-primary"
        {...props}
      >
        {children}
      </select>
    </div>
  );
}
