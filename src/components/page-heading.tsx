export function PageHeading({ label, title, description, action }: {
  label: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return <header className="page-heading">
    <div><div className="eyebrow">{label}</div><h1>{title}</h1><p>{description}</p></div>
    {action}
  </header>;
}
