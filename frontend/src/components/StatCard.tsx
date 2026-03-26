interface StatCardProps {
  title: string;
  value: string;
  description: string;
}

export function StatCard({ title, value, description }: StatCardProps) {
  return (
    <div className="panel stat-card">
      <span className="stat-title">{title}</span>
      <strong className="stat-value">{value}</strong>
      <p className="muted">{description}</p>
    </div>
  );
}

