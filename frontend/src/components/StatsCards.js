const StatsCards = ({ stats }) => {
  const cards = [
    { label: "Total Tasks", value: stats.total || 0 },
    { label: "Completed", value: stats.completed || 0 },
    { label: "Overdue", value: stats.overdue || 0 }
  ];

  return (
    <div className="stats-grid">
      {cards.map((card) => (
        <div key={card.label} className="card stat-card">
          <h3>{card.label}</h3>
          <p>{card.value}</p>
        </div>
      ))}
    </div>
  );
};

export default StatsCards;
