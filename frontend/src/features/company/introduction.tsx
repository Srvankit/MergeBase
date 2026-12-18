import Link from "next/link";
import { Shell } from "@/components/layout/shell";
import { Weave } from "./shared";
import "./company.css";
export function Introduction({ talent }: { talent: boolean }) {
  return (
    <Shell section={talent ? "talent" : "companies"}>
      <div className="wrap co co-public">
        <section className="co-hero">
          <Weave />
          <small>
            MergeBase / {talent ? "Talent" : "For companies"} · local preview
          </small>
          <h1>
            {talent
              ? "Your work, on your terms."
              : "Meet the people behind the patch."}
          </h1>
          <p>
            {talent
              ? "Choose what to publish. Give recruiters a window into your work and close it whenever you want."
              : "Start a conversation with developers who want to be found. Explore accepted changes in context, from the repository to the review."}
          </p>
          <div className="row">
            <Link
              href={
                talent
                  ? "/workspace/hunter/profile/privacy"
                  : "/workspace/company"
              }
            >
              {talent ? "Manage visibility" : "Open company workspace"} →
            </Link>
            <Link href={talent ? "/business" : "/talent"}>
              {talent ? "For companies" : "How discovery works"} ↗
            </Link>
          </div>
        </section>
        <h2>Follow the work.</h2>
        <div className="co-metrics">
          {[
            [
              "Read the change",
              "Look at the technical setting of accepted contributions. Self-reported skills and practice have their own labels.",
            ],
            [
              "Explore a Passport",
              "Developers decide whether to share a Contribution Passport. Learning evidence has separate controls.",
            ],
            [
              "Ask first",
              "Only opted-in public profiles enter discovery. One simulated introduction per organization. No contact exchange.",
            ],
            [
              "Support the project",
              "Sponsorship requires independent Funder access and repository consent. Paid trials are a future concept.",
            ],
          ].map(([title, body], i) => (
            <article key={title}>
              <small>0{i + 1} / 04</small>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
        <p>
          All activity is simulated on this device. Published work informs
          questions and cannot establish hiring suitability.
        </p>
      </div>
    </Shell>
  );
}
