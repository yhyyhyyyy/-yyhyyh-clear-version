module.exports = {
  root: true,
  env: {
    node: true,
    es2022: true,
    jest: true,
  },
  extends: ['eslint:recommended', 'prettier'],
  rules: {
    'no-console': 'off',
    'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    'no-var': 'warn',
    'prefer-const': 'warn',
  },
  overrides: [
    {
      files: ['**/*.test.js', '**/tests/**'],
      env: { jest: true },
    },
  ],
};
