import type { NavigatorScreenParams } from '@react-navigation/native';

export type TabParamList = {
  Catalog: undefined;
  Cart: undefined;
  Orders: undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  Login: undefined;
  Main: NavigatorScreenParams<TabParamList> | undefined;
  Product: { id: string };
  Checkout: undefined;
  Confirmation: { orderId: string };
  OrderDetail: { id: string };
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
