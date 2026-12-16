import { Pencil, Trash2 } from 'lucide-react';
export default function ResourceTable({ resources, onEdit, onDelete }) {
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Name</th><th>Type</th><th>Environment</th><th>Criticality</th><th aria-label="Actions" /></tr></thead>
        <tbody>
          {resources.map((r) => (
            <tr key={r.id}>
              <td className="strong">{r.name}</td><td>{r.type}</td><td>{r.environment}</td>
              <td><span className={`badge ${r.criticality}`}>{r.criticality}</span></td>
              <td className="cell-actions">
                <button className="icon-btn" onClick={() => onEdit(r)} aria-label={`Edit ${r.name}`}><Pencil size={16} /></button>
                <button className="icon-btn danger-text" onClick={() => onDelete(r)} aria-label={`Delete ${r.name}`}><Trash2 size={16} /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
