import type { Profile } from '../lib/content-types.ts';

export const profile = {
  name: 'Vu Viet Dung',
  role: 'AI Engineer & Full Stack Developer',
  location: 'Hanoi, Vietnam',
  portrait: {
    src: '/images/vu-viet-dung-hanoi.webp',
    mobile: '/images/vu-viet-dung-hanoi-mobile.webp',
  },
  hometown: { vi: 'Ninh Bình', en: 'Ninh Binh' },
  birthYear: 2003,
  summary: 'I build web apps, CRM systems and multichannel messaging tools, from the interface to the APIs and AI features.',
  email: 'dungvu24042k3@gmail.com',
  phone: '+84985661812',
  cvPath: {
    vi: '/resume/vu-viet-dung-cv-vi.pdf',
    en: '/resume/vu-viet-dung-cv.pdf',
  },
  github: 'https://github.com/dungvu242k3',
  linkedin: 'https://linkedin.com/in/dungvu24042k3',
  education: {
    institution: 'Hanoi University of Architecture',
    degree: 'BSc in Information Technology',
    period: '2021–2026',
  },
} satisfies Profile;
