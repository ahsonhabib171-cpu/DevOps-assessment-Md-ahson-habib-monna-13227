// Flat-config compatible ESLint setup for the CloudScale SaaS API.
module.exports = [
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'commonjs',
      globals: {
        require: 'readonly',
        module: 'writable',
        process: 'readonly',
        console: 'readonly',
        setTimeout: 'readonly',
        __dirname: 'readonly',
        describe: 'readonly',
        it: 'readonly',
        expect: 'readonly'
      }
    },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^next$' }],
      'no-undef': 'error',
      eqeqeq: ['error', 'always'],
      'no-console': 'warn'
    }
  },
  {
    ignores: ['node_modules/**', 'coverage/**', 'figures/**']
  }
];
