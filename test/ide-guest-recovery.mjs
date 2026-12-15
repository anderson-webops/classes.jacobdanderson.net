import assert from "node:assert/strict";
import { guestProjectStorage, savedProjects } from "./ide-guest-projects.mjs";
import { openProjectSidebar } from "./ide-workspace-controls.mjs";

async function openGuest(context, origin) {
	const page = await context.newPage();
	await page.setRequestInterception(true);
	page.on("request", request => {
		const url = new URL(request.url());
		if (url.pathname.startsWith("/api/"))
			return void request.respond({ status: 401, body: "{}" });
		if (url.origin !== origin && /^https?:$/.test(url.protocol))
			return void request.abort();
		void request.continue();
	});
	await page.evaluateOnNewDocument(guestProjectStorage, true);
	await page.goto(origin + "/ide");
	await page.waitForSelector(".cm-content");
	return page;
}

async function edit(page, marker) {
	await page.bringToFront();
	await page.click(".cm-content");
	const modifier = process.platform === "darwin" ? "Meta" : "Control";
	await page.keyboard.down(modifier);
	await page.keyboard.press("a");
	await page.keyboard.up(modifier);
	await page.keyboard.sendCharacter(marker);
}

async function waitForText(page, text) {
	await page.waitForFunction(
		expected => window.__guestMirror().some(project =>
			project.files.some(file => file.content === expected)
		),
		{},
		text
	);
}

async function importHelper(page, content) {
	await page.evaluate(code => {
		const files = new DataTransfer();
		files.items.add(new File([code], "helper.py", { type: "text/plain" }));
		const input = document.querySelector(".file-import-row input");
		input.files = files.files;
		input.dispatchEvent(new Event("change", { bubbles: true }));
	}, content);
}

export async function verifyGuestRecovery(browser, origin) {
	const context = await browser.createBrowserContext();
	try {
		const original = await openGuest(context, origin);
		await edit(original, "# initial");
		await waitForText(original, "# initial");
		const stale = await openGuest(context, origin);
		const other = await openGuest(context, origin);
		await other.click('[data-testid="ide-new-project"]');
		await other.waitForSelector(".starter-filters select", { visible: true });
		await other.select(".starter-filters select", "python");
		await other.select(".starter-filters label:nth-child(2) select", "Blank");
		await other.click(".starter-results button");
		await other.waitForFunction(() =>
			window.__guestMirror().some(project => project.mode === "python")
		);
		await edit(other, "# independent");
		await waitForText(other, "# independent");
		await edit(original, "# first edit");
		await waitForText(original, "# first edit");
		await edit(stale, "# competing edit");
		await stale.waitForFunction(() =>
			document.querySelector('[data-testid="ide-save-status"]')?.textContent.includes("another tab")
		);
		await stale.evaluate(() => {
			const copy = [...document.querySelectorAll("button")].find(
				button => button.textContent.trim() === "Save as copy"
			);
			copy.click();
		});
		await waitForText(stale, "# competing edit");
		await stale.reload();
		await stale.waitForSelector(".cm-content");
		await openProjectSidebar(stale);
		assert.equal((await stale.$$(".project-button")).length, 3);
		const projects = await savedProjects(stale);
		assert.deepEqual(
			projects.map(project => project.files[0].content).sort(),
			["# competing edit", "# first edit", "# independent"]
		);

		await stale.click('[aria-label="Add or import project files"]');
		await stale.waitForSelector(".file-import-row input");
		await importHelper(stale, "answer = 42");
		await waitForText(stale, "answer = 42");
		await importHelper(stale, "answer = 101");
		await stale.waitForSelector(".ide-file-dialog[open]");
		await stale.click('.ide-file-dialog button[type="submit"]');
		await waitForText(stale, "answer = 101");
		await stale.click('[aria-label="Delete file helper.py"]');
		await stale.waitForSelector(".ide-file-dialog[open]");
		await stale.keyboard.press("Escape");
		await stale.waitForSelector(".ide-file-dialog[open]", { hidden: true });
		await stale.reload();
		await stale.waitForSelector(".cm-content");
		const helpers = (await savedProjects(stale))
			.flatMap(project => project.files)
			.filter(file => file.name.startsWith("helper"))
			.map(file => [file.name, file.content]);
		assert.deepEqual(helpers, [
			["helper.py", "answer = 42"],
			["helper_copy.py", "answer = 101"]
		]);
	} finally {
		await context.close();
	}
}
