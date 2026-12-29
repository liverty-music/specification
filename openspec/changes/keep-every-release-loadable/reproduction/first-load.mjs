// Opens /discovery in fresh browsers and counts what each one ends with. Usage: node first-load.mjs <port> [loads]
const { chromium } = await import(process.env.PLAYWRIGHT)
const [,, port, n = '40'] = process.argv
const browser = await chromium.launch()
const tally = {}
const one = async () => {
	const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })
	const page = await ctx.newPage()
	const origin = 'http://localhost:' + port
	let docs = 0, missing = new Set()
	// nothing leaves this machine
	await page.route((u) => u.origin !== origin, (r) => r.abort())
	page.on('request', (r) => { if (r.isNavigationRequest()) docs++ })
	page.on('response', (r) => { if (r.status() === 404) missing.add(new URL(r.url()).pathname) })
	const logs = []
	page.on('console', (m) => { if (m.text().startsWith('Bootstrap failure')) logs.push(m.text().slice(0, 140)) })
	await page.goto(origin + '/discovery').catch(() => {})
	// Settled: the screen or the error page has been there for 1.5 s (a reload may follow a first failure).
	let since = 0, last = ''
	for (const end = Date.now() + 15000; Date.now() < end; await page.waitForTimeout(150)) {
		const now = await page.evaluate(() => document.querySelector('.startup-error') ? 'e' : document.querySelector('discovery-route') ? 's' : '').catch(() => '')
		if (now !== last) { last = now; since = Date.now() }
		if (now && Date.now() - since > 1500) break
	}
	const error = await page.locator('.startup-error').count()
	const route = await page.locator('discovery-route').count()
	const key = (error ? 'error page' : route ? 'shown' : 'blank') + ', documents=' + docs
	tally[key] ??= { n: 0, missing: 0 }
	tally[key].n++; tally[key].missing += missing.size
	if (logs[0]) tally[key].sample ??= logs[0]
	if (missing.size) tally[key].file ??= [...missing][0]
	await ctx.close()
}
const queue = Array.from({ length: Number(n) })
await Promise.all(Array.from({ length: 3 }, async () => { while (queue.length) { queue.pop(); await one() } }))
await browser.close()
console.log(port, JSON.stringify(tally, null, 1))
