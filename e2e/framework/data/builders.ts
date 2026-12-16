import { faker } from '@faker-js/faker';
import type { Address } from '../../../shared/apiTypes';
import { TEST_CARDS } from '../../../shared/apiTypes';
import { E2EConfig } from '../config';

faker.seed(E2EConfig.seed);

export interface TestUser {
  email: string;
  password: string;
  name: string;
  locked?: boolean;
}

export const aUser = (overrides: Partial<TestUser> = {}): TestUser => ({
  email: `e2e.${faker.string.alphanumeric(8).toLowerCase()}@shoplite.test`,
  password: 'Passw0rd!',
  name: faker.person.fullName(),
  ...overrides,
});

export const anAddress = (overrides: Partial<Address> = {}): Address => ({
  fullName: faker.person.fullName(),
  street: faker.location.streetAddress(),
  city: faker.location.city(),
  postcode: faker.string.alphanumeric({ length: 6, casing: 'upper' }),
  ...overrides,
});

export interface TestCard {
  cardNumber: string;
  expiry: string;
  cvc: string;
}

const futureExpiry = (): string => {
  const d = new Date();
  return `${String(d.getMonth() + 1).padStart(2, '0')}/${String((d.getFullYear() + 2) % 100).padStart(
    2,
    '0',
  )}`;
};

export const aCard = (overrides: Partial<TestCard> = {}): TestCard => ({
  cardNumber: TEST_CARDS.approved,
  expiry: futureExpiry(),
  cvc: faker.string.numeric(3),
  ...overrides,
});

export const aDeclinedCard = (): TestCard => aCard({ cardNumber: TEST_CARDS.declined });

export const Products = {
  headphones: { id: 'p-001', name: 'Aurora Headphones', priceCents: 2499 },
  earbuds: { id: 'p-002', name: 'Pulse Earbuds', priceCents: 2999 },
  speaker: { id: 'p-003', name: 'Echo Speaker', priceCents: 3499 },
  soldOut: { id: 'p-007', name: 'Pocket Radio', priceCents: 5499 },
  watch: { id: 'p-011', name: 'Orbit Watch', priceCents: 7499 },
} as const;

export const SeedUsers = {
  shopper: { email: 'shopper@shoplite.test', password: 'Passw0rd!', name: 'Sam Shopper' },
  locked: { email: 'locked@shoplite.test', password: 'Passw0rd!', name: 'Lou Locked' },
} as const;
