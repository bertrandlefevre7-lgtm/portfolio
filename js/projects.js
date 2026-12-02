// Données des projets — un seul endroit à modifier.
// Au portage (Astro / CMS), ce tableau devient une collection de contenu.
// `cover` : chemin vers une image (ex. 'assets/projets/atrium.jpg'). Si absent, dégradé `tint`.
export const projects = [
  { slug: 'atrium',     title: 'Atrium',          type: 'Scène 3D — Blender / Cycles', year: 2026, tint: ['#e8c3bd', '#a9b7da'] },
  { slug: 'lumen',      title: 'Lumen',           type: 'Motion — identité',           year: 2026, tint: ['#f1d9b5', '#d58f7e'] },
  { slug: 'salt-rooms', title: 'Salt Rooms',      type: 'Série d’images',              year: 2025, tint: ['#d9e1dd', '#8fa5a0'] },
  { slug: 'halo',       title: 'Halo',            type: 'Web 3D — Three.js',           year: 2025, tint: ['#e2d3f0', '#8d7fb8'] },
  { slug: 'still-water',title: 'Still Water',     type: 'Court métrage animé',         year: 2024, tint: ['#c9dbe8', '#5f7f9c'] },
  { slug: 'terracotta', title: 'Terracotta',      type: 'Direction artistique',        year: 2024, tint: ['#efc9b0', '#b4644d'] },
];

// Les 6 télévisions 3D de la cabine VIDEO : 5 horizontales + 1 verticale (`vertical: true`).
// Emplacements des horizontales, dans l'ordre : plafond gauche, plafond droite, mur gauche haut, mur gauche bas, tableau de bord.
// La verticale est sur le mur droit. Plaque de la télé : `title` puis « type · year ».
// `src` : MP4 dans assets/videos (même site que la page : les vidéos servent aussi de texture aux écrans 3D).
// Originaux dans assets/videos/src ; assets/videos/convert.sh refait les MP4 web (720p, H.264, Botaniets recadré).
export const videos = [
  { title: 'Aperiniets', type: 'NIETS',     year: 2026, src: 'assets/videos/aperiniets.mp4' },
  { title: 'Havaniets',  type: 'NIETS',     year: 2026, src: 'assets/videos/havaniets.mp4' },
  { title: 'Botaniets',  type: 'NIETS',     year: 2026, src: 'assets/videos/botaniets.mp4', vertical: true },
  { title: 'Recupel',    type: 'BBQ',       year: 2025, src: 'assets/videos/recupel-bbq.mp4' },
  { title: 'Recupel',    type: 'Sport',     year: 2025, src: 'assets/videos/recupel-sport.mp4' },
  { title: 'Big Sister', type: 'Portfolio', year: 2025, src: 'assets/videos/big-sister.mp4?v=2' },
];

// Les 9 télévisions 3D de la cabine GRAPHIC DESIGN : 7 horizontales + 2 verticales (`vertical: true`), pour des images.
// Emplacements des horizontales, dans l'ordre : plafond gauche, plafond droite, mur gauche haut, mur droit haut, tableau de bord,
// sous le plafond gauche, sous le plafond droite.
// Verticales, dans l'ordre : mur gauche bas, mur droit bas.
// `src` : image dans assets/visuels (jpg / png / webp). Tant que `src` est vide, la télé affiche une mire « Visuel n · à venir ».
// Options : `bg` couleur de fond derrière les images transparentes (blanc par défaut), `pad` marge autour (0.18 = 18 %),
// `full` image différente affichée en plein écran au clic (sinon `src`) ; un tableau d'images = galerie (flèches ← →) ; un .mp4 = vidéo.
// `contain: true` : l'image entière tient dans l'écran de la télé (sinon elle le remplit en étant rognée).
export const graphics = [
  { title: 'e-motion', type: 'Graphisme', year: 2026, src: 'assets/visuels/fichier-1.png', pad: 0.18, full: 'assets/visuels/e-motion.jpg' }, // écran : logo (PNG transparent sur fond blanc) ; clic : planche complète
  { title: 'Hooba', type: 'Identité visuelle', year: 2026, src: 'assets/visuels/oo.jpg', full: ['assets/visuels/hooba-photo.jpg', 'assets/visuels/hooba-tagline.jpg'] }, // clic : galerie de 2 images (← →)
  { title: 'Niets Co.', type: 'Affiches', year: 2026, src: 'assets/visuels/nietsco-logo.jpg', contain: true, full: ['assets/visuels/affiche-botaniets.jpg', 'assets/visuels/affiche-havaniets.jpg', 'assets/visuels/affiche-aperiniets.jpg'] }, // clic : galerie des 3 affiches
  { title: 'BRUIT', type: 'Identité visuelle', year: 2026, src: 'assets/visuels/bruit-logo.png', contain: true, full: 'assets/visuels/bruit-cartes.jpg' },
  { title: 'Vertigo', type: 'Illustration', year: 2026, src: 'assets/visuels/vertigo.jpg' },
  { title: 'Proago', type: 'Identité visuelle', year: 2026, src: 'assets/visuels/proago-visu.jpg', full: 'assets/visuels/proago-cartes.jpg' },
  { title: 'Niets', type: 'Direction artistique', year: 2026, src: 'assets/visuels/niets-logo.jpg', full: ['assets/visuels/niets-magazine.jpg', 'assets/visuels/niets-bota.jpg', 'assets/visuels/niets-aperiniets.jpg'] }, // clic : galerie de 3 images (← →)
  { title: 'Performance', type: 'Animation', year: 2026, src: 'assets/visuels/performance-logo.png', full: 'assets/videos/performance.mp4', pad: 0.1, contain: true, vertical: true }, // clic : vidéo
  { title: 'Grassiens', type: 'Identité visuelle', year: 2026, src: 'assets/visuels/grassiens-logo.jpg', bg: '#000000', contain: true, vertical: true, full: ['assets/visuels/grassiens-cd.jpg', 'assets/visuels/grassiens-tablier.jpg'] }, // clic : galerie de 2 images
];
