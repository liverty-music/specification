/**
 * A start of the fan app that fails is reported to PostHog (OpenSpec change
 * report-bootstrap-failures). The app runs as production serves it: the build
 * in `dist/` behind the shipped Caddy image, whose template writes PostHog's
 * address into the page. PostHog itself is answered locally.
 *
 * Copy it to `e2e/caddy/` of a frontend checkout to run it. Needs Docker, a
 * build in `dist/` and Chromium:
 *   bun run build && bun run test:caddy failed-start-report
 */
import { execFileSync } from 'node:child_process'
import {
	chmodSync,
	cpSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

import { expect, type Page, test } from '@playwright/test'

import { pullImage } from '../../scripts/pull-image.lib'
import {
	ANALYTICS_CONFIG,
	looksLikeABrowser,
	named,
	recordPostHog,
	type SentEvent,
} from '../support/posthog'
import { caddyImageOf } from './caddy-image'

const RELEASE = 'v9.9.9'
/** An address whose query must not leave the device, but for `from`. */
const ADDRESS = '/welcome?from=push&ref=member-a&code=secret'

type Web = { base: string; stop: () => void }

/** The fan app's web server over `dist/`, with `config` mounted. */
async function startFan(config: (own: string) => string): Promise<Web> {
	const srv = mkdtempSync(join(tmpdir(), 'failed-start-'))
	chmodSync(srv, 0o755)
	cpSync(resolve('dist'), srv, { recursive: true })
	const file = join(srv, 'config.json')
	writeFileSync(file, config(readFileSync(file, 'utf8')))
	const image = caddyImageOf('Dockerfile')
	await pullImage(image)
	const id = execFileSync('docker', [
		'run',
		'--detach',
		'--rm',
		'--publish=127.0.0.1::80',
		`--volume=${srv}:/srv:ro`,
		`--volume=${resolve('Caddyfile')}:/etc/caddy/Caddyfile:ro`,
		image,
	])
		.toString()
		.trim()
	const published = execFileSync('docker', ['port', id, '80/tcp'])
		.toString()
		.split('\n')[0]
	const base = `http://${published}`
	await expect
		.poll(() =>
			fetch(`${base}/config.json`).then(
				(r) => r.status,
				() => 0,
			),
		)
		.toBe(200)
	return {
		base,
		stop: () => {
			execFileSync('docker', ['rm', '--force', id])
			rmSync(srv, { recursive: true, force: true })
		},
	}
}

const heading = (page: Page) =>
	page.getByRole('heading', { name: 'アプリを起動できませんでした' })

/** Nothing leaves this machine; returns the events PostHog would receive. */
async function open(page: Page, base: string): Promise<SentEvent[]> {
	await page.route(
		(url) => url.origin !== base,
		(route) => route.abort(),
	)
	await looksLikeABrowser(page)
	return recordPostHog(page)
}

const reports = (events: SentEvent[]) => named(events, '$exception')

/** The one report of the failed start. */
async function theReport(events: SentEvent[]) {
	await expect
		.poll(() => reports(events).length, { message: 'error reports sent' })
		.toBe(1)
	const { properties } = reports(events)[0]
	const [exception] = properties.$exception_list as {
		type: string
		value: string
		stacktrace?: { frames: unknown[] }
	}[]
	return { properties, exception }
}

test.use({ serviceWorkers: 'block' })

test.describe('a failed start of the fan app', () => {
	let web: Web
	/** The entry script's path, as the page names it. */
	let entry = ''

	test.beforeAll(async () => {
		// The first pull on a machine downloads the image.
		test.setTimeout(5 * 60 * 1000)
		web = await startFan((own) =>
			JSON.stringify({
				...JSON.parse(own),
				...ANALYTICS_CONFIG,
				releaseVersion: RELEASE,
			}),
		)
		const page = await (await fetch(`${web.base}/`)).text()
		entry = /\/assets\/index-[a-z0-9]+\.js/.exec(page)?.[0] ?? ''
		expect(entry).not.toBe('')
	})

	test.afterAll(() => web?.stop())

	test('is reported when the entry script cannot be loaded', async ({
		page,
	}) => {
		const events = await open(page, web.base)
		await page.route(`**${entry}`, (route) => route.fulfill({ status: 404 }))

		await page.goto(`${web.base}${ADDRESS}`)

		await expect(heading(page)).toBeVisible()
		const { properties, exception } = await theReport(events)
		expect(exception.value).toContain(entry.split('/').pop())
		expect(properties).toMatchObject({
			error_source: 'entry_script_error',
			release_version: RELEASE,
			display_mode: 'browser',
			$current_url: `${web.base}/welcome?from=push`,
			has_ref: true,
			$process_person_profile: false,
		})
		expect(JSON.stringify(properties)).not.toMatch(/member-a|secret/)
	})

	test('is reported when the entry script throws while it runs', async ({
		page,
	}) => {
		const events = await open(page, web.base)
		await page.route(`**${entry}`, (route) =>
			route.fulfill({
				contentType: 'text/javascript',
				body: 'throw new TypeError("no such feature")',
			}),
		)

		await page.goto(`${web.base}/welcome`)

		await expect(heading(page)).toBeVisible()
		const { properties, exception } = await theReport(events)
		expect(properties.error_source).toBe('entry_script_error')
		expect(exception).toMatchObject({
			type: 'TypeError',
			value: 'no such feature',
		})
		expect(exception.stacktrace?.frames.length).toBeGreaterThan(0)
	})

	test('is reported when the bootstrap throws', async ({ page }) => {
		const events = await open(page, web.base)
		await page.route('**/config.json*', (route) =>
			route.fulfill({ status: 404 }),
		)

		await page.goto(`${web.base}/welcome`)

		await expect(heading(page)).toBeVisible()
		const { properties, exception } = await theReport(events)
		expect(properties).toMatchObject({
			error_source: 'bootstrap_error',
			release_version: RELEASE,
		})
		expect(exception.value).toContain('config.json fetch failed: HTTP 404')
		expect(exception.stacktrace?.frames.length).toBeGreaterThan(0)
	})

	test("is reported when the opened screen's file cannot be loaded", async ({
		page,
	}) => {
		const events = await open(page, web.base)
		await page.route('**/assets/welcome-route-*.js', (route) =>
			route.fulfill({ status: 404 }),
		)

		await page.goto(`${web.base}/welcome`)

		await expect(heading(page)).toBeVisible()
		const { properties, exception } = await theReport(events)
		expect(properties.error_source).toBe('bootstrap_error')
		expect(exception.value).toMatch(/welcome-route-[a-z0-9]+\.js/)
	})

	for (const { name, file } of [
		{ name: 'the entry script', file: '**/assets/index-*.js' },
		{ name: "the opened screen's file", file: '**/assets/welcome-route-*.js' },
	]) {
		test(`is not reported when a reload loads ${name}`, async ({ page }) => {
			const events = await open(page, web.base)
			let documents = 0
			page.on('request', (request) => {
				if (request.isNavigationRequest()) documents++
			})
			await page.route(file, (route) =>
				documents > 1 ? route.fallback() : route.fulfill({ status: 404 }),
			)
			// The failed page runs on until the server answers the reload.
			await page.route(`${web.base}/welcome`, async (route) => {
				if (documents > 1) await new Promise((done) => setTimeout(done, 1000))
				return route.fallback()
			})

			await page.goto(`${web.base}/welcome`)

			await expect(page.getByTestId('welcome-get-started')).toBeVisible()
			expect(documents).toBe(2)
			await page.waitForTimeout(1500)
			expect(reports(events)).toEqual([])
		})
	}

	test('is not reported when the fan turned analytics off', async ({
		page,
	}) => {
		const events = await open(page, web.base)
		await page.addInitScript(() =>
			localStorage.setItem(
				'consent.state',
				JSON.stringify({ version: 2, analytics: false, sessionReplay: false }),
			),
		)
		await page.route(`**${entry}`, (route) => route.fulfill({ status: 404 }))

		await page.goto(`${web.base}/welcome`)

		await expect(heading(page)).toBeVisible()
		await page.waitForTimeout(1500)
		expect(events).toEqual([])
	})
})

// What a bad edit of the ConfigMap does to every fan: the page's own request
// gets the file, and the server's template reads the same text.
test('a failed start is reported when the mounted config.json is not JSON', async ({
	page,
}) => {
	test.setTimeout(5 * 60 * 1000)
	const web = await startFan((own) =>
		JSON.stringify({
			...JSON.parse(own),
			...ANALYTICS_CONFIG,
			releaseVersion: RELEASE,
		}).replace(/}$/, ',}'),
	)
	try {
		const events = await open(page, web.base)
		await page.goto(`${web.base}/welcome`)
		await expect(heading(page)).toBeVisible()
		const { properties, exception } = await theReport(events)
		expect(properties).toMatchObject({
			error_source: 'bootstrap_error',
			release_version: RELEASE,
		})
		expect(exception.value).toContain('config.json')
	} finally {
		web.stop()
	}
})

test('a config.json that names no PostHog leaves the page as it is', async ({
	page,
}) => {
	test.setTimeout(5 * 60 * 1000)
	const web = await startFan(() => 'not json')
	try {
		const events = await open(page, web.base)
		await page.goto(`${web.base}/welcome`)
		await expect(heading(page)).toBeVisible()
		await page.waitForTimeout(1500)
		expect(events).toEqual([])
	} finally {
		web.stop()
	}
})
