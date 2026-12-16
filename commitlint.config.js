module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': [
      1,
      'always',
      ['app', 'e2e', 'framework', 'mock-server', 'ci', 'docs', 'deps', 'android', 'ios', 'release'],
    ],
  },
};
