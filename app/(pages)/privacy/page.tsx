import type { Metadata } from 'next';
import { SiteFooter } from '@/components/site/site-footer';
import { SiteHeader } from '@/components/site/site-header';
import { COMPANY } from '@/lib/company';

export const metadata: Metadata = {
  title: 'Privacy',
  description: 'What Nomad Estate keeps about you, why, who receives it and how to have it deleted.',
  // Remove together with the draft notice once the text is reviewed and the company details are real.
  robots: { index: false },
};

const SECTIONS: { title: string; body?: string; items?: string[] }[] = [
  {
    title: 'What we keep, and why',
    items: [
      'Your account: email, name, phone, date of birth, country and city, and a one-way fingerprint of your password (never the password itself). Agencies also give company details. We need these to run the account you asked for.',
      'If you sign in with Google, we receive your name and email from Google.',
      'Sign-in records: the time and internet (IP) address of your last sign-in, and failed attempts, to protect accounts.',
      'Properties you save, and inquiries you send. The agent and agency of that listing get your message, how you want to be contacted, your name and email, and your phone number if you ask for a call. The agent is also sent this by email.',
      'Messages from the contact form, with any file you attach, so we can answer you.',
      'If an agency adds you as one of its agents, using your email, it sees your name and email.',
    ],
  },
  {
    title: 'Optional: what you are looking for',
    body: 'Investors can tell us a budget, a goal and countries they are considering. We use the answers to decide which places and listings to add. Agencies do not see them. Answering is your choice, and you can change or delete the answers on your profile at any time.',
  },
  {
    title: 'Searches, views and AI questions',
    items: [
      'We keep what was searched for and how many listings matched, without your account or internet address. Please do not type personal details into the search box.',
      'We count how often each listing is opened.',
      'Text you type into search by description or into a country question is sent to our AI service, which may use an outside AI provider. We record which feature was used, its size and cost and, if you are signed in, your account.',
    ],
  },
  {
    title: 'What your browser stores',
    body: 'Your browser keeps what is needed to keep you signed in, your colour theme and whether you have already seen the opening animation. We use no advertising or tracking cookies.',
  },
  {
    title: 'Other services that receive data',
    items: [
      'OpenFreeMap, which draws the maps, receives your internet address when a map loads.',
      'ImgBB hosts property photos. It receives the photos agencies upload, and your internet address when you view them.',
      'Google, only if you choose to sign in with Google.',
      'The companies that host our site and send our email.',
    ],
  },
  {
    title: 'How long we keep it',
    body: 'We keep account data, saved properties, inquiries and your optional answers until your account is deleted. To have it deleted, write to us at the address below. Search records and view counts are not linked to you.',
  },
  {
    title: 'Your rights',
    body: 'Under EU data protection law you can ask for a copy of your data, have it corrected or deleted, object to or limit how we use it, and take it elsewhere. You can also complain to your data protection authority (in Romania, ANSPDCP).',
  },
];

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto min-h-[70vh] w-full max-w-3xl px-5 pt-10 pb-20 sm:px-8">
        <p role="note" className="rounded-xl border border-dashed p-4 text-sm">
          Draft, not yet reviewed by a lawyer.
        </p>
        <h1 className="font-display mt-8 text-4xl font-semibold">Privacy</h1>
        <p className="mt-3 text-muted-foreground">
          {COMPANY.legalName} ({COMPANY.registration}), {COMPANY.address.join(', ')}, decides how the data below is used. Last updated 12 December 2026.
        </p>
        {SECTIONS.map((s) => (
          <section key={s.title} className="mt-10">
            <h2 className="font-display text-xl font-semibold">{s.title}</h2>
            {s.body && <p className="mt-3 leading-relaxed text-muted-foreground">{s.body}</p>}
            {s.items && (
              <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-muted-foreground">
                {s.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
        <section className="mt-10">
          <h2 className="font-display text-xl font-semibold">Contact us</h2>
          <p className="mt-3 text-muted-foreground">
            <a href={`mailto:${COMPANY.email}`} className="font-medium text-foreground underline underline-offset-4">
              {COMPANY.email}
            </a>
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
