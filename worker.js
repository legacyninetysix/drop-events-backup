// DROP EVENTS - Cloudflare Worker Backup
// Serves the site from cache when origin (Zo) is offline
// Ensures 100% uptime

const ORIGIN = "https://legacy96.zo.space";
const CACHE_TTL = 60 * 60 * 24; // 24 hours

// Embedded fallback HTML (served when cache is empty and origin is down)
const FALLBACK_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>DROP EVENTS - Premier Live Events & Experience Production</title>
<meta name="description" content="DROP EVENTS creates unforgettable live experiences. From concerts and festivals to corporate events and brand activations, we transform ordinary spaces into moments of absolute impact.">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:system-ui,-apple-system,sans-serif;background:#fff;color:#1a1a1a;min-height:100vh;display:flex;align-items:center;justify-content:center}
.container{text-align:center;padding:2rem;max-width:600px}
.logo{width:180px;height:auto;margin:0 auto 2rem;border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,0.15)}
h1{font-size:3rem;font-weight:900;margin-bottom:1rem;background:linear-gradient(to right,#b91c1c,#dc2626,#ef4444);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;letter-spacing:-0.02em}
.tagline{font-size:1.1rem;color:#666;margin-bottom:2rem;line-height:1.6}
.values{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:1rem;margin:2rem 0}
.value{padding:1.5rem;background:#fffaf0;border-radius:12px;border-left:4px solid #dc2626;text-align:left}
.value h3{font-size:0.9rem;font-weight:800;color:#b91c1c;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:0.5rem}
.value p{font-size:0.85rem;color:#666;line-height:1.5}
.contact{margin-top:2rem;padding:1.5rem;background:linear-gradient(135deg,#fee2e2,#fff);border-radius:16px}
.contact a{display:inline-block;margin-top:1rem;padding:0.8rem 2rem;background:linear-gradient(to right,#b91c1c,#dc2626);color:#fff;text-decoration:none;border-radius:999px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;font-size:0.85rem}
.founders{margin-top:2rem;padding-top:2rem;border-top:1px solid #eee}
.founders h2{font-size:1.5rem;font-weight:900;margin-bottom:1rem}
.founder{display:inline-block;margin:0.5rem;padding:0.8rem 1.5rem;background:#f9f9f9;border-radius:12px;font-weight:700}
.footer{margin-top:2rem;padding-top:1.5rem;border-top:1px solid #eee;font-size:0.8rem;color:#999}
.footer a{color:#dc2626;text-decoration:none}
@media(max-width:768px){h1{font-size:2rem}.values{grid-template-columns:1fr}}
</style>
</head>
<body>
<div class="container">
<img src="https://legacy96.zo.space/images/drop-events-logo.png" alt="DROP EVENTS" class="logo" onerror="this.style.display='none'">
<h1>DROP EVENTS</h1>
<p class="tagline">TO REDEFINE THE BOUNDARIES OF LIVE EXPERIENCES, TRANSFORMING ORDINARY SPACES INTO UNFORGETTABLE MOMENTS OF ABSOLUTE IMPACT.</p>
<div class="values">
<div class="value"><h3>Collaboration</h3><p>We believe in the power of diverse minds coming together to create extraordinary experiences.</p></div>
<div class="value"><h3>Authenticity</h3><p>Staying true to the culture, the music, and the community that drives us.</p></div>
<div class="value"><h3>Global Resilience</h3><p>CHINA is not a place but the PEOPLE. We value open communication and transparency.</p></div>
<div class="value"><h3>Intensity</h3><p>We pour passion and energy into every Drop, ensuring each event is a unique moment of impact.</p></div>
</div>
<div class="contact">
<h3 style="font-size:1.2rem;font-weight:800;margin-bottom:0.5rem">Let's Create Impact</h3>
<p style="color:#666;font-size:0.9rem">Ready to transform your vision into an unforgettable experience?</p>
<a href="mailto:musekwaramalindela@gmail.com">Email Us</a>
</div>
<div class="founders">
<h2>Meet Our Founders</h2>
<div class="founder">Frank Musekwa</div>
<div class="founder">Ofentse Terrence Mphahlela</div>
</div>
<div class="footer">
<p>&copy; 2025 DROP EVENTS. All rights reserved.</p>
<p style="margin-top:0.5rem">Need a website? <a href="https://legacy96.zo.space/geekfam-matrix.html">GeekFam Studio</a></p>
</div>
</div>
</body>
</html>`;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const cacheKey = new Request(url.toString(), request);
    const cache = caches.default;

    // Handle image assets - proxy from origin with long cache
    if (url.pathname.startsWith('/images/')) {
      const cachedResponse = await cache.match(cacheKey);
      if (cachedResponse) {
        return cachedResponse;
      }
      try {
        const originResponse = await fetch(`${ORIGIN}${url.pathname}`, {
          cf: { cacheTtl: CACHE_TTL, cacheEverything: true }
        });
        if (originResponse.ok) {
          const response = new Response(originResponse.body, originResponse);
          response.headers.set('Cache-Control', `public, max-age=${CACHE_TTL}`);
          response.headers.set('Access-Control-Allow-Origin', '*');
          ctx.waitUntil(cache.put(cacheKey, response.clone()));
          return response;
        }
      } catch (e) {
        // Origin down - try cache
        const fallback = await cache.match(cacheKey);
        if (fallback) return fallback;
      }
      return new Response('Image not available', { status: 503 });
    }

    // Main page - serve from cache or fetch from origin
    const cachedPage = await cache.match(cacheKey);
    
    try {
      const originResponse = await fetch(`${ORIGIN}/drop-events`, {
        cf: { cacheTtl: CACHE_TTL, cacheEverything: true }
      });
      
      if (originResponse.ok) {
        // Rewrite asset URLs to point through this worker
        let html = await originResponse.text();
        const response = new Response(html, {
          headers: {
            'Content-Type': 'text/html;charset=UTF-8',
            'Cache-Control': `public, max-age=${CACHE_TTL}`,
            'Access-Control-Allow-Origin': '*',
          }
        });
        ctx.waitUntil(cache.put(cacheKey, response.clone()));
        return response;
      }
    } catch (e) {
      console.log('Origin unavailable, serving cached/fallback');
    }

    // Origin is down - serve cached version
    if (cachedPage) {
      return cachedPage;
    }

    // No cache available - serve fallback
    return new Response(FALLBACK_HTML, {
      headers: {
        'Content-Type': 'text/html;charset=UTF-8',
        'Cache-Control': 'public, max-age=300',
      }
    });
  }
};
