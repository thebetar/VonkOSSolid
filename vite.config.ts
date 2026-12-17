import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import viteCompression from 'vite-plugin-compression';
import solidPlugin from 'vite-plugin-solid';

export default defineConfig({
	plugins: [
		solidPlugin(),
		viteCompression({
			algorithm: 'gzip',
			ext: '.gz',
		}),
		viteCompression({
			algorithm: 'brotliCompress',
			ext: '.br',
		}),
	],
	server: {
		port: 3000,
		proxy: {
			'/scripts': {
				target: 'http://localhost:8080',
				changeOrigin: true,
			},
		},
	},
	preview: {
		port: 3000,
	},
	appType: 'spa',
	build: {
		target: 'esnext',
		minify: 'terser',
		assetsInlineLimit: 0,
		terserOptions: {
			compress: {
				drop_console: true,
				drop_debugger: true,
			},
		},
	},
	resolve: {
		alias: {
			'@': fileURLToPath(new URL('./src', import.meta.url)),
		},
	},
});
