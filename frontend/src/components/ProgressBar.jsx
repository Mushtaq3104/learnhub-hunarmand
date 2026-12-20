function ProgressBar({ value }) {
  return (
    <div className="progress" style={{ height: 10 }} title={`${value}% complete`}>
      <div
        className={`progress-bar ${value === 100 ? 'bg-success' : ''}`}
        role="progressbar"
        style={{ width: `${value}%` }}
        aria-valuenow={value}
        aria-valuemin="0"
        aria-valuemax="100"
      ></div>
    </div>
  );
}

export default ProgressBar;
