import { defineConfig } from 'astro/config'
import { notes } from './src/lib/notes'

// https://astro.build/config
export default defineConfig({
	// HTML whitespace rules (Astro 7 defaults to JSX rules); matches astro.compressHTML in .oxfmtrc.json
	compressHTML: true,
	devToolbar: { enabled: false },
	integrations: [notes()],
})
