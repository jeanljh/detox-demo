import { TabBar } from '../../framework/components/TabBar';
import { mockServer } from '../../framework/api/MockServerClient';
import { Products, SeedUsers } from '../../framework/data/builders';
import { App } from '../../framework/device/App';
import { feature } from '../../framework/reporting/allure';
import { CartScreen, CatalogScreen, LoginScreen, OrdersScreen, ProductScreen } from '../../framework/screens';

const link = (path: string) => `shoplite://${path}`;

describe('Deep links', () => {
  beforeEach(() => feature('Deep links'));

  it('opens a product on a cold start @smoke', async () => {
    await App.startSignedIn({ url: link(`product/${Products.watch.id}`) });
    await ProductScreen.waitForDisplayed();
    await ProductScreen.expectProduct(Products.watch.name);
  });

  it('switches to the cart from a running app (warm start) @regression', async () => {
    await App.startSignedIn();
    await CatalogScreen.waitForProducts();
    await CatalogScreen.addToCart(Products.headphones.id);
    await App.openDeepLink(link('cart'));
    await CartScreen.waitForDisplayed();
    await CartScreen.expectItem(Products.headphones.id);
  });

  it('parks a link while signed out and replays it after sign-in @regression', async () => {
    await App.start({ url: link(`product/${Products.speaker.id}`) });
    await LoginScreen.waitForDisplayed();
    await LoginScreen.signIn(SeedUsers.shopper.email, SeedUsers.shopper.password);
    await ProductScreen.waitForDisplayed();
    await ProductScreen.expectProduct(Products.speaker.name);
  });

  it('shows not-found for an unknown product @regression', async () => {
    await App.startSignedIn({ url: link('product/p-999') });
    await ProductScreen.expectNotFound();
  });

  it('opens a seeded order by id @regression', async () => {
    const order = await mockServer.seedOrder({
      email: SeedUsers.shopper.email,
      lines: [{ productId: Products.headphones.id, quantity: 2 }],
      status: 'SHIPPED',
    });
    await App.startSignedIn({ url: link(`orders/${order.id}`) });
    await OrdersScreen.expectDetail('SHIPPED', '$49.98');
    await App.goBack();
    await TabBar.open('catalog');
    await CatalogScreen.waitForDisplayed();
  });
});
