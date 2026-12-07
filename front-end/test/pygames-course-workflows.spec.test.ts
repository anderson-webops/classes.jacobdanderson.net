import { Buffer } from "node:buffer";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { strFromU8, unzipSync } from "fflate";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, expect, it, vi } from "vitest";
import { getCodeIdeProjectSubtitle } from "@/modules/codeIdeProjectLabels";
import { lessonContentSections } from "@/modules/courseLessonPresentation";
import { createProjectArchive } from "@/modules/projectArchive";
import {
	pyGamesCourseProjectKey,
	pyGamesPinnedSourceUrl
} from "@/modules/pyGamesProjectResources";
import {
	addPythonIdeClassroomSections,
	clearLocalPythonProjects,
	createPythonIdeProject,
	loadLocalPythonProjects,
	loadPythonIdeStarterFilesFromGitHub,
	saveLocalPythonProjects
} from "@/modules/pythonIde";
import { externalDatasetResourceLabel } from "@/modules/resourceUrls";
import { useAppStore } from "@/stores/app";
import { useCoursesStore } from "@/stores/courses";
import { pyGamesClassroomCourse } from "@/stores/courses/pygames-classroom";

const fixture = JSON.parse(
	readFileSync(
		resolve(process.cwd(), "../test/fixtures/pygames-juni-programs.json"),
		"utf8"
	)
) as {
	revision: string;
	programs: Record<
		string,
		{ content: string; gitBlob: string; size: number; revision?: string }
	>;
};
const ids = ["pygames", "pygames-classroom"] as const;
const bounce =
	"pygames-pyg1-object-oriented-programming-actors-curriculum-pyg1-project-2-bouncing-alien";
const bounceLaunch =
	"pygames-classroom-classroom-launch-play-extend-explain-curriculum-launch-project-1-bouncing-alien";
const setup =
	"pygames-pyg0-setup-editors-and-asset-workflow-curriculum-pyg0-setup-editors-and-asset-workflow-core-project";
const master =
	"pygames-pyg12-master-project-curriculum-pyg12-project-1-master-project";
const masterBuild =
	"pygames-pyg12-master-project-curriculum-pyg12-master-project-core-project";

async function loadCourse(id: string, staff = true) {
	setActivePinia(createPinia());
	const account = {
		_id: "course-review",
		name: "Course review",
		email: "course@example.invalid",
		age: 30,
		state: "GA",
		editUsers: false,
		saveEdit: "Save"
	};
	if (staff) {
		useAppStore().setCurrentTutor({
			...account,
			usersOfTutorLength: 0,
			coursePermissions: [id],
			editTutors: false
		});
	} else {
		useAppStore().setCurrentUser({ ...account, courseAccess: [id] });
	}
	return (await useCoursesStore().loadCourseById(id))!;
}

afterEach(() => {
	vi.unstubAllGlobals();
	clearLocalPythonProjects();
});

it.each([false, true])(
	"preserves the twelve authored classroom tasks and separates Hard for staff=%s",
	async staff => {
		const rawLaunch = pyGamesClassroomCourse.modules[0]!;
		const authored = [
			...rawLaunch.curriculum,
			...rawLaunch.supplementalProjects
		].filter(item => item.contentKind === "assignment");
		expect(authored).toHaveLength(12);

		const course = await loadCourse("pygames-classroom", staff);
		const launch = course.modules.find(
			module => module.id === rawLaunch.id
		)!;
		const assignments = [
			...launch.curriculum,
			...launch.supplementalProjects
		];

		for (const expected of authored) {
			const item = assignments.find(
				candidate => candidate.id === expected.id
			)!;
			expect(item.content).toBe(expected.content);
			expect(item.learningPath).toBe(expected.learningPath);
			const sections = lessonContentSections(
				item.content,
				item.contentKind
			);
			expect(sections.map(({ kind, label }) => [kind, label])).toEqual([
				["assignment", "Assignment"],
				["assignment", "Normal"],
				["optional", "Hard"],
				["assignment", "Success criteria"]
			]);

			const route = new URL(item.projectLink!, "https://classes.local");
			expect(route.pathname).toBe("/ide");
			expect(route.searchParams.get("classroom")).toBe("1");
			expect(route.searchParams.get("starterUrl")).toBe(
				expected.projectLink
			);
			expect(item.solutionLink).toBe(
				staff ? expected.solutionLink : undefined
			);
		}
	}
);

it.each(ids)(
	"preserves every published %s identity and replaces arithmetic packs with distinct game practice",
	async id => {
		const course = await loadCourse(id);
		const expected = JSON.parse(
			readFileSync(
				resolve(
					process.cwd(),
					`../test/fixtures/${id}-published-identities.json`
				),
				"utf8"
			)
		);
		expect(
			course.modules.flatMap(module =>
				[...module.curriculum, ...module.supplementalProjects].map(
					item => ({ moduleId: module.id, id: item.id })
				)
			)
		).toEqual(expected);
		const items = course.modules.flatMap(module => [
			...module.curriculum,
			...module.supplementalProjects
		]);
		const falling = items.find(item =>
			item.id.endsWith("-pyg4-project-2-falling-squares")
		)!;
		expect(falling).toBeDefined();
		const fallingSource =
			id === "pygames-classroom"
				? new URL(
						falling.projectLink!,
						"https://classes.local"
					).searchParams.get("starterUrl")
				: falling.solutionLink;
		expect(fallingSource).toBe(
			"https://github.com/instruction-material/PyGames/blob/abc7a6c6cb9bc991b37ca6eb239f3d418185b09f/PyG4-Falling-Squares.py"
		);
		expect(JSON.stringify(course)).not.toMatch(
			/\/PG-\d+-|VALUE_MULTIPLIER|transform\(values/
		);
		const practice = items.filter(item =>
			item.content.includes(
				"**Starting point:** Run the supplied working game"
			)
		);
		expect(practice).toHaveLength(34);
		expect(new Set(practice.map(item => item.content)).size).toBe(34);
		for (const item of practice) {
			expect(["choice", "challenge"]).toContain(item.learningPath);
			expect(item.solutionLink).toBeUndefined();
			const url = new URL(item.projectLink!, "https://classes.local");
			const source =
				url.pathname === "/ide"
					? url.searchParams.get("starterUrl")!
					: item.projectLink!;
			const file = source.split("/").at(-1)!;
			expect(source).toBe(pyGamesPinnedSourceUrl(file));
			expect(fixture.programs[file]?.content).toMatch(/def draw\(/);
			expect(item.content).toContain("**Checks:**");
			expect(item.content).toContain("**Evidence:**");
			if (id === "pygames-classroom") {
				expect(item.content).toContain("**Normal:**");
				expect(item.content).toContain("**Hard:**");
			}
		}
	}
);

it("keeps independent construction, staff references and the completed classroom framework distinct", async () => {
	const independent = await loadCourse("pygames", false);
	const learnerItem = independent.modules
		.flatMap(module => [
			...module.curriculum,
			...module.supplementalProjects
		])
		.find(item => item.id === bounce)!;
	const learnerRoute = new URL(
		learnerItem.projectLink!,
		"https://classes.local"
	).searchParams;
	expect(learnerRoute.get("starter")).toBe("course");
	expect(learnerRoute.get("starterUrl")).toBeNull();
	expect(learnerItem.solutionLink).toBeUndefined();
	const staff = await loadCourse("pygames");
	const staffItem = staff.modules
		.flatMap(module => [
			...module.curriculum,
			...module.supplementalProjects
		])
		.find(item => item.id === bounce)!;
	expect(staffItem.solutionLink).toBe(
		`https://github.com/instruction-material/PyGames/blob/${fixture.revision}/PyG1-Bouncing-Alien.py`
	);
	const classroom = await loadCourse("pygames-classroom", false);
	const items = classroom.modules.flatMap(module => [
		...module.curriculum,
		...module.supplementalProjects
	]);
	const classItem = items.find(item => item.id === bounce)!;
	const launchItem = items.find(item => item.id === bounceLaunch)!;
	const classRoute = new URL(classItem.projectLink!, "https://classes.local")
		.searchParams;
	const launchRoute = new URL(
		launchItem.projectLink!,
		"https://classes.local"
	).searchParams;
	expect(classRoute.get("classroom")).toBe("1");
	expect(classRoute.get("starterUrl")).toBe(staffItem.solutionLink);
	expect(classRoute.get("projectKey")).toBe(launchRoute.get("projectKey"));
	expect(classRoute.get("projectKey")).toBe(
		`pygames-classroom:${bounceLaunch}:starter`
	);
	expect(classItem.content).toContain("**Normal:**");
	expect(classItem.content).toContain("**Hard:**");
});

it.each(ids.flatMap(id => [false, true].map(staff => ({ id, staff }))))(
	"opens the Check-In 2 starter from $id for staff=$staff",
	async ({ id, staff }) => {
		const course = await loadCourse(id, staff);
		const lesson = course.modules
			.flatMap(module => module.curriculum)
			.find(item =>
				item.id.endsWith(
					"-check-in-2-gravity-friction-platforms-curriculum-gravity-friction-platforms-core-concepts"
				)
			)!;
		const route = new URL(lesson.projectLink!, "https://classes.local");
		const filename = "Check-in-2-Starter.py";
		const source = fixture.programs[filename];
		expect(route.pathname).toBe("/ide");
		expect(route.searchParams.get("course")).toBe(id);
		expect(route.searchParams.get("mode")).toBe("pgzero");
		expect(route.searchParams.get("classroom")).toBe(
			id === "pygames-classroom" ? "1" : null
		);
		expect(route.searchParams.get("projectKey")).toBe(
			`${id}:${lesson.id}:starter`
		);
		expect(route.searchParams.get("starterUrl")).toBe(
			`https://github.com/instruction-material/PyGames/blob/${source.revision ?? fixture.revision}/${filename}`
		);
		expect(lesson.ideImport).toBe(true);
		expect(lesson.content).toContain("update_bigfoot()");
		expect(lesson.content).toContain("update_shuffleboard()");
		expect(lesson.content).toContain("first top crossed");
		expect(lesson.content.includes("**Normal:**")).toBe(
			id === "pygames-classroom"
		);
		expect(lesson.content).not.toContain("check_in_2_starter.py");
	}
);

it.each(ids)(
	"makes %s setup and capstone cards open real workspaces with shared continuation keys",
	async id => {
		const course = await loadCourse(id);
		const items = course.modules.flatMap(module => [
			...module.curriculum,
			...module.supplementalProjects
		]);
		for (const itemID of [setup, master, masterBuild]) {
			const item = items.find(item => item.id === itemID)!;
			expect(item.projectLink).toMatch(/^\/ide\?/);
			expect(
				new URL(
					item.projectLink!,
					"https://classes.local"
				).searchParams.get("projectKey")
			).toBe(pyGamesCourseProjectKey(id, itemID, "starter"));
		}
		expect(pyGamesCourseProjectKey(id, master, "starter")).toBe(
			pyGamesCourseProjectKey(id, masterBuild, "starter")
		);
		expect(items.find(item => item.id === master)!.content).toContain(
			"state diagram"
		);
		expect(items.find(item => item.id === masterBuild)!.content).toContain(
			"same saved capstone"
		);
		expect(items.find(item => item.id === setup)!.content).toContain(
			"WORKSPACE_CONFIG"
		);
	}
);

it.each(
	Object.keys(fixture.programs).filter(
		name => !["PyG0-Template.py", "PyG12-Master-Project.py"].includes(name)
	)
)(
	"imports and exports the complete pinned repository %s source",
	async name => {
		const source = fixture.programs[name];
		const raw = Buffer.from(source.content);
		expect(raw.length).toBe(source.size);
		expect(
			createHash("sha1")
				.update(
					Buffer.concat([Buffer.from(`blob ${raw.length}\0`), raw])
				)
				.digest("hex")
		).toBe(source.gitBlob);
		vi.stubGlobal(
			"fetch",
			vi.fn(async (url: string) => {
				expect(String(url)).toBe(
					`https://raw.githubusercontent.com/instruction-material/PyGames/${source.revision ?? fixture.revision}/${name}`
				);
				return new Response(source.content, { status: 200 });
			})
		);
		const files = await loadPythonIdeStarterFilesFromGitHub(
			`https://github.com/instruction-material/PyGames/blob/${source.revision ?? fixture.revision}/${name}`,
			"pgzero"
		);
		expect(files).toHaveLength(1);
		expect(files[0].content).toBe(source.content);
		const classroomFiles = addPythonIdeClassroomSections(files);
		expect(classroomFiles[0].content).toContain("###   NORMAL SECTION");
		expect(classroomFiles[0].content).toContain("###   HARD SECTION");
		let position = 0;
		const derived = classroomFiles[0].content.split("\n");
		for (const line of source.content
			.split("\n")
			.filter(line => line.trim())) {
			const next = derived.indexOf(line, position);
			expect(
				next,
				`Original source line retained: ${line}`
			).toBeGreaterThanOrEqual(position);
			position = next + 1;
		}
		const old = createPythonIdeProject("pgzero", {
			courseID: "pygames",
			courseProjectKey: "pygames:practice:starter",
			files: [
				{ name: "main.py", content: "# earlier independent attempt\n" }
			]
		});
		const project = createPythonIdeProject("pgzero", {
			files,
			courseID: "pygames",
			courseProjectKey: "pygames:practice:starter:juni-pygames"
		});
		expect(getCodeIdeProjectSubtitle(project)).toBe(
			"Learner · PyGame Zero"
		);
		saveLocalPythonProjects([old, project]);
		expect(loadLocalPythonProjects()).toEqual([old, project]);
		const entries = unzipSync(createProjectArchive(project));
		expect(strFromU8(entries[`${project.title}/${files[0].name}`])).toBe(
			source.content
		);
	}
);

it("labels media directories and the open-ended capstone brief by their actual purpose", () => {
	for (const [path, label] of [
		["tree/main/images", "Image assets"],
		["tree/main/music", "Music assets"],
		["tree/main/sounds", "Sound effects"],
		[
			`blob/${fixture.revision}/PyG12-Master-Project.py`,
			"Original capstone brief"
		]
	]) {
		expect(
			externalDatasetResourceLabel(
				`https://github.com/instruction-material/PyGames/${path}`
			)
		).toBe(label);
	}
	expect(
		externalDatasetResourceLabel(
			"https://github.com/example/PyGames/tree/main/images"
		)
	).toBeNull();
});

it("starts a corrected legacy classroom model while retaining the earlier attempt", async () => {
	const itemID =
		"pygames-check-in-3-system-control-projectiles-enemy-ai-curriculum-check-in-3-additional-practice-project";
	const oldKey = `pygames-classroom:${itemID}:starter`;
	const freshKey = pyGamesCourseProjectKey(
		"pygames-classroom",
		itemID,
		"starter"
	);
	expect(freshKey).toBe(`${oldKey}:juni-pygames`);
	expect(pyGamesCourseProjectKey("pygames", itemID, "starter")).toBe(
		`pygames:${itemID}:starter`
	);
	expect(pyGamesCourseProjectKey("pygames", itemID, "reference")).toBe(
		`pygames:${itemID}:reference:juni-pygames`
	);
	const course = await loadCourse("pygames-classroom", false);
	const item = course.modules
		.flatMap(module => [
			...module.curriculum,
			...module.supplementalProjects
		])
		.find(item => item.id === itemID)!;
	expect(
		new URL(item.projectLink!, "https://classes.local").searchParams.get(
			"projectKey"
		)
	).toBe(freshKey);
	const previous = createPythonIdeProject("pgzero", {
		courseID: "pygames-classroom",
		courseProjectKey: oldKey,
		files: [{ name: "main.py", content: "# earlier checkpoint work\n" }]
	});
	const corrected = createPythonIdeProject("pgzero", {
		courseID: "pygames-classroom",
		courseProjectKey: freshKey,
		files: [
			{
				name: "main.py",
				content:
					fixture.programs[
						"Check_in_3_Additional_Practice_Solution.py"
					].content
			}
		]
	});
	saveLocalPythonProjects([previous, corrected]);
	expect(loadLocalPythonProjects()).toEqual([previous, corrected]);
	expect(corrected.files[0].content).toContain(
		"random.randint(0, HEIGHT // 2)"
	);
});

it.each(
	ids.flatMap(id => [
		{ id, staff: false },
		{ id, staff: true }
	])
)(
	"retains complete sprite-export and rotation teaching in $id for staff=$staff",
	async ({ id, staff }) => {
		const course = await loadCourse(id, staff);
		const item = course.modules
			.flatMap(module => [
				...module.curriculum,
				...module.supplementalProjects
			])
			.find(candidate =>
				candidate.id.endsWith("-bonus-concepts-for-assets")
			);
		expect(item).toBeDefined();
		if (id === "pygames-classroom") {
			expect(item!.content).toContain(
				"partners alternate predicting and observing the angle after 15 updates at two degrees per update"
			);
		}
		expect(item!.content).toContain("PNG supports transparent pixels");
		expect(item!.content).toContain(
			"changing its Actor angle during update()"
		);
		expect(item!.content).toContain(
			"/course-assets/references/pgzero-golf-terrain-and-sound.md#transparent-sprites-and-rotation"
		);
		expect(item!.content).toContain(
			"/course-assets/references/pgzero-golf-terrain-and-sound.md#showing-one-frame-of-a-sprite-sheet"
		);
	}
);
