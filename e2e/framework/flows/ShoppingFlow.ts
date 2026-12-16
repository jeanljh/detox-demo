import { TabBar } from '../components/TabBar';
import { step } from '../reporting/allure';
import { CartScreen, CatalogScreen } from '../screens';

export const ShoppingFlow = {
  async addToCartAndOpenCart(...productIds: string[]): Promise<void> {
    await step(`Add ${productIds.join(', ')} to cart`, async () => {
      await CatalogScreen.waitForProducts();
      for (const id of productIds) {
        await CatalogScreen.addToCart(id);
      }
      await TabBar.open('cart');
      await CartScreen.waitForDisplayed();
    });
  },
};
