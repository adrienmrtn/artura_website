import type { APIRoute } from 'astro';

// AI search and assistant crawlers are welcome: being read and cited by them is the goal of this site.
// If the domain sits behind Cloudflare, turn off "Managed robots.txt" / "Block AI bots", or it will override this file.
export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL('/sitemap-index.xml', site).toString();
  const body = `# Artura website

User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=yes
Allow: /

# Search engines and AI assistants
User-agent: Googlebot
User-agent: Bingbot
User-agent: GPTBot
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: ClaudeBot
User-agent: Claude-SearchBot
User-agent: Claude-User
User-agent: PerplexityBot
User-agent: Perplexity-User
User-agent: Google-Extended
User-agent: GoogleOther
User-agent: Applebot
User-agent: Applebot-Extended
User-agent: Amazonbot
User-agent: meta-externalagent
User-agent: FacebookBot
User-agent: CCBot
Allow: /

# Aggressive crawler that ignores crawl etiquette
User-agent: Bytespider
Disallow: /

Sitemap: ${sitemap}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
