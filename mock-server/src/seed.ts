import type { Category, Product, User } from '../../shared/apiTypes';

export interface StoredUser extends User {
  password: string;
}

export const DEFAULT_PASSWORD = 'Passw0rd!';

export const seedUsers = (): StoredUser[] => [
  { id: 'u-shopper', email: 'shopper@shoplite.test', name: 'Sam Shopper', password: DEFAULT_PASSWORD },
  {
    id: 'u-locked',
    email: 'locked@shoplite.test',
    name: 'Lou Locked',
    password: DEFAULT_PASSWORD,
    locked: true,
  },
];

export const seedCategories = (): Category[] => [
  { id: 'audio', name: 'Audio' },
  { id: 'wearables', name: 'Wearables' },
  { id: 'home', name: 'Home' },
  { id: 'outdoor', name: 'Outdoor' },
];

const NAMES: Record<string, string[]> = {
  audio: [
    'Aurora Headphones',
    'Pulse Earbuds',
    'Echo Speaker',
    'Bass Cube',
    'Studio Mic',
    'Vinyl Deck',
    'Pocket Radio',
    'Sound Bar',
    'Noise Buds',
    'DJ Mixer',
  ],
  wearables: [
    'Orbit Watch',
    'Stride Band',
    'Lumen Ring',
    'Trail Watch',
    'Kids Tracker',
    'Sleep Band',
    'Smart Glasses',
    'Heart Strap',
    'Fit Clip',
    'Swim Watch',
  ],
  home: [
    'Glow Lamp',
    'Brew Kettle',
    'Air Purifier',
    'Smart Plug',
    'Robot Vacuum',
    'Thermo Hub',
    'Door Cam',
    'Desk Fan',
    'Mood Light',
    'Plant Sensor',
  ],
  outdoor: [
    'Trail Pack',
    'Camp Stove',
    'Solar Charger',
    'Headlamp Pro',
    'Water Filter',
    'Hammock Lite',
    'Trek Poles',
    'Dry Bag',
    'Bike Light',
    'Rain Shell',
  ],
};

// 40 products, 10 per category. p-007 and p-023 are sold out.
export const seedProducts = (): Product[] =>
  seedCategories().flatMap((c, ci) =>
    NAMES[c.id].map((name, i) => {
      const n = ci * 10 + i + 1;
      const id = `p-${String(n).padStart(3, '0')}`;
      return {
        id,
        name,
        categoryId: c.id,
        description: `${name}: a dependable ${c.name.toLowerCase()} pick, built to last.`,
        priceCents: 1999 + n * 500,
        stock: id === 'p-007' || id === 'p-023' ? 0 : 5 + (n % 7),
      };
    }),
  );
