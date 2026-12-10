import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*', '.prerender-dist/**/*'],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
];
