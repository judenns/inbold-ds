import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const value = z.union([z.string(), z.number()])

/** Every project with a DESIGN.md: its front matter is the project's tokens. The id is the project's folder. */
const projects = defineCollection({
	loader: glob({
		pattern: '*/DESIGN.md',
		base: '../projects',
		generateId: ({ entry }) => entry.split('/')[0],
	}),
	schema: z.object({
		name: z.string(),
		colors: z.record(z.string(), z.string()).default({}),
		typography: z.record(z.string(), z.record(z.string(), value)).default({}),
	}),
})

/** The files every project works from: AGENTS.md, the rules, and DESIGN.md, the template of a project's own. */
const docs = defineCollection({
	loader: glob({
		pattern: ['AGENTS.md', 'DESIGN.md'],
		base: '..',
		generateId: ({ entry }) => entry,
	}),
	schema: z.object({
		colors: z.record(z.string(), z.string()).optional(),
		typography: z.record(z.string(), z.record(z.string(), value)).optional(),
		rounded: z.record(z.string(), value).optional(),
		spacing: z.record(z.string(), value).optional(),
	}),
})

export const collections = { projects, docs }
