import { isValidCardNumber, isValidExpiry } from '../../../src/utils/validation';
import { aCard, aDeclinedCard, anAddress, aUser } from '../data/builders';

describe('test data builders', () => {
  it('generates valid, unique users', () => {
    const a = aUser();
    const b = aUser();
    expect(a.email).toMatch(/@shoplite\.test$/);
    expect(a.email).not.toBe(b.email);
  });

  it('applies overrides', () => {
    expect(aUser({ locked: true, email: 'x@shoplite.test' })).toMatchObject({
      locked: true,
      email: 'x@shoplite.test',
    });
    expect(anAddress({ city: 'Lisbon' }).city).toBe('Lisbon');
  });

  it('produces cards the app accepts', () => {
    for (const card of [aCard(), aDeclinedCard()]) {
      expect(isValidCardNumber(card.cardNumber)).toBe(true);
      expect(isValidExpiry(card.expiry)).toBe(true);
      expect(card.cvc).toMatch(/^\d{3}$/);
    }
  });
});
