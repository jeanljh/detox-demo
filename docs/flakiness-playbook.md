# Fixing flaky tests

Detox waits until the app is idle before each step. Most flaky tests come from something that keeps the app busy, or from shared data.

| Problem                                   | Fix                                                                                                          |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Test hangs because the app is "busy"      | Look for a looping animation or a slow request. Set `DETOX_LOGLEVEL=trace` to see what Detox is waiting for. |
| Can't catch a loading state               | Add a `latency` fault and check for it inside `withoutSync()`.                                               |
| A toast disappears before the check       | Use `Toast.expectAfter()`, which taps and checks without waiting.                                            |
| Search sends a request for every key      | Type inside `withoutSync()`, as `CatalogScreen.search()` does.                                               |
| A dropped connection never shows an error | Android retries it. Leave out `times` and call `mockServer.clearScenarios()` when the outage should end.     |
| A tap right after scrolling does nothing  | React Native ignores taps while a list is moving. Scroll with `scrollTo()`, which waits for it to stop.      |
| Passes alone, fails with the others       | Make sure the test starts with `App.start()`.                                                                |
| Fails with some random data               | Run again with the `E2E_SEED` printed in the log.                                                            |

Failed tests attach a screenshot, the view hierarchy and server traffic to the Allure report.

CI retries a failed test file up to twice. Local runs never retry.
