import assert from "node:assert/strict";
import { readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

function verifyBenchmarkCsv(stdout, reference) {
	const [header, ...rows] = stdout.trimEnd().split("\n");
	assert.equal(header, "order,size,collection,operation,sample,nanoseconds");
	const names = reference ? ["set", "unordered_set", "linked_list", "bst", "avl"] : ["set", "unordered_set"];
	const groups = new Map();
	for (const row of rows) {
		const [order, size, name, operation, sampleText, durationText] = row.split(",");
		assert.ok(["ordered", "shuffled"].includes(order));
		assert.ok(["128", "512", "2048"].includes(size));
		assert.ok(names.includes(name));
		assert.ok(["insert", "lookup", "remove"].includes(operation));
		assert.match(sampleText, /^[0-5]$/);
		assert.match(durationText, /^\d+$/);
		const key = [order, size, name, operation].join(",");
		if (!groups.has(key)) groups.set(key, new Map());
		const samples = groups.get(key);
		const sample = Number(sampleText);
		assert.ok(!samples.has(sample));
		samples.set(sample, Number(durationText));
	}
	assert.equal(groups.size, 2 * 3 * names.length * 3);
	for (const samples of groups.values()) {
		assert.equal(samples.size, 6);
		const sorted = [1, 2, 3, 4, 5].map(sample => samples.get(sample)).sort((a, b) => a - b);
		assert.equal(samples.get(0), sorted[2]);
	}
}

export async function verifyNodeOwnershipExport(directory, folder, runNative) {
	const source = await readFile(new URL("./fixtures/dsa-node-ownership-regressions.cpp", import.meta.url), "utf8");
	const kind = folder.startsWith("DSCPP6-") ? 1 : folder.startsWith("DSCPP7-") ? 2 : folder.startsWith("DSCPP8-") ? 3 : 4;
	const reference = folder.endsWith("/solution");
	try {
		await writeFile(join(directory, "ownership-checks.cpp"), source);
		for (const diagnostic of [false, true]) {
			const flags = ["-std=c++20", "-Wall", "-Wextra", "-Wpedantic", "-Wconversion", "-Wsign-conversion", "-Werror", ...(diagnostic ? ["-g", "-O1", "-fsanitize=address,undefined", "-fno-sanitize-recover=all", "-fno-omit-frame-pointer"] : ["-O2"])];
			const targets = [["ownership-demo", ["main.cpp"]]];
			if (kind !== 4 || reference) targets.push(["ownership-checks", [`-DCOURSE_SOURCE=${JSON.stringify(join(directory, "main.cpp"))}`, `-DOWNER_KIND=${kind}`, `-DOWNER_REFERENCE=${Number(reference)}`, "ownership-checks.cpp"]]);
			for (const [name, files] of targets) {
				assert.deepEqual(await runNative("clang++", [...flags, ...files, "-o", name], directory), { code: 0, stdout: "", stderr: "" });
				const result = await runNative(join(directory, name), [], directory);
				assert.equal(result.code, 0, result.stderr);
				assert.equal(result.stderr, kind === 4 && !reference ? "Starter timing data covers the standard containers only.\n" : "");
				if (name === "ownership-checks") {
					assert.equal(result.stdout, "Single-owner policy and independent lifetimes passed\n");
				}
				else {
					assert.ok(result.stdout);
					if (kind === 4) {
						verifyBenchmarkCsv(result.stdout, reference);
						const check = await runNative(join(directory, name), ["--check"], directory);
						assert.equal(check.code, reference ? 0 : 78);
						if (reference) assert.equal(check.stdout, "All five set implementations passed.\n");
						else assert.match(check.stderr, /custom collections unfinished/);
					}
				}
			}
		}
	}
	finally {
		for (const name of ["ownership-demo", "ownership-checks", "ownership-checks.cpp"]) await rm(join(directory, name), { force: true });
	}
}
