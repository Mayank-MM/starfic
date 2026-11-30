export const STYLE_CATEGORIES = [
  {
    id: 'kinetic',
    title: 'Kinetic type',
    subtitle: 'The words themselves move.',
    count: 5,
  },
  {
    id: 'motion',
    title: 'Motion scenes',
    subtitle: 'The words draw a picture as they go.',
    count: 4,
  },
  {
    id: 'native',
    title: 'Native Design',
    subtitle: 'The song as screens on a phone.',
    count: 1,
    badge: 'New in 2.0',
  },
];

export const LYRIC_STYLES = [
  // Category 1: Kinetic type (4)
  {
    id: 'ship',
    categoryId: 'kinetic',
    category: 'Kinetic type',
    name: 'Ship',
    description: 'Words land one by one on a wall that drifts in 3D.',
    gradient: ['#0d3b56', '#165b78', '#c46f38'],
    layout: 'ship',
  },
  {
    id: 'fisheye',
    categoryId: 'kinetic',
    category: 'Kinetic type',
    name: 'Fisheye',
    description: 'A tight stack of three words, bulging through a lens.',
    gradient: ['#2e1065', '#6b21a8', '#db2777'],
    layout: 'fisheye',
  },
  {
    id: 'visual',
    categoryId: 'kinetic',
    category: 'Kinetic type',
    name: 'Visual',
    description: 'A centred stack, with an icon for every word that has one.',
    gradient: ['#064e3b', '#0f766e', '#d97706'],
    layout: 'visual',
  },
  {
    id: 'fisheye-visual',
    categoryId: 'kinetic',
    category: 'Kinetic type',
    name: 'Fisheye Visual',
    description: 'Fisheye, with icons beside the words that have one.',
    gradient: ['#1c0910', '#4a1225', '#be3455'],
    layout: 'fisheye-visual',
  },
  {
    id: 'spotify-lyrics',
    categoryId: 'kinetic',
    category: 'Kinetic type',
    name: 'Spotify',
    description: 'Classic left-aligned scrolling lyrics with active line highlight.',
    gradient: ['#0f3d28', '#145a38', '#1db954'],
    layout: 'spotify-lyrics',
  },

  // Category 2: Motion scenes (5)
  {
    id: 'codestyle',
    categoryId: 'motion',
    category: 'Motion scenes',
    name: 'Codestyle',
    description: 'The lyric typed out as code, under a blinking red cursor.',
    gradient: ['#111827', '#1f2937', '#7f1d1d'],
    layout: 'codestyle',
  },
  {
    id: 'branches',
    categoryId: 'motion',
    category: 'Motion scenes',
    name: 'Branches',
    description: 'A line draws itself, and each word lights a node on it.',
    gradient: ['#052e16', '#065f46', '#10b981'],
    layout: 'branches',
  },
  {
    id: 'web',
    categoryId: 'motion',
    category: 'Motion scenes',
    name: 'Web',
    description: "Each line spun into a spider's web, a strand for every word.",
    gradient: ['#271206', '#7c2d12', '#d97706'],
    layout: 'web',
  },
  {
    id: 'constellation',
    categoryId: 'motion',
    category: 'Motion scenes',
    name: 'Constellation',
    description: 'Each line traced as a constellation, star by star.',
    gradient: ['#090d26', '#1e1b4b', '#4338ca'],
    layout: 'constellation',
  },

  // Category 3: Native Design (1)
  {
    id: 'native-design',
    categoryId: 'native',
    category: 'Native Design',
    name: 'Native Design',
    description: 'The song as a message thread, a bubble for every line.',
    gradient: ['#0c2d48', '#145da0', '#2e8bc0'],
    layout: 'native-messages',
  },
];

export const FONT_OPTIONS = [
  { id: 'sans', label: 'Inter', family: "'Inter', sans-serif" },
  { id: 'grotesk', label: 'Space Grotesk', family: "'Space Grotesk', sans-serif" },
  { id: 'serif', label: 'Instrument Serif', family: "'Instrument Serif', Georgia, serif" },
  { id: 'mono', label: 'JetBrains Mono', family: "'JetBrains Mono', monospace" },
];

export const SIZE_OPTIONS = [
  { id: 'sm', label: 'Small', value: '1.65rem' },
  { id: 'md', label: 'Medium', value: '2.15rem' },
  { id: 'lg', label: 'Large', value: '2.7rem' },
  { id: 'xl', label: 'Poster', value: '3.25rem' },
];
