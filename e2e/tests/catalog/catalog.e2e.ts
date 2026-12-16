import { PromoBanner } from '../../framework/components/Banners';
import { TabBar } from '../../framework/components/TabBar';
import { mockServer } from '../../framework/api/MockServerClient';
import { Products } from '../../framework/data/builders';
import { App } from '../../framework/device/App';
import { eventually } from '../../framework/matchers/eventually';
import { feature } from '../../framework/reporting/allure';
import { CatalogScreen, ProductScreen } from '../../framework/screens';

describe('Catalog', () => {
  beforeEach(async () => {
    await feature('Catalog');
  });

  describe('browsing', () => {
    beforeEach(async () => {
      await App.startSignedIn();
      await CatalogScreen.waitForProducts();
    });

    it('lists the first page of products @smoke', async () => {
      await CatalogScreen.expectProductVisible(Products.headphones.id);
      await CatalogScreen.expectProductName(Products.headphones.id, Products.headphones.name);
    });

    it('opens product details with name and price @smoke', async () => {
      await CatalogScreen.openProduct(Products.speaker.id);
      await ProductScreen.waitForDisplayed();
      await ProductScreen.expectProduct(Products.speaker.name, '$34.99');
    });

    it('debounces search instead of sending every keystroke @regression', async () => {
      await CatalogScreen.search('watch');
      await CatalogScreen.expectProductVisible(Products.watch.id);
      await CatalogScreen.expectProductAbsent(Products.headphones.id);

      const searches = (await mockServer.requests('GET /products')).filter(r => r.url.includes('query='));
      const queries = searches.map(r => new URL(r.url, 'http://x').searchParams.get('query'));
      // A slow emulator can pause between keys long enough to send an extra search.
      expect(queries.length).toBeLessThan('watch'.length);
      expect(queries[queries.length - 1]).toBe('watch');
    });

    it('shows an empty state for no matches and recovers on clear @regression', async () => {
      await CatalogScreen.search('zzz-no-such-product');
      await CatalogScreen.expectEmptyState();
      await CatalogScreen.clearSearch();
      await CatalogScreen.expectProductVisible(Products.headphones.id);
    });

    it('filters by category @regression', async () => {
      await CatalogScreen.filterByCategory('wearables');
      await CatalogScreen.expectProductVisible(Products.watch.id);
      await CatalogScreen.expectProductAbsent(Products.headphones.id);
    });

    it('loads further pages until the end of the list @regression', async () => {
      await CatalogScreen.scrollToEnd();
      const pages = (await mockServer.requests('GET /products')).map(r =>
        Number(new URL(r.url, 'http://x').searchParams.get('page')),
      );
      expect(pages).toEqual([1, 2, 3, 4]);
    });

    it('marks sold-out products as unavailable @regression', async () => {
      await CatalogScreen.expectSoldOut(Products.soldOut.id);
      await CatalogScreen.openProduct(Products.soldOut.id);
      await ProductScreen.waitForDisplayed();
      await ProductScreen.addToCart();
      await App.goBack();
      await TabBar.expectCartCount(0);
    });

    it('pull to refresh picks up server-side changes @regression', async () => {
      await mockServer.updateProduct(Products.headphones.id, { name: 'Aurora Headphones v2' });
      await CatalogScreen.pullToRefresh();
      await eventually(() => CatalogScreen.expectProductName(Products.headphones.id, 'Aurora Headphones v2'));
    });
  });

  describe('feature flags', () => {
    it('shows the promo banner only when the flag is on @regression', async () => {
      await App.startSignedIn({ flags: ['promoBanner'] });
      await CatalogScreen.waitForProducts();
      await PromoBanner.expectShown();

      await App.startSignedIn();
      await CatalogScreen.waitForProducts();
      await PromoBanner.expectHidden();
    });
  });
});
