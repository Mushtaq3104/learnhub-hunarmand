function StatCard({ label, value, hint }) {
  return (
    <div className="card border-0 shadow-sm h-100">
      <div className="card-body">
        <div className="text-muted small">{label}</div>
        <div className="fs-3 fw-bold">{value}</div>
        {hint && <div className="small text-secondary">{hint}</div>}
      </div>
    </div>
  );
}

export default StatCard;
