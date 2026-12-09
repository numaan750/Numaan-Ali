import { ArrowDownRight, Mail } from "lucide-react";
import SectionHeading from "@/components/ui/SectionHeading";
import SocialLinks from "@/components/ui/SocialLinks";
import Button from "@/components/ui/Button";
import ScrollReveal from "@/components/animations/ScrollReveal";
import MagneticButton from "@/components/animations/MagneticButton";
import ContactForm from "@/components/sections/ContactForm";
import CopyEmail from "@/components/sections/CopyEmail";
import { portfolio } from "@/data/portfolio";
import { siteConfig } from "@/config/site";
import { getEmailHref, getSocialLinks } from "@/lib/content";

/** Final call to action: contact details and the form. */
export default function Contact({ formConfigured }) {
  const { contact, availability, ui } = portfolio;
  const emailHref = getEmailHref();
  const hasSocials = getSocialLinks().length > 0;

  return (
    <section id="contact" className="section overflow-clip" aria-labelledby="contact-title">
      <div className="container-x">
        <div className="relative flex flex-col items-center justify-center py-10 text-center">
          <div className="relative">
            <SectionHeading
              index="07"
              eyebrow={contact.eyebrow}
              heading={contact.heading}
              description={contact.description}
              headingId="contact-title"
              align="center"
              className="relative"
            />
          </div>

          <ScrollReveal className="relative mt-12 flex flex-wrap justify-center gap-3" y={24} stagger={0.08}>
            <MagneticButton>
              <Button href={contact.cta.href} icon={<ArrowDownRight strokeWidth={1.75} />} iconMotion="down">
                {contact.cta.label}
              </Button>
            </MagneticButton>
            {emailHref ? (
              <MagneticButton>
                <Button href={emailHref} variant="ghost" icon={<Mail strokeWidth={1.75} />}>
                  {contact.emailLabel}
                </Button>
              </MagneticButton>
            ) : null}
          </ScrollReveal>
        </div>

        <div className="mt-8 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-12">
          <ScrollReveal as="dl" className="flex flex-col gap-8 lg:col-span-4" y={30} stagger={0.08}>
            {emailHref ? (
              <div className="border-t border-line pt-6">
                <dt className="type-mono text-fg-3">{contact.emailLabel}</dt>
                <dd className="mt-3 flex items-center justify-between gap-4">
                  <a href={emailHref} className="link-underline min-w-0 font-display text-xl break-all text-fg sm:text-2xl">
                    {contact.email}
                  </a>
                  <CopyEmail email={contact.email} label={ui.copyEmail} copiedLabel={ui.copied} />
                </dd>
              </div>
            ) : null}
            {contact.phone ? (
              <div className="border-t border-line pt-6">
                <dt className="type-mono text-fg-3">{contact.phoneLabel}</dt>
                <dd className="mt-3 font-display text-xl text-fg sm:text-2xl">
                  <a href={`tel:${contact.phone.replace(/\s+/g, "")}`} className="link-underline">
                    {contact.phone}
                  </a>
                </dd>
              </div>
            ) : null}
            {contact.location ? (
              <div className="border-t border-line pt-6">
                <dt className="type-mono text-fg-3">{contact.locationLabel}</dt>
                <dd className="mt-3 text-lg text-fg">{contact.location}</dd>
              </div>
            ) : null}
            <div className="border-t border-line pt-6">
              <dt className="sr-only">{availability.label}</dt>
              <dd className="inline-flex items-center gap-3 text-fg">
                <span className="status-dot" data-available={String(availability.isAvailable)} aria-hidden="true" />
                {availability.isAvailable ? availability.label : availability.unavailableLabel}
              </dd>
            </div>
            {hasSocials ? (
              <div className="border-t border-line pt-6">
                <dt className="type-mono text-fg-3">{contact.socialLabel}</dt>
                <dd className="mt-4">
                  <SocialLinks />
                </dd>
              </div>
            ) : null}
          </ScrollReveal>

          <div className="lg:col-span-8">
            <ContactForm
              id={siteConfig.contactFormId}
              form={contact.form}
              email={contact.email}
              configured={formConfigured}
              showSetupHint={process.env.NODE_ENV !== "production"}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
