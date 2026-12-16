# Detox ShopLite E2E

End-to-end tests for a React Native app, written with [Detox](https://wix.github.io/Detox/) and TypeScript.

The repo has three parts:

- **ShopLite**, a small shop app to test
- **A mock server** that can fail, slow down or drop any request
- **The test framework**, with 50+ tests for login, catalog, cart, checkout, orders, deep links and error handling

## Setup

You need Node 22+, JDK 17 and the Android SDK with a system image. iOS needs a Mac with Xcode, CocoaPods and [applesimutils](https://github.com/wix/AppleSimulatorUtils).

```bash
npm ci
npm run emulator:create
npm run e2e:build:android
```

On Windows, keep the repo in a short path. Android native builds fail when paths get too long.

## Run the tests

Start Metro in one terminal:

```bash
npm start
```

Then run a suite in another. The mock server starts by itself.

| Command                          | Runs                           |
| -------------------------------- | ------------------------------ |
| `npm run e2e:android:smoke`      | Main user journeys             |
| `npm run e2e:android:regression` | Everything except visual tests |
| `npm run e2e:android:visual`     | Screenshot comparisons         |
| `npm run e2e:android`            | All tests                      |

For iOS, run `bundle install && bundle exec pod install` in `ios/`, then use `e2e:build:ios` and `e2e:ios:smoke`.

To see the Allure report:

```bash
npm run report:allure
npm run report:allure:open
```

## What a test looks like

```ts
it('shows a decline and keeps the cart @regression', async () => {
  await CheckoutFlow.proceedToReview(anAddress(), aDeclinedCard());
  await CheckoutScreen.placeOrder();
  await CheckoutScreen.expectSubmitError('Your card was declined. Use a different card.');
  await App.goBack();
  await TabBar.expectCartCount(1);
});
```

## Project layout

```
src/           the app
shared/        test IDs and API types used by the app, server and tests
mock-server/   fake API with fault injection
e2e/framework/ screens, flows, data builders, helpers
e2e/tests/     the tests, by feature
```

## More

- [Architecture](docs/architecture.md)
- [Writing tests](docs/writing-tests.md)
- [Fixing flaky tests](docs/flakiness-playbook.md)
- [CI](docs/ci.md)

[MIT](LICENSE)
