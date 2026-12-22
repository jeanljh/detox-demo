/** @type {import('@jest/types').Config.InitialOptions} */
const tags = (process.env.E2E_TAGS || '').split(',').filter(Boolean);

module.exports = {
  rootDir: '..',
  testMatch: ['<rootDir>/e2e/tests/**/*.e2e.ts'],
  testTimeout: 180000,
  testNamePattern: tags.length ? `@(${tags.join('|')})\\b` : undefined,
  maxWorkers: 1,
  bail: false,
  verbose: true,
  transform: { '\\.[jt]sx?$': 'babel-jest' },
  // ESM-only packages
  transformIgnorePatterns: ['/node_modules/(?!(@faker-js|pixelmatch)/)'],
  globalSetup: '<rootDir>/e2e/config/globalSetup.js',
  globalTeardown: '<rootDir>/e2e/config/globalTeardown.js',
  testEnvironment: '<rootDir>/e2e/config/environment.js',
  testEnvironmentOptions: {
    resultsDir: 'artifacts/allure-results',
  },
  setupFilesAfterEnv: ['<rootDir>/e2e/config/setupAfterEnv.ts'],
  reporters: [
    'detox/runners/jest/reporter',
    [
      'jest-junit',
      {
        outputDirectory: 'artifacts/junit',
        outputName: `junit-${process.env.E2E_SHARD_ID || 'local'}.xml`,
        classNameTemplate: '{classname}',
        titleTemplate: '{title}',
        addFileAttribute: 'true',
      },
    ],
  ],
};
