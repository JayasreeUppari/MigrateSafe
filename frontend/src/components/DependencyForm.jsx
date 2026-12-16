import { useState } from 'react';
import Field from './Field.jsx';

export const DEP_TYPES = ['connects to', 'reads from', 'writes to', 'authenticates with', 'runs on'];

export default function DependencyForm({ resources, onSubmit }) {
  const [f, setF] = useState({ sourceId: '', type: DEP_TYPES[0], targetId: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!f.sourceId || !f.targetId) return setErr('Choose both resources');
    if (f.sourceId === f.targetId) return setErr('A resource cannot depend on itself');
    setErr(''); setBusy(true);
    try { await onSubmit(f); setF({ ...f, sourceId: '', targetId: '' }); } catch (x) { setErr(x.message); }
    setBusy(false);
  };

  const opts = <>{<option value="">Select…</option>}{resources.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</>;
  return (
    <form className="card dep-form" onSubmit={submit} noValidate>
      <div className="row three">
        <Field label="Resource"><select value={f.sourceId} onChange={set('sourceId')}>{opts}</select></Field>
        <Field label="Relationship"><select value={f.type} onChange={set('type')}>{DEP_TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
        <Field label="Depends on"><select value={f.targetId} onChange={set('targetId')}>{opts}</select></Field>
      </div>
      {err && <div className="alert">{err}</div>}
      <button className="btn primary" disabled={busy}>{busy ? 'Adding…' : 'Add dependency'}</button>
    </form>
  );
}
