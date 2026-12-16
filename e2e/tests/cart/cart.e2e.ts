import { TabBar } from '../../framework/components/TabBar';
import { Toast } from '../../framework/components/Toast';
import { mockServer } from '../../framework/api/MockServerClient';
import { Products } from '../../framework/data/builders';
import { App } from '../../framework/device/App';
import { ShoppingFlow } from '../../framework/flows/ShoppingFlow';
import { feature } from '../../framework/reporting/allure';
import { CartScreen, CatalogScreen, ProductScreen } from '../../framework/screens';

describe('Cart', () => {
  beforeEach(async () => {
    await feature('Cart');
    await App.startSignedIn();
  });

  it('adds a product, confirms with a toast and updates the badge @smoke', async () => {
    await CatalogScreen.waitForProducts();
    await Toast.expectAfter(
      () => CatalogScreen.addToCart(Products.headphones.id),
      `${Products.headphones.name} added to cart`,
    );
    await TabBar.expectCartCount(1);
  });

  it('adds from the product page @regression', async () => {
    await CatalogScreen.waitForProducts();
    await CatalogScreen.openProduct(Products.earbuds.id);
    await ProductScreen.addToCart();
    await App.goBack();
    await TabBar.expectCartCount(1);
  });

  it('computes the subtotal from line quantities @regression', async () => {
    await ShoppingFlow.addToCartAndOpenCart(Products.headphones.id, Products.earbuds.id);
    await CartScreen.increment(Products.headphones.id, 2);

    await CartScreen.expectQuantity(Products.headphones.id, 3);
    const expected = 3 * Products.headphones.priceCents + Products.earbuds.priceCents;
    expect(await CartScreen.subtotalCents()).toBe(expected);
    await TabBar.expectCartCount(4);
  });

  it('caps quantity at available stock @regression', async () => {
    await mockServer.updateProduct(Products.headphones.id, { stock: 2 });
    await App.startSignedIn(); // reload the catalog
    await ShoppingFlow.addToCartAndOpenCart(Products.headphones.id);
    await CartScreen.increment(Products.headphones.id);
    await CartScreen.expectQuantity(Products.headphones.id, 2);
    await CartScreen.increment(Products.headphones.id);
    await CartScreen.expectQuantity(Products.headphones.id, 2);
  });

  it('removes lines by decrementing to zero or with Remove @regression', async () => {
    await ShoppingFlow.addToCartAndOpenCart(Products.headphones.id, Products.earbuds.id);
    await CartScreen.decrement(Products.headphones.id);
    await CartScreen.expectNoItem(Products.headphones.id);
    await CartScreen.remove(Products.earbuds.id);
    await CartScreen.expectEmpty();
    await TabBar.expectCartCount(0);
  });

  it('keeps the cart after the app is killed and restarted @regression', async () => {
    await ShoppingFlow.addToCartAndOpenCart(Products.speaker.id);
    await CartScreen.increment(Products.speaker.id);

    await App.restart();
    await CatalogScreen.waitForDisplayed();
    await TabBar.expectCartCount(2);
    await TabBar.open('cart');
    await CartScreen.expectQuantity(Products.speaker.id, 2);
  });

  // On iOS the app is sometimes suspended before it can tell Detox it is in the background.
  it(':android: keeps the cart across background and resume @regression', async () => {
    await ShoppingFlow.addToCartAndOpenCart(Products.speaker.id);
    await App.backgroundAndResume();
    await CartScreen.expectQuantity(Products.speaker.id, 1);
  });
});
