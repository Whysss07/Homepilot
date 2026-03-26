interface ModuleCardProps {
  title: string;
  description: string;
  bullets: string[];
}

export function ModuleCard({ title, description, bullets }: ModuleCardProps) {
  return (
    <div className="panel module-card">
      <h3>{title}</h3>
      <p className="muted">{description}</p>
      <ul>
        {bullets.map((bullet) => (
          <li key={bullet}>{bullet}</li>
        ))}
      </ul>
    </div>
  );
}

