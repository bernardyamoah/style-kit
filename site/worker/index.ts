/** The registry has to 404 like a registry.
 *
 *  The site is a single-page app, so a path the router owns (/components/button)
 *  must return index.html. Cloudflare's single-page-application handling does
 *  that for every miss, including /r/*.json, which made `shadcn add` of a
 *  component the kit no longer ships read an HTML page as JSON. This worker
 *  runs first for /r/ and turns that fallback back into a 404.
 */
interface Env {
  ASSETS: Fetcher
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const response = await env.ASSETS.fetch(request)
    const servedThePage = response.headers.get('content-type')?.startsWith('text/html')

    if (servedThePage) {
      const { pathname } = new URL(request.url)
      return Response.json(
        { error: `No registry item at ${pathname}. Everything the kit ships is in /r/registry.json.` },
        { status: 404 },
      )
    }
    return response
  },
} satisfies ExportedHandler<Env>
