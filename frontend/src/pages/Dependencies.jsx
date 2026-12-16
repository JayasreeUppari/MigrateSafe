import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Network, Trash2 } from 'lucide-react';
import { dependencyService, resourceService } from '../services/apiServices.js';
import useProjectScope from '../hooks/useProjectScope.js';
import ProjectSelect from '../components/ProjectSelect.jsx';
import DependencyForm from '../components/DependencyForm.jsx';
import Loading from '../components/Loading.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function Dependencies() {
  const { projects, projectId, setProjectId, loading: pLoading, error: pError } = useProjectScope();
  const [resources, setResources] = useState([]);
  const [deps, setDeps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    if (!projectId) return;
    setLoading(true); setError('');
    Promise.all([resourceService.list(projectId), dependencyService.list(projectId)])
      .then(([r, d]) => { setResources(r); setDeps(d); })
      .catch((e) => setError(e.message)).finally(() => setLoading(false));
  };
  useEffect(load, [projectId]);

  const name = (id) => resources.find((r) => r.id === id)?.name || 'Deleted resource';
  const add = async (data) => { await dependencyService.create({ ...data, projectId }); load(); };
  const remove = async (id) => { try { await dependencyService.remove(id); load(); } catch (e) { setError(e.message); } };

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
          {deps.length === 0 ? (
            <EmptyState icon={Network} title="No dependencies mapped" text="Record what each resource relies on so the assessment can find shared risks." />
          ) : (
            <ul className="dep-list">
              {deps.map((d) => (
                <li key={d.id} className="card">
                  <strong>{name(d.sourceId)}</strong><span className="muted">{d.type}</span><ArrowRight size={14} /><strong>{name(d.targetId)}</strong>
                  <button className="icon-btn danger-text push" onClick={() => remove(d.id)} aria-label="Delete dependency"><Trash2 size={16} /></button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}
