export default function ProjectSelect({ projects, value, onChange }) {
  return (
    <label className="project-select">
      <span>Project</span>
      <select value={value || ''} onChange={(e) => onChange(e.target.value)}>
        {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
    </label>
  );
}
