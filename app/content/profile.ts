import type { Profile } from '../lib/content-types.ts';

export const profile = {
  name: 'Vu Viet Dung',
  role: 'AI Engineer & Full Stack Developer',
  location: 'Hanoi, Vietnam',
  summary: 'I build web applications and internal tools, including CRM systems, employee support bots, and multichannel messaging platforms. I also work on RAG and computer vision.',
  email: 'dungvu24042k3@gmail.com',
  cvPath: '/resume/vu-viet-dung-cv.pdf',
  github: 'https://github.com/dungvu242k3',
  linkedin: 'https://linkedin.com/in/dungvu24042k3',
  education: {
    institution: 'Hanoi University of Architecture',
    degree: 'BSc in Information Technology',
    period: '2021–2026',
  },
} satisfies Profile;
