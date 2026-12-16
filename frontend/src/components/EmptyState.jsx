export default function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="state empty">
      {Icon && <Icon size={30} />}
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}
