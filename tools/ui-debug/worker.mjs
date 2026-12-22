// The Cloudflare Worker for pnpm ship <name>: the project's static build with its UI debug board (wrangler.jsonc in the
// project). It runs only for "/" (assets.run_worker_first); every other path is a static file.
// - "/" opened in the browser: the board (/__ui-debug/); "/?demo": the Home page (the design system's Demo link)
// - "/" inside the board's frames (Sec-Fetch-Dest: iframe) or from a client that sends no Sec-Fetch-Dest: the Home page
export default {
	async fetch(request, env) {
		const url = new URL(request.url)
		if (url.pathname === '/' && !url.searchParams.has('demo') && request.headers.get('sec-fetch-dest') === 'document') {
			return Response.redirect(new URL('/__ui-debug/', url), 302)
		}
		const res = await env.ASSETS.fetch(request)
		const out = new Response(res.body, res)
		// A wireframe for review, never for search engines (_headers covers the static files)
		out.headers.set('X-Robots-Tag', 'noindex')
		return out
	},
}
