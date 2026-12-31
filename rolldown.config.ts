import { defineConfig } from 'rolldown';

export default defineConfig([{
	input: 'src/extension.ts',
	platform: 'node',
	external: ['vscode'],
	output: {
		file: 'out/main.js',
		format: 'cjs',
		sourcemap: true,
	},
}, {
	input: 'src/webview.ts',
	platform: 'browser',
	output: {
		file: 'out/webview/main.js',
		format: 'iife',
		sourcemap: true,
	},
}]);
