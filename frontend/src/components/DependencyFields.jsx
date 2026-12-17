import { DEP_TYPES } from './DependencyForm.jsx';

// The three dropdowns for one dependency, used for editing saved and suggested links.
export default function DependencyFields({ value, resources, onChange }) {
  const set = (k) => (e) => onChange({ ...value, [k]: e.target.value });
  const options = resources.map((r) => <option key={r.id} value={r.id}>{r.name}</option>);
  return (
    <>
      <select aria-label="Resource" value={value.sourceId} onChange={set('sourceId')}>{options}</select>
      <select aria-label="Relationship" value={value.type} onChange={set('type')}>{DEP_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
      <select aria-label="Depends on" value={value.targetId} onChange={set('targetId')}>{options}</select>
    </>
  );
}
