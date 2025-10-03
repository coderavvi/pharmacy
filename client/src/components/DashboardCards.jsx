export default function DashboardCards({ cards }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 my-6">
      {cards.map((card) => (
        <div
          key={card.label}
          className="bg-white rounded shadow p-5 flex flex-col items-center"
        >
          <div className="text-3xl mb-2">{card.icon}</div>
          <div className="text-lg font-semibold">{card.label}</div>
          <div className="text-2xl text-primary font-bold">{card.value}</div>
        </div>
      ))}
    </div>
  );
}
