import { TabBar } from '../../framework/components/TabBar';
import { mockServer } from '../../framework/api/MockServerClient';
import { aCard, aDeclinedCard, anAddress, Products } from '../../framework/data/builders';
import { App } from '../../framework/device/App';
import { CheckoutFlow } from '../../framework/flows/CheckoutFlow';
import { ShoppingFlow } from '../../framework/flows/ShoppingFlow';
import { feature } from '../../framework/reporting/allure';
import { CartScreen, CheckoutScreen, ConfirmationScreen, OrdersScreen } from '../../framework/screens';

describe('Checkout', () => {
  beforeEach(async () => {
    await feature('Checkout');
    await App.startSignedIn();
  });

  it('places an order end to end and sends the right payload @smoke', async () => {
    const address = anAddress();
    const card = aCard();
    await ShoppingFlow.addToCartAndOpenCart(Products.headphones.id, Products.earbuds.id);
    await CheckoutFlow.proceedToReview(address, card);

    const expectedTotal = Products.headphones.priceCents + Products.earbuds.priceCents;
    expect(await CheckoutScreen.reviewTotalCents()).toBe(expectedTotal);

    await CheckoutScreen.placeOrder();
    await ConfirmationScreen.waitForDisplayed();
    const orderId = await ConfirmationScreen.orderId();
    expect(orderId).toMatch(/^SL-\d+$/);

    const [request] = await mockServer.requests('POST /orders');
    expect(request.status).toBe(201);
    expect(request.body).toEqual({
      lines: [
        { productId: Products.headphones.id, quantity: 1 },
        { productId: Products.earbuds.id, quantity: 1 },
      ],
      address,
      payment: { cardNumber: `****${card.cardNumber.slice(-4)}`, expiry: card.expiry, cvc: '***' },
    });

    await ConfirmationScreen.continueShopping();
    await TabBar.expectCartCount(0);
    await TabBar.open('orders');
    await OrdersScreen.expectOrder(orderId);
  });

  it('formats the card number while typing @regression', async () => {
    await ShoppingFlow.addToCartAndOpenCart(Products.headphones.id);
    await CartScreen.checkout();
    await CheckoutScreen.fillAddress(anAddress());
    await CheckoutScreen.continueToPayment();
    await CheckoutScreen.fillPayment(aCard());
    await CheckoutScreen.expectCardNumberFormatted('4242 4242 4242 4242');
  });

  describe('validation', () => {
    beforeEach(async () => {
      await ShoppingFlow.addToCartAndOpenCart(Products.headphones.id);
      await CartScreen.checkout();
      await CheckoutScreen.waitForDisplayed();
    });

    it.each([
      ['fullName', { fullName: 'A' }, 'Enter your full name'],
      ['street', { street: '' }, 'Enter a street address'],
      ['postcode', { postcode: '!!' }, 'Enter a valid postcode'],
    ] as const)('blocks an invalid %s @regression', async (field, override, message) => {
      await CheckoutScreen.fillAddress(anAddress(override));
      await CheckoutScreen.continueToPayment();
      await CheckoutScreen.expectFieldError(field, message);
      await CheckoutScreen.expectStep(1);
    });

    it.each([
      ['cardNumber', { cardNumber: '4242424242424241' }, 'Card number is invalid'],
      ['expiry', { expiry: '01/20' }, 'Use MM/YY, not expired'],
      ['cvc', { cvc: '1' }, 'CVC must be 3 or 4 digits'],
    ] as const)('blocks an invalid %s @regression', async (field, override, message) => {
      await CheckoutScreen.fillAddress(anAddress());
      await CheckoutScreen.continueToPayment();
      await CheckoutScreen.fillPayment(aCard(override));
      await CheckoutScreen.continueToReview();
      await CheckoutScreen.expectFieldError(field, message);
      await CheckoutScreen.expectStep(2);
    });
  });

  describe('payment and stock failures', () => {
    beforeEach(() => ShoppingFlow.addToCartAndOpenCart(Products.headphones.id));

    it('shows a decline and keeps the cart @regression', async () => {
      await CheckoutFlow.proceedToReview(anAddress(), aDeclinedCard());
      await CheckoutScreen.placeOrder();
      await CheckoutScreen.expectSubmitError('Your card was declined. Use a different card.');
      await App.goBack();
      await TabBar.expectCartCount(1);
    });

    it('reports stock that ran out after it was added @regression', async () => {
      await CheckoutFlow.proceedToReview(anAddress(), aCard());
      await mockServer.updateProduct(Products.headphones.id, { stock: 0 });
      await CheckoutScreen.placeOrder();
      await CheckoutScreen.expectSubmitError('Some items are no longer in stock.');
    });

    it('does not create an order when the connection drops, then succeeds on retry @regression', async () => {
      await CheckoutFlow.proceedToReview(anAddress(), aCard());
      // No `times` here: Android silently retries dropped connections.
      await mockServer.setScenario('POST /orders', { type: 'network' });

      await CheckoutScreen.placeOrder();
      await CheckoutScreen.expectSubmitError('Connection lost. Check your orders before trying again.');
      expect(await mockServer.requests('POST /orders')).toHaveLength(0);

      await mockServer.clearScenarios();
      await CheckoutScreen.placeOrder();
      await ConfirmationScreen.waitForDisplayed();
      expect(await mockServer.requests('POST /orders')).toHaveLength(1);
    });
  });
});
