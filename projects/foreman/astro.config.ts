import canvas from '@inbold/canvas'
import { defineConfig } from 'astro/config'

// https://astro.build/config
export default defineConfig({
	// The layout canvas at /__canvas, on the dev server only (tools/canvas)
	integrations: [canvas()],
	// HTML whitespace rules (Astro 7 defaults to JSX rules); matches astro.compressHTML in .oxfmtrc.json
	compressHTML: true,
	vite: {
		css: {
			// Nesting, prefixes and minification for Vite's default browser target
			transformer: 'lightningcss',
			lightningcss: { drafts: { customMedia: true } },
		},
	},
})
