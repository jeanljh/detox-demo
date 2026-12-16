# Architecture

```mermaid
flowchart LR
  T[Tests] --> F[Flows] --> S[Screens] --> D[Detox] --> A[App] --> M[Mock server]
  T -->|set up data, inject faults| M
```

- **Tests** describe behaviour. ESLint stops them from using Detox locators directly.
- **Flows** cover journeys across several screens, such as checkout.
- **Screens** own locators, waits and checks for one screen.

## Isolation

Before each test the mock server resets its data. `App.start()` then launches a fresh app with empty storage. Signed-in tests get a session token from the server and pass it to the app as a launch argument, so only the login tests use the login form.

Each Jest worker has its own data on the mock server, sent as an `X-Tenant` header. That lets tests run on several emulators at once.

## Injecting faults

```ts
await mockServer.setScenario('GET /products', { type: 'error', status: 500, times: 3 });
```

| Type      | What happens                  |
| --------- | ----------------------------- |
| `error`   | Returns an error status       |
| `latency` | Responds after a delay        |
| `network` | Drops the connection          |
| `empty`   | Returns an empty list         |
| `flaky`   | Fails a few times, then works |

The app retries failed GET requests twice, so it takes three failures to show an error.
