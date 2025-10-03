export default function AlertBadge({ type = 'info', children }) {
  const color =
    type === 'error'
      ? 'bg-red-100 text-red-700'
      : type === 'success'
      ? 'bg-green-100 text-green-700'
      : type === 'warning'
      ? 'bg-yellow-100 text-yellow-700'
      : 'bg-blue-100 text-blue-700';
  return (
    <span
      className={`inline-block px-3 py-1 rounded text-sm font-medium ${color}`}
    >
      {children}
    </span>
  );
}
