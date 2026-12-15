export const beatsUnlocked = import.meta.env.DEV

export const navLinks = [
  { label: 'Beats', href: '/beats', live: beatsUnlocked },
  { label: 'Sample Libraries', href: '/sample-libraries' },
  { label: 'Mixing', href: '/mixing', live: true },
  { label: 'Enquiries', href: '/enquiries', live: true },
] as const
