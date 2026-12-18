import { Instagram, Twitter, Mail, Heart } from 'lucide-react';

const COLUMNS = [
  {
    title: 'DISCOVER THE FIT',
    links: ['About', 'Contact', 'Careers', 'Press'],
  },
  {
    title: 'Explore',
    links: ['Discover', 'Aesthetics', 'Collections', 'Trends'],
  },
  {
    title: 'Legal',
    links: ['Privacy Policy', 'Terms of Service', 'Content & Licensing', 'Community Guidelines'],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-cocoa/10 bg-ivory-deep">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="grid gap-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <p className="font-serif text-xl tracking-[0.18em] text-cocoa">DISCOVER THE FIT</p>
            <p className="mt-3 max-w-xs font-serif text-sm italic leading-relaxed text-cocoa/60">
              YOUR STYLE. YOUR DISCOVERY.
            </p>
            <div className="mt-6 flex gap-3">
              {[
                { icon: Instagram, label: 'DISCOVER THE FIT on Instagram' },
                { icon: Twitter, label: 'DISCOVER THE FIT on Twitter' },
                { icon: Mail, label: 'Email DISCOVER THE FIT' },
              ].map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="#top"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-cocoa/15 text-cocoa/60 transition-colors hover:border-rose-deep hover:text-rose-deep"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="mb-4 text-[11px] font-medium uppercase tracking-widest2 text-cocoa/50">
                {col.title}
              </p>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l}>
                    <a
                      href="#top"
                      className="text-sm text-cocoa/70 transition-colors hover:text-cocoa"
                    >
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-cocoa/10 pt-6">
          <p className="text-[12px] text-cocoa/50">
            © {new Date().getFullYear()} DISCOVER THE FIT. Student demo project — photography via
            Pexels, Pixabay and Openverse, credited to each creator.
          </p>
          <p className="flex items-center gap-1.5 text-[12px] text-cocoa/50">
            Made with <Heart size={11} className="text-rose-deep" aria-hidden /> in the browser
          </p>
        </div>
      </div>
    </footer>
  );
}
