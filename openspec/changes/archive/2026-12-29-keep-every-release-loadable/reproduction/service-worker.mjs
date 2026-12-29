// Installs the service worker, empties the browser cache and starts the app offline. Usage: node service-worker.mjs <port>
const { chromium } = await import(process.env.PLAYWRIGHT)
const origin = 'http://localhost:' + process.argv[2]
const browser = await chromium.launch({ args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost'] })
const run = async (i) => {
	const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } })
	const page = await ctx.newPage()
	await page.goto(origin + '/welcome').catch(() => {})
	const r = await page.evaluate(async () => {
		const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((r) => setTimeout(r, 30000))])
		if (!reg) return 'worker not installed after 30 s'
		const name = (await caches.keys()).find((k) => k.includes('precache'))
		const cache = await caches.open(name)
		const keys = (await cache.keys()).map((k) => new URL(k.url).pathname)
		// The offline page; a release before keep-every-release-loadable stored /index.html.
		const offlinePage = keys.find((k) => k.startsWith('/assets/offline-')) ?? '/index.html'
		const shell = (await cache.keys()).find((k) => new URL(k.url).pathname === offlinePage)
		const html = await (await cache.match(shell)).text()
		const entry = html.match(/<script type="module"[^>]*src="([^"]+)"/)[1]
		return `installed; kept shell names ${entry}; kept ahead: ${keys.includes(entry)}`
	}).catch((e) => 'eval failed ' + e.message.slice(0, 60))
	let offline = ''
	if (r.startsWith('installed')) {
		await page.goto(origin + '/welcome').catch(() => {}); await page.waitForTimeout(2500)
		await (await ctx.newCDPSession(page)).send('Network.clearBrowserCache')
		await ctx.setOffline(true)
		const p2 = await ctx.newPage()
		await p2.goto(origin + '/tickets').catch(() => {})
		await p2.waitForTimeout(2500)
		offline = '; offline start: ' + (await p2.evaluate(() => document.querySelector('.startup-error') ? 'error page' : document.querySelector('app-shell')?.childElementCount ? 'app shown' : 'blank').catch(() => 'failed'))
	}
	await ctx.close()
	return r + offline
}
const all = await Promise.all(Array.from({ length: 3 }, (_, i) => run(i)))
await browser.close()
const t = {}; for (const x of all) t[x] = (t[x] ?? 0) + 1
console.log(process.argv[2], JSON.stringify(t, null, 1))
