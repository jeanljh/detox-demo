module.exports = {
  root: true,
  extends: '@react-native',
  ignorePatterns: [
    'android/',
    'ios/',
    'artifacts/',
    'coverage/',
    'node_modules/',
    '!.detoxrc.js',
    '!.eslintrc.js',
    '!.prettierrc.js',
  ],
  rules: {
    '@typescript-eslint/no-unused-vars': [
      'error',
      { argsIgnorePattern: '^_', varsIgnorePattern: '^_', ignoreRestSiblings: true },
    ],
  },
  overrides: [
    {
      files: [
        'e2e/**/*.ts',
        'mock-server/**/*.ts',
        'e2e/**/*.js',
        '*.config.js',
        '.detoxrc.js',
        'scripts/**/*.js',
      ],
      env: { node: true, jest: true, es2022: true },
      rules: {
        'react-native/no-inline-styles': 'off',
      },
    },
    {
      files: ['e2e/tests/**/*.ts'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            paths: [
              {
                name: 'detox',
                importNames: ['element', 'by', 'waitFor', 'expect'],
                message:
                  'Tests must use Screen Objects (e2e/framework/screens) instead of raw Detox locators.',
              },
            ],
          },
        ],
        'no-restricted-syntax': [
          'error',
          {
            selector: "CallExpression[callee.object.name='device'][callee.property.name='launchApp']",
            message: 'Use App.start()/App.startSignedIn() so launch args and isolation stay consistent.',
          },
          {
            selector: "CallExpression[callee.property.name='only']",
            message: 'Do not commit focused tests (.only).',
          },
        ],
      },
    },
  ],
};
