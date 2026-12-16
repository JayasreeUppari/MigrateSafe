import { AlertOctagon, AlertTriangle, Info } from 'lucide-react';
const icons = { high: AlertOctagon, medium: AlertTriangle, low: Info };
export default function RiskCard({ finding }) {
  const Icon = icons[finding.severity] || Info;
  return (
    <article className={`card risk ${finding.severity}`}>
      <Icon size={20} />
      <div><h3>{finding.title}</h3><p className="muted">{finding.detail}</p></div>
      <span className={`badge ${finding.severity}`}>{finding.severity}</span>
    </article>
  );
}
