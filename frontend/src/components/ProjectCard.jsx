import { ArrowRight, Pencil, Trash2 } from 'lucide-react';
export default function ProjectCard({ project, onEdit, onDelete }) {
  return (
    <article className="card project-card">
      <div className="card-top">
        <h3>{project.name}</h3>
        <span className={`badge ${project.status}`}>{project.status}</span>
      </div>
      <p className="muted clamp">{project.description || 'No description'}</p>
      <div className="route"><span>{project.sourceEnv}</span><ArrowRight size={14} /><span>{project.targetEnv}</span></div>
      <div className="card-actions">
        <button className="icon-btn" onClick={() => onEdit(project)} aria-label={`Edit ${project.name}`}><Pencil size={16} /></button>
        <button className="icon-btn danger-text" onClick={() => onDelete(project)} aria-label={`Delete ${project.name}`}><Trash2 size={16} /></button>
      </div>
    </article>
  );
}
