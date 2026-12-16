export default function AssessmentScore({ score, level }) {
  const r = 52, c = 2 * Math.PI * r;
  return (
    <div className={`score ${level}`} role="img" aria-label={`Risk score ${score} out of 100, ${level}`}>
      <svg viewBox="0 0 120 120" width="140" height="140">
        <circle cx="60" cy="60" r={r} className="track" />
        <circle cx="60" cy="60" r={r} className="arc" strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} transform="rotate(-90 60 60)" />
      </svg>
      <div className="score-num"><strong>{score}</strong><span>{level} risk</span></div>
    </div>
  );
}
