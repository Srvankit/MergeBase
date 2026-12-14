import { Shell } from "@/components/layout/shell";
import { brand } from "@/config/brand";
import { getPreview } from "@/features/preview";
import { landingData } from "@/features/landing/data";
import { Motion } from "@/features/landing/motion";
import { Calls, Intro } from "@/features/landing/heading";
import { Explorer } from "@/features/landing/interactive";
import {
  Career,
  Features,
  Partners,
  Process,
  RouteMap,
} from "@/features/landing/story";
import { Circuit, HeroArt } from "@/features/landing/art";
import { faq } from "@/features/landing/content";
import { Plus } from "lucide-react";
import "@/features/landing/landing.css";
const title = brand.name + " | " + brand.headline;
const description =
  "Explore a preview of open-source bounties, guided practice and contribution records for developers, maintainers and teams.";
export const metadata = {
  title,
  description,
  openGraph: { type: "website", title, description, siteName: brand.name },
};
export default async function Home() {
  const [data, stage] = await Promise.all([landingData(), getPreview()]);
  return (
    <Shell>
      <Motion>
        <section className="hero">
          <div className="wrap hero-grid">
            <div className="lead">
              <p className="kicker">
                <span className="dot" /> Open-source developer economy
              </p>
              <h1 aria-label={brand.headline}>
                {brand.headline.split(" ").slice(0, 2).join(" ")}{" "}
                <span>{brand.headline.split(" ").slice(2).join(" ")}</span>
              </h1>
              <p className="copy">
                Discover open-source issues, solve meaningful problems and build
                a verified track record. Earn rewards on eligible funded work.
              </p>
              <Calls />
              <p className="caption">
                {stage.title} · Sample opportunities only ·{" "}
                <a className="underline" href="#discover">
                  Quick preview
                </a>
              </p>
            </div>
            <HeroArt {...data} />
          </div>
        </section>
        <RouteMap />
        <section id="discover" className="band wrap">
          <Intro tag="Discover" title="Find your next contribution.">
            Explore the planned marketplace. Change the opportunity type, filter
            by technology or inspect the sample repository.
          </Intro>
          <div id="bounties" className="mt-9">
            <Explorer {...data} />
          </div>
        </section>
        <Features {...data} />
        <Process {...data} />
        <Career {...data} />
        <Partners {...data} />
        <section id="faq" className="band wrap split">
          <Intro tag="FAQ" title="Before you contribute." />
          <div>
            {faq.map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <Plus size={18} aria-hidden />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="closing">
          <div className="wrap">
            <div className="enter">
              <p className="kicker">
                {stage.code} · {stage.title}
              </p>
              <h2>Your next opportunity starts with a contribution.</h2>
              <Calls />
            </div>
            <Circuit id="final" />
          </div>
        </section>
      </Motion>
    </Shell>
  );
}
