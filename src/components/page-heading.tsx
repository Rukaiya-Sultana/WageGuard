import { T } from "@/components/language";

export function PageHeading({ label, title, description, action }: {
  label: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return <header className="page-heading">
    <div><div className="eyebrow"><T>{label}</T></div><h1><T>{title}</T></h1><p><T>{description}</T></p></div>
    {action}
  </header>;
}
