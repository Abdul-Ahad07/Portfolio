export type Project = {
  id: string;
  n: string;
  name: string;
  meta: string;
  desc: string;
  href: string;
  img?: string;
};

export const PROJECTS: Project[] = [
  {
    id: 'mili',
    n: '01',
    name: 'MILI AI',
    meta: 'AI assistant · Android & Windows',
    desc: 'My AI assistant app for Android and Windows — voice, agents and tools. Try it live on my site.',
    href: 'https://abdul-ahad07.github.io/',
  },
  {
    id: 'electraman',
    n: '02',
    name: 'ElectraMan',
    meta: 'Ecommerce · 2025',
    desc: 'An electronics storefront — product catalog, cart and WhatsApp ordering, built mobile first.',
    href: 'https://abdul-ahad07.github.io/electraman.pk/',
    img: 'work-electraman.jpg',
  },
  {
    id: 'mashriq',
    n: '03',
    name: 'Mashriq by Ahmad',
    meta: 'Websites · 2025',
    desc: 'A restaurant brand site — menu, story and table booking in a warm, editorial layout.',
    href: 'https://abdul-ahad07.github.io/mashriqbyahmad/index.html',
    img: 'work-mashriq.jpg',
  },
  {
    id: 'genomelab',
    n: '04',
    name: 'GenomeLab',
    meta: 'Tools · 2025',
    desc: 'A medical lab test catalogue — clear pricing, test details and quick booking.',
    href: 'https://abdul-ahad07.github.io/genomelab.pk/',
    img: 'work-genomelab.jpg',
  },
];
