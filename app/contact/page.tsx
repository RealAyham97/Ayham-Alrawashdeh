import { ContactForm } from "@/components/contact-form";
import { Reveal } from "@/components/reveal";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { profile } from "@/content/profile";
import { pageMeta } from "@/lib/seo";
import { Linkedin } from "lucide-react";

export const metadata = pageMeta({
  title: "Contact",
  description:
    "Get in touch with Aiham AlRawashdeh about web development, dashboards, and digital marketing projects, in Amman and remotely.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <SiteNav />
      <main>
        <section className="u-gutter rule-b pt-8 pb-8">
          <Reveal>
            <h1 className="t-display-l text-text">Contact</h1>
          </Reveal>
        </section>

        <section className="u-gutter py-10 lg:py-12">
          <div className="grid gap-10 md:grid-cols-[1fr_1.6fr] md:gap-12">
            {/* Contact details */}
            <Reveal className="space-y-8">
              <div className="space-y-2">
                <p className="t-mono-eyebrow text-text-muted">Let's talk</p>
                <p className="text-text-muted leading-relaxed">{profile.availability}</p>
                <p className="text-text-muted leading-relaxed">
                  Tell me what you need and I'll reply within 24 hours.
                </p>
              </div>

              <ul className="space-y-4">
                <li>
                  <a
                    href={profile.socials.linkedin}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="group flex items-center gap-3 text-sm text-text-muted hover:text-text"
                  >
                    <span className="flex h-11 w-11 items-center justify-center border-[3px] border-border group-hover:bg-surface-2">
                      <Linkedin size={18} />
                    </span>
                    LinkedIn
                  </a>
                </li>
              </ul>
            </Reveal>

            {/* Contact form */}
            <Reveal>
              <ContactForm />
            </Reveal>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
