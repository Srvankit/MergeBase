import { ArrowRight, CirclePlay } from "lucide-react";
export function Intro({
  tag,
  title,
  children,
}: {
  tag: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="intro enter">
      <p className="kicker">{tag}</p>
      <h2>{title}</h2>
      {children && <p className="copy">{children}</p>}
    </div>
  );
}
export function Calls() {
  return (
    <div className="row">
      <a
        className="action"
        data-look="primary"
        data-size="lg"
        href="/marketplace"
      >
        Explore Opportunities <ArrowRight aria-hidden />
      </a>
      <a
        className="action"
        data-look="secondary"
        data-size="lg"
        href="#workflow"
      >
        <CirclePlay aria-hidden />
        See How It Works
      </a>
    </div>
  );
}
