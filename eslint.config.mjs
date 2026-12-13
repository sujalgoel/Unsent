import js from '@eslint/js';
import globals from 'globals';

export default [
	js.configs.recommended,
	{
		files: ['**/*.mjs'],
		languageOptions: {
			ecmaVersion: 2024,
			sourceType: 'module',
			globals: globals.node,
		},
		rules: {
			// A function fits on one screen.
			'max-lines-per-function': [
				'error',
				{ max: 30, skipBlankLines: true, skipComments: true },
			],
			// A catch that does nothing hides a failure.
			'no-empty': ['error', { allowEmptyCatch: false }],
			'no-unused-vars': ['error', { caughtErrors: 'all' }],
			'no-constant-condition': 'error',
			'require-await': 'error',
			eqeqeq: ['error', 'always'],
			'prefer-const': 'error',
			complexity: ['error', 12],
			'max-depth': ['error', 3],
		},
	},
	{ ignores: ['node_modules/'] },
];
