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

  const cacheKey = (id) => `ms_risk_${id}`;
  useEffect(() => {
    setError('');
    try { setResult(JSON.parse(localStorage.getItem(cacheKey(projectId))) || null); }
    catch { setResult(null); }
  }, [projectId]);

  const run = async () => {
    setRunning(true); setError('');
    try {
      const r = await riskService.run(projectId);
      setResult(r);
      localStorage.setItem(cacheKey(projectId), JSON.stringify(r));
    } catch (e) { setError(e.message); setResult(null); }
    setRunning(false);
  };

  if (pLoading) return <Loading />;
  if (pError) return <div className="alert">{pError}</div>;
  if (!projects.length) return <EmptyState icon={ShieldAlert} title="Create a project first" text="Assessments run against a project's resources and dependencies." action={<Link className="btn primary" to="/projects">Go to projects</Link>} />;

  return (
    <>
      <div className="page-head">
        <ProjectSelect projects={projects} value={projectId} onChange={setProjectId} />
        <button className="btn primary" onClick={run} disabled={running}><Play size={16} /> {running ? 'Running…' : 'Run assessment'}</button>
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
          {result.findings.length === 0
            ? <EmptyState icon={ShieldAlert} title="No risks found" text="Nothing in the mapped resources and dependencies raised a concern." />
            : <div className="stack">{result.findings.map((f) => <RiskCard key={f.id} finding={f} />)}</div>}
        </>
      )}
    </>
  );
}
