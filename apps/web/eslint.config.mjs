import { createRequire } from 'node:module';
import { dirname } from 'node:path';

const require = createRequire(import.meta.url);
const nextConfigPath = require.resolve('eslint-config-next');
const nextPlugin = require(
  require.resolve('@next/eslint-plugin-next', {
    paths: [dirname(nextConfigPath)],
  }),
);
const typescriptParser = require(
  require.resolve('@typescript-eslint/parser', {
    paths: [dirname(nextConfigPath)],
  }),
);

export default [
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    ignores: ['.next/**', 'node_modules/**', 'dist/**'],
    languageOptions: {
      parser: typescriptParser,
      parserOptions: { ecmaFeatures: { jsx: true }, sourceType: 'module' },
    },
    plugins: { '@next/next': nextPlugin },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs['core-web-vitals'].rules,
    },
  },
];
