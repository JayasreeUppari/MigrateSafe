import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, ShieldAlert } from 'lucide-react';
import { riskService } from '../services/apiServices.js';
import useProjectScope from '../hooks/useProjectScope.js';
import ProjectSelect from '../components/ProjectSelect.jsx';
import AssessmentScore from '../components/AssessmentScore.jsx';
import RiskCard from '../components/RiskCard.jsx';
import Loading from '../components/Loading.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function RiskAssessment() {
  const { projects, projectId, setProjectId, loading: pLoading, error: pError } = useProjectScope();
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState('');

  const [runs, setRuns] = useState(0);

  // Assess again whenever the page opens or the project changes, so the result is never stale.
  useEffect(() => {
    if (!projectId) return undefined;
    let ignore = false; // drop a slow reply for a project the user has left
    setRunning(true); setError(''); setResult(null);
    riskService.run(projectId)
      .then((r) => { if (!ignore) setResult(r); })
      .catch((e) => { if (!ignore) setError(e.message); })
      .finally(() => { if (!ignore) setRunning(false); });
    return () => { ignore = true; };
  }, [projectId, runs]);

  if (pLoading) return <Loading />;
  if (pError) return <div className="alert">{pError}</div>;
  if (!projects.length) return <EmptyState icon={ShieldAlert} title="Create a project first" text="Assessments run against a project's resources and dependencies." action={<Link className="btn primary" to="/projects">Go to projects</Link>} />;

  return (
    <>
      <div className="page-head">
        <ProjectSelect projects={projects} value={projectId} onChange={setProjectId} />
        <button className="btn primary" onClick={() => setRuns(runs + 1)} disabled={running}><Play size={16} /> {running ? 'Running…' : 'Run assessment'}</button>
      </div>
      {error && <div className="alert">{error}</div>}
      {running ? <Loading label="Assessing migration risk…" /> : !result ? (
        !error && <EmptyState icon={ShieldAlert} title="No assessment yet" text="Run an assessment to score this project and list what could go wrong." />
      ) : (
        <>
          <section className="card summary">
            <AssessmentScore score={result.score} level={result.level} />
            <div>
              <h2>{result.level === 'low' ? 'Low risk' : result.level === 'medium' ? 'Moderate risk' : 'High risk'}</h2>
              <p className="muted">{result.resourceCount} resources · {result.dependencyCount} dependencies</p>
              <p className="muted">Assessed {new Date(result.assessedAt).toLocaleString()}</p>
            </div>
          </section>
          {result.migrationOrder?.length > 0 && (
            <section className="card" style={{ marginBottom: 18 }}>
              <h2>Migration order</h2>
              <p className="muted">Move step 1 first. Each step depends only on earlier steps, or on resources in the same loop.</p>
              <ol>{result.migrationOrder.map((wave, i) => <li key={i}>{wave.join(', ')}</li>)}</ol>
            </section>
          )}
          {result.findings.length === 0
            ? <EmptyState icon={ShieldAlert} title="No risks found" text="Nothing in the mapped resources and dependencies raised a concern." />
            : <div className="stack">{result.findings.map((f) => <RiskCard key={f.id} finding={f} />)}</div>}
        </>
      )}
    </>
  );
}
