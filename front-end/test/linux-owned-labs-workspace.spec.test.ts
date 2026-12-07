import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { strFromU8, unzipSync } from "fflate";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, expect, it, vi } from "vitest";
import { getCodeIdeProjectSubtitle } from "@/modules/codeIdeProjectLabels";
import { linuxBuildInstructions } from "@/modules/linuxBuildInstructions";
import {
	linuxCourseProjectKey,
	linuxCourseResource,
	linuxPinnedCourseUrl,
	linuxVerifiedPacks
} from "@/modules/linuxProjectResources";
import { createProjectArchive } from "@/modules/projectArchive";
import {
	clearLocalPythonProjects,
	createPythonIdeProject,
	isPythonIdeRunnableFile,
	isValidPythonFileName,
	loadLocalPythonProjects,
	loadPythonIdeStarterFilesFromGitHub,
	normalizeImportedPythonIdeFileName,
	normalizePythonFileName,
	pythonIdeModeForCourseResource,
	saveLocalPythonProjects
} from "@/modules/pythonIde";
import { useAppStore } from "@/stores/app";
import { useCoursesStore } from "@/stores/courses";

interface Pack {
	pack: string;
	revision: string;
	files: Record<string, { content: string; sha256: string }>;
}
const fixtures = JSON.parse(
	readFileSync(
		resolve(
			process.cwd(),
			"../test/fixtures/linux-owned-labs-contracts.json"
		),
		"utf8"
	)
) as Pack[];
// Compare the published reading with the source README while allowing code spans
// around workspace filenames. Import and export still require the exact source.
function workspaceFilenameText(content: string) {
	return content.replace(
		/`(task\.sh|permissions\.md|[a-z-]+-notes\.md)`/g,
		"$1"
	);
}

function sourceRoot(revision: string) {
	return `https://github.com/instruction-material/Linux-Systems/tree/${revision}`;
}

afterEach(() => {
	vi.unstubAllGlobals();
	clearLocalPythonProjects();
});

it("preserves core and notebook identities, complete reading, reference privacy and a shared attempt", async () => {
	setActivePinia(createPinia());
	useAppStore().setCurrentTutor({
		_id: "linux-tutor",
		name: "Tutor",
		email: "tutor@example.invalid",
		age: 30,
		state: "GA",
		usersOfTutorLength: 0,
		coursePermissions: ["linux-systems"],
		editTutors: false,
		saveEdit: "Save"
	});
	const course = (await useCoursesStore().loadCourseById("linux-systems"))!;
	const items = course.modules.flatMap(m => [
		...m.curriculum,
		...m.supplementalProjects
	]);
	const baseline = JSON.parse(
		readFileSync(
			resolve(
				process.cwd(),
				"../test/fixtures/linux-published-identities.json"
			),
			"utf8"
		)
	) as { moduleId: string; id: string }[];
	expect(items.map(i => i.id).sort()).toEqual(baseline.map(i => i.id).sort());
	for (const definition of linuxVerifiedPacks) {
		const core = items.find(i => i.id === definition.coreItemId)!;
		const notebook = items.find(i => i.id === definition.notebookItemId)!;
		const continuation =
			"continuationItemId" in definition
				? items.find(i => i.id === definition.continuationItemId)
				: undefined;
		if ("continuationItemId" in definition) {
			expect(continuation).toBeDefined();
			expect(continuation!.title).toContain("Extension Challenge");
			expect(continuation!.content).toContain(
				definition.pack === "LS-02-linux-systems-lab-15"
					? "Continue the existing observability attempt"
					: definition.pack === "LS-03-linux-systems-lab-16"
						? "Continue the existing backup attempt"
						: definition.pack === "LS-04-linux-systems-lab-17"
							? "Continue the existing operations attempt"
							: "Continue the existing deployment attempt"
			);
			expect(continuation!.content).not.toContain(
				"Opening this notebook"
			);
			expect(continuation!.projectLink).toBe(core.projectLink);
			expect(continuation!.solutionLink).toBe(core.solutionLink);
		}
		if (definition.pack === "LS-04-linux-systems-lab-17") {
			expect(core.learningPath).toBe("core");
			expect(core.id).toBe(
				"linux-systems-linux-systems-lab-17-operations-capstone-studio-curriculum-core-project-operations-capstone-studio"
			);
			expect(continuation!.learningPath).toBe("challenge");
		}
		expect(core).toBeDefined();
		expect(core.ideImport).toBe(true);
		if (definition.notebookItemId) {
			expect(notebook).toBeDefined();
			expect(notebook.ideImport).toBe(true);
			expect(notebook.projectLink).toBe(core.projectLink);
			expect(notebook.solutionLink).toBe(core.solutionLink);
			expect(notebook.content).toContain(
				"reopens the matching core project"
			);
		}
		expect(workspaceFilenameText(core.content)).toContain(
			workspaceFilenameText(
				fixtures
					.find(f => f.pack === definition.pack)!
					.files["README.md"]!.content.trim()
					.replace(/\bTODO\b/g, "`TODO`")
					.replace("Instructor walkthrough", "Walkthrough")
					.replaceAll(
						"an instructor walkthrough",
						"a guided walkthrough"
					)
					.replaceAll(
						"## Policy model and the named repair",
						"## Policy model and implementation"
					)
					// Keep the complete reading after these explicit editorial changes.
					// The import/export checks below still require original source bytes.
					.replaceAll("With an instructor, inspect", "Inspect")
					.replaceAll(
						"Start with a fresh private parent and keep this shell open:",
						"Create a fresh private parent and keep this shell open:"
					)
					.replaceAll("NXDOMAIN should differ", "NXDOMAIN differ")
					.replaceAll(
						"that selected answer should fail to connect",
						"that selected answer fails to connect"
					)
					.replaceAll(
						"The active link should name",
						"The active link names"
					)
					.replaceAll(
						"and the runtime should report",
						"and the runtime reports"
					)
					.replaceAll(
						"A subsequent `check` should fail",
						"A subsequent `check` fails"
					)
					.replaceAll(
						"The unpacked program should report",
						"The unpacked program reports"
					)
					.replaceAll(
						"Predict what should happen",
						"Predict what happens"
					)
					.replaceAll(
						"Require a nonzero status",
						"Confirm a nonzero status"
					)
					.replaceAll(
						"Completion and instructor walkthrough",
						"Completion and guided walkthrough"
					)
					.replaceAll(
						"record with an instructor, including",
						"record in a guided walkthrough, including"
					)
					.replaceAll(
						"Have the instructor provision missing tools before\nthe experiment.",
						"Arrange for missing tools to be available before\nthe experiment."
					)
					.replaceAll(
						"paced walkthrough\nwith an instructor.",
						"paced walkthrough."
					)
					.replaceAll(
						"pauses in an instructor walkthrough.",
						"pauses in a guided walkthrough."
					)
			)
		);
		for (const role of ["starter", "reference"] as const) {
			const link =
				role === "starter" ? core.projectLink! : core.solutionLink!;
			expect(link).toBe(
				`${sourceRoot(definition.revision)}/${definition.pack}/${role === "starter" ? "starter" : "solution"}`
			);
			if (continuation) {
				expect(
					linuxCourseProjectKey(
						"linux-systems",
						continuation.id,
						role,
						link
					)
				).toBe(
					linuxCourseProjectKey("linux-systems", core.id, role, link)
				);
			}
			if (definition.notebookItemId) {
				expect(
					linuxCourseProjectKey(
						"linux-systems",
						notebook.id,
						role,
						link
					)
				).toBe(
					linuxCourseProjectKey("linux-systems", core.id, role, link)
				);
			}
		}
	}
	useAppStore().setCurrentTutor(null);
	const learner = (await useCoursesStore().loadCourseById("linux-systems"))!;
	expect(
		learner.modules
			.flatMap(m => [...m.curriculum, ...m.supplementalProjects])
			.every(i => !i.solutionLink)
	).toBe(true);
});

it.each(
	fixtures.flatMap(fixture =>
		["starter", "solution"].map(role => ({ fixture, role }))
	)
)(
	"imports and exports exact $fixture.pack/$role bytes and preserves existing attempts",
	async ({ fixture, role }) => {
		const prefix = `https://raw.githubusercontent.com/instruction-material/Linux-Systems/${fixture.revision}/${fixture.pack}/`;
		const requests: string[] = [];
		vi.stubGlobal(
			"fetch",
			vi.fn(async (url: string) => {
				const path = decodeURIComponent(
					String(url).slice(prefix.length)
				);
				requests.push(path);
				expect(String(url).startsWith(prefix)).toBe(true);
				const file = fixture.files[path];
				return new Response(file?.content ?? "missing", {
					status: file ? 200 : 404
				});
			})
		);
		const url = `${sourceRoot(fixture.revision)}/${fixture.pack}/${role}`;
		expect(pythonIdeModeForCourseResource("linux-systems", url)).toBe(
			"linux"
		);
		const files = await loadPythonIdeStarterFilesFromGitHub(url, "linux");
		const expected = Object.keys(fixture.files)
			.filter(p => p === "README.md" || p.startsWith(`${role}/`))
			.sort();
		expect(files.map(f => f.name).sort()).toEqual(expected);
		expect(requests.sort()).toEqual(expected);
		for (const file of files) {
			expect(isValidPythonFileName(file.name, "linux")).toBe(true);
			expect(
				createHash("sha256").update(file.content).digest("hex")
			).toBe(fixture.files[file.name]!.sha256);
			expect(isPythonIdeRunnableFile(file.name, "linux")).toBe(false);
		}
		const definition = linuxVerifiedPacks.find(
			p => p.pack === fixture.pack
		)!;
		const key = linuxCourseProjectKey(
			"linux-systems",
			definition.coreItemId,
			role === "starter" ? "starter" : "reference",
			url
		);
		const earlier = createPythonIdeProject("python", {
			courseProjectKey: key.replace(/:native-linux$/, "")
		});
		const project = createPythonIdeProject("linux", {
			files,
			courseID: "linux-systems",
			courseProjectKey: key,
			starterUrl: url
		});
		expect(project.activeFileName).toBe(
			`${role}/${definition.roleFiles[0]}`
		);
		expect(getCodeIdeProjectSubtitle(project)).toBe(
			`${role === "starter" ? "Learner" : "Reference"} · Linux`
		);
		saveLocalPythonProjects([earlier, project]);
		expect(loadLocalPythonProjects()).toEqual([earlier, project]);
		const archive = createProjectArchive(project);
		const entries = unzipSync(archive);
		for (const file of files) {
			expect(strFromU8(entries[`${project.title}/${file.name}`]!)).toBe(
				file.content
			);
		}
		const directory = resolve(
			process.cwd(),
			"../../linux-owned-labs-unit-exports"
		);
		mkdirSync(directory, { recursive: true });
		writeFileSync(
			resolve(directory, `${fixture.pack}-${role}.zip`),
			archive
		);
		expect(linuxBuildInstructions(files, url).join("\n")).toContain(
			"Read ../README.md"
		);
	}
);

it("pins each verified lab to its own accepted revision", () => {
	for (const definition of linuxVerifiedPacks) {
		const main = `${sourceRoot("main")}/${definition.pack}/starter`;
		const pinned = `${sourceRoot(definition.revision)}/${definition.pack}/starter`;
		expect(linuxPinnedCourseUrl(main)).toBe(pinned);
		expect(linuxPinnedCourseUrl(pinned)).toBe(pinned);
		expect(linuxCourseResource(pinned)?.definition).toBe(definition);
		const wrongRevision = fixtures.find(
			f => f.revision !== definition.revision
		)!.revision;
		const wrong = `${sourceRoot(wrongRevision)}/${definition.pack}/starter`;
		expect(linuxPinnedCourseUrl(wrong)).toBe(wrong);
		expect(linuxCourseResource(wrong)).toBeNull();
	}
});

it("retains literal Linux names and rejects unsafe paths and unverified imports", async () => {
	expect(
		normalizePythonFileName("starter/reports/app 1.log", ".sh", "linux")
	).toBe("starter/reports/app 1.log");
	expect(normalizeImportedPythonIdeFileName("app 1.log", "linux")).toBe(
		"app 1.log"
	);
	expect(normalizePythonFileName("app 1.py")).toBe("app_1.py");
	expect(isValidPythonFileName("main.html")).toBe(false);
	expect(isValidPythonFileName("Makefile.sh", "cpp")).toBe(false);
	for (const name of [
		"starter/lookup-notes.md",
		"solution/launch-notes.md",
		"starter/calendar-notes.md",
		"solution/timer-notes.md",
		"starter/observability-notes.md",
		"starter/backup-notes.md",
		"starter/recovery-notes.md",
		"starter/operations-notes.md",
		"solution/data.json",
		"starter/deployment-notes.md",
		"solution/artifact-notes.md",
		"starter/locking-notes.md",
		"starter/release-a-health.txt",
		"solution/release-b-index.txt",
		"starter/release-manifest.json",
		"starter/host-notes.md",
		"solution/validator-notes.md",
		"starter/alpha.txt",
		"solution/beta.txt",
		"starter/resource.txt",
		"starter/unlink-notes.md",
		"solution/umask-notes.md",
		"starter/path-notes.md",
		"solution/filesystem-notes.md",
		"starter/search-notes.md",
		"solution/count.awk",
		"starter/records/-dash.txt",
		"solution/records/with space.txt",
		"starter/service-notes.md",
		"starter/service-transfer-notes.md",
		"solution/service-extension-notes.md",
		"starter/transfer.env.example",
		"solution/base.env.example",
		"starter/override.env.example",
		"solution/service-notes.md",
		"starter/heartbeat.env.example",
		"solution/heartbeat.env.example"
	]) {
		expect(isValidPythonFileName(name, "linux"), name).toBe(true);
		expect(isValidPythonFileName(name, "python"), name).toBe(false);
		expect(isValidPythonFileName(name, "cpp"), name).toBe(false);
	}
	for (const mode of ["linux", "python", "cpp"] as const) {
		expect(
			isValidPythonFileName("starter/filesystem_observer.py", mode)
		).toBe(true);
	}
	expect(isValidPythonFileName("starter/compare-notes.md", "linux")).toBe(
		true
	);
	expect(isValidPythonFileName("starter/compare-notes.md", "python")).toBe(
		false
	);
	expect(isValidPythonFileName("starter/compare-notes.md", "cpp")).toBe(
		false
	);
	for (const name of [
		"../task.sh",
		"starter/../task.sh",
		"/task.sh",
		"starter//task.sh",
		"starter/records/../task.sh",
		"starter/records/-bad\tname.txt",
		"starter\\task.sh",
		"starter/reports/app\t1.log",
		"starter/notes.md",
		"starter/other.env.example",
		"images/task.sh",
		"pgzero.py",
		"starter/reports/app 1.py"
	]) {
		expect(isValidPythonFileName(name, "linux"), name).toBe(false);
	}
	const unverified = `${sourceRoot(fixtures[0]!.revision)}/LS-03-unit-1-shell-foundations-supplemental-2/starter`;
	expect(linuxCourseResource(unverified)).toBeNull();
	expect(
		pythonIdeModeForCourseResource("linux-systems", unverified)
	).toBeNull();
	await expect(
		loadPythonIdeStarterFilesFromGitHub(unverified, "linux")
	).rejects.toThrow("no verified site import");
	const project = createPythonIdeProject("linux");
	expect(project.files[0]!.name).toBe("main.sh");
	expect(project.files[0]!.content).toContain("#!/usr/bin/env bash");
	expect(() =>
		createProjectArchive({
			...project,
			files: [{ name: "starter/../task.sh", content: "" }]
		})
	).toThrow("unsafe");
});
