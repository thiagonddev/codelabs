import js from '@eslint/js';
import eslintConfigPrettier from 'eslint-config-prettier/flat';
import globals from 'globals';

export default [
	// Ignore generated files and dependencies.
	{
		ignores: [
			'**/node_modules/**',
			'**/coverage/**',
			'**/dist/**',
			'**/build/**',
			'**/.next/**',
			'**/out/**',
			'**/vendor/**'
		]
	},

	// JavaScript source and configuration files.
	{
		...js.configs.recommended,
		files: ['**/*.{js,cjs,mjs,ts,cts,mts}'],

		languageOptions: {
			globals: globals.node
		}
	},

	// Jest test files.
	{
		files: [
			'**/tests/**/*.{js,cjs,mjs,ts,cts,mts}',
			'**/*.{test,spec}.{js,cjs,mjs,ts,cts,mts}'
		],

		languageOptions: {
			globals: {
				...globals.node,
				...globals.jest
			}
		}
	},

	// Disable formatting rules that conflict with Prettier.
	eslintConfigPrettier
];
