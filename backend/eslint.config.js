// Configuration ESLint (format « flat config », ESLint 9) du backend Node.js.
const js = require('@eslint/js');
const globals = require('globals');
const prettier = require('eslint-config-prettier');

module.exports = [
  { ignores: ['docs/', 'node_modules/'] },
  js.configs.recommended,
  {
    languageOptions: { ecmaVersion: 2022, sourceType: 'commonjs', globals: globals.node },
    rules: {
      // Un paramètre préfixé par _ est volontairement inutilisé (ex. `next` d'un handler d'erreur Express).
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  // Désactive les règles de style qui entreraient en conflit avec Prettier.
  prettier,
];
