# CI

| Workflow          | Runs                                                                           |
| ----------------- | ------------------------------------------------------------------------------ |
| `ci.yml`          | Lint, formatting, types, unit tests, commit messages                           |
| `e2e-android.yml` | Smoke tests on PRs. Full regression on 3 emulators for `main` and every night. |
| `e2e-ios.yml`     | The same suites on an iOS simulator                                            |
| `retry-ios.yml`   | Runs iOS on `main` again, up to twice, when GitHub had no free Mac             |

Visual tests only run locally, because the baselines belong to one emulator.

The Android workflow publishes an Allure report from `main`. To turn it on, set GitHub Pages to deploy from **GitHub Actions**.

You can also start either e2e workflow by hand and choose the tags to run.
