export interface Columnist {
  slug: string;
  name: string;
  theme: string;
  imageUrl: string;
  imageAlt: string;
}

export const COLUMNISTS: Columnist[] = [
  {
    slug: 'marcos-lima',
    name: 'Marcos Lima',
    theme: 'saúde',
    imageUrl:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&h=400&q=85',
    imageAlt: 'Retrato de Marcos Lima',
  },
  {
    slug: 'rafa-costa',
    name: 'Rafa Costa',
    theme: 'empreendedorismo',
    imageUrl:
      'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&h=400&q=85',
    imageAlt: 'Retrato de Rafa Costa',
  },
  {
    slug: 'ana-ribeiro',
    name: 'Ana Ribeiro',
    theme: 'educação',
    imageUrl:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&h=400&q=85',
    imageAlt: 'Retrato de Ana Ribeiro',
  },
];
