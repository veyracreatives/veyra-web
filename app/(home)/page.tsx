import type { Metadata, Viewport } from "next";
import { getContent } from "@/lib/supabase-admin";
import HomeClient from "./HomeClient";
import { displayPhone, homeMarkup } from "./home-markup";

/* Admin edits (WhatsApp number, email, logos) show up within a minute. */
export const revalidate = 60;

const SITE_URL = "https://www.veyracreatives.com";
const TITLE = "Veyra Creatives | Digital Marketing & Branding Agency in Navi Mumbai & Thane";
const DESCRIPTION =
  "Veyra Creatives & Digital Lab is a digital marketing and branding agency in Navi Mumbai and Thane. Social media, Meta ads, websites, logos, reels and influencer marketing. Book a free brand audit.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Veyra Creatives & Digital Lab",
    title: TITLE,
    description: "Brands, reels, Meta ads and websites for businesses in Navi Mumbai and Thane. Book a free brand audit.",
    locale: "en_IN",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Veyra Creatives & Digital Lab" }],
  },
  other: { "geo.region": "IN-MH", "geo.placename": "Thane, Navi Mumbai" },
};

export const viewport: Viewport = {
  themeColor: "#0B0B0C",
  colorScheme: "light",
};

/* Questions here must match the FAQ shown on the page (home-markup.ts). */
const FAQ = [
  ["What does the free brand audit include?", "A 30-minute call where we review your brand, Instagram, ads and website, then tell you the three things to fix first. No obligation."],
  ["How much does a project cost?", "Every business is different. After the audit call we send a clear, flat quote based on your goals and scope."],
  ["Do you only work in Navi Mumbai and Thane?", "That is our home base and we can meet you there. Online, we work with brands anywhere in India."],
  ["How do monthly retainers work?", "You pay a fixed monthly fee for content, posting and ad management. Your ad budget is separate and goes straight to Meta."],
  ["Do you stay after launch?", "Yes. Most clients stay on a monthly plan so we keep testing, posting and improving."],
];

export default async function Home() {
  const { content } = await getContent();
  const phone = displayPhone(content.whatsappNumber).replace(/ /g, "-");

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#site`,
        url: `${SITE_URL}/`,
        name: "Veyra Creatives",
        inLanguage: "en-IN",
        publisher: { "@id": `${SITE_URL}/#business` },
      },
      {
        "@type": "ProfessionalService",
        "@id": `${SITE_URL}/#business`,
        telephone: phone,
        email: content.contactEmail,
        slogan: "Brands, built like experiments.",
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <HomeClient html={homeMarkup(content)} />
    </>
  );
}
