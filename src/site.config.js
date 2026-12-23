// Site-wide facts. Every value here must be listed in
// specs/10_brief/verified-brand-and-claims.md. Change a fact here and every page follows.

export const site = {
  // Public identity: the persona only (owner rule, 2026-11-17). No personal information.
  name: 'Primordial Paradigm',
  tagline: 'An independent game studio',
  url: 'https://primordialparadigm.com',
  email: 'contact@primordialparadigm.com',
  locale: 'en',

  // Plain links only: no embedded feeds or tracking widgets.
  // GitHub org (Primordial-Paradigm) held back until public .github commit history no longer shows personal account.
  social: [
    { name: 'YouTube', url: 'https://www.youtube.com/@PrimordialParadigm' },
    { name: 'Instagram', url: 'https://www.instagram.com/primordialparadigm/' },
    { name: 'LinkedIn', url: 'https://www.linkedin.com/company/primordialparadigm/' },
    { name: 'X', url: 'https://x.com/PrimordialPLabs' }
  ],

  nav: [
    { label: 'Games', href: '/games/' },
    { label: 'Writing', href: '/learn/' },
    { label: 'Work for hire', href: '/services/' },
    { label: 'About', href: '/about/' }
  ]
};
