import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Network, Pencil, Sparkles, Trash2 } from 'lucide-react';
import { dependencyService, resourceService } from '../services/apiServices.js';
import useProjectScope from '../hooks/useProjectScope.js';
import ProjectSelect from '../components/ProjectSelect.jsx';
import DependencyForm from '../components/DependencyForm.jsx';
import DependencyFields from '../components/DependencyFields.jsx';
import Loading from '../components/Loading.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function Dependencies() {
  const { projects, projectId, setProjectId, loading: pLoading, error: pError } = useProjectScope();
  const [resources, setResources] = useState([]);
  const [deps, setDeps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [suggesting, setSuggesting] = useState(false);
  const [note, setNote] = useState('');
  const [editing, setEditing] = useState(null);

  const load = () => {
    if (!projectId) return;
    setLoading(true); setError('');
    Promise.all([resourceService.list(projectId), dependencyService.list(projectId)])
      .then(([r, d]) => { setResources(r); setDeps(d); })
      .catch((e) => setError(e.message)).finally(() => setLoading(false));
  };
  useEffect(() => { setSuggestions([]); setNote(''); setEditing(null); load(); }, [projectId]);

  const name = (id) => resources.find((r) => r.id === id)?.name || 'Deleted resource';
  const add = async (data) => { await dependencyService.create({ ...data, projectId }); load(); };
  const remove = async (id) => { try { await dependencyService.remove(id); load(); } catch (e) { setError(e.message); } };

  const suggest = async () => {
    setSuggesting(true); setError(''); setNote('');
    try {
      const found = await dependencyService.suggest(projectId);
      setSuggestions(found.map((s, i) => ({ ...s, key: `${Date.now()}-${i}` })));
      if (!found.length) setNote('No new dependencies were suggested.');
    } catch (e) { setError(e.message); }
    setSuggesting(false);
  };
  const dismiss = (key) => setSuggestions((list) => list.filter((s) => s.key !== key));
  const change = (next) => setSuggestions((list) => list.map((s) => (s.key === next.key ? next : s)));
  const accept = async ({ key, sourceId, targetId, type }) => {
    setError('');
    try { await add({ sourceId, targetId, type }); dismiss(key); } catch (e) { setError(e.message); }
  };
  const saveEdit = async () => {
    const { id, sourceId, targetId, type } = editing;
    setError('');
    try { await dependencyService.update(id, { sourceId, targetId, type }); setEditing(null); load(); } catch (e) { setError(e.message); }
  };

  if (pLoading) return <Loading />;
  if (pError) return <div className="alert">{pError}</div>;
  if (!projects.length) return <EmptyState icon={Network} title="Create a project first" text="Dependencies link resources inside a project." action={<Link className="btn primary" to="/projects">Go to projects</Link>} />;

  return (
    <>
      <div className="page-head"><ProjectSelect projects={projects} value={projectId} onChange={setProjectId} /></div>
      {error && <div className="alert">{error} <button className="link" onClick={load}>Try again</button></div>}
      {loading ? <Loading /> : resources.length < 2 ? (
        <EmptyState icon={Network} title="Add at least two resources" text="A dependency connects one resource to another." action={<Link className="btn primary" to="/resources">Go to resources</Link>} />
      ) : (
        <>
          <DependencyForm resources={resources} onSubmit={add} />
          <p><button className="btn" onClick={suggest} disabled={suggesting}><Sparkles size={16} /> {suggesting ? 'Thinking…' : 'Suggest with AI'}</button> {note && <span className="muted">{note}</span>}</p>
          {suggestions.length > 0 && (
            <>
              <p className="muted">AI suggestions are guesses. Check each one, change it if needed, then add or remove it.</p>
              <ul className="dep-list">
                {suggestions.map((s) => (
                  <li key={s.key} className="card">
                    <DependencyFields value={s} resources={resources} onChange={change} />
                    <button className="btn primary push" onClick={() => accept(s)}>Add</button>
                    <button className="btn" onClick={() => dismiss(s.key)}>Remove</button>
                    <small className="muted" style={{ flexBasis: '100%' }}>{s.reason}</small>
                  </li>
                ))}
              </ul>
            </>
          )}
          {deps.length === 0 ? (
            <EmptyState icon={Network} title="No dependencies mapped" text="Record what each resource relies on so the assessment can find shared risks." />
          ) : (
            <ul className="dep-list">
              {deps.map((d) => (
                <li key={d.id} className="card">
                  {editing?.id === d.id ? (
                    <>
                      <DependencyFields value={editing} resources={resources} onChange={setEditing} />
                      <button className="btn primary push" onClick={saveEdit}>Save</button>
                      <button className="btn" onClick={() => setEditing(null)}>Cancel</button>
                    </>
                  ) : (
                    <>
                      <strong>{name(d.sourceId)}</strong><span className="muted">{d.type}</span><ArrowRight size={14} /><strong>{name(d.targetId)}</strong>
                      <button className="icon-btn push" onClick={() => setEditing(d)} aria-label="Edit dependency"><Pencil size={16} /></button>
                      <button className="icon-btn danger-text" onClick={() => remove(d.id)} aria-label="Delete dependency"><Trash2 size={16} /></button>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}
