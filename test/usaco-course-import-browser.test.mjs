import { verifyBronzeRequiredExport } from "./usaco-bronze-required-native.mjs";
import { verifyBronzePythonBrowser } from "./usaco-bronze-required-browser.mjs";
import { verifySilverFoundationExport } from "./usaco-silver-foundation-native.mjs";
import { verifySilverJavaExport } from "./usaco-silver-java-native.mjs";
import { verifyRequiredCorePackExport } from "./usaco-required-core-native.mjs";
import { captureLessonScreenshot } from "./lesson-screenshot.mjs";
import { verifySpanningIntervalPackExport } from "./usaco-spanning-interval-native.mjs";
import { verifyHistoricalPackExport } from "./usaco-historical-packs-native.mjs";
import { verifyShortcutExport } from "./usaco-shortcut-native.mjs";
import { verifyImplementationLabExport } from "./usaco-implementation-labs-native.mjs";
import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
// eslint-disable-next-line test/no-import-node-test -- Native browser CI runner.
import { test as nodeTest } from "node:test";
import { fileURLToPath } from "node:url";
import { strFromU8, unzipSync } from "fflate";
import puppeteer from "puppeteer";
import { preview } from "vite";
import { usacoFixtures } from "./fixtures/usaco-restored-packs.mjs";
import { confirmProjectImport, downloadProjectZip, openProjectSidebar } from "./ide-workspace-controls.mjs";

const root = fileURLToPath(new URL("../front-end/", import.meta.url));
const taskId = process.env.CLASSES_FAMILY_TASK_ID ?? "usaco-course-import-browser-ci";
// Sequential imports include native boundary checks and both viewport captures.
// The accepted 164-import suite took 17 minutes; 36 new imports also execute
// named-file Python workers, completed tasks and changed cases.
// Keep the full run bounded with room for slower runners and cleanup.
const browserWorkflowTimeoutMs = 40 * 60 * 1000;
const focusedBronze = process.env.COURSE_IMPORT_SCOPE === "bronze-required";
assert.ok(!process.env.COURSE_IMPORT_SCOPE || focusedBronze, "Unknown local acceptance scope");
assert.ok(!focusedBronze || !process.env.CI, "Hosted CI must verify every USACO fixture");
const selectedFixtures = focusedBronze ? usacoFixtures.filter(fixture => fixture.bronzeRequiredPack) : usacoFixtures;
const selectedPackCount = new Set(selectedFixtures.map(fixture => `${fixture.repository}/${fixture.folder.split("/")[0]}`)).size;
assert.equal(usacoFixtures.length, 272);
assert.equal(new Set(usacoFixtures.map(fixture => `${fixture.repository}/${fixture.folder.split("/")[0]}`)).size, 84);
// Cache only immutable, hash-verified test-source bytes. Every browser action,
// request-count assertion, native role check and saved-attempt check still runs.
const sourceCache = new Map();
const changes = {
	"UG23-Balanced-Photo": ["3\n1\n3\n2\n", "2\n"],
	"UG25-Sleepy-Cow-Sorting": ["3\n3 2 1\n", "2\n2 1"],
	"UG26-Out-of-Sorts": ["3\n2\n1\n1\n", "1\n"],
	"UG24-Why-Did-the-Cow-Cross-the-Road-III": ["3\n1\n2\n3\n1\n2\n3\n", "3\n"],
	"UG27-Snow-Boots": ["4 3\n0 8 8 0\n0 2\n0 3\n8 1\n", "0\n1\n1\n"],
	"UG21-Moo-Tube": ["5 4\n1 2 7\n2 3 7\n3 4 7\n4 5 7\n8 3\n7 5\n1 1\n7 2\n", "0\n4\n4\n4\n"],
	"UG0-Contest-Contract": ["3\n-1000000000 -1000000000 -1000000000\n", "-3000000000\n"],
	"UG22-Binary-Indexed-Tree-Fenwick-Tree": ["2 5\n1000000000 1000000000\nPREFIX -1\nADD 0 1000000000\nRANGE 0 1\nADD 1 -1000000000\nPREFIX 1\n", "0\n3000000000\n2000000000\n"],
	"UG14-MST": ["4 5\n0 1 999999999\n0 1 1000000000\n1 2 1000000000\n2 3 1000000000\n3 3 0\n", "1 0\n2 1\n3 2\nTotal Distance: 2999999999\n"],
	"UG9-Dijkstras-Algorithm": ["5 5\n0 1 999999999\n0 1 1000000000\n1 2 1000000000\n2 3 1000000000\n3 3 0\n", "0 1 Distance: 999999999\n0 1 2 Distance: 1999999999\n0 1 2 3 Distance: 2999999999\nUnreachable: 4\n"],
	"US9-Number-Triangles": ["3\n1\n100 99\n0 0 100\n", "200\n"],
	"UG7-Treasure-Chest": ["4\n8\n15\n3\n7\n", "22\n"],
	"UB1-Square-Pasture": ["0 0 1 1\n2 0 3 1\n", "9"],
	"UB62-Cow-College": ["2\n1 2\n", "2 1\n"],
	"UB63-Feeding-the-Cows": ["1\n2 1\nGH\n", [2]],
	"US18-Counting-Haybales": ["3 3\n0 5 10\n0 0\n6 9\n0 10\n", "1\n0\n3\n"],
	"US21-Priority-Queues": ["3\n9 z\n9 a\n-1 urgent\n", "urgent\nz\na\n"],
	"US22-Prefix-Sums": ["3 3\n1 -2 4\n0 0\n0 3\n1 2\n", "0\n3\n-2\n"],
	"UG1-Dynamic-Programming-with-Fibonacci": ["0\n", "0\n"],
	"UG3-Teamwork": ["3 2\n1\n10\n1\n", "21\n"],
	"UG5-Marathon": ["3 3\n0 0\n1 1\n2 0\nQ 1 3\nU 3 5 0\nQ 1 3\n", "2\n5\n"],
	"UG8-Bookshelf": ["3 1000000000\n1000000 800000000\n1000000 800000000\n1000000 800000000\n", "3000000\n"]
};

function record(event, fields = {}) {
	console.log(JSON.stringify({ event, parentTaskId: taskId, cwd: root, parentPid: process.pid, time: new Date().toISOString(), ...fields }));
}

async function verifyGoldPracticePlacement(page, origin, fixture, screenshotRoot) {
	const old = "usaco-gold-usg0-setup-contest-contract-and-gold-mindset";
	const connectivity = "usaco-gold-unit-3-msts-dsu-and-connectivity-proofs";
	const ordering = "usaco-gold-unit-4-fenwick-and-segment-trees-ordering-and-range-structure";
	const rows = [
		[connectivity, `${old}-curriculum-core-project-setup-and-gold-mindset`, "UG21-Moo-Tube"],
		[connectivity, `${old}-supplemental-gold-log-setup-and-gold-mindset`, "UG21-Moo-Tube"],
		[ordering, `${old}-supplemental-why-did-the-cow-cross-the-road-iii`, "UG24-Why-Did-the-Cow-Cross-the-Road-III"],
		[ordering, `${old}-supplemental-snow-boots`, "UG27-Snow-Boots"]
	];
	for (const [index, [module, item, folder]] of rows.entries()) {
		await page.goto(`${origin}/courses#${module}`, { waitUntil: "domcontentloaded" });
		await page.waitForSelector(".lesson-view-toggle button:nth-child(2)");
		await page.click(".lesson-view-toggle button:nth-child(2)");
		const selector = `#${module}-${item}`;
		await page.waitForSelector(selector);
		await page.waitForFunction(selector => [...document.querySelector(selector)?.querySelectorAll(".item-content-markdown h2") ?? []].some(heading => heading.textContent === "Open, save and run"), {}, selector);
		const card = await page.$eval(selector, item => ({ text: item.textContent, links: [...item.querySelectorAll("a")].map(link => ({ href: link.getAttribute("href"), import: link.classList.contains("is-ide-starter") })) }));
		assert.ok(card.links.some(link => link.href === `https://github.com/instruction-material/USACO-Gold/tree/main/${folder}/starter`));
		const confirmed = true;
		if (confirmed) {
			assert.ok(card.links.some(link => link.import && new URL(link.href, origin).searchParams.get("projectKey") === `usaco-gold:${item}:starter`));
		}
		else {
			assert.ok(card.links.every(link => !link.import), "README-only legacy packs must not offer a confirmed import");
		}
		if (!fixture.reference) assert.ok(card.links.every(link => !link.href.includes("/solution")));
		assert.match(card.text, /Contract and reasoning/);
		assert.match(card.text, /Check and explain/);
		if (process.env.COURSE_IMPORT_SCREENSHOT_DIR) {
			const element = await page.$(selector);
			await captureLessonScreenshot(page, element, join(screenshotRoot, process.env.COURSE_IMPORT_SCREENSHOT_DIR, `course-import-usaco-gold-legacy-setup-${index}-${fixture.reference ? "reference" : "learner"}-lesson.png`));
		}
		record("verified-gold-setup-placement", { preservedItemId: item, destination: module, sourceFolder: folder, role: fixture.reference ? "reference" : "learner", viewportWidth: page.viewport().width, confirmedIdeImport: confirmed });
	}
}

async function runNative(command, args, directory, environment = {}, input) {
	return new Promise((resolve, reject) => {
		const child = spawn(command, args, {
			cwd: directory,
			detached: true,
			env: { ...process.env, ...environment },
			stdio: [input === undefined ? "ignore" : "pipe", "pipe", "pipe"]
		});
		if (input !== undefined) child.stdin.end(input);
		record("start", { command: [command, ...args], cwd: directory, pid: child.pid, timeoutMs: 30000 });
		let stdout = "";
		let stderr = "";
		child.stdout.on("data", data => stdout += data);
		child.stderr.on("data", data => stderr += data);
		const timer = setTimeout(() => {
			try {
				process.kill(-child.pid, "SIGKILL");
			}
			catch {}
			record("child-process-group-cleanup", { pid: child.pid, reason: "timeout" });
		}, 30000);
		child.once("error", (error) => {
			clearTimeout(timer);
			reject(error);
		});
		child.once("close", (code) => {
			clearTimeout(timer);
			record("end", { pid: child.pid, exitCode: code });
			resolve({ code, stdout, stderr });
		});
	});
}

function verifyStdioAnswer(fixture, input, output, expected) {
	if (!fixture.folder.startsWith("UB63-Feeding-the-Cows/")) {
		assert.equal(output, expected);
		return;
	}
	const tokens = input.trim().split(/\s+/);
	const caseCount = Number(tokens.shift());
	assert.equal(caseCount, expected.length);
	const lines = output.replaceAll("\r\n", "\n").trimEnd().split("\n");
	assert.equal(lines.length, 2 * caseCount);
	for (let i = 0; i < caseCount; i++) {
		const n = Number(tokens.shift());
		const k = Number(tokens.shift());
		const cows = tokens.shift();
		const layout = lines[2 * i + 1];
		assert.match(lines[2 * i], /^\d+$/);
		assert.equal(
			Number(lines[2 * i]),
			expected[i],
			"The count must be optimal"
		);
		assert.equal(layout.length, n);
		assert.match(layout, /^[.GH]+$/);
		assert.equal(
			[...layout].filter(breed => breed !== ".").length,
			expected[i]
		);
		for (let position = 0; position < n; position++) {
			assert.ok(
				[...layout].some(
					(patch, index) =>
						patch === cows[position]
						&& Math.abs(index - position) <= k
				),
				"Every cow needs a matching patch within K"
			);
		}
	}
	assert.equal(tokens.length, 0);
}

async function sourceFiles(fixture) {
	const identity = JSON.stringify([fixture.repository, fixture.revision, fixture.folder, fixture.hashes]);
	if (sourceCache.has(identity)) return { ...sourceCache.get(identity) };
	const files = {};
	for (const [name, hash] of Object.entries(fixture.hashes)) {
		const url = `https://raw.githubusercontent.com/${fixture.repository}/${fixture.revision}/${fixture.folder}/${name}`;
		const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
		assert.equal(response.status, 200, url);
		const bytes = new Uint8Array(await response.arrayBuffer());
		assert.equal(createHash("sha256").update(bytes).digest("hex"), hash, url);
		files[name] = new TextDecoder().decode(bytes);
	}
	sourceCache.set(identity, { ...files });
	return files;
}

async function exportedFiles(page) {
	await page.evaluate(() => {
		window.__usacoZip = null;
		if (window.__usacoZipHook) return;
		window.__usacoZipHook = true;
		const original = HTMLAnchorElement.prototype.click;
		HTMLAnchorElement.prototype.click = function () {
			if (this.download.endsWith(".zip") && this.href.startsWith("blob:")) {
				void fetch(this.href).then(response => response.arrayBuffer()).then(bytes => window.__usacoZip = Array.from(new Uint8Array(bytes)));
				return;
			}
			return original.call(this);
		};
	});
	await downloadProjectZip(page);
	await page.waitForFunction(() => Array.isArray(window.__usacoZip));
	const zip = unzipSync(Uint8Array.from(await page.evaluate(() => window.__usacoZip)));
	return Object.fromEntries(Object.entries(zip).map(([path, bytes]) => [path.slice(path.indexOf("/") + 1), strFromU8(bytes)]));
}

function verifyFenwickPracticeAnswer(fixture, data, output) {
	const [n, ...values] = data.trim().split(/\s+/).map(Number);
	assert.equal(values.length, n);
	const tokens = output.trim().split(/\s+/);
	assert.ok(tokens.every(token => /^\d+$/.test(token)));
	const numbers = tokens.map(Number);
	if (fixture.folder.startsWith("UG25-")) {
		const goal = [...values].sort((a, b) => a - b).join(",");
		const queue = [[values, 0]];
		const seen = new Set([values.join(",")]);
		let minimum;
		for (let next = 0; next < queue.length; next++) {
			const [state, distance] = queue[next];
			if (state.join(",") === goal) {
				minimum = distance;
				break;
			}
			for (let k = 1; k < n; k++) {
				const moved = state.slice(1);
				moved.splice(k, 0, state[0]);
				const key = moved.join(",");
				if (!seen.has(key)) {
					seen.add(key);
					queue.push([moved, distance + 1]);
				}
			}
		}
		assert.equal(numbers[0], minimum, "The move count must be independently minimal");
		assert.equal(numbers.length, minimum + 1);
		const row = [...values];
		for (const k of numbers.slice(1)) {
			assert.ok(k >= 1 && k < n, "Only legal front-cow moves are allowed");
			row.splice(k, 0, row.shift());
		}
		assert.equal(row.join(","), goal, "Any optimal sequence must sort the row");
		return;
	}
	assert.equal(numbers.length, 1);
	let expected = 0;
	if (fixture.folder.startsWith("UG23-")) {
		for (let i = 0; i < n; i++) {
			const left = values.slice(0, i).filter(height => height > values[i]).length;
			const right = values.slice(i + 1).filter(height => height > values[i]).length;
			if (Math.max(left, right) > 2 * Math.min(left, right)) expected++;
		}
	}
	else {
		const row = [...values];
		do {
			expected++;
			for (let i = 0; i + 1 < n; i++) {
				if (row[i] > row[i + 1]) [row[i], row[i + 1]] = [row[i + 1], row[i]];
			}
			for (let i = n - 2; i >= 0; i--) {
				if (row[i] > row[i + 1]) [row[i], row[i + 1]] = [row[i + 1], row[i]];
			}
		} while (row.some((value, i) => i > 0 && row[i - 1] > value));
	}
	assert.equal(numbers[0], expected);
}

async function verifyFenwickPracticeExport(fixture, files, directory) {
	assert.match(files["README.md"], /javac -encoding UTF-8 Main.java/);
	assert.doesNotMatch(files["README.md"], /\.\.\/README\.md/);
	assert.ok(files["README.md"].includes(fixture.input) && files["README.md"].includes(fixture.output));
	const javaHome = process.env.JAVA_HOME_21_X64 ?? process.env.JAVA_HOME;
	const javac = process.env.JAVAC ?? (javaHome ? join(javaHome, "bin/javac") : "javac");
	const java = process.env.JAVA ?? (javaHome ? join(javaHome, "bin/java") : "java");
	const compile = await runNative(javac, ["--release", "17", "-encoding", "UTF-8", "-Xlint:all", "-Werror", "Main.java"], directory);
	assert.equal(compile.code, 0, compile.stderr);
	const input = join(directory, fixture.input);
	const output = join(directory, fixture.output);
	const args = ["-ea", "-Xmx256m", "Main"];
	const [changedInput] = changes[fixture.folder.split("/")[0]];
	const single = fixture.folder.startsWith("UG25-") ? "1\n1\n" : "1\n0\n";
	if (fixture.reference) await writeFile(output, "Earlier saved answer\n");
	for (const data of [files[fixture.sample], changedInput, single]) {
		await writeFile(input, data);
		const result = await runNative(java, args, directory);
		assert.equal(result.stdout, "");
		if (fixture.reference) {
			assert.equal(result.code, 0, result.stderr);
			assert.equal(result.stderr, "");
			verifyFenwickPracticeAnswer(fixture, data, await readFile(output, "utf8"));
		}
		else {
			assert.equal(result.code, 2);
			assert.match(result.stderr, /Complete the five .+ tasks before producing an answer/);
			if (data === files[fixture.sample]) assert.equal(existsSync(output), false);
			else assert.equal(await readFile(output, "utf8"), "Earlier saved answer\n");
			await writeFile(output, "Earlier saved answer\n");
		}
	}
	if (!fixture.reference) {
		await writeFile(input, "broken\n");
		const refused = await runNative(java, args, directory);
		assert.equal(refused.code, 2);
		assert.equal(refused.stdout, "");
		assert.ok(refused.stderr.startsWith(`Cannot solve ${fixture.input}:`));
		assert.equal(await readFile(output, "utf8"), "Earlier saved answer\n");
		await rm(input);
		const missing = await runNative(java, args, directory);
		assert.equal(missing.code, 2);
		assert.equal(missing.stdout, "");
		assert.equal(await readFile(output, "utf8"), "Earlier saved answer\n");
	}
	for (const name of ["Main.java", "README.md", fixture.sample]) assert.equal(await readFile(join(directory, name), "utf8"), files[name]);
}

function verifyKnapsackAnswer(text, weights, values, capacity) {
	const match = /^Max value: (\d+)\nItem indic(?:es|ies) in knapsack: \[([^\]]*)\]\n$/.exec(text);
	assert.ok(match, text);
	const chosen = match[2].trim() ? match[2].split(",").map(value => Number(value.trim())) : [];
	assert.equal(new Set(chosen).size, chosen.length, "An item can be selected only once");
	assert.ok(chosen.every(index => Number.isInteger(index) && index >= 0 && index < weights.length));
	assert.ok(chosen.reduce((sum, index) => sum + weights[index], 0) <= capacity);
	const reported = Number(match[1]);
	assert.equal(chosen.reduce((sum, index) => sum + values[index], 0), reported);
	let optimum = 0;
	for (let mask = 0; mask < 2 ** weights.length; mask++) {
		let weight = 0;
		let value = 0;
		for (let index = 0; index < weights.length; index++) {
			if (mask & 2 ** index) {
				weight += weights[index];
				value += values[index];
			}
		}
		if (weight <= capacity) optimum = Math.max(optimum, value);
	}
	assert.equal(reported, optimum, "Any optimal subset and index order are accepted");
}

function fruitFeastOracle(limit, a, b) {
	const pending = [[0, false]];
	const visited = new Set(["0:false"]);
	let greatest = 0;
	for (let cursor = 0; cursor < pending.length; cursor++) {
		const [fullness, waterUsed] = pending[cursor];
		greatest = Math.max(greatest, fullness);
		const next = [[fullness + a, waterUsed], [fullness + b, waterUsed]];
		if (!waterUsed) next.push([Math.floor(fullness / 2), true]);
		for (const [value, used] of next) {
			const key = `${value}:${used}`;
			if (value <= limit && !visited.has(key)) {
				visited.add(key);
				pending.push([value, used]);
			}
		}
	}
	return `${greatest}\n`;
}

async function verifyDpExport(fixture, files, directory) {
	assert.match(files["README.md"], /javac -encoding UTF-8 Main.java/);
	assert.doesNotMatch(files["README.md"], /\.\.\/README\.md/);
	const javaHome = process.env.JAVA_HOME_21_X64 ?? process.env.JAVA_HOME;
	const javac = process.env.JAVAC ?? (javaHome ? join(javaHome, "bin/javac") : "javac");
	const java = process.env.JAVA ?? (javaHome ? join(javaHome, "bin/java") : "java");
	const compileArgs = ["--release", "17", "-encoding", "UTF-8", "-Xlint:all", "-Werror", "Main.java"];
	const compiled = await runNative(javac, compileArgs, directory);
	assert.equal(compiled.code, 0, compiled.stderr);
	const args = ["-ea", "-Xmx256m", "Main"];
	if (fixture.demonstration) {
		assert.deepEqual(Object.keys(files).sort(), ["Main.java", "README.md"]);
		assert.match(files["README.md"], /reads no input file or terminal input/);
		const result = await runNative(java, args, directory);
		assert.equal(result.code, fixture.reference ? 0 : 2, result.stderr);
		if (fixture.reference) {
			assert.equal(result.stderr, "");
			verifyKnapsackAnswer(result.stdout, [1, 3, 4, 5], [1, 4, 5, 7], 7);
			const changed = files["Main.java"]
				.replace(/int\[\] weights = \{[^}]*\};/, "int[] weights = {2};")
				.replace(/int\[\] values = \{[^}]*\};/, "int[] values = {3};")
				.replace("int numItems = 4;", "int numItems = 1;")
				.replace("int maxWeight = 7;", "int maxWeight = 4;");
			assert.notEqual(changed, files["Main.java"]);
			try {
				await writeFile(join(directory, "Main.java"), changed);
				const compiledCase = await runNative(javac, compileArgs, directory);
				assert.equal(compiledCase.code, 0, compiledCase.stderr);
				const rerun = await runNative(java, args, directory);
				assert.equal(rerun.code, 0, rerun.stderr);
				assert.equal(rerun.stderr, "");
				verifyKnapsackAnswer(rerun.stdout, [2], [3], 4);
			}
			finally {
				await writeFile(join(directory, "Main.java"), files["Main.java"]);
			}
		}
		else {
			assert.equal(result.stdout, "");
			assert.match(result.stderr, /^Cannot solve the knapsack demonstration: Complete/);
		}
		assert.ok((await readdir(directory)).every(name => !name.endsWith(".in") && !name.endsWith(".out")));
	}
	else {
		const input = join(directory, "feast.in");
		const output = join(directory, "feast.out");
		assert.equal(files[fixture.sample], "8 5 6\n");
		for (const data of [files[fixture.sample], "1 1 1\n", "10 10 10\n", "17 9 11\n", "15 4 7\n"]) {
			await writeFile(input, data);
			const result = await runNative(java, args, directory);
			assert.equal(result.code, fixture.reference ? 0 : 2, result.stderr);
			assert.equal(result.stdout, "");
			if (fixture.reference) {
				assert.equal(result.stderr, "");
				assert.equal(await readFile(output, "utf8"), fruitFeastOracle(...data.trim().split(/\s+/).map(Number)));
			}
			else {
				assert.match(result.stderr, /^Cannot solve feast.in: Complete/);
				if (data === files[fixture.sample]) assert.equal(existsSync(output), false);
				else assert.equal(await readFile(output, "utf8"), "Earlier saved answer\r\n");
				await writeFile(output, "Earlier saved answer\r\n");
			}
		}
		if (!fixture.reference) {
			for (const data of ["0 1 1\n", "8 0 6\n", "8 9 6\n", "8 5 6 extra\n", "8 5 6\n1\n"]) {
				await writeFile(input, data);
				const result = await runNative(java, args, directory);
				assert.equal(result.code, 2);
				assert.equal(result.stdout, "");
				assert.match(result.stderr, /^Cannot solve feast.in:/);
				assert.equal(await readFile(output, "utf8"), "Earlier saved answer\r\n");
			}
			await rm(input);
			const missing = await runNative(java, args, directory);
			assert.equal(missing.code, 2);
			assert.equal(missing.stdout, "");
			assert.equal(await readFile(output, "utf8"), "Earlier saved answer\r\n");
		}
		assert.equal(await readFile(join(directory, fixture.sample), "utf8"), files[fixture.sample]);
	}
	for (const name of ["Main.java", "README.md"]) assert.equal(await readFile(join(directory, name), "utf8"), files[name]);
}

function verifyMatrixPaths(data, answer) {
	const numbers = data.trim().split(/\s+/).map(Number);
	const n = numbers[0];
	const m = numbers[1];
	assert.equal(numbers.length, 2 + 3 * m);
	const edges = Array.from({ length: m }, (_, i) => numbers.slice(2 + 3 * i, 5 + 3 * i));
	const distances = Array(n).fill(Infinity);
	distances[0] = 0;
	for (let pass = 1; pass < n; pass++) {
		let changed = false;
		for (const [a, b, weight] of edges) {
			for (const [start, end] of [[a, b], [b, a]]) {
				if (distances[start] + weight < distances[end]) {
					distances[end] = distances[start] + weight;
					changed = true;
				}
			}
		}
		if (!changed) break;
	}
	const lines = answer.trim() ? answer.trim().split(/\r?\n/) : [];
	assert.equal(lines.length, n - 1);
	for (let target = 1; target < n; target++) {
		const line = lines[target - 1];
		if (!Number.isFinite(distances[target])) {
			assert.equal(line, `Unreachable: ${target}`);
			continue;
		}
		const [route, cost] = line.split("Distance: ");
		const vertices = route.trim().split(/\s+/).map(Number);
		assert.equal(vertices[0], 0);
		assert.equal(vertices.at(-1), target);
		assert.equal(new Set(vertices).size, vertices.length);
		assert.ok(vertices.every(vertex => Number.isInteger(vertex) && vertex >= 0 && vertex < n));
		let sum = 0;
		for (let i = 1; i < vertices.length; i++) {
			const a = vertices[i - 1];
			const b = vertices[i];
			const weights = edges.filter(([u, v]) => (u === a && v === b) || (u === b && v === a)).map(edge => edge[2]);
			assert.ok(weights.length);
			sum += Math.min(...weights);
		}
		assert.equal(Number(cost), sum);
		assert.equal(Number(cost), distances[target], "Accept any minimum-cost tied route");
	}
}

async function verifyMatrixExport(fixture, files, directory) {
	assert.match(files["README.md"], /javac --release 17 -encoding UTF-8 -Xlint:all -Werror Main.java/);
	assert.doesNotMatch(files["README.md"], /\.\.\/README\.md/);
	assert.match(files["README.md"], /0 <= weight <= 2147483647/);
	const javaHome = process.env.JAVA_HOME_21_X64 ?? process.env.JAVA_HOME;
	const javac = process.env.JAVAC ?? (javaHome ? join(javaHome, "bin/javac") : "javac");
	const java = process.env.JAVA ?? (javaHome ? join(javaHome, "bin/java") : "java");
	const compile = await runNative(javac, ["--release", "17", "-encoding", "UTF-8", "-Xlint:all", "-Werror", "Main.java"], directory);
	assert.equal(compile.code, 0, compile.stderr);
	const input = join(directory, fixture.input);
	const output = join(directory, fixture.output);
	const args = ["-ea", "-Xmx256m", "Main"];
	const cases = [files[fixture.sample], "1 0\n", "3 0\n", "2 2\n0 1 1\n0 1 9\n", "2 2\n0 1 9\n0 1 1\n", "3 2\n0 1 1500000000\n1 2 1500000000\n", "3 3\n0 1 0\n1 2 0\n2 0 0\n", "4 4\n0 1 1\n0 2 1\n1 3 1\n2 3 1\n"];
	for (const data of cases) {
		await writeFile(input, data);
		await rm(output, { force: true });
		const result = await runNative(java, args, directory);
		assert.equal(result.stdout, "");
		if (fixture.reference) {
			assert.equal(result.code, 0, result.stderr);
			assert.equal(result.stderr, "");
			verifyMatrixPaths(data, await readFile(output, "utf8"));
		} else {
			assert.equal(result.code, 2);
			assert.equal(result.stderr, "Cannot solve dijkstra.in: Complete the four matrix Dijkstra tasks\n");
			assert.equal(existsSync(output), false);
		}
	}
	if (!fixture.reference) {
		await writeFile(output, "Earlier saved answer\n");
		for (const data of [files[fixture.sample], "2 1\n0 1 -1\n", "2 1\n0 1 2147483648\n", "2 1\n0 2 1\n", "2 0\nextra\n"]) {
			await writeFile(input, data);
			const result = await runNative(java, args, directory);
			assert.equal(result.code, 2);
			assert.equal(result.stdout, "");
			assert.match(result.stderr, /^Cannot solve dijkstra.in:/);
			assert.equal(await readFile(output, "utf8"), "Earlier saved answer\n");
		}
		await rm(input);
		assert.equal((await runNative(java, args, directory)).code, 2);
		assert.equal(await readFile(output, "utf8"), "Earlier saved answer\n");
	}
	for (const name of ["Main.java", "README.md"]) assert.equal(await readFile(join(directory, name), "utf8"), files[name]);
}


function tinyMilkPathAnswer(input) {
    const values = input.trim().split(/\s+/).map(Number);
    let at = 0;
    const n = values[at++], m = values[at++];
    const types = values.slice(at, at += n);
    const edges = Array.from({ length: n }, () => []);
    for (let i = 1; i < n; i++) {
        const a = values[at++] - 1, b = values[at++] - 1;
        edges[a].push(b); edges[b].push(a);
    }
    let answer = "";
    for (let i = 0; i < m; i++) {
        const a = values[at++] - 1, b = values[at++] - 1, type = values[at++];
        const previous = Array(n).fill(-1);
        const queue = [a]; previous[a] = a;
        for (let j = 0; j < queue.length && previous[b] < 0; j++) {
            for (const next of edges[queue[j]]) if (previous[next] < 0) {
                previous[next] = queue[j]; queue.push(next);
            }
        }
        assert.ok(previous[b] >= 0);
        let found = false;
        for (let v = b; ; v = previous[v]) {
            found ||= types[v] === type;
            if (v === a) break;
        }
        answer += found ? "1" : "0";
    }
    assert.equal(at, values.length);
    return answer + "\n";
}

function tinyTimeLayerAnswer(input) {
    const values = input.trim().split(/\s+/).map(Number);
    const [n, m, cost] = values;
    const rewards = values.slice(3, 3 + n);
    const roads = Array.from({ length: m }, (_, i) => values.slice(3 + n + 2 * i, 5 + n + 2 * i).map(city => city - 1));
    const horizon = Math.floor(Math.max(...rewards) / cost);
    assert.ok(horizon <= 8, "Independent changed-case oracle is deliberately tiny");
    let layer = Array(n).fill(-Infinity); layer[0] = 0;
    let best = 0;
    for (let day = 1; day <= horizon; day++) {
        const next = Array(n).fill(-Infinity);
        for (const [a,b] of roads) next[b] = Math.max(next[b], layer[a] + rewards[b]);
        best = Math.max(best, next[0] - cost * day * day);
        layer = next;
    }
    return best + "\n";
}

async function verifyTreeTimeExport(fixture, files, directory) {
    const milk = fixture.treeTimePack === "milk-visits";
    assert.match(files["README.md"], /javac --release 17 -encoding UTF-8 -Xlint:all -Werror Main.java/);
    assert.doesNotMatch(files["README.md"], /\.\.\/README\.md/);
    assert.ok(files["README.md"].includes(fixture.input) && files["README.md"].includes(fixture.output));
    const javaHome = process.env.JAVA_HOME_21_X64 ?? process.env.JAVA_HOME;
    const javac = process.env.JAVAC ?? (javaHome ? join(javaHome, "bin/javac") : "javac");
    const java = process.env.JAVA ?? (javaHome ? join(javaHome, "bin/java") : "java");
    const compile = await runNative(javac, ["--release", "17", "-encoding", "UTF-8", "-Xlint:all", "-Werror", "Main.java"], directory);
    assert.equal(compile.code, 0, compile.stderr);
    const input = join(directory, fixture.input), output = join(directory, fixture.output);
    const args = ["-ea", "-Xmx256m", "Main"];
    await rm(output, { force: true });
    const cases = [[files[fixture.input],fixture.expected]];
    if (milk) {
        for (let seed = 0; seed < 8; seed++) {
            const n = 1 + seed, types = Array.from({ length: n }, (_, i) => 1 + (i * 3 + seed) % n);
            const lines = [`${n} ${n * n * n}`,types.join(" ")];
            for (let i = 2; i <= n; i++) lines.push(`${i} ${seed % 2 ? 1 : i - 1}`);
            for (let a = 1; a <= n; a++) for (let b = 1; b <= n; b++) for (let c = 1; c <= n; c++) lines.push(`${a} ${b} ${c}`);
            const data = lines.join("\n") + "\n";
            cases.push([data,tinyMilkPathAnswer(data)]);
        }
        if (fixture.reference) {
            const n = 100000, lines = [`${n} ${n}`,Array.from({ length: n }, (_, i) => i + 1).join(" ")];
            for (let i = 2; i <= n; i++) lines.push(`${i - 1} ${i}`);
            let answer = "";
            for (let i = 0; i < n; i++) {
                const a = i + 1, b = i * 37 % n + 1, c = i * 29 % n + 1;
                lines.push(`${a} ${b} ${c}`);
                answer += c >= Math.min(a,b) && c <= Math.max(a,b) ? "1" : "0";
            }
            cases.push([lines.join("\n") + "\n",answer + "\n"]);
        }
    }
    else {
        for (const data of ["2 1 1\n0 8\n1 2\n", "2 2 1\n0 8\n1 2\n2 1\n", "2 2 1000\n0 0\n1 2\n2 1\n", "3 3 2\n0 8 7\n1 2\n2 3\n3 1\n", "3 4 1\n0 2 8\n1 2\n2 1\n1 3\n3 1\n"]) cases.push([data,tinyTimeLayerAnswer(data)]);
        if (fixture.reference) {
            const lines = ["1000 2000 1",[0,...Array(999).fill(1000)].join(" ")];
            for (let i = 2; i <= 1000; i++) lines.push(`1 ${i}`,`${i} 1`);
            lines.push("2 3","3 2");
            // Added roads can earn 1000 on consecutive non-root days; compute
            // the optimum independently from the closed walk's best reward.
            let best = 0;
            for (let day = 2; day <= 1000; day++) best = Math.max(best,1000 * (day - 1) - day * day);
            cases.push([lines.join("\n") + "\n",best + "\n"]);
        }
    }
    for (const [index,[data,expected]] of cases.entries()) {
        await writeFile(input,data);
        const result = await runNative(java,args,directory);
        assert.equal(result.stdout, "");
        if (fixture.reference) {
            assert.equal(result.code, 0, result.stderr);
            assert.equal(result.stderr, "");
            assert.equal(await readFile(output,"utf8"), expected);
        }
        else {
            assert.equal(result.code, 2);
            assert.match(result.stderr, /Complete the four (Milk Visits tree-path|Time is Mooney graph-DP) tasks/);
            if (index === 0) assert.equal(existsSync(output), false);
            else assert.equal(await readFile(output,"utf8"), "Earlier saved answer\n");
            await writeFile(output,"Earlier saved answer\n");
        }
    }
    if (!fixture.reference) {
        const invalid = milk ? ["0 1\n", "2 1\n1 2\n1 2\n1 2 3\n"] : ["2 1 0\n0 2\n1 2\n", "2 1 1\n1 2\n1 2\n", "2 1 1\n0 2\n1 1\n"];
        for (const data of invalid) {
            await writeFile(input,data);
            const result = await runNative(java,args,directory);
            assert.equal(result.code, 2);
            assert.equal(result.stdout, "");
            assert.ok(result.stderr.startsWith(`Cannot solve ${fixture.input}:`));
            assert.equal(await readFile(output,"utf8"), "Earlier saved answer\n");
        }
        await rm(input);
        const missing = await runNative(java,args,directory);
        assert.equal(missing.code, 2);
        assert.equal(missing.stdout, "");
        assert.equal(await readFile(output,"utf8"), "Earlier saved answer\n");
    }
    await writeFile(input, files[fixture.input]);
    for (const name of ["Main.java","README.md",fixture.input]) assert.equal(await readFile(join(directory,name),"utf8"), files[name]);
}


function roadblockDistances(input, changed = -1) {
    const tokens = input.trim().split(/\s+/).map(Number);
    const [n,m] = tokens;
    const distances = Array.from({ length: n }, (_, a) => Array.from({ length: n }, (_, b) => a === b ? 0 : Infinity));
    for (let i = 0; i < m; i++) {
        const [a,b,w] = tokens.slice(2 + i * 3, 5 + i * 3);
        const weight = w * (i === changed ? 2 : 1);
        distances[a - 1][b - 1] = Math.min(distances[a - 1][b - 1],weight);
        distances[b - 1][a - 1] = Math.min(distances[b - 1][a - 1],weight);
    }
    for (let k = 0; k < n; k++) for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) distances[a][b] = Math.min(distances[a][b],distances[a][k] + distances[k][b]);
    return distances[0][n - 1];
}

function tinyRoadblockAnswer(input) {
    const [n,m] = input.trim().split(/\s+/).map(Number);
    assert.ok(n <= 8, "All-road cubic oracle remains a tiny-case check");
    const baseline = roadblockDistances(input);
    let increase = 0;
    for (let road = 0; road < m; road++) increase = Math.max(increase,roadblockDistances(input,road) - baseline);
    return increase + "\n";
}

async function verifyRoadblockExport(fixture, files, directory) {
    for (const detail of ["1..250 fields", "1..25000 roads", "1..1000000", "each undirected pair", "greatest increase", "rblock.in", "rblock.out", "javac --release 17"]) assert.ok(files["README.md"].includes(detail), `Exported role guide includes ${detail}`);
    const javaHome = process.env.JAVA_HOME_21_X64 ?? process.env.JAVA_HOME;
    const javac = process.env.JAVAC ?? (javaHome ? join(javaHome,"bin/javac") : "javac");
    const java = process.env.JAVA ?? (javaHome ? join(javaHome,"bin/java") : "java");
    const flags = ["--release","17","-encoding","UTF-8","-Xlint:all","-Werror"];
    const compiled = await runNative(javac,[...flags,"Main.java"],directory);
    assert.equal(compiled.code,0,compiled.stderr);
    const input = join(directory,"rblock.in"), output = join(directory,"rblock.out");
    const args = ["-ea","-Xmx256m","Main"];
    const cases = [[files[fixture.input],fixture.expected],...["1 1\n1 1 7\n", "2 1\n1 2 1000000\n", "4 4\n1 2 1\n2 4 1\n1 3 1\n3 4 1\n", "3 3\n2 1 3\n2 3 4\n1 3 8\n", "3 3\n1 1 9\n1 2 2\n2 3 3\n"].map(data => [data,tinyRoadblockAnswer(data)])];
    let state = 39811;
    const next = bound => { state = (Math.imul(state,1664525) + 1013904223) >>> 0; return state % bound; };
    for (let test = 0; test < 20; test++) {
        const n = 2 + next(7), rows = [], pairs = new Set();
        for (let b = 2; b <= n; b++) { const a = 1 + next(b - 1); rows.push(`${a} ${b} ${1 + next(31)}`); pairs.add(`${a}:${b}`); }
        for (let a = 1; a <= n; a++) for (let b = a; b <= n; b++) if (!pairs.has(`${a}:${b}`) && next(3) === 0) rows.push(`${a} ${b} ${1 + next(31)}`);
        const data = `${n} ${rows.length}\n${rows.join("\n")}\n`;
        cases.push([data,tinyRoadblockAnswer(data)]);
    }
    const tinyCount = cases.length;
    if (fixture.reference) {
        for (const [chainWeight,shortcutWeight,increase] of [[1000,1000000,1000],[1,1,1],[1000000,1000000,1000000]]) {
            const rows = [], used = new Set();
            for (let b = 2; b <= 250; b++) { rows.push(`${b - 1} ${b} ${chainWeight}`); used.add(`${b - 1}:${b}`); }
            for (let a = 1; a <= 250 && rows.length < 25000; a++) for (let b = a + 1; b <= 250 && rows.length < 25000; b++) if (!used.has(`${a}:${b}`)) rows.push(`${a} ${b} ${shortcutWeight}`);
            assert.equal(rows.length,25000);
            cases.push([`250 25000\n${rows.join("\n")}\n`,increase + "\n"]);
        }
        const rows = Array.from({ length: 249 },(_, i) => `${i + 1} ${i + 2} 1000000`);
        cases.push([`250 249\n${rows.join("\n")}\n`,"1000000\n"]);
    }
    await rm(output,{ force: true });
    for (const [index,[data,expected]] of cases.entries()) {
        await writeFile(input,data);
        const result = await runNative(java,args,directory);
        assert.equal(result.stdout,"");
        if (fixture.reference) {
            assert.equal(result.code,0,result.stderr); assert.equal(result.stderr,"");
            assert.equal(await readFile(output,"utf8"),expected);
        }
        else {
            assert.equal(result.code,2,result.stderr);
            assert.match(result.stderr,/Complete the four Roadblock sensitivity tasks/);
            if (index === 0) assert.equal(existsSync(output),false);
            else assert.equal(await readFile(output,"utf8"),"Earlier saved answer\n");
            await writeFile(output,"Earlier saved answer\n");
        }
    }
    if (!fixture.reference) {
        const probe = `import java.nio.file.Path; import java.util.Arrays;
class Probe {
 public static void main(String[] args) throws Exception {
  Main.Problem problem = Main.readProblem(Path.of("rblock.in"));
  int[][] before = Arrays.stream(problem.lengths).map(int[]::clone).toArray(int[][]::new);
  Main.ShortestPath original = Main.shortestPath(problem.lengths);
  int[] parents = original.parent.clone();
  int[] road = problem.roads[0]; int a = road[0], b = road[1], old = problem.lengths[a][b];
  try { problem.lengths[a][b] = problem.lengths[b][a] = 2 * old; Main.shortestPath(problem.lengths); }
  finally { problem.lengths[a][b] = problem.lengths[b][a] = old; }
  try { try { problem.lengths[a][b] = problem.lengths[b][a] = 2 * old; throw new IllegalStateException("trial"); }
        finally { problem.lengths[a][b] = problem.lengths[b][a] = old; } }
  catch (IllegalStateException expected) { if (!"trial".equals(expected.getMessage())) throw expected; }
  if (!Arrays.deepEquals(before,problem.lengths) || !Arrays.equals(parents,original.parent)) throw new AssertionError("Leaked trial or predecessor state");
  System.out.println(original.distance); long weight = 0; boolean[] seen = new boolean[parents.length];
  for (int v = parents.length - 1; v != 0; v = parents[v]) {
   if (v < 0 || v >= parents.length || seen[v] || parents[v] < 0 || problem.lengths[v][parents[v]] < 0) throw new AssertionError("Invalid predecessor path");
   seen[v] = true; weight += problem.lengths[v][parents[v]];
  }
  if (weight != original.distance) throw new AssertionError("Path weight differs from distance");
 }
}`;
        await writeFile(join(directory,"Probe.java"),probe);
        const checked = await runNative(javac,[...flags,"Main.java","Probe.java"],directory);
        assert.equal(checked.code,0,checked.stderr);
        for (const [data] of cases) {
            await writeFile(input,data);
            const result = await runNative(java,["-ea","-Xmx256m","Probe"],directory);
            assert.equal(result.code,0,result.stderr); assert.equal(result.stderr,"");
            assert.equal(result.stdout,roadblockDistances(data) + "\n");
            assert.equal(await readFile(output,"utf8"),"Earlier saved answer\n");
        }
        for (const data of ["0 1\n", "2 2\n1 2 3\n2 1 4\n", "2 1\n1 2 0\n", "3 1\n1 2 1\n", "2 1\n1 2 1\nextra\n", "2 1\n1 3 1\n"]) {
            await writeFile(input,data); const refused = await runNative(java,args,directory);
            assert.equal(refused.code,2); assert.equal(refused.stdout,"");
            assert.match(refused.stderr,/Cannot solve Roadblock:/);
            assert.equal(await readFile(output,"utf8"),"Earlier saved answer\n");
        }
        await rm(input);
        const missing = await runNative(java,args,directory);
        assert.equal(missing.code,2); assert.equal(missing.stdout,"");
        assert.equal(await readFile(output,"utf8"),"Earlier saved answer\n");
        await writeFile(input,files[fixture.input]);
        const argument = await runNative(java,[...args,"unexpected"],directory);
        assert.equal(argument.code,2); assert.equal(argument.stdout,"");
        assert.equal(await readFile(output,"utf8"),"Earlier saved answer\n");
    }
    await writeFile(input,files[fixture.input]);
    for (const name of ["Main.java","README.md",fixture.input]) assert.equal(await readFile(join(directory,name),"utf8"),files[name]);
    record("verified-roadblock-native-role",{ role: fixture.reference ? "reference" : "learner", fileCases: cases.length, tinyIndependentGraphs: tinyCount, maximumDensityCases: fixture.reference ? 3 : 0, maximumFields: fixture.reference ? 250 : 8, suppliedHelperPaths: !fixture.reference, baselineParentsPreserved: !fixture.reference, failedAndSuccessiveTrialsRestored: !fixture.reference, standaloneContract: true, previousAnswerPreserved: !fixture.reference, learnerRemainsUnfinished: !fixture.reference, sourceFilesUnchanged: true });
}

async function bronzeReferenceSource(fixture) {
	const reference = usacoFixtures.find(other => other.bronzeRequiredPack === fixture.bronzeRequiredPack && other.reference);
	assert.ok(reference);
	return (await sourceFiles(reference))[reference.mainFile];
}

async function verifyNativeExport(fixture, files, directory) {
	await mkdir(directory);
	for (const [name, content] of Object.entries(files)) {
        await mkdir(dirname(join(directory,name)), {recursive:true});
        await writeFile(join(directory, name), content);
    }
	if (fixture.bronzeRequiredPack) {
		await verifyBronzeRequiredExport(fixture, files, directory, { runNative, record, referenceSource: await bronzeReferenceSource(fixture) });
		return;
	}
	if (fixture.mode === "java") {
		if (fixture.silverFoundationPack) {
			await verifySilverFoundationExport(fixture, files, directory, runNative, record);
			return;
		}
        if (fixture.silverJavaPack) { await verifySilverJavaExport(fixture, files, directory, runNative, record); return; }
        if (fixture.requiredCorePack) { await verifyRequiredCorePackExport(fixture, files, directory, runNative, record); return; }
		if (fixture.spanningIntervalPack) {
			await verifySpanningIntervalPackExport(fixture, files, directory, runNative, record);
			return;
		}
		if (fixture.historicalPack) {
			await verifyHistoricalPackExport(fixture, files, directory, { runNative, record });
			return;
		}
		if (fixture.implementationLab) {
			await verifyImplementationLabExport(fixture, files, directory, { runNative, record });
			return;
		}
		if (fixture.shortcutPack) {
			await verifyShortcutExport(fixture, files, directory, { runNative, record });
			return;
		}
		if (fixture.roadblockPack) {
			await verifyRoadblockExport(fixture, files, directory);
			return;
		}
		if (fixture.treeTimePack) {
			await verifyTreeTimeExport(fixture, files, directory);
			return;
		}
		if (fixture.folder.startsWith("UG9-Dijkstras-Algorithm-II/")) {
			await verifyMatrixExport(fixture, files, directory);
			return;
		}
		if (fixture.dpPack) {
			await verifyDpExport(fixture, files, directory);
			return;
		}
		if (fixture.fenwickPracticePack) {
			await verifyFenwickPracticeExport(fixture, files, directory);
			return;
		}
		if (fixture.orderingPack) {
			assert.match(files["README.md"], /javac --release 17 -encoding UTF-8/);
			assert.doesNotMatch(files["README.md"], /\.\.\/README\.md/);
			assert.ok(files["README.md"].includes(fixture.input) && files["README.md"].includes(fixture.output));
			const javaHome = process.env.JAVA_HOME_21_X64 ?? process.env.JAVA_HOME;
			const javac = process.env.JAVAC ?? (javaHome ? join(javaHome, "bin/javac") : "javac");
			const java = process.env.JAVA ?? (javaHome ? join(javaHome, "bin/java") : "java");
			const compile = await runNative(javac, ["--release", "17", "-encoding", "UTF-8", "-Xlint:all", "-Werror", "Main.java"], directory);
			assert.equal(compile.code, 0, compile.stderr);
			const input = join(directory, fixture.input);
			const output = join(directory, fixture.output);
			const args = ["-ea", "-Xmx256m", "Main"];
			const [changedInput, changedAnswer] = changes[fixture.folder.split("/")[0]];
			for (const [data, expected] of [[files[fixture.sample], fixture.expected], [changedInput, changedAnswer]]) {
				await writeFile(input, data);
				const result = await runNative(java, args, directory);
				if (fixture.reference) {
					assert.equal(result.code, 0, result.stderr);
					assert.equal(result.stderr, "");
					assert.equal(await readFile(output, "utf8"), expected);
					if (fixture.orderingPack === "Snow Boots") {
						const [n, b] = data.trim().split(/\s+/).map(Number);
						const diagnostics = result.stdout.trim().split(/\s+/).map(Number);
						assert.equal(diagnostics.length, b);
						assert.ok(diagnostics.every(gap => Number.isInteger(gap) && gap >= 1 && gap < n));
					}
					else {
						assert.equal(result.stdout, "");
					}
				}
				else {
					assert.equal(result.code, 2);
					assert.equal(result.stdout, "");
					assert.match(result.stderr, /Complete the (five CircleCross|six Snow Boots) tasks before producing an answer/);
					if (data === files[fixture.sample]) assert.equal(existsSync(output), false);
					else assert.equal(await readFile(output, "utf8"), "Earlier saved answer\n");
					await writeFile(output, "Earlier saved answer\n");
				}
			}
			if (!fixture.reference) {
				await writeFile(input, "broken\n");
				const result = await runNative(java, args, directory);
				assert.equal(result.code, 2);
				assert.equal(result.stdout, "");
				assert.ok(result.stderr.startsWith(`Cannot solve ${fixture.input}:`));
				assert.equal(await readFile(output, "utf8"), "Earlier saved answer\n");
			}
			assert.equal(await readFile(join(directory, fixture.sample), "utf8"), files[fixture.sample]);
			return;
		}
		const mootube = fixture.folder.startsWith("UG21-Moo-Tube/");
		if (mootube) {
			assert.match(files["README.md"], /with both between\s+1 and 100000/);
			assert.match(files["README.md"], /javac --release 17 -encoding UTF-8/);
			assert.doesNotMatch(files["README.md"], /\.\.\/README\.md/);
			const javaHome = process.env.JAVA_HOME_21_X64 ?? process.env.JAVA_HOME;
			const javac = process.env.JAVAC ?? (javaHome ? join(javaHome, "bin/javac") : "javac");
			const java = process.env.JAVA ?? (javaHome ? join(javaHome, "bin/java") : "java");
			const compile = await runNative(javac, ["--release", "17", "-encoding", "UTF-8", "-Xlint:all", "-Werror", "Main.java"], directory);
			assert.equal(compile.code, 0, compile.stderr);
			const input = join(directory, fixture.input);
			const output = join(directory, fixture.output);
			await writeFile(input, files[fixture.sample]);
			const args = ["-ea", "-Xmx256m", "Main"];
			const result = await runNative(java, args, directory);
			assert.equal(result.stdout, "");
			if (fixture.reference) {
				assert.equal(result.code, 0, result.stderr);
				assert.equal(result.stderr, "");
				assert.equal(await readFile(output, "utf8"), fixture.expected);
				const [changedInput, expected] = changes["UG21-Moo-Tube"];
				await writeFile(input, changedInput);
				const changed = await runNative(java, args, directory);
				assert.equal(changed.code, 0, changed.stderr);
				assert.equal(changed.stderr, "");
				assert.equal(changed.stdout, "");
				assert.equal(await readFile(output, "utf8"), expected);
			}
			else {
				assert.equal(result.code, 2);
				assert.equal(result.stderr, "Cannot solve mootube.in: Complete the six MooTube tasks before producing an answer\n");
				assert.equal(existsSync(output), false);
				await writeFile(output, "Earlier saved answer\n");
				await writeFile(input, "1 1\n0 1\n");
				const refused = await runNative(java, args, directory);
				assert.equal(refused.code, 2);
				assert.equal(refused.stdout, "");
				assert.match(refused.stderr, /^Cannot solve mootube.in:/);
				assert.equal(await readFile(output, "utf8"), "Earlier saved answer\n");
			}
			assert.equal(await readFile(join(directory, fixture.sample), "utf8"), files[fixture.sample]);
			return;
		}
		const setup = fixture.folder.startsWith("UG0-Contest-Contract/");
		assert.match(files["README.md"], setup ? /0 <= N <= 200000/ : fixture.stdio ? /1 <= N <= 200000/ : /1 <= N <= 2000/);
		assert.match(files["README.md"], /javac -encoding UTF-8 Main.java/);
		assert.doesNotMatch(files["README.md"], /\.\.\/README\.md/);
		const javaHome = process.env.JAVA_HOME_21_X64 ?? process.env.JAVA_HOME;
		const javac = process.env.JAVAC ?? (javaHome ? join(javaHome, "bin/javac") : "javac");
		const java = process.env.JAVA ?? (javaHome ? join(javaHome, "bin/java") : "java");
		const compile = await runNative(javac, ["--release", "17", "-encoding", "UTF-8", "-Xlint:all", "-Werror", "Main.java"], directory);
		assert.equal(compile.code, 0, compile.stderr);
		const output = join(directory, fixture.output);
		const args = ["-ea", "-Xmx256m", "Main"];
		if (fixture.stdio) {
			const sentinel = join(directory, "earlier-answer.txt");
			await writeFile(sentinel, "Earlier saved answer\n");
			const originalEntries = (await readdir(directory)).sort();
			const result = await runNative(
				java,
				args,
				directory,
				{},
				files[fixture.input]
			);
			if (fixture.reference) {
				assert.equal(result.code, 0, result.stderr);
				assert.equal(result.stderr, "");
				verifyStdioAnswer(
					fixture,
					files[fixture.input],
					result.stdout,
					fixture.expected
				);
				const [input, expected] = changes[fixture.folder.split("/")[0]];
				const changed = await runNative(
					java,
					args,
					directory,
					{},
					input
				);
				assert.equal(changed.code, 0, changed.stderr);
				assert.equal(changed.stderr, "");
				verifyStdioAnswer(fixture, input, changed.stdout, expected);
				if (setup) {
					const emptyList = await runNative(java, args, directory, {}, "0\n");
					assert.equal(emptyList.code, 0, emptyList.stderr);
					assert.equal(emptyList.stderr, "");
					assert.equal(emptyList.stdout, "0\n");
				}
			}
			else {
				assert.equal(result.code, 2);
				assert.equal(
					result.stderr,
					setup ? "Cannot solve setup input: Complete the setup total task before producing an answer\n" : "Cannot solve Fenwick input: Complete the four Fenwick tasks before producing an answer\n"
				);
				assert.equal(result.stdout, "");
			}
			for (const input of setup ? ["0 7\n", "1 1000000001\n", ""] : ["2 2\n1 2\nPREFIX 1\nADD -1 3\n", ""]) {
				const refused = await runNative(
					java,
					args,
					directory,
					{},
					input
				);
				assert.equal(refused.code, 2);
				assert.match(refused.stderr, setup ? /^Cannot solve setup input:/ : /^Cannot solve Fenwick input:/);
				assert.equal(
					refused.stdout,
					"",
					"Refused input must not print partial answers"
				);
			}
			assert.equal(
				await readFile(sentinel, "utf8"),
				"Earlier saved answer\n"
			);
			assert.deepEqual(
				(await readdir(directory)).sort(),
				originalEntries,
				"Native execution creates no answer file"
			);
			assert.equal(
				await readFile(join(directory, fixture.input), "utf8"),
				files[fixture.input]
			);
			return;
		}
		const result = await runNative(java, args, directory);
		assert.equal(result.stdout, "");
		if (fixture.reference) {
			assert.equal(result.code, 0, result.stderr);
			assert.equal(result.stderr, "");
			assert.equal(await readFile(output, "utf8"), fixture.expected);
			const [input, expected] = changes[fixture.folder.split("/")[0]];
			await writeFile(join(directory, fixture.input), input);
			const changed = await runNative(java, args, directory);
			assert.equal(changed.code, 0, changed.stderr);
			assert.equal(changed.stderr, "");
			assert.equal(changed.stdout, "");
			assert.equal(await readFile(output, "utf8"), expected);
			await writeFile(join(directory, fixture.input), "2 1\n0 1 -1\n");
			const refused = await runNative(java, args, directory);
			assert.equal(refused.code, 2);
			assert.ok(refused.stderr.startsWith(`Cannot solve ${fixture.input}:`));
			assert.equal(refused.stdout, "");
			assert.equal(await readFile(output, "utf8"), expected);
			if (fixture.folder.startsWith("UG14-MST/")) {
				await writeFile(join(directory, fixture.input), "2 0\n");
				const disconnected = await runNative(java, args, directory);
				assert.equal(disconnected.code, 2);
				assert.match(disconnected.stderr, /Graph is disconnected; no spanning tree/);
				assert.equal(disconnected.stdout, "");
				assert.equal(await readFile(output, "utf8"), expected);
			}
		}
		else {
			assert.equal(result.code, 2);
			assert.equal(result.stderr, `Cannot solve ${fixture.input}: Complete the four ${fixture.unfinishedTask ?? "Dijkstra"} tasks before producing an answer\n`);
			assert.equal(existsSync(output), false);
			await writeFile(output, "Earlier saved answer\n");
			const refused = await runNative(java, args, directory);
			assert.equal(refused.code, 2);
			assert.equal(refused.stderr, result.stderr);
			assert.equal(refused.stdout, "");
			assert.equal(await readFile(output, "utf8"), "Earlier saved answer\n");
		}
		return;
	}
	if (fixture.stdio) {
		const input = files[fixture.input];
		const result = await runNative(
			"python3",
			["main.py"],
			directory,
			{},
			input
		);
		if (fixture.reference) {
			assert.equal(result.code, 0, result.stderr);
			assert.equal(result.stderr, "");
			verifyStdioAnswer(fixture, input, result.stdout, fixture.expected);
			const [changedInput, expected]
				= changes[fixture.folder.split("/")[0]];
			const changed = await runNative(
				"python3",
				["main.py"],
				directory,
				{},
				changedInput
			);
			assert.equal(changed.code, 0, changed.stderr);
			assert.equal(changed.stderr, "");
			verifyStdioAnswer(fixture, changedInput, changed.stdout, expected);
		}
		else {
			assert.equal(result.code, 1);
			assert.match(result.stderr, /NotImplementedError/);
			assert.equal(
				result.stdout,
				"",
				"An unfinished learner must not print an answer"
			);
		}
		return;
	}
	const source = fixture.mode === "python" ? "main.py" : "main.cpp";
	for (const sanitized of fixture.mode === "cpp" ? [false, true] : [false]) {
		if (fixture.mode === "cpp") {
			const compiler = await runNative("c++", ["-std=c++20", "-Wall", "-Wextra", "-Wpedantic", ...(sanitized ? ["-fsanitize=address,undefined", "-fno-omit-frame-pointer"] : []), source, "-o", "project"], directory);
			assert.equal(compiler.code, 0, compiler.stderr);
		}
		await rm(join(directory, fixture.output), { force: true });
		const command = fixture.mode === "python" ? "python3" : join(directory, "project");
		const args = fixture.mode === "python" ? [source] : [];
		const environment = sanitized ? { ASAN_OPTIONS: process.platform === "darwin" ? "detect_leaks=0" : "detect_leaks=1", UBSAN_OPTIONS: "halt_on_error=1" } : {};
		const result = await runNative(command, args, directory, environment);
		assert.doesNotMatch(result.stderr, /AddressSanitizer|runtime error:/);
		if (fixture.reference) {
			assert.equal(result.code, 0, result.stderr);
			assert.equal(result.stderr, "");
			assert.equal(await readFile(join(directory, fixture.output), "utf8"), fixture.expected);
			const [input, output] = changes[fixture.folder.split("/")[0]];
			await writeFile(join(directory, fixture.input), input);
			await rm(join(directory, fixture.output));
			const changed = await runNative(command, args, directory, environment);
			assert.equal(changed.code, 0, changed.stderr);
			assert.equal(changed.stderr, "");
			assert.equal(await readFile(join(directory, fixture.output), "utf8"), output);
			await writeFile(join(directory, fixture.input), files[fixture.input]);
		}
		else {
			assert.equal(result.code, fixture.mode === "cpp" ? 2 : 1, "An untouched learner must report its unfinished helper");
			assert.match(result.stderr, /TODO|NotImplementedError|unfinished|Complete .+ before (?:running the starter|checking \w+\.out)/i);
			assert.equal(existsSync(join(directory, fixture.output)), false);
		}
	}
}

nodeTest(
	"pinned USACO packs preserve unfinished helpers and native input/output contracts",
	// The hosted run finished all 116 native roles at the previous five-minute limit.
	{ timeout: 420000 },
	async () => {
		const temporary = await mkdtemp(join(tmpdir(), "usaco-pinned-native-"));
		const verified = new Set();
		try {
			const feeding = usacoFixtures.find(
				fixture => fixture.folder === "UB63-Feeding-the-Cows/solution"
			);
			verifyStdioAnswer(feeding, "1\n2 1\nGH\n", "2\nGH\n", [2]);
			verifyStdioAnswer(feeding, "1\n2 1\nGH\n", "2\nHG\n", [2]);
			assert.throws(() =>
				verifyStdioAnswer(feeding, "1\n2 1\nGH\n", "2\nGG\n", [2])
			);
			assert.throws(() =>
				verifyStdioAnswer(feeding, "1\n2 1\nGH\n", "1\nG.\n", [2])
			);
			const tiedGraph = "4 4\n0 1 1\n0 2 1\n1 3 1\n2 3 1\n";
			verifyMatrixPaths(tiedGraph, "0 1 Distance: 1\n0 2 Distance: 1\n0 1 3 Distance: 2\n");
			verifyMatrixPaths(tiedGraph, "0 1 Distance: 1\n0 2 Distance: 1\n0 2 3 Distance: 2\n");
			assert.throws(() => verifyMatrixPaths(tiedGraph, "0 1 Distance: 1\n0 2 Distance: 1\nUnreachable: 3\n"));
			assert.throws(() => verifyMatrixPaths(tiedGraph, "0 1 Distance: 1\n0 2 Distance: 1\n0 1 3 Distance: 3\n"));
			verifyKnapsackAnswer("Max value: 9\nItem indices in knapsack: [1, 2]\n", [1, 3, 4, 5], [1, 4, 5, 7], 7);
			verifyKnapsackAnswer("Max value: 9\nItem indicies in knapsack: [2, 1]\n", [1, 3, 4, 5], [1, 4, 5, 7], 7);
			assert.throws(() => verifyKnapsackAnswer("Max value: 6\nItem indices in knapsack: [0, 0]\n", [2], [3], 4));
			assert.throws(() => verifyKnapsackAnswer("Max value: 7\nItem indices in knapsack: [3]\n", [1, 3, 4, 5], [1, 4, 5, 7], 7));
			for (const fixture of selectedFixtures) {
				const key = `${fixture.repository}/${fixture.folder}`;
				if (verified.has(key)) continue;
				await verifyNativeExport(fixture, await sourceFiles(fixture), join(temporary, String(verified.size)));
				verified.add(key);
			}
			assert.equal(verified.size, selectedPackCount * 2);
			record("verified-usaco-pinned-native-contracts", {
				roles: verified.size,
				localFocusedScope: focusedBronze,
				bronzeRequiredPacks: selectedFixtures.some(fixture => fixture.bronzeRequiredPack),
				packs: selectedPackCount,
				nativeJava: true,
				samplesAndChangedInputs: true,
				ordinaryAndSanitizedCpp: !focusedBronze,
				nativeStdio: !focusedBronze,
				anyOptimalFeedingLayout: !focusedBronze,
				anyOptimalSleepyPlan: !focusedBronze,
				goldBidirectionalSweepsAndDuplicates: !focusedBronze,
				knapsackNoInputDemonstration: !focusedBronze,
				anyOptimalKnapsackSubset: !focusedBronze,
				fruitFeastIndependentStateSearch: !focusedBronze,
				matrixDijkstraIndependentDistancesAndPaths: !focusedBronze,
				matrixDijkstraLongParallelAndUnreachable: !focusedBronze,
				milkVisitsIndependentPathsAndDefaultStack: !focusedBronze,
				timeMooneyIndependentDaysAndNoTrip: !focusedBronze,
				roadblockIndependentAllRoadsAndRestoredTrials: !focusedBronze,
				shortcutIndependentRoutesTrafficAndLongSavings: !focusedBronze,
				implementationLabsIndependentDpAndTreeModels: !focusedBronze
			});
		}
		finally {
			await rm(temporary, { recursive: true, force: true });
			record("cleanup", { command: "usaco-pinned-native", pid: process.pid });
		}
	}
);

nodeTest(
	"restored USACO roles confirm, preserve edits and export correct native I/O",
	{ timeout: browserWorkflowTimeoutMs },
	async () => {
		let browser;
		let server;
		let page;
		let temporary;
		let exitCode = 0;
		const previousDirectory = process.cwd();
		try {
			process.chdir(root);
			record("start", { command: "usaco-course-import-browser", pid: process.pid, timeoutMs: browserWorkflowTimeoutMs });
			assert.ok(existsSync(join(root, "dist/index.html")), "Build this exact front end before the browser check");
			temporary = await mkdtemp(join(tmpdir(), "usaco-course-workflow-"));
			server = await preview({ root, preview: { host: "127.0.0.1", port: 0, strictPort: true } });
			const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
			const executablePath = [process.env.PUPPETEER_EXECUTABLE_PATH, await puppeteer.executablePath(), "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(value => value && existsSync(value));
			assert.ok(executablePath, "Chrome is required");
			browser = await puppeteer.launch({ executablePath, headless: true, args: ["--no-sandbox"] });
			page = await browser.newPage();
			// Honor the existing reduced-motion UI while capturing complete cards.
			// Smooth scrolling can move a card between its measured and captured bounds.
			await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
			let fixture;
			let files;
			let catalog = true;
			let sourceRequests = 0;
			let remoteWrites = 0;
			await page.setRequestInterception(true);
			page.on("request", (request) => {
				if (request.interceptResolutionState().action === "disabled") {
					if (!["GET", "OPTIONS"].includes(request.method())) remoteWrites++;
					return;
				}
				const url = new URL(request.url());
				const respond = (body, contentType = "application/json") => request.respond({ status: 200, contentType, headers: { "access-control-allow-origin": "*" }, body });
				if (url.hostname === "api.github.com") {
					sourceRequests++;
                    const prefix = `/repos/${fixture.repository}/contents/${fixture.folder}`;
                    assert.ok(url.pathname === prefix || url.pathname.startsWith(prefix+"/"));
                    assert.equal(url.searchParams.get("ref"), fixture.catalogRevision ?? "main");
                    const relative = url.pathname.slice(prefix.length).replace(/^\//,"");
                    const paths = Object.keys(files).filter(name => !relative || name.startsWith(relative+"/"));
                    assert.ok(paths.length > 0, "Only directories inside the selected role are listed");
                    const entries = new Map();
                    for (const path of paths) {
                        const rest = relative ? path.slice(relative.length+1) : path;
                        const name = rest.split("/")[0];
                        const nested = rest.includes("/");
                        const fullPath = `${fixture.folder}/${relative ? relative+"/" : ""}${name}`;
                        entries.set(name,{type:nested?"dir":"file",name,path:fullPath,size:nested?0:Buffer.byteLength(files[path]),html_url:`https://github.com/${fixture.repository}/blob/${fixture.catalogRevision??"main"}/${fullPath}`,download_url:nested?null:`https://raw.githubusercontent.com/${fixture.repository}/${fixture.catalogRevision??"main"}/${fullPath}`});
                    }
                    if (!relative) entries.set("ignored.exe",{type:"file",name:"ignored.exe",path:`${fixture.folder}/ignored.exe`,size:1});
                    void respond(JSON.stringify([...entries.values()]));
                }
                else if (url.hostname === "raw.githubusercontent.com") {
                    sourceRequests++;
                    const prefix = `/${fixture.repository}/${fixture.catalogRevision??"main"}/${fixture.folder}/`;
                    assert.ok(url.pathname.startsWith(prefix));
                    const name = url.pathname.slice(prefix.length);
                    assert.ok(Object.hasOwn(files,name), "Only the selected role's complete relative files can be fetched");
                    void respond(files[name],"text/plain");
                }
				else if (url.hostname === "raw.githubusercontent.com") {
					sourceRequests++;
					const name = url.pathname.split("/").at(-1);
					assert.equal(url.pathname, `/${fixture.repository}/${fixture.catalogRevision ?? "main"}/${fixture.folder}/${name}`);
					assert.ok(Object.hasOwn(files, name), "Only the selected role's allowed files can be fetched");
					void respond(files[name], "text/plain");
				}
				else if (
					request.method() === "GET"
					&& url.href.startsWith(
						"https://cdn.jsdelivr.net/pyodide/v314.0.7/full/"
					)
				) {
					void request.continue();
				}
				else if (url.origin !== origin || url.pathname.startsWith("/api/")) {
					if (!["GET", "OPTIONS"].includes(request.method())) remoteWrites++;
					let body = {};
					if (catalog && url.pathname === "/api/accounts/me") body = fixture.reference ? { tutorID: "usaco-tutor" } : { userID: "usaco-learner" };
					if (catalog && fixture.reference && url.pathname === "/api/tutors/loggedin") body = { currentTutor: { _id: "usaco-tutor", name: "Reference fixture", email: "reference@example.invalid", age: 30, state: "GA", coursePermissions: [fixture.courseId], usersOfTutorLength: 0 } };
					if (catalog && url.pathname === "/api/users/loggedin") body = { currentUser: { _id: "usaco-learner", name: "Learner fixture", email: "learner@example.invalid", age: 14, state: "GA", courseAccess: [fixture.courseId], courseProgress: [] } };
					if (catalog && fixture.reference && url.pathname === "/api/users/oftutor/usaco-tutor") body = [{ _id: "usaco-learner", name: "Learner fixture", email: "learner@example.invalid", age: 14, state: "GA", courseAccess: [fixture.courseId], courseProgress: [] }];
					void respond(JSON.stringify(body));
				}
				else {
					void request.continue();
				}
			});
			for (const [index, current] of selectedFixtures.entries()) {
				fixture = current;
				files = await sourceFiles(fixture);
				const sourceUrl = `https://github.com/${fixture.repository}/tree/${fixture.catalogRevision ?? "main"}/${fixture.folder}`;
				const selector = fixture.projectKeySuffix || fixture.implementationLab || fixture.shortcutPack || fixture.roadblockPack || fixture.treeTimePack || fixture.folder.startsWith("UG21-Moo-Tube/")
					? `#${fixture.anchor}-${fixture.itemId} a[href='${sourceUrl}']`
					: `a[href='${sourceUrl}']`;
				const screenshotKey = `${fixture.courseId}-${fixture.folder.replaceAll("/", "-")}${fixture.identityLabel ? `-${fixture.identityLabel}` : ""}`;
				const before = sourceRequests;
				catalog = true;
				await page.setViewport({ width: index % 2 ? 1280 : 390, height: 900 });
				await page.goto(`${origin}/courses#${fixture.anchor}`, { waitUntil: "domcontentloaded" });
				await page.waitForSelector(".lesson-view-toggle button");
				for (const position of fixture.lessonView ? [fixture.lessonView] : [1, 2, 3]) {
					await page.click(`.lesson-view-toggle button:nth-child(${position})`);
					await page.waitForSelector(`.lesson-view-toggle button:nth-child(${position})[aria-pressed='true']`);
					if (await page.$(selector)) break;
				}
				if (fixture.legacyAnchor) {
					await page.goto(`${origin}/courses#${fixture.legacyAnchor}`, { waitUntil: "domcontentloaded" });
					await page.waitForSelector(selector);
					assert.equal(sourceRequests, before, "Legacy lesson links must not fetch source");
					record(fixture.spanningIntervalPack ? "verified-spanning-interval-legacy-anchor" : "verified-legacy-lesson-anchor", { itemId: fixture.itemId, reference: fixture.reference, legacyAnchor: fixture.legacyAnchor, module: fixture.anchor });
				}
				if (fixture.silverFoundationPack) {
					assert.ok(await page.$(`#${fixture.anchor}-${fixture.itemId}`));
					record("verified-silver-foundation-placement", { itemId: fixture.itemId, moduleId: fixture.anchor, variant: fixture.coreVariant, pack: fixture.silverFoundationPack, role: fixture.reference ? "reference" : "learner", revision: fixture.catalogRevision, consentBeforeSource: sourceRequests === before });
				}
                if (fixture.silverJavaPack) {
                    assert.ok(await page.$(`#${fixture.anchor}-${fixture.itemId}`));
                    record("verified-silver-java-placement",{itemId:fixture.itemId,moduleId:fixture.anchor,variant:fixture.coreVariant,pack:fixture.silverJavaPack,role:fixture.reference?"reference":"learner",revision:fixture.catalogRevision,consentBeforeSource:sourceRequests===before});
                }
				if (fixture.requiredCorePack) {
                    assert.ok(await page.$(`#${fixture.anchor}-${fixture.itemId}`), "Required and retry progress identities remain in their units");
                    record("verified-required-core-placement", { itemId: fixture.itemId, moduleId: fixture.anchor, variant: fixture.coreVariant, pack: fixture.requiredCorePack, role: fixture.reference ? "reference" : "learner", revision: fixture.catalogRevision, consentBeforeSource: sourceRequests === before });
                }
				await page.waitForSelector(selector);
				await page.waitForFunction(selector => ["Contract and reasoning", "Guided implementation", "Check and explain", "Open, save and run"].every(label => [...document.querySelector(selector)?.closest(".lesson-item")?.querySelectorAll(".item-content-markdown h2") ?? []].some(heading => heading.textContent === label)), { timeout: 15000 }, selector);
				const card = await page.$eval(selector, link => ({ text: link.closest(".lesson-item").textContent, links: [...link.closest(".lesson-item").querySelectorAll("a")].map(action => ({ text: action.textContent, href: action.getAttribute("href"), import: action.classList.contains("is-ide-starter") })) }));
				assert.match(card.text, /Contract and reasoning/);
				if (fixture.folder.startsWith("UG0-Contest-Contract/")) {
					assert.equal(await page.$$eval(".lesson-item a[href]", links => links.filter(link => /UG21-Moo-Tube|UG24-|UG27-/.test(link.getAttribute("href"))).length), 0, "Advanced practice must not remain in setup");
				}
				if (fixture.mode === "java") {
					assert.match(card.text, /JDK 17 or newer/);
					assert.match(card.text, fixture.bronzeRequiredPack ? /does not execute this native file-I\/O exercise/ : fixture.silverJavaPack || fixture.silverFoundationPack || fixture.requiredCorePack || fixture.spanningIntervalPack || fixture.historicalPack || fixture.implementationLab ? /does not execute this native Java exercise/ : fixture.shortcutPack ? /does not execute this file-I\/O\/tree-traffic program/ : fixture.roadblockPack ? /does not execute this file-I\/O\/sensitivity program/ : fixture.treeTimePack === "milk-visits" ? /does not execute this file-I\/O\/tree-path program/ : fixture.treeTimePack === "time-mooney" ? /does not execute this file-I\/O\/graph-DP program/ : fixture.demonstration ? /does not execute the DP or traceback/ : fixture.dpPack === "fruit-feast" ? /does not execute this file-I\/O\/dynamic-programming program/ : fixture.folder.startsWith("UG0-Contest-Contract/") ? /does not execute this native input\/output checkpoint/ : fixture.stdio ? /does not execute this input-driven data structure/ : fixture.folder.startsWith("UG14-MST/") ? /does not execute this file-I\/O\/matrix program/ : fixture.folder.startsWith("UG21-Moo-Tube/") ? /does not execute this file-I\/O\/offline-connectivity program/ : fixture.orderingPack || fixture.fenwickPracticePack ? /does not execute this file-I\/O\/ordering program/ : fixture.folder.startsWith("UG9-Dijkstras-Algorithm-II/") ? /does not execute this file-I\/O\/shortest-path program/ : /does not execute this file-I\/O\/priority-queue program/);
					if (fixture.folder.startsWith("UG9-Dijkstras-Algorithm-II/")) {
						assert.match(card.text, /Keep the included dijkstra.in beside Main.java/);
						assert.match(card.text, /javac --release 17 -encoding UTF-8 -Xlint:all -Werror Main.java/);
						assert.match(card.text, /java -ea -Xmx256m Main/);
						assert.doesNotMatch(card.text, /sample.in|rm -f dijkstra.out|file-I\/O\/ordering program/);
					}
					if (fixture.historicalPack === "visit-fj" && fixture.identityLabel === "retry") {
						assert.match(card.text, /This optional retry follows a saved first implementation/);
						assert.match(card.text, /zero crossing cost/);
					} else if (fixture.silverJavaPack && fixture.coreVariant === "retry") {
						assert.match(card.text, /\boptional (?:changed-case reconstruction|practice)\b/i);
						assert.match(card.text, /\bclose the reference\b/i);
					} else {
						const activityGuidance = fixture.lessonView === 1
							? /Required implementation checkpoint/
							: fixture.bronzeRequiredPack
								? /Optional changed-case reconstruction/
								: /\boptional practice\b/i;
						assert.match(card.text, activityGuidance);
					}
				}

                if (fixture.treeTimePack) {
                    assert.ok(await page.$(`#${fixture.anchor}-${fixture.itemId}`), "The preserved lesson identity must render in its intended unit");
                    assert.match(card.text, /four marked learner tasks/);
                    assert.match(card.text, fixture.treeTimePack === "milk-visits" ? /inclusive/ : /C\*T\*T/);
                    assert.doesNotMatch(card.text, /rm -f|sample\.in/);
                    record("verified-gold-tree-time-placement", { sourceFolder: fixture.folder.split("/")[0], destination: fixture.anchor, preservedItemId: fixture.itemId, role: fixture.reference ? "reference" : "learner", viewportWidth: await page.evaluate(() => innerWidth), consentBeforeSource: sourceRequests === before });
                }

                if (fixture.roadblockPack) {
                    const roadblockText = card.text.replace(/\s+/g, " ");
                    assert.ok(await page.$(`#${fixture.anchor}-${fixture.itemId}`));
                    assert.match(roadblockText,/February 2014 Silver/);
                    assert.match(roadblockText,/four marked learner tasks/);
                    assert.match(roadblockText,/maximum increase is 2, not 8/);
                    assert.match(roadblockText,/restore both matrix directions/);
                    assert.doesNotMatch(roadblockText,/rm -f|sample\.in/);
                    record("verified-gold-roadblock-placement",{ destination: fixture.anchor, preservedItemId: fixture.itemId, role: fixture.reference ? "reference" : "learner", pinnedRevision: fixture.catalogRevision, consentBeforeSource: sourceRequests === before });
                }

                if (fixture.shortcutPack) {
                    const shortcutText = card.text.replace(/\s+/g, " ");
                    assert.ok(await page.$(`#${fixture.anchor}-${fixture.itemId}`));
                    assert.match(shortcutText, /tree rooting/);
                    assert.match(shortcutText, /four marked learner tasks/);
                    assert.match(shortcutText, /do not reroute/);
                    assert.match(shortcutText, /toward-barn/);
                    assert.match(shortcutText, /101 to 61/);
                    assert.doesNotMatch(shortcutText, /rm -f|sample\.in/);
                    record("verified-gold-shortcut-placement", { destination: fixture.anchor, preservedItemId: fixture.itemId, role: fixture.reference ? "reference" : "learner", pinnedRevision: fixture.catalogRevision, consentBeforeSource: sourceRequests === before });
                }
				if (!fixture.reference) assert.ok(card.links.every(link => !link.href.includes("/solution")), "Learner view withholds reference resources");
				const href = card.links.find(link => link.import && new URL(link.href, origin).searchParams.get("starterUrl") === sourceUrl)?.href;
				assert.ok(href, `${fixture.folder} needs its own confirmed action`);
				const params = new URL(href, origin).searchParams;
				assert.equal(params.get("mode"), fixture.mode);
				const legacyKey = `${fixture.courseId}:${fixture.itemId}:${fixture.reference ? "reference" : "starter"}`;
				assert.equal(params.get("projectKey"), `${legacyKey}${fixture.projectKeySuffix ? `:${fixture.projectKeySuffix}` : ""}`);
				assert.equal(sourceRequests, before);
				if (process.env.COURSE_IMPORT_SCREENSHOT_DIR) {
					const directory = join(previousDirectory, process.env.COURSE_IMPORT_SCREENSHOT_DIR);
					await mkdir(directory, { recursive: true });
					const link = await page.$(selector);
					const element = await link.evaluateHandle(element => element.closest(".lesson-item"));
					await captureLessonScreenshot(page, element.asElement(), join(directory, `course-import-usaco-${screenshotKey}-lesson.png`));
                    if (fixture.bronzeRequiredPack || fixture.spanningIntervalPack || fixture.requiredCorePack || fixture.silverJavaPack || fixture.silverFoundationPack) {
                        await page.setViewport({width:index % 2 ? 390 : 1280,height:900});
                        await captureLessonScreenshot(page, element.asElement(), join(directory,`course-import-usaco-${screenshotKey}-opposite-lesson.png`));
                        await page.setViewport({width:index % 2 ? 1280 : 390,height:900});
                    }
                    if (fixture.bronzeRequiredPack) {
                        await page.evaluate(() => document.documentElement.classList.add("dark"));
                        for (const width of [390, 1280]) {
                            await page.setViewport({width,height:900});
                            await captureLessonScreenshot(page, element.asElement(), join(directory, `course-import-usaco-${screenshotKey}-dark-${width}-lesson.png`));
                        }
                        await page.evaluate(() => document.documentElement.classList.remove("dark"));
                        await page.setViewport({width:index % 2 ? 1280 : 390,height:900});
                    }

				}

                let legacy;
                if (fixture.projectKeySuffix) {
                    const priorMode = fixture.previousMode ?? "cpp";
                    const priorMain = priorMode === "python" ? "main.py" : priorMode === "java" ? "Main.java" : "main.cpp";
                    const priorFiles = [{ name: priorMain, content: priorMode === "python" ? `# Earlier learner edit ${index}\nprint("saved attempt")\n` : priorMode === "java" ? `// Earlier learner edit ${index}\nclass Main {}\n` : `// Earlier learner edit ${index}\nint main() { return 0; }\n` }, { name: "README.md", content: "Previous attempt notes and predictions\n" }];
                    if (fixture.bronzeRequiredPack) priorFiles.push({ name: fixture.input, content: "Earlier independent input\n" }, { name: fixture.output, content: "Earlier independent answer\n" });
                    legacy = {
                        _id: `local-preserved-${priorMode}-${index}`, title: `Saved ${priorMode} attempt ${index}`, mode: priorMode,
                        files: priorFiles,
                        activeFileName:priorMain,courseID:fixture.courseId,courseProjectKey:legacyKey,
                        courseProjectTitle:"Previous practice",starterLabel:"Previous source",starterUrl:fixture.previousSourceUrl,
                        shared:false,createdAt:"2026-10-01T12:00:00.000Z",updatedAt:"2026-10-02T12:00:00.000Z"
                    };
                    await page.evaluate(async project=> {
                        const name="classes-python-ide-projects:anonymous",projects=JSON.parse(localStorage.getItem(name)??"[]");
                        projects.push(project);
                        localStorage.setItem(name,JSON.stringify(projects));
                        // Match real saved attempts in both the primary store and its fallback.
                        const db=await new Promise((resolve,reject)=> {
                            const request=indexedDB.open("classes-python-ide",1);
                            request.onupgradeneeded=()=> {
                                if (!request.result.objectStoreNames.contains("projectStores")) request.result.createObjectStore("projectStores", {keyPath:"key"});
                            };
                            request.onsuccess=()=>resolve(request.result);
                            request.onerror=()=>reject(request.error);
                        });
                        try {
                            await new Promise((resolve,reject)=> {
                                const transaction=db.transaction("projectStores","readwrite");
                                transaction.objectStore("projectStores").put({key:name,projects,updatedAt:new Date().toISOString()});
                                transaction.oncomplete=()=>resolve();
                                transaction.onerror=()=>reject(transaction.error);
                                transaction.onabort=()=>reject(transaction.error);
                            });
                        } finally { db.close(); }
                    },legacy);
                }
                catalog = false;
                await page.goto(new URL(href, origin).href, { waitUntil: "domcontentloaded" });
				await page.waitForSelector("[data-testid='ide-route-import-confirm']");
				assert.equal(sourceRequests, before, "Source is not fetched before consent");
				const previous = await page.evaluate(() => JSON.parse(localStorage.getItem("classes-python-ide-projects:anonymous") ?? "[]"));
				await confirmProjectImport(page);
				const key = params.get("projectKey");
				await page.waitForFunction((key, files) => JSON.parse(localStorage.getItem("classes-python-ide-projects:anonymous") ?? "[]").some(project => project.courseProjectKey === key && project.files.length === Object.keys(files).length && Object.entries(files).every(([name, content]) => project.files.some(file => file.name === name && file.content === content))), {}, key, files);
				assert.equal(sourceRequests, before + (fixture.directoryRequests ?? 1) + Object.keys(files).length);
				await openProjectSidebar(page);
				assert.deepEqual(await exportedFiles(page), files);
				const source = fixture.mainFile ?? (fixture.mode === "python" ? "main.py" : fixture.mode === "java" ? "Main.java" : "main.cpp");
				const edited = `${files[source]}\n${fixture.mode === "python" ? "#" : "//"} Saved USACO browser attempt\n`;
				await page.select("select[aria-label='Active project file']", source);
				await page.click(".cm-content");
				const modifier = await page.evaluate(() => /Mac/.test(navigator.platform) ? "Meta" : "Control");
				await page.keyboard.down(modifier);
				await page.keyboard.press("a");
				await page.keyboard.up(modifier);
				await page.keyboard.sendCharacter(edited);
				await page.keyboard.down(modifier);
				await page.keyboard.press("s");
				await page.keyboard.up(modifier);
				await page.waitForFunction((key, edited, source) => JSON.parse(localStorage.getItem("classes-python-ide-projects:anonymous") ?? "[]").some(project => project.courseProjectKey === key && project.files.some(file => file.name === source && file.content === edited)), {}, key, edited, source);
				if (fixture.mode === "cpp") {
					await page.click("button.run-control");
					await page.waitForFunction(() => document.querySelector(".output-panel")?.textContent.includes("-std=c++20"));
					assert.match(await page.$eval(".output-panel", element => element.textContent), /does not compile or execute/);
				}
				if (fixture.mode === "java") {
					await page.click("button.run-control");
					await page.waitForFunction(() => document.querySelector("[data-testid='ide-run-status']")?.textContent.trim() === "Native build instructions");
					assert.equal(await page.$(".stdin-panel"), null, "Native Java must not offer browser Turtle/Scanner input");
					const output = await page.$eval(".output-panel", element => element.textContent);
					assert.match(output, fixture.bronzeRequiredPack || fixture.silverJavaPack || fixture.silverFoundationPack ? /javac --release 17 -encoding UTF-8 -Xlint:all -Werror -d target\/classes (?:src\/main\/java\/)?Main.java/ : fixture.requiredCorePack || fixture.spanningIntervalPack || fixture.historicalPack || fixture.implementationLab || fixture.shortcutPack || fixture.roadblockPack || fixture.treeTimePack || fixture.folder.startsWith("UG9-Dijkstras-Algorithm-II/") ? /javac --release 17 -encoding UTF-8 -Xlint:all -Werror Main.java/ : /javac -encoding UTF-8 Main.java/);
					assert.match(output, fixture.bronzeRequiredPack ? /does not execute this native file-I\/O exercise/ : fixture.silverJavaPack || fixture.silverFoundationPack || fixture.requiredCorePack || fixture.spanningIntervalPack || fixture.historicalPack || fixture.implementationLab ? /does not execute this native Java exercise/ : fixture.shortcutPack ? /does not execute its file I\/O or tree-traffic algorithm/ : fixture.roadblockPack ? /does not execute its file I\/O or sensitivity algorithm/ : fixture.treeTimePack === "milk-visits" ? /does not execute its file I\/O or tree-path algorithm/ : fixture.treeTimePack === "time-mooney" ? /does not execute its file I\/O or graph DP algorithm/ : fixture.demonstration ? /does not execute its dynamic programming or traceback/ : fixture.dpPack === "fruit-feast" ? /does not execute its file I\/O or dynamic programming/ : fixture.folder.startsWith("UG0-Contest-Contract/") ? /does not execute this native input\/output checkpoint/ : fixture.stdio ? /does not execute its input-driven data structure/ : fixture.folder.startsWith("UG14-MST/") ? /does not execute its file I\/O or matrix algorithm/ : fixture.folder.startsWith("UG21-Moo-Tube/") ? /does not execute its file I\/O or offline connectivity algorithm/ : fixture.orderingPack || fixture.fenwickPracticePack ? /does not execute its file I\/O or ordering algorithm/ : fixture.folder.startsWith("UG9-Dijkstras-Algorithm-II/") ? /does not execute its file I\/O or shortest-path algorithm/ : /does not execute its file I\/O or priority queue/);
					if (fixture.silverFoundationPack) {
						assert.match(output, new RegExp(`entry class ${fixture.entryClass}`));
						assert.match(output, /sample.expected/);
						assert.match(output, /failed compilation/);
						assert.match(output, /preserves an earlier answer/);
						if (fixture.noInput) assert.match(output, /reads no input file or standard input/);
						else assert.ok(output.includes(fixture.input) && output.includes(fixture.output));
					}
					else if (fixture.demonstration) {
						assert.match(output, /reads no input file or standard input/);
						assert.doesNotMatch(output, /sample.in|java Main </);
					}
					else if (fixture.silverJavaPack && fixture.input === "sample.in") {
						assert.match(output, /java -ea -cp target\/classes Main < sample.in/);
						assert.match(output, /sample.expected/);
					}
					else if (fixture.silverJavaPack && fixture.stdio) {
                        assert.match(output,/java -ea -cp target\/classes Main < input.txt/);
                        assert.match(output,/creates no answer file/);
                        assert.match(output,/IDs may repeat/);
                    }
                    else if (fixture.stdio) {
						assert.match(output, /java Main < sample.in/);
						assert.match(output, /creates no answer file/);
					}
					else {
						assert.ok(output.includes(fixture.input) && output.includes(fixture.output));
					}
					assert.equal(await page.$(".output-line--stdout"), null);
				}
				if (fixture.stdio && fixture.mode === "python") {
					const inputs = [
						files[fixture.input],
						...(fixture.reference
							? [changes[fixture.folder.split("/")[0]][0]]
							: [])
					];
					for (const [inputIndex, input] of inputs.entries()) {
						await page.$eval(
							".stdin-panel textarea",
							(element, input) => {
								element.value = input;
								element.dispatchEvent(
									new Event("input", { bubbles: true })
								);
							},
							input
						);
						await page.waitForSelector(
							"button.run-control:not([disabled])"
						);
						const runtimeNetwork = await page.createCDPSession();
						try {
							await runtimeNetwork.send("Network.enable");
							await runtimeNetwork.send("Network.setBlockedURLs", {
								urls: [
									`${origin}/api/*`,
									"*://*.jacobdanderson.net/*",
									"*://cs.avasan.org/*",
									"*://api.github.com/*",
									"*://raw.githubusercontent.com/*"
								]
							});
							// Chrome worker imports stall under page-level interception.
							// Retain service blocks while letting the real worker start.
							await page.setRequestInterception(false);
							await page.$eval("[data-testid='ide-run-status']", (element) => {
								element.dataset.usacoRunStarted = "false";
								const observer = new MutationObserver(() => {
									if (element.textContent.trim() === "Starting Python") {
										element.dataset.usacoRunStarted = "true";
										observer.disconnect();
									}
								});
								observer.observe(element, { childList: true, characterData: true, subtree: true });
							});
							await page.click("button.run-control");
							await page.waitForFunction(
								() => {
									const status = document.querySelector("[data-testid='ide-run-status']");
									return status?.dataset.usacoRunStarted === "true"
										&& /Run complete|Run failed/.test(status.textContent ?? "");
								},
								{ timeout: 120000 }
							);
						}
						finally {
							await page.setRequestInterception(true);
							await runtimeNetwork.send("Network.setBlockedURLs", { urls: [] });
							await runtimeNetwork.detach();
						}
						const status = await page.$eval(
							"[data-testid='ide-run-status']",
							element => element.textContent.trim()
						);
						const stderr = await page.$$eval(
							".output-line--stderr",
							elements =>
								elements
									.map(element => element.textContent)
									.join("\n")
						);
						const stdout = await page.$$eval(
							".output-line--stdout",
							elements =>
								elements
									.map(element => element.textContent)
									.join("\n") + (elements.length ? "\n" : "")
						);
						if (fixture.reference) {
							assert.equal(status, "Run complete", stderr);
							assert.equal(stderr, "");
							verifyStdioAnswer(
								fixture,
								input,
								stdout,
								inputIndex
									? changes[fixture.folder.split("/")[0]][1]
									: fixture.expected
							);
						}
						else {
							assert.equal(status, "Run failed");
							assert.match(stderr, /NotImplementedError/);
							assert.equal(stdout, "");
						}
					}
				}
				const expectedFiles = { ...files, [source]: edited };
				if (fixture.bronzeRequiredPack && fixture.mode === "python") {
					await verifyBronzePythonBrowser({ page, origin, fixture, files, expectedFiles, key, referenceSource: await bronzeReferenceSource(fixture), directory: join(temporary, `browser-completion-${index}`), runNative, exportedFiles, record });
				}
				const exported = await exportedFiles(page);
				assert.deepEqual(exported, expectedFiles);
				await verifyNativeExport(fixture, exported, join(temporary, String(index)));
				await page.goto(new URL(href, origin).href, { waitUntil: "domcontentloaded" });
				await page.waitForSelector(".code-ide-workspace");
				assert.equal(await page.$("[data-testid='ide-route-import-confirm']"), null);
				const saved = await page.evaluate(key => JSON.parse(localStorage.getItem("classes-python-ide-projects:anonymous") ?? "[]").find(project => project.courseProjectKey === key), key);
				assert.deepEqual(Object.fromEntries(saved.files.map(file => [file.name, file.content])), expectedFiles);
				const all = await page.evaluate(() => JSON.parse(localStorage.getItem("classes-python-ide-projects:anonymous") ?? "[]"));
				for (const project of previous) assert.deepEqual(all.find(item => item._id === project._id), project, "Other saved attempts are unchanged");
				assert.equal(sourceRequests, before + (fixture.directoryRequests ?? 1) + Object.keys(files).length, "Reopening never redownloads or overwrites edits");
				if (process.env.COURSE_IMPORT_SCREENSHOT_DIR) {
					await page.screenshot({ path: join(previousDirectory, process.env.COURSE_IMPORT_SCREENSHOT_DIR, `course-import-usaco-${screenshotKey}-workspace.png`) });
                    if (fixture.bronzeRequiredPack || fixture.spanningIntervalPack || fixture.requiredCorePack || fixture.silverJavaPack || fixture.silverFoundationPack) {
                        await page.setViewport({width:index % 2 ? 390 : 1280,height:900});
                        await openProjectSidebar(page);
                        await page.screenshot({path:join(previousDirectory,process.env.COURSE_IMPORT_SCREENSHOT_DIR,`course-import-usaco-${screenshotKey}-opposite-workspace.png`)});
                        await page.setViewport({width:index % 2 ? 1280 : 390,height:900});
                    }
                    if (fixture.bronzeRequiredPack) {
                        await page.evaluate(() => document.documentElement.classList.add("dark"));
                        for (const width of [390, 1280]) {
                            await page.setViewport({width,height:900});
                            await openProjectSidebar(page);
                            await page.screenshot({path:join(previousDirectory,process.env.COURSE_IMPORT_SCREENSHOT_DIR, `course-import-usaco-${screenshotKey}-dark-${width}-workspace.png`)});
                        }
                        await page.evaluate(() => document.documentElement.classList.remove("dark"));
                        await page.setViewport({width:index % 2 ? 1280 : 390,height:900});
                    }
				}

                if (legacy) {
                    assert.deepEqual(all.find(item=>item._id===legacy._id),legacy,"The prior mode, identity, inputs, answers, notes, code and timestamps survive the new role import");
                    const oldHref = new URL(href,origin);
                    oldHref.searchParams.set("mode",legacy.mode);oldHref.searchParams.set("projectKey",legacyKey);
                    oldHref.searchParams.set("starterUrl",fixture.previousSourceUrl);
                    await page.goto(oldHref.href,{waitUntil:"domcontentloaded"});
                    await page.waitForSelector(".code-ide-workspace");
                    assert.equal(await page.$("[data-testid='ide-route-import-confirm']"),null);
                    await openProjectSidebar(page);
                    assert.deepEqual(await exportedFiles(page),Object.fromEntries(legacy.files.map(file=>[file.name,file.content])));
                    assert.equal(sourceRequests,before+(fixture.directoryRequests??1)+Object.keys(files).length,"Resuming the older attempt must not fetch or overwrite source");
                    await page.goto(new URL(href,origin).href,{waitUntil:"domcontentloaded"});
                    await page.waitForSelector(".code-ide-workspace");
                    assert.equal(await page.$("[data-testid='ide-route-import-confirm']"),null);
                    await openProjectSidebar(page);
                    assert.deepEqual(await exportedFiles(page),expectedFiles);
                    assert.equal(sourceRequests,before+(fixture.directoryRequests??1)+Object.keys(files).length);
                    record(fixture.bronzeRequiredPack ? "verified-bronze-saved-role-migration" : "verified-historical-cpp-java-migration",{itemId:fixture.itemId,role:fixture.reference?"reference":"starter",legacyKey,currentKey:key,javaKey:key,priorMode:legacy.mode,preservedCpp:legacy.mode==="cpp",preservedEarlierAttempt:true,resumedBothWithoutFetch:true});
                }
                if (fixture.folder.startsWith("UG0-Contest-Contract/") && fixture.lessonView === 2) {
					catalog = true;
					const sourceBeforePlacement = sourceRequests;
					await verifyGoldPracticePlacement(page, origin, fixture, previousDirectory);
					assert.equal(sourceRequests, sourceBeforePlacement, "Inspecting relocated legacy practice must not fetch source");
					// Restore the workspace so the next viewer gets a full catalog load.
					catalog = false;
					await page.goto(new URL(href, origin).href, { waitUntil: "domcontentloaded" });
					await page.waitForSelector(".code-ide-workspace");
					assert.equal(sourceRequests, sourceBeforePlacement, "Restoring the saved attempt must not fetch source");
				}
				record("verified-usaco-role", {
					course: fixture.courseId,
					itemId: fixture.itemId,
					folder: fixture.folder,
					revision: fixture.revision,
					mode: fixture.mode,
					savedKey: key,
					fileCount: Object.keys(files).length,
					preservedOtherAttempts: previous.length,
					ordinaryAndSanitized: fixture.mode === "cpp",
					unfinishedLearner: !fixture.reference,
					nativeFileIo: !fixture.stdio && !fixture.demonstration && !fixture.noInput,
					noInputDemonstration: Boolean(fixture.demonstration || fixture.noInput),
					nativeStdio: Boolean(fixture.stdio),
					browserStdio: Boolean(fixture.stdio) && fixture.mode === "python",
					nativeJava: fixture.mode === "java",
					browserNativeInstructions: fixture.mode === "java",
					browserInputPanelHidden: fixture.mode === "java" || Boolean(fixture.bronzeRequiredPack)
				});
			}
			assert.equal(remoteWrites, 0);
			record("verified-usaco-workflows", {
				imports: selectedFixtures.length,
				fullFixtureCount: usacoFixtures.length,
				localFocusedScope: focusedBronze,
				packs: selectedPackCount,
				nativeJava: true,
				roleSeparation: true,
				consentBeforeSource: true,
				savedAndExported: true,
				nativeStdio: selectedFixtures.some(fixture => fixture.stdio),
				browserStdio: selectedFixtures.some(fixture => fixture.stdio && fixture.mode === "python"),
				bronzePythonFileIo: selectedFixtures.some(fixture => fixture.bronzeRequiredPack && fixture.mode === "python"),
				remoteWrites
			});
		}
		catch (error) {
			exitCode = 1;
			if (page && !page.isClosed()) {
				record("failed-usaco-browser-state", await page.evaluate(() => ({
					runStatus: document.querySelector("[data-testid='ide-run-status']")?.textContent,
					consoleOutput: document.querySelector(".output-panel")?.textContent,
					frames: [...document.querySelectorAll("iframe")].map(frame => ({ src: frame.getAttribute("src"), title: frame.title }))
				})));
			}
			throw error;
		}
		finally {
			if (page) await page.close();
			if (browser) await browser.close();
			if (server) await server.close();
			if (temporary) await rm(temporary, { recursive: true, force: true });
			process.chdir(previousDirectory);
			record("cleanup", { pid: process.pid, exitCode });
		}
	}
);
