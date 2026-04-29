const statusMap: Record<string, string> = {
  success: 'pill-success',
  warning: 'pill-warning',
  danger: 'pill-danger',
  info: 'pill-info',
  neutral: 'pill-neutral',
};

export function StatusPill({
  text,
  tone = 'neutral',
}: {
  text: string;
  tone?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
}) {
  return <span className={`status-pill ${statusMap[tone]}`}>{text}</span>;
}
