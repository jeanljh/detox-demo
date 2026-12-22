module.exports = {
  projects: [
    {
      displayName: 'app',
      preset: '@react-native/jest-preset',
      testMatch: ['<rootDir>/src/**/__tests__/**/*.test.ts?(x)'],
    },
    {
      displayName: 'node',
      testEnvironment: 'node',
      transform: { '^.+\\.[jt]sx?$': 'babel-jest' },
      // ESM-only packages
      transformIgnorePatterns: ['/node_modules/(?!(cookie|@faker-js|pixelmatch)/)'],
      testMatch: [
        '<rootDir>/mock-server/test/**/*.test.ts',
        '<rootDir>/e2e/framework/**/__tests__/**/*.test.ts',
      ],
    },
  ],
};
