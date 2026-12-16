import { OfflineBanner } from '../../framework/components/Banners';
import { mockServer } from '../../framework/api/MockServerClient';
import { Products } from '../../framework/data/builders';
import { App } from '../../framework/device/App';
import { withoutSync } from '../../framework/device/sync';
import { feature } from '../../framework/reporting/allure';
import { CatalogScreen, ProductScreen } from '../../framework/screens';

describe('Resilience', () => {
  beforeEach(() => feature('Resilience'));

  it('shows an error state on server errors and recovers on retry @regression', async () => {
    // First call plus two client retries.
    await mockServer.setScenario('GET /products', { type: 'error', status: 500, times: 3 });
    await App.startSignedIn();
    await CatalogScreen.expectErrorState();

    await CatalogScreen.retry();
    await CatalogScreen.expectProductVisible(Products.headphones.id);
  });

  it('retries transient failures transparently @regression', async () => {
    await mockServer.setScenario('GET /products/:id', { type: 'flaky', failTimes: 2 });
    await App.startSignedIn({ url: `shoplite://product/${Products.headphones.id}` });
    await ProductScreen.waitForDisplayed();

    const calls = await mockServer.requests('GET /products/:id');
    expect(calls.map(c => c.status)).toEqual([503, 503, 200]);
  });

  it('shows the offline banner when the network drops and hides it after recovery @regression', async () => {
    // No `times` here: Android silently retries dropped connections.
    await mockServer.setScenario('GET /products', { type: 'network' });
    await App.startSignedIn();
    await OfflineBanner.expectShown();
    await CatalogScreen.expectErrorState();

    await mockServer.clearScenarios();
    await CatalogScreen.retry();
    await CatalogScreen.expectProductVisible(Products.headphones.id);
    await OfflineBanner.expectHidden();
  });

  it('shows a loading skeleton while a slow request is in flight @regression', async () => {
    await App.startSignedIn();
    await CatalogScreen.waitForProducts();

    await mockServer.setScenario('GET /products', { type: 'latency', delayMs: 4000, times: 1 });
    // With sync on, Detox waits for the request and never sees the skeleton.
    await withoutSync(async () => {
      await CatalogScreen.filterByCategory('wearables');
      await CatalogScreen.expectSkeleton();
    });
    await CatalogScreen.expectProductVisible(Products.watch.id);
  });

  it('shows the empty state when the catalog has no products @regression', async () => {
    await mockServer.setScenario('GET /products', { type: 'empty' });
    await App.startSignedIn();
    await CatalogScreen.expectEmptyState();
  });
});
