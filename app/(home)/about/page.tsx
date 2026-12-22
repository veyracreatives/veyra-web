import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import { getContent } from "@/lib/supabase-admin";
import { displayPhone } from "../home-markup";
import AboutNav from "./AboutNav";

/* Admin edits (WhatsApp number, email) show up within a minute. */
export const revalidate = 60;

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Meet Veyra Creatives & Digital Lab, founded by Rutvi Karad and Dibesh Dinesan. A creative and digital marketing studio for brands in Navi Mumbai, Thane and beyond.",
  alternates: { canonical: "/about" },
  openGraph: { url: "/about", title: "About Veyra Creatives & Digital Lab" },
};

export const viewport: Viewport = { themeColor: "#0B0B0C", colorScheme: "light" };

/* Keep these in step with the services and process on the home page (home-markup.ts). */
const SERVICES = [
  ["Social media & Meta ads", "We plan, post and run ads that bring enquiries, not just likes."],
  ["Website development", "Fast websites that look premium and rank on Google."],
  ["Logo & branding", "A logo and system your customers remember after one look."],
  ["Content Studio", "Reels, product shoots and motion graphics made in-house."],
  ["Influencer marketing", "We find creators who fit your brand and run the campaign end to end."],
];

const PROCESS = [
  ["Observe", "We audit your brand, socials, ads and competitors. Free."],
  ["Hypothesise", "A clear plan: who to reach, what to say, where to spend."],
  ["Create", "Brand, reels, ads and website made by one in-house team."],
  ["Launch", "We go live, then test small before spending big."],
  ["Measure & grow", "Monthly reports with real numbers. Winners get scaled."],
];

function Steps({ items }: { items: string[][] }) {
  return (
    <ol className="lst5">
      {items.map(([title, text], i) => (
        <li key={title}>
          <b>0{i + 1}</b>
          <h3>{title}</h3>
          <p>{text}</p>
        </li>
      ))}
    </ol>
  );
}

export default async function About() {
  const { content } = await getContent();
  const wa = content.whatsappNumber.replace(/\D/g, "");
  const phone = displayPhone(wa);

  return (
    <div className="vy">
      <AboutNav />
      <main className="wrap ab">
        <span className="lab">About Veyra</span>
        <h1>
          Two founders. One <em className="g">lab.</em>
        </h1>
        <p className="lead">
          Veyra Creatives &amp; Digital Lab is a creative and digital marketing studio for brands in Navi Mumbai, Thane and beyond. We treat every
          project like an experiment: look closely, try an idea, measure it, and keep what works.
        </p>

        <section className="absec">
          <span className="lab">The founders</span>
          <h2>You talk to the people doing the work.</h2>
          <div className="ppl">
            <article className="per">
              <Image src="/v2/rutvi.jpg" alt="Rutvi Karad" width={520} height={578} priority />
              <div>
                <h3>Rutvi Karad</h3>
                <span>Founder · Creative Director</span>
                <p>Brand strategy and creative direction. Ask her about positioning, campaigns and content.</p>
                <a href="https://www.instagram.com/rutvikarad/" target="_blank" rel="noopener">
                  Instagram @rutvikarad ↗
                </a>
              </div>
            </article>
            <article className="per">
              <Image src="/v2/dibesh.jpg" alt="Dibesh Dinesan" width={520} height={578} />
              <div>
                <h3>Dibesh Dinesan</h3>
                <span>Co-founder · Design Lead</span>
                <p>UI/UX, design systems and motion. Ask him about websites, apps and reels.</p>
              </div>
            </article>
          </div>
        </section>

        <section className="absec">
          <span className="lab">What we do</span>
          <h2>Five services, one team.</h2>
          <Steps items={SERVICES} />
        </section>

        <section className="absec">
          <span className="lab">How we work</span>
          <h2>Every project follows the same method.</h2>
          <Steps items={PROCESS} />
        </section>

        <section className="absec abend">
          <h2>
            Start with a free <em className="g">brand audit.</em>
          </h2>
          <p>A 30-minute call where we review your brand, Instagram, ads and website, then tell you the three things to fix first.</p>
          <div className="ctas">
            <Link className="btn" href="/#contact">
              <span className="p">Book a free audit</span>
              <span className="c">→</span>
            </Link>
            <a className="ghost" href={`https://wa.me/${wa}`}>
              WhatsApp {phone}
            </a>
          </div>
        </section>
      </main>
      <footer className="abf">
        <div className="wrap">
          <div className="fcols">
            <div className="fbrand">
              <p>
                Veyra Creatives &amp; Digital Lab
                <br />
                Navi Mumbai · Thane · India
              </p>
            </div>
            <div>
              <h5>Lab</h5>
              <Link href="/#work">Work</Link>
              <Link href="/#services">Services</Link>
              <Link href="/#contact">Contact</Link>
            </div>
            <div>
              <h5>Connect</h5>
              <a href="https://instagram.com/veyralab.in">Instagram ↗</a>
              <a href="https://linkedin.com/company/veyracreativesanddigitallab/">LinkedIn ↗</a>
              <a href="https://dinein.veyracreatives.com">Veyra Dine In ↗</a>
              <a href="https://academy.veyracreatives.com">Veyra Academy ↗</a>
            </div>
            <div>
              <h5>Contact</h5>
              <a href={`mailto:${content.contactEmail}`}>{content.contactEmail}</a>
              <a href={`https://wa.me/${wa}`}>{phone}</a>
            </div>
          </div>
          <div className="fbot">
            <span>© 2026 Veyra Lab</span>
            <Link href="/">Back to home</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
