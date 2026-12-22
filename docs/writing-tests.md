# Writing tests

1. Start with `App.start()` or `App.startSignedIn()`.
2. Set up data with `mockServer`, not through the UI.
3. Use screens and flows. If a method is missing, add it to the screen.
4. Add new IDs to `shared/testIDs.ts`.
5. Tag the title with `@smoke`, `@regression` or `@visual`.

Name tests after behaviour: "keeps the cart after a restart", not "cart test 3".

## Checking results

- **On screen:** screen methods such as `CartScreen.expectQuantity()`
- **What the app sent:** `mockServer.requests('POST /orders')`

## Visual tests

The first local run saves a baseline in `e2e/visual-baselines/`. Later runs compare against it, and even a missing label fails the test.

After an intended design change, run `npm run e2e:android:visual:update`, look at the new images, and commit them.
