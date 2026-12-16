const { DetoxCircusEnvironment } = require('detox/runners/jest');
const { createJestEnvironment } = require('allure-jest/factory');

class ShopLiteEnvironment extends DetoxCircusEnvironment {
  constructor(config, context) {
    super(config, context);
    this.initTimeout = 300000;
  }

  async handleTestEvent(event, state) {
    if (event.name === 'test_start') {
      this.global.__E2E_TEST_FAILED__ = false;
    }
    if (event.name === 'test_fn_failure' || event.name === 'hook_failure') {
      this.global.__E2E_TEST_FAILED__ = true;
    }
    await super.handleTestEvent(event, state);
  }
}

module.exports = createJestEnvironment(ShopLiteEnvironment);
