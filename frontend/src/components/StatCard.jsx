export default function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="card stat-card">
      <div className="catalog-corner" />
      <div className="top-row">
        <div className="icon-wrap">
          <Icon />
        </div>
      </div>
      <div className="value">{value}</div>
      <div className="label">{label}</div>
    </div>
  );
}
