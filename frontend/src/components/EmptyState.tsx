export function EmptyState({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="empty-state card-soft">
      <h3>{title}</h3>
      {description && <p className="muted">{description}</p>}
    </div>
  );
}
