import { TabBar } from '../../framework/components/TabBar';
import { mockServer } from '../../framework/api/MockServerClient';
import { aUser, Products, SeedUsers } from '../../framework/data/builders';
import { App } from '../../framework/device/App';
import { feature } from '../../framework/reporting/allure';
import { OrdersScreen } from '../../framework/screens';

describe('Order history', () => {
  beforeEach(() => feature('Orders'));

  it('lists seeded orders and opens one @regression', async () => {
    const order = await mockServer.seedOrder({
      email: SeedUsers.shopper.email,
      lines: [{ productId: Products.watch.id, quantity: 1 }],
      status: 'DELIVERED',
    });
    await App.startSignedIn();
    await TabBar.open('orders');
    await OrdersScreen.expectOrder(order.id);
    await OrdersScreen.open(order.id);
    await OrdersScreen.expectDetail('DELIVERED', '$74.99');
  });

  it('offers a retry when an order fails to load @regression', async () => {
    const order = await mockServer.seedOrder({
      email: SeedUsers.shopper.email,
      lines: [{ productId: Products.watch.id, quantity: 1 }],
    });
    await mockServer.setScenario('GET /orders/:id', { type: 'error', status: 500, times: 3 });
    await App.startSignedIn({ url: `shoplite://orders/${order.id}` });
    await OrdersScreen.expectDetailError();

    await OrdersScreen.retryDetail();
    await OrdersScreen.expectDetail('PLACED', '$74.99');
  });

  it('shows an empty state for a new user @regression', async () => {
    const user = aUser();
    await mockServer.createUser(user);
    await App.start({ signedInAs: user.email });
    await TabBar.open('orders');
    await OrdersScreen.expectEmpty();
  });

  it("never shows another user's orders @regression", async () => {
    const other = aUser();
    await mockServer.createUser(other);
    await mockServer.seedOrder({
      email: other.email,
      lines: [{ productId: Products.headphones.id, quantity: 1 }],
    });
    await App.startSignedIn();
    await TabBar.open('orders');
    await OrdersScreen.expectEmpty();
  });
});
