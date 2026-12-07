import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createPinia, setActivePinia } from "pinia";
import { describe, expect, it } from "vitest";
import { useCoursesStore } from "@/stores/courses";
import { courseCatalog, loadRawCourse } from "@/stores/courses/index";
import {
	javaBinaryTreeURL,
	javaCollectionPipelinesURL,
	javaPriorityMapURL,
	javaStreetSearcherURL
} from "@/modules/javaSearchResources";
import { silverJavaPacks } from "@/modules/usacoSilverJavaPacks";
import {
	courseContentOnlySourcePolicies,
	courseImplementationSourceRepos,
	courseToolchainAssumptions
} from "@/stores/courses/course-implementation-artifacts";
import { researchBackedExpansionCourseIds } from "@/stores/courses/research-expansions";
import { javaPracticeSource, legacyJavaSource } from "@/stores/courses/javaLevel1PracticeSources";

// These projects retain the original Juni reference beside the new starter.
const javaLegacyReferenceFolders = [
	"JS3-Code-Your-Own-Adventure",
	"JS3-Color-Mixer",
	"JS3-Elevator-Limits",
	"JS3-Spreadsheet-Width",
	"JS3-Too-Chicken-to-Cross-the-Road",
	"JS3-Weather-Activities",
	"JS4-Checkout-Calculator",
	"JS4-Letter-Square",
	"JS4-Loop-Practice",
	"JS4-Nested-Loops",
	"JS4-Pyramid",
	"JS6-Min-and-Max",
	"JS6-Palindrome-Checker",
	"JS6-String-Expander",
	"JS7-Lucky-Array",
	"JS7-String-to-Array",
	"JS7-Too-Much-Reversing",
	"JS8-Square-of-Squares"
];

const authoredLearnerCourseIds = new Set(["intro-to-chemistry"]);
const COURSE_SWEEP_TIMEOUT = 180000;
const planningScaffoldCourseIds = [
	...researchBackedExpansionCourseIds,
	"python-to-java-and-cpp-bridge"
];
const normalizedCoursePromises = new Map<
	string,
	ReturnType<typeof loadRawCourse>
>();
const pythonLevel2SplitSourceFolders = new Set([
	"PS-Check-in-1",
	"PS-Check-in-2",
	"PS1-Index-Picker",
	"PS1-Mad-Libs",
	"PS1-Relay-Race",
	"PS1-Space-Mountain",
	"PS1-Tip-Calculator",
	"PS10-Field-Day",
	"PS10-Field-Day-II",
	"PS10-Todo-List",
	"PS11-Bank-Account",
	"PS11-Calculator",
	"PS12-Type-Racer",
	"PS13-Advanced-Typewriter-Monkeys",
	"PS14-Advanced-Blackjack",
	"PS14-Game-of-War",
	"PS14-Mastermind",
	"PS14-Simple-Blackjack",
	"PS2-Calendar-Machine",
	"PS2-Change-Machine",
	"PS2-Crazy-Nametags",
	"PS2-Double-or-Nothing",
	"PS2-For-Loop-Fun",
	"PS2-Interest-Aggregator",
	"PS2-Juni-Archery",
	"PS2-Multiplication-Tables",
	"PS2-Password-Guesser",
	"PS3-ASCII-Art",
	"PS3-Caesar-Cipher",
	"PS3-Nested-Boxes",
	"PS3-Password-Cracker",
	"PS3-Simple-Cipher",
	"PS3-Uppercase-to-Lowercase",
	"PS4-Carnival-Strength-Tester",
	"PS4-Credit-Card-Validator",
	"PS4-FizzBuzz",
	"PS4-Joes-Donuts-Opening-Day",
	"PS4-Number-Guesser",
	"PS4-Relay-Race-Statistics",
	"PS4-Rock-Paper-Scissors",
	"PS4-Test-Statistics",
	"PS5-Coin-Flipper",
	"PS5-Dice-Roller",
	"PS5-Functions-Practice",
	"PS5-Juni-Latin",
	"PS5-Number-Games",
	"PS5-Parameter-Tracing",
	"PS5-Squawka-Zilly-Floog",
	"PS6-Basketball-Stars",
	"PS6-Build-a-Song",
	"PS6-Card-Shuffler",
	"PS6-Dog-Breeds",
	"PS6-Lists-Practice-1",
	"PS6-Tower-of-Terror",
	"PS7-Dictionaries-Practice",
	"PS7-Test-Scores",
	"PS9-Class-Registration-II",
	"PS9-Favorite-Foods",
	"PS9-Sets-Practice",
	"PS9-Wheel-of-Fortune"
]);

async function requireCourse(courseId: string) {
	let coursePromise = normalizedCoursePromises.get(courseId);
	if (!coursePromise) {
		coursePromise = loadRawCourse(courseId);
		normalizedCoursePromises.set(courseId, coursePromise);
	}

	const course = await coursePromise;
	expect(course, courseId).not.toBeNull();
	return course!;
}

async function requireAuthoredCourse(courseId: string) {
	const entry = courseCatalog.find(
		courseEntry => courseEntry.id === courseId
	);
	expect(entry, courseId).toBeDefined();
	return entry!.load();
}

function allText(course: Awaited<ReturnType<typeof requireCourse>>) {
	return course.modules
		.flatMap(module => [
			module.title,
			...module.curriculum.flatMap(item => [item.title, item.content]),
			...module.supplementalProjects.flatMap(item => [
				item.title,
				item.content
			])
		])
		.join("\n");
}

function coreModules(course: Awaited<ReturnType<typeof requireCourse>>) {
	return course.modules.filter(module => module.kind !== "appendix");
}

function courseItems(course: Awaited<ReturnType<typeof requireCourse>>) {
	return course.modules.flatMap(module => [
		...module.curriculum,
		...module.supplementalProjects
	]);
}

function authoredCourseItems(
	course: Awaited<ReturnType<typeof requireAuthoredCourse>>
) {
	return course.modules.flatMap(module => [
		...module.curriculum,
		...module.supplementalProjects
	]);
}

function frontEndSource(path: string) {
	return readFileSync(resolve(__dirname, "..", path), "utf8");
}

function webWorksheetExtensions(course: Awaited<ReturnType<typeof requireCourse>>) {
	const base = "/course-assets/web-development-foundations/web-development-foundations-";
	const headings = (suffix: string) => new Set(
		frontEndSource(`public${base}${suffix}.md`).split("\n")
			.filter(line => line.startsWith("## "))
			.map(line => line.slice(3).trim().toLowerCase().replaceAll(" ", "-"))
	);
	const cases = headings("practice-pack");
	const keys = headings("verification-guide");
	const pairedStarters = new Set(
		course.modules.flatMap(module => module.curriculum)
			.filter(item => item.projectLink?.endsWith("/starter")
				&& item.solutionLink === item.projectLink.replace(/\/starter$/, "/solution"))
			.map(item => item.projectLink)
	);
	return new Set(course.modules.flatMap(module => module.supplementalProjects)
		.filter(item => {
			const worksheet = item.datasetLink?.split("#");
			if (worksheet?.[0] !== `${base}practice-pack.md`) return false;
			const anchor = worksheet[1] ?? "";
			return pairedStarters.has(item.projectLink) && cases.has(anchor)
				&& anchor.endsWith("-case") && keys.has(anchor.replace(/-case$/, "-key"))
				&& item.ideImport === true && !item.solutionLink;
		}));
}

function expectAuthoredSourcePair(
	course: Awaited<ReturnType<typeof requireAuthoredCourse>>,
	title: string,
	projectPath: string,
	solutionPath: string
) {
	const item = authoredCourseItems(course).find(
		courseItem => courseItem.title === title
	);

	expect(item, title).toBeDefined();
	expect(item?.projectLink, title).toContain(projectPath);
	expect(item?.solutionLink, title).toContain(solutionPath);
}

describe("implemented course development artifacts", () => {
	it("keeps generated starter and solution code aligned with the coding standard", () => {
		const source = frontEndSource(
			"scripts/materialize-course-expansions.ts"
		);

		for (const solutionPath of [
			"solution/routine.S",
			"solution/main.c",
			"solution/main.cpp",
			"solution/Main.java",
			"solution/task.sh",
			"solution/main.py",
			"solution/src/main.rs",
			"solution/ContentView.swift",
			"solution/script.js"
		]) {
			expect(source).toContain(`"${solutionPath}":`);
		}

		for (const requiredName of [
			"VALUE_COUNT",
			"record_t",
			"transform_values",
			"compute_score",
			"price_for",
			"MIN_PORT_NUMBER",
			"MAX_PORT_NUMBER",
			"SAMPLE_INPUT",
			"is_complete",
			"entry_count"
		]) {
			expect(source).toContain(requiredName);
		}

		for (const oldName of [
			"transformValues",
			"computeScore",
			"priceFor",
			"makeUpper",
			"isComplete"
		]) {
			expect(source).not.toContain(oldName);
		}
	});

	it.each(planningScaffoldCourseIds)(
		"keeps course-development planning scaffolds internal for %s",
		async courseId => {
			const course = await requireCourse(courseId);
			const text = allText(course);

			expect(course.developmentMetadata, courseId).toBeDefined();
			expect(
				course.developmentMetadata?.standards.length,
				courseId
			).toBeGreaterThan(0);
			expect(text, courseId).not.toContain("Full Lesson Authoring Pack");
			expect(text, courseId).not.toContain(
				"Full Lesson Project: Transfer Task"
			);
			expect(text, courseId).not.toContain("Implementation Studio");
			expect(text, courseId).not.toContain(
				"defines the target artifact, required behavior, and core concepts needed"
			);
		},
		COURSE_SWEEP_TIMEOUT
	);

	it(
		"preserves authored course practice and fills legacy project/checkpoint options",
		async () => {
			for (const { id } of courseCatalog) {
				const course = await requireCourse(id);
				if (id === "python-to-java-and-cpp-bridge") {
					for (const module of course.modules) {
						expect(module.supplementalProjects).toHaveLength(1);
						expect(
							module.supplementalProjects[0]?.learningPath
						).toBe("challenge");
					}
					continue;
				}
				const underfilled = coreModules(course).filter(
					module =>
						module.supplementalProjects.length < 2 &&
						!(
							id === "usaco-silver" &&
							module.title === "USS0 Setup and Silver Transition"
						) &&
						!(
							id === "c-level-1" &&
							/^CPPF[12345678] /.test(module.title)
						) &&
						!(
							id === "javascript-level-1-javascript-superstar" &&
							module.title ===
								"JSS4 Combining Loops and Variables" &&
							module.supplementalProjects.length === 1 &&
							module.supplementalProjects[0]?.title ===
								"JSS4 Supplemental Project 1: Debugging Football"
						)
				);
				if (id === "c-level-1") {
					for (const module of course.modules.filter(module =>
						/^CPPF[123456] /.test(module.title)
					))
						expect(module.supplementalProjects).toEqual([]);
				}
				if (id === "usaco-silver") {
					const setup = coreModules(course).find(
						module => module.title === "USS0 Setup and Silver Transition"
					);
					expect(
						setup?.supplementalProjects.map(project => project.title)
					).toEqual(["Silver Log: Setup and Window Reasoning"]);
				}

				expect(underfilled, id).toHaveLength(0);
			}
		},
		COURSE_SWEEP_TIMEOUT
	);

	it("implements the algebra project taxonomy decision in supplemental project slots", async () => {
		for (const courseId of [
			"algebra-1a",
			"algebra-1b",
			"algebra-2a",
			"algebra-2b"
		]) {
			const course = await requireCourse(courseId);
			const text = allText(course);

			expect(text).toContain(
				"Project Taxonomy and Assessment Implementation"
			);
			expect(text).toContain("Structure Decision");
			expect(
				coreModules(course).every(
					module => module.supplementalProjects.length >= 2
				),
				courseId
			).toBe(true);
		}
	});

	it(
		"adds science resource banks and the elementary grade-band decision",
		async () => {
			for (const courseId of [
				"elementary-science",
				"middle-school-integrated-science",
				"intro-to-physics",
				"physics-level-2"
			]) {
				const course = await requireCourse(courseId);
				const text = allText(course);

				expect(text, courseId).toContain("Digital Resource Bank");
				expect(text, courseId).toContain("PhET");
				expect(text, courseId).toMatch(
					/does not require (?:beakers|household materials|physical lab supplies)|No physical lab supplies are required|No required project depends|No case requires|without requiring hardware kits, physical sensors, special lab supplies|Required investigations use supplied descriptions, diagrams and fictional records/i
				);
				expect(
					course.modules.some(module =>
						[
							...module.curriculum,
							...module.supplementalProjects
						].some(item => item.mediaLink || item.datasetLink)
					),
					courseId
				).toBe(true);
			}

			const chemistryText = allText(
				await requireCourse("intro-to-chemistry")
			);
			expect(chemistryText).toContain("CHM10 Advanced Chemistry Map");
			expect(chemistryText).toContain(
				"Reference Appendix: Chemistry Resource Bank"
			);
			expect(chemistryText).toContain("Core Chemistry References");
			expect(chemistryText).toContain("Investigation Safety Checklist");

			expect(
				allText(await requireCourse("elementary-science"))
			).toContain("Choosing a Grade-Band Route");
		},
		COURSE_SWEEP_TIMEOUT
	);

	it("rebuilds Unity around a full Unity 6.3 LTS module sequence", async () => {
		const course = await requireCourse("unity-game-development");
		const text = allText(course);
		const rebuiltModules = course.modules.filter(module =>
			module.title.startsWith("UGD")
		);

		expect(text).toContain("Unity 6.3 LTS");
		expect(rebuiltModules.length).toBeGreaterThanOrEqual(7);
		expect(course.modules[0].title).toBe(
			"UGD0 Unity 6.3 LTS Setup, Assets, and Project Hygiene"
		);
		expect(
			course.modules.findIndex(module =>
				module.title.startsWith(
					"Legacy Snapshot Archive: GD6 Collision"
				)
			)
		).toBeGreaterThan(
			course.modules.findIndex(module =>
				module.title.startsWith(
					"UGD8 Full-Project Starter and Review Repository Plan"
				)
			)
		);
		expect(
			rebuiltModules.every(
				module => module.supplementalProjects.length >= 2
			)
		).toBe(true);
		expect(text).toContain("UGD6 Capstone Production");
		expect(JSON.stringify(course)).toContain("UGD-full-project-starter");
		expect(JSON.stringify(course)).toContain("UGD-full-project-solution");
	});

	it("keeps Unity source-readiness scripts aligned with canonical full-project folder names", () => {
		const scriptCorpus = [
			"scripts/generate-course-development-artifacts.mts",
			"scripts/sync-course-source-readiness.mts"
		]
			.map(file => readFileSync(file, "utf8"))
			.join("\n");

		expect(scriptCorpus).toContain("UGD-full-project-starter");
		expect(scriptCorpus).toContain("UGD-full-project-solution");
		expect(scriptCorpus).not.toContain("UGD-FullProject-Starter");
		expect(scriptCorpus).not.toContain("UGD-FullProject-Solution");
	});

	it("adds AP CSA alignment, C++ concept matrix, datasets, and safety policy modules", async () => {
		expect(allText(await requireCourse("ap-computer-science-a"))).toContain(
			"AP CSA Exam Alignment and FRQ Practice Map"
		);
		expect(allText(await requireCourse("cpp-level-3"))).toContain(
			"Matrix Project: Input and Data Mini Build"
		);
		expect(allText(await requireCourse("machine-learning"))).toContain(
			"Datasets and Model Reports"
		);
		expect(
			allText(await requireCourse("data-science-in-python"))
		).toContain(
			"https://www.ncei.noaa.gov/products/land-based-station/global-historical-climatology-network-daily"
		);
		expect(allText(await requireCourse("network-security"))).toContain(
			"Systems and Security Lab Safety Policy"
		);
		expect(allText(await requireCourse("low-level-security"))).toContain(
			"owned local fixtures"
		);
	});

	it("records source repo policy metadata without visible source-parity scaffolds", async () => {
		for (const [courseId, repo] of Object.entries(
			courseImplementationSourceRepos
		)) {
			const course = await requireCourse(courseId);
			const text = allText(course);

			expect(
				course.developmentMetadata?.sourcePolicy,
				courseId
			).toContain(`https://github.com/instruction-material/${repo}`);
			expect(text, courseId).not.toContain(
				"Source and Asset Parity Implementation"
			);
			expect(text, courseId).not.toContain("Canonical Source Repository");
		}
	});

	it("keeps Java design-pattern courses source-backed by the shared Java Level 3 repo", async () => {
		for (const courseId of [
			"design-patterns-in-java",
			"design-patterns-in-java-part-2"
		]) {
			const course = await requireCourse(courseId);

			expect(courseImplementationSourceRepos[courseId], courseId).toBe(
				"Java-Level-3"
			);
			expect(
				course.developmentMetadata?.sourcePolicy,
				courseId
			).toContain("https://github.com/instruction-material/Java-Level-3");
			expect(
				courseContentOnlySourcePolicies[courseId],
				courseId
			).toBeUndefined();
		}
	});

	it("links Python Level 1 Turtle projects to starter and solution folders", async () => {
		const serializedCourse = JSON.stringify(
			await requireCourse("python-level-1")
		);

		expect(serializedCourse).toContain(
			"Python-Level-1/tree/main/GrS1-Turtle-Exporation-All-Star/starter"
		);
		expect(serializedCourse).toContain(
			"Python-Level-1/tree/main/GrS1-Turtle-Exporation-All-Star/solution"
		);
		expect(serializedCourse).toContain(
			"Python-Level-1/tree/main/GrS3-Random-Walk/starter"
		);
		expect(serializedCourse).toContain(
			"Python-Level-1/tree/main/GrS3-Random-Walk/solution"
		);
		expect(serializedCourse).not.toContain(
			"Python-Level-1/blob/main/GrS1-Turtle-Exporation-All-Star/solution/main.py"
		);
		expect(serializedCourse).not.toContain(
			"Python-Level-1/blob/main/GrS3-Random-Walk/solution/main.py"
		);
	});

	it("keeps Python Level 1 source links pointed at starter or solution folders", async () => {
		const serializedCourse = JSON.stringify(
			await requireCourse("python-level-1")
		);
		const rootOnlyLinks = [
			...serializedCourse.matchAll(
				/https:\/\/github\.com\/instruction-material\/Python-Level-1\/tree\/(?:main|[a-f0-9]{40})\/([^"\s)\\]+)/g
			)
		]
			.map(match => match[1])
			.filter(
				urlPath =>
					!urlPath.endsWith("/starter") &&
					!urlPath.endsWith("/solution")
			);

		expect(rootOnlyLinks).toHaveLength(0);
		expect(serializedCourse).toMatch(
			/Python-Level-1\/tree\/[a-f0-9]{40}\/GrS2-Basic-Shapes\/starter/
		);
		expect(serializedCourse).toMatch(
			/Python-Level-1\/tree\/[a-f0-9]{40}\/GrS2-Basic-Shapes\/solution/
		);
		expect(serializedCourse).toContain(
			"Python-Level-1/tree/main/Reflection-Template-Updated/starter"
		);
		expect(serializedCourse).toMatch(
			/Python-Level-1\/tree\/[a-f0-9]{40}\/GRS-Check-in-Three-Updated\/solution/
		);
	});

	it("keeps authored starter and solution records explicit before normalization", async () => {
		const pythonLevel1 = await requireAuthoredCourse("python-level-1");
		const pythonLevel2 = await requireAuthoredCourse("python-level-2");
		const pythonLevel3 = await requireAuthoredCourse("python-level-3");
		const bridgeCourse = await requireAuthoredCourse(
			"python-to-java-and-cpp-bridge"
		);
		const cppLevel2 = await requireAuthoredCourse("cpp-level-2");
		const aiLevel1 = await requireAuthoredCourse("ai-level-1");
		const javaLevel3 = await requireAuthoredCourse("java-level-3");
		const machineLearning = await requireAuthoredCourse("machine-learning");

		expectAuthoredSourcePair(
			pythonLevel1,
			"Check-In #1 Reflection",
			"Python-Level-1/tree/main/Reflection-Template-Updated/starter",
			"Python-Level-1/tree/main/Reflection-Template-Updated/solution"
		);
		expectAuthoredSourcePair(
			pythonLevel1,
			"GrS5 Supplemental Project 4: Turtle Race",
			"Python-Level-1/tree/main/Turtle-Race-Starter/starter",
			"Python-Level-1/tree/main/Turtle-Race-Starter/solution"
		);
		expectAuthoredSourcePair(
			pythonLevel1,
			"GrS9 Supplemental Project 3: Pyramid with Functions",
			"Python-Level-1/tree/main/GrS7-Pyramid-with-Functions/starter",
			"Python-Level-1/tree/main/GrS7-Pyramid-with-Functions/solution"
		);
		expectAuthoredSourcePair(
			pythonLevel2,
			"Parameter Tracing",
			"Python-Level-2/tree/6c8442dd68067e1f8cee1f14a5e08bf8e4b06c17/PS5-Parameter-Tracing/starter",
			"Python-Level-2/tree/6c8442dd68067e1f8cee1f14a5e08bf8e4b06c17/PS5-Parameter-Tracing/solution"
		);
		expectAuthoredSourcePair(
			pythonLevel2,
			"PS9 Supplemental Project 2: Class Registration II",
			"Python-Level-2/tree/2dec846ce80283885dfe01579a181906e6748985/PS9-Class-Registration-II/starter",
			"Python-Level-2/tree/2dec846ce80283885dfe01579a181906e6748985/PS9-Class-Registration-II/solution"
		);
		expectAuthoredSourcePair(
			pythonLevel2,
			"PS13 Supplemental Project 2: Advanced Typewriter Monkeys",
			"Python-Level-2/tree/96f7196ea540fce55644e2a2d1d0ce97f16de9e8/PS13-Advanced-Typewriter-Monkeys/starter",
			"Python-Level-2/tree/96f7196ea540fce55644e2a2d1d0ce97f16de9e8/PS13-Advanced-Typewriter-Monkeys/solution"
		);
		expectAuthoredSourcePair(
			pythonLevel3,
			"AM6 Project 3: Function Analysis",
			"Python-Level-3/tree/12ce8ebe9ccdc6fac56a287bc4993380688900a3/AM6-Function-Analysis/starter",
			"Python-Level-3/tree/12ce8ebe9ccdc6fac56a287bc4993380688900a3/AM6-Function-Analysis/solution"
		);
		expectAuthoredSourcePair(
			bridgeCourse,
			"Project: Syntax Translation Warmup: Java Starter",
			"Python-to-Java-and-CPP-Bridge/tree/main/PTJ1-Syntax-Translation-Warmup/starter/java",
			"Python-to-Java-and-CPP-Bridge/tree/main/PTJ1-Syntax-Translation-Warmup/solution/java"
		);
		expectAuthoredSourcePair(
			cppLevel2,
			"CPPM1 Project 1: Pointer Starter",
			"CPP-Level-2/tree/main/CPPM1-Pointers-Starter",
			"CPP-Level-2/tree/main/CPPM1-Pointers"
		);
		expectAuthoredSourcePair(
			cppLevel2,
			"Raw Arrays: Verification Drill",
			"CPP-Level-2/tree/main/CPPM2-Array-Practice-Starter",
			"CPP-Level-2/tree/main/CPPM2-Array-Practice"
		);
		expectAuthoredSourcePair(
			aiLevel1,
			"Capstone Option: Maze Solver Showcase",
			"AI-Level-1/tree/b18be61c865ae45d4ab15dc1b633c1c83d50da12/FAI9-Maze-Solver-Starter",
			"AI-Level-1/tree/7478de662f8bf26e54448ae9a332ea65e43d2070/FAI9-Maze-Solver"
		);
		expectAuthoredSourcePair(
			javaLevel3,
			"AJ14 Project 3: BST Clear and Remove",
			javaBinaryTreeURL("AJ14-BST-Removal-Packs", "starter"),
			javaBinaryTreeURL("AJ14-BST-Removal-Packs", "solution")
		);
		expectAuthoredSourcePair(
			javaLevel3,
			"AJ17 Project 3: Finding Shortest Paths",
			javaStreetSearcherURL("AJ17-Street-Searcher-Packs", "starter"),
			javaStreetSearcherURL("AJ17-Street-Searcher-Packs", "solution")
		);
		expectAuthoredSourcePair(
			machineLearning,
			"ML7.5 Model Evaluation, Comparison, and Dataset Strategy: Core Project",
			"AI-Level-2/tree/34d579fe9f033e1944e3569ed32c1fb7635162b4/ML7-5-Offline-Evaluation-Contract/starter",
			"AI-Level-2/tree/34d579fe9f033e1944e3569ed32c1fb7635162b4/ML7-5-Offline-Evaluation-Contract/solution"
		);
		expectAuthoredSourcePair(
			machineLearning,
			"Customer Segmentation Starter Build: Core Project",
			"AI-Level-2/tree/a445184d038e4fcbf552b87c91fa99a42af59f08/ML1-Customer-Segmentation-Starter",
			"AI-Level-2/tree/a445184d038e4fcbf552b87c91fa99a42af59f08/ML1-Customer-Segmentation"
		);
		expectAuthoredSourcePair(
			machineLearning,
			"Disney Movie Clustering Starter Build: Core Project",
			"AI-Level-2/tree/a445184d038e4fcbf552b87c91fa99a42af59f08/ML1-Disney-Movie-Clustering-Starter",
			"AI-Level-2/tree/a445184d038e4fcbf552b87c91fa99a42af59f08/ML1-Disney-Movie-Clustering"
		);
	});

	it("links the Python Level 3 bubble sort project to starter and solution folders", async () => {
		const serializedCourse = JSON.stringify(
			await requireCourse("python-level-3")
		);

		expect(serializedCourse).toContain(
			"Python-Level-3/tree/12ce8ebe9ccdc6fac56a287bc4993380688900a3/AM9-Bubble-Sort/starter"
		);
		expect(serializedCourse).toContain(
			"Python-Level-3/tree/12ce8ebe9ccdc6fac56a287bc4993380688900a3/AM9-Bubble-Sort/solution"
		);
		expect(serializedCourse).not.toContain(
			'Python-Level-3/tree/12ce8ebe9ccdc6fac56a287bc4993380688900a3/AM9-Bubble-Sort"'
		);
	});

	it("pins Python Level 3 source links to verified starter and solution folders", async () => {
		const serializedCourse = JSON.stringify(
			await requireCourse("python-level-3")
		);
		const rootOnlyLinks = [
			...serializedCourse.matchAll(
				/https:\/\/github\.com\/instruction-material\/Python-Level-3\/tree\/([^"]+)/g
			)
		]
			.map(match => match[1].replace(/\\+$/, ""))
			.filter(
				urlPath =>
					!/^[0-9a-f]{40}\/[^/]+\/(?:starter|solution)$/.test(urlPath)
			);

		expect(rootOnlyLinks).toHaveLength(0);
		expect(serializedCourse).toContain(
			"Python-Level-3/tree/12ce8ebe9ccdc6fac56a287bc4993380688900a3/AM1-Mad-Libs/starter"
		);
		expect(serializedCourse).toContain(
			"Python-Level-3/tree/12ce8ebe9ccdc6fac56a287bc4993380688900a3/AM10-Merge-Sort/solution"
		);
		expect(serializedCourse).toContain(
			"Python-Level-3/tree/12ce8ebe9ccdc6fac56a287bc4993380688900a3/AM14-Tic-Tac-Toe-AI-with-Forks/solution"
		);
	});

	it("keeps Python Level 2 split source links pointed at starter or solution folders", async () => {
		const serializedCourse = JSON.stringify(
			await requireCourse("python-level-2")
		);
		const rootOnlyLinks = [
			...serializedCourse.matchAll(
				/https:\/\/github\.com\/instruction-material\/Python-Level-2\/tree\/(?:main|[0-9a-f]{40})\/([^"]+)/g
			)
		]
			.map(match => match[1].replace(/\\+$/, ""))
			.filter(urlPath => {
				const folder = urlPath.replace(/\/(?:starter|solution)$/, "");

				return (
					pythonLevel2SplitSourceFolders.has(folder) &&
					!urlPath.endsWith("/starter") &&
					!urlPath.endsWith("/solution")
				);
			});

		expect(rootOnlyLinks).toHaveLength(0);
		expect(serializedCourse).toContain(
			"Python-Level-2/tree/b58d958347f0c3ca6f9d96963a674cc3d00813bf/PS1-Mad-Libs/solution"
		);
		expect(serializedCourse).toContain(
			"Python-Level-2/tree/b58d958347f0c3ca6f9d96963a674cc3d00813bf/PS1-Mad-Libs/starter"
		);
		expect(serializedCourse).toContain(
			"Python-Level-2/tree/6c8442dd68067e1f8cee1f14a5e08bf8e4b06c17/PS5-Parameter-Tracing/starter"
		);
		expect(serializedCourse).toContain(
			"Python-Level-2/tree/4451de4a1f7dccd55a0175bbf9fe3f2fbe183f70/PS14-Mastermind/solution"
		);
	});

	it("keeps Python Level 2 security-themed project text sample-based", async () => {
		const text = allText(await requireCourse("python-level-2"));
		const credentialWord = ["pass", "word"].join("");

		expect(text).not.toContain(
			["Store a correct", credentialWord, "in code"].join(" ")
		);
		expect(text).not.toContain(["Reverse a", "secret string"].join(" "));
		expect(text).not.toContain(["original", credentialWord].join(" "));
		expect(text).not.toContain(
			["usernames", `${credentialWord}s`].join(", ")
		);
		expect(text).toContain("the public phrase blue comet");
		expect(text).toContain("encoded sample phrase");
		expect(text).toContain("sample login names");
	});

	it("keeps Java Level 1 check-in links away from ambiguous repo roots", async () => {
		const serializedCourse = JSON.stringify(
			await requireCourse("java-level-1")
		);
		const rootOnlyLinks = [
			...serializedCourse.matchAll(
				/https:\/\/github\.com\/instruction-material\/Java-Level-1(?=["\\])/g
			)
		];

		expect(rootOnlyLinks).toHaveLength(0);
		expect(serializedCourse).toContain(
			`${javaPracticeSource}/JS7-Practice-with-Arrays/starter`
		);
	});

	it("keeps broad PhET subject catalogs as resource links rather than media embeds", async () => {
		for (const courseId of [
			"elementary-science",
			"middle-school-integrated-science",
			"intro-to-chemistry",
			"intro-to-physics",
			"physics-level-2"
		]) {
			const course = await requireCourse(courseId);
			const phetCatalogMediaLinks = courseItems(course)
				.filter(item =>
					item.mediaLink?.includes(
						"phet.colorado.edu/en/simulations/filter?subjects="
					)
				)
				.map(item => item.title);

			expect(phetCatalogMediaLinks, courseId).toEqual([]);
			expect(JSON.stringify(course), courseId).toContain(
				"https://phet.colorado.edu/"
			);
		}
	});

	it("keeps Machine Learning datasets course-owned instead of stale third-party dataset pages", async () => {
		const course = await requireCourse("machine-learning");
		const courseText = allText(course);
		const datasetLinks = courseItems(course)
			.map(item => item.datasetLink)
			.filter((link): link is string => Boolean(link));
		const staleDatasetPages = datasetLinks.filter(link =>
			/^https:\/\/www\.kaggle\.com\/(?!datasets\/)/i.test(link)
		);
		const expectedCsvLinks = [
			"AI-Level-2/blob/a445184d038e4fcbf552b87c91fa99a42af59f08/ML1-Customer-Segmentation-Starter-Updated/customers.csv",
			"AI-Level-2/blob/a445184d038e4fcbf552b87c91fa99a42af59f08/ML1-Disney-Movie-Clustering-Starter-Updated/disney.csv",
			"AI-Level-2/blob/609c914d179ffde8518cfbfdb74f6739f9a0418d/ML-Library-Workspaces/customer-neighbors/starter/customers.csv",
			"AI-Level-2/blob/609c914d179ffde8518cfbfdb74f6739f9a0418d/ML-Library-Workspaces/email-naive-bayes/starter/fictional-emails.csv",
			"AI-Level-2/blob/609c914d179ffde8518cfbfdb74f6739f9a0418d/ML-Library-Workspaces/country-year-regression/starter/life_expectancy.csv"
		];

		expect(staleDatasetPages).toEqual([]);
		expect(courseText).not.toContain("Upload the Kaggle");
		const customer = courseItems(course).find(
			item => item.title === "ML1 Project 1: Customer Segmentation"
		);
		expect(customer?.content).toContain(
			"customers.csv contains 200 observations"
		);
		expect(customer?.content).toContain("Annual Income and Spending Score");
		const historicalHealthAudit = courseItems(course).find(
			item =>
				item.title ===
				"ML4 Choice Audit: Historical Diabetes-Risk Dataset"
		);
		expect(historicalHealthAudit?.projectLink).toBe(
			"https://github.com/instruction-material/AI-Level-2/tree/7c7ee0ccee9967b38cb0a0fa4a22c6621b7c7a9b/ML4-Diabetes-Diagnosis-With-Neural-Networks"
		);
		expect(historicalHealthAudit?.datasetLink).toBeUndefined();
		expect(historicalHealthAudit?.solutionLink).toBeUndefined();
		expect(historicalHealthAudit?.ideImport).toBe(false);
		expect(historicalHealthAudit?.learningPath).toBe("choice");
		for (const csvLink of expectedCsvLinks) {
			expect(datasetLinks.some(link => link.includes(csvLink))).toBe(
				true
			);
		}
	});

	it("keeps science remote resource links away from removed or blocked resource paths", async () => {
		const serializedScienceCourses = await Promise.all(
			[
				"elementary-science",
				"middle-school-integrated-science",
				"intro-to-physics"
			].map(async courseId =>
				JSON.stringify(await requireCourse(courseId))
			)
		);
		const scienceResourceText = serializedScienceCourses.join("\n");

		expect(scienceResourceText).not.toContain("nasa.gov/stem-content");
		expect(scienceResourceText).not.toContain(
			"noaa.gov/education/resource-collections/weather-atmosphere"
		);
		expect(scienceResourceText).not.toContain(
			"biointeractive.org/classroom-resources"
		);
		expect(scienceResourceText).toContain(
			"https://www.noaa.gov/jetstream/appendix/weather-glossary-p"
		);
		expect(scienceResourceText).toContain(
			"https://askabiologist.asu.edu/activities"
		);
		expect(scienceResourceText).toContain(
			"https://science.nasa.gov/solar-system/orbits-and-keplers-laws/"
		);
	});

	it("keeps Pythonic Design Patterns source links course-owned", async () => {
		const serializedCourse = JSON.stringify(
			await requireCourse("pythonic-design-patterns")
		);

		expect(serializedCourse).not.toMatch(
			/instruction-material\/(?:PyGames|Python-Level-[123])\/tree\/main"/
		);
		expect(serializedCourse).toContain(
			"Pythonic-Design-Patterns/tree/main/PDP-01-pdp1-why-python-changes-the-design-patterns-conversation-supplemental-2/starter"
		);
		expect(serializedCourse).toContain(
			"Pythonic-Design-Patterns/tree/main/PDP-04-pdp2-design-foundations-in-python-supplemental-3/solution"
		);
		expect(serializedCourse).toContain(
			"Pythonic-Design-Patterns/tree/main/PDP-19-pdp10-singleton-global-state-and-module-patterns/starter"
		);
	});

	it("keeps AP CSA learner source links on starter folders with staff solution links", async () => {
		const course = await requireCourse("ap-computer-science-a");
		const projects = courseItems(course).filter(item => item.ideImport);
		expect(projects.map(item => item.title)).toEqual(expect.arrayContaining([
			"Core Project: Mad Libs", "Master Project: Decode"
		]));
		for (const item of projects) {
			expect(item.projectLink, item.title).toMatch(
				/^https:\/\/github\.com\/instruction-material\/APCS\/tree\/[a-f0-9]{40}\/[^?#]+\/starter$/
			);
			expect(item.solutionLink, item.title).toBe(
				item.projectLink!.replace(/\/starter$/, "/solution")
			);
		}
		for (const [title, folder] of [
			["Core Project: Mad Libs", "APCS1-Mad-Libs"],
			["Master Project: Decode", "APCS17-Decode"]
		]) {
			const item = projects.find(project => project.title === title)!;
			expect(item.projectLink!.endsWith("/" + folder + "/starter")).toBe(true);
		}
	});

	it("keeps cross-course split-folder source references out of ambiguous roots", async () => {
		const javaLevel1 = JSON.stringify(await requireCourse("java-level-1"));
		const javaLevel3 = JSON.stringify(await requireCourse("java-level-3"));
		const scratchLevel1 = JSON.stringify(
			await requireCourse("scratch-level-1")
		);
		const scratchLevel2 = JSON.stringify(
			await requireCourse("scratch-level-2")
		);

		expect(javaLevel1).toContain(`${javaPracticeSource}/Check-In-1/starter`);
		expect(javaLevel1).toContain(`${javaPracticeSource}/Check-In-1/solution`);
		expect(javaLevel1).not.toContain('APCS/tree/main/APCS-Check-in-1"');
		expect(javaLevel3).toContain(
			javaCollectionPipelinesURL("AJ20-Generic-Repository", "starter")
		);
		expect(javaLevel3).toContain(
			javaCollectionPipelinesURL("AJ20-Generic-Repository", "solution")
		);
		expect(javaLevel3).not.toMatch(
			/Java-Level-3\/tree\/(?:main|[a-f0-9]{40})\/AJ20-Generic-Repository"/
		);
		expect(javaLevel3).toContain(javaPriorityMapURL("AJ13-Class-Rank-Packs", "starter"));
		expect(javaLevel3).not.toContain(
			"Python-Level-3/tree/main/AM13-Priority-Queue"
		);
		for (const serializedCourse of [scratchLevel1, scratchLevel2]) {
			expect(serializedCourse).toContain(
				"Python-Level-2/tree/main/PS12-Type-Racer/starter"
			);
			expect(serializedCourse).not.toContain(
				'Python-Level-2/tree/main/PS12-Type-Racer"'
			);
		}
	});

	it("keeps USACO source links pointed at starter and solution folders", async () => {
		for (const [courseId, repo, sampleFolder] of [
			["usaco-bronze", "USACO-Bronze", "UB1-Square-Pasture"],
			[
				"usaco-silver",
				"USACO-Silver",
				"US25-Why-Did-the-Cow-Cross-the-Road-II"
			],
			[
				"usaco-gold",
				"USACO-Gold",
				"UG1-Dynamic-Programming-with-Fibonacci"
			]
		] as const) {
			const course = await requireCourse(courseId);
			const serializedCourse = JSON.stringify(course);
			const rootOnlyLinks = [
				...serializedCourse.matchAll(
					new RegExp(
						`https://github\\.com/instruction-material/${repo}/tree/(?:main|[a-f0-9]{40})/([^"]+)`,
						"g"
					)
				)
			]
				.map(match => match[1].replace(/\\+$/, ""))
				.filter(
					urlPath =>
						!urlPath.endsWith("/starter") &&
						!urlPath.endsWith("/solution")
				);
			const missingSolutionPairs = courseItems(course)
				.filter(item =>
					item.projectLink?.startsWith(
						`https://github.com/instruction-material/${repo}/tree/`
					)
				)
				.filter(item => item.projectLink?.endsWith("/starter"))
				.filter(
					item =>
						item.solutionLink !==
						item.projectLink?.replace(/\/starter$/, "/solution")
				)
				.map(item => item.title);

			expect(rootOnlyLinks, courseId).toHaveLength(0);
			expect(missingSolutionPairs, courseId).toHaveLength(0);
			const revision =
				courseId === "usaco-silver"
					? silverJavaPacks[0].revision
					: "main";
			expect(serializedCourse).toContain(
				`${repo}/tree/${revision}/${sampleFolder}/starter`
			);
			expect(serializedCourse).toContain(
				`${repo}/tree/${revision}/${sampleFolder}/solution`
			);
		}
	});

	it("records source policy decisions for content-only or composed courses", async () => {
		for (const courseId of Object.keys(courseContentOnlySourcePolicies)) {
			if (authoredLearnerCourseIds.has(courseId)) continue;

			const course = await requireCourse(courseId);
			const text = allText(course);

			expect(course.developmentMetadata?.sourcePolicy, courseId).toBe(
				courseContentOnlySourcePolicies[courseId]
			);
			expect(text, courseId).not.toContain(
				"Source and Asset Parity Implementation"
			);
			expect(text, courseId).not.toContain(
				"Canonical Source or Asset Policy"
			);
		}
	});

	it("adds toolchain/version assumption modules where the reports required them", async () => {
		for (const courseId of Object.keys(courseToolchainAssumptions)) {
			const text = allText(await requireCourse(courseId));

			expect(text, courseId).toContain(
				"Toolchain and Version Assumptions"
			);
			expect(text, courseId).toContain("Setup Assumptions");
		}
	});

	it.each([
		["c-level-1", "c++ -std=c++20", "Hello, C++!"],
		["cpp-level-2", "make main main-debug", "Morgan at 100"],
		["cpp-level-3", "make checkpoint checkpoint-debug", "expects 180"]
	])("gives %s a runnable toolchain check and expected result", async (id, command, output) => {
		setActivePinia(createPinia());
		const course = (await useCoursesStore().loadCourseById(id))!;
		const appendix = course.modules.find(module =>
			module.title.endsWith("Toolchain and Version Assumptions")
		);
		expect(appendix?.kind).toBe("appendix");
		expect(appendix?.curriculum).toHaveLength(4);
		expect(appendix?.supplementalProjects).toHaveLength(2);
		const smoke = appendix?.supplementalProjects.find(item =>
			item.title.endsWith("First-Run Smoke Test")
		);
		expect(smoke?.contentKind).toBe("assignment");
		expect(smoke?.content).toContain(command);
		expect(smoke?.content).toContain(output);
		const href = smoke?.content.match(/\/courses#([a-z0-9-]+)/)?.[1];
		const exerciseAnchors = course.modules.flatMap(module =>
			module.curriculum.map(item => `${module.id}-${item.id}`)
		);
		expect(href).toBeTruthy();
		expect(exerciseAnchors).toContain(href);
	});

	it(
		"attaches standards, source, assessment, toolchain, safety, and capstone metadata to every course",
		async () => {
			for (const { id } of courseCatalog) {
				const course = await requireCourse(id);
				const metadata = course.developmentMetadata;

				expect(metadata, id).toBeDefined();
				expect(metadata?.standards.length, id).toBeGreaterThan(0);
				expect(metadata?.sourcePolicy, id).toBeTruthy();
				expect(
					metadata?.assessmentCadence.length,
					id
				).toBeGreaterThanOrEqual(4);
				expect(metadata?.toolchain.length, id).toBeGreaterThanOrEqual(
					2
				);
				expect(
					metadata?.safetyPolicy.length,
					id
				).toBeGreaterThanOrEqual(2);
				expect(
					metadata?.courseBoundaries.length,
					id
				).toBeGreaterThanOrEqual(2);
				expect(
					metadata?.capstoneExpectations.length,
					id
				).toBeGreaterThanOrEqual(2);
				expect(
					metadata?.recommendedNextWork.length,
					id
				).toBeGreaterThanOrEqual(3);
				expect(allText(course), id).not.toContain(
					"Standards, Source, Assessment, and Safety Backbone"
				);
			}
		},
		COURSE_SWEEP_TIMEOUT
	);

	it("keeps source-import next-work metadata aligned with visible catalog coverage", async () => {
		const catalogIds = new Set(courseCatalog.map(course => course.id));

		for (const courseId of [
			"geometry-a",
			"geometry-b",
			"pre-calculus-a",
			"pre-calculus-b",
			"intro-to-environmental-science"
		]) {
			expect(catalogIds.has(courseId), courseId).toBe(true);
		}

		const staleNextWorkClaims = [
			/Add Geometry A\/B and Pre-Calculus A\/B/i,
			/Add Intro to Environmental Science from the same source corpus/i
		];

		for (const courseId of [
			"pre-algebra-a",
			"pre-algebra-b",
			"intro-to-biology"
		]) {
			const course = await requireCourse(courseId);
			const nextWork =
				course.developmentMetadata?.recommendedNextWork.join("\n") ??
				"";

			for (const staleClaim of staleNextWorkClaims) {
				expect(nextWork, courseId).not.toMatch(staleClaim);
			}
		}

		const preAlgebraMetadata = (await requireCourse("pre-algebra-a"))
			.developmentMetadata;
		expect(preAlgebraMetadata?.assessmentCadence.join("\n")).toContain(
			"retrieval spiral"
		);
		expect(preAlgebraMetadata?.recommendedNextWork.join("\n")).toContain(
			"worksheet or Desmos"
		);

		const biologyMetadata = (await requireCourse("intro-to-biology"))
			.developmentMetadata;
		expect(biologyMetadata?.assessmentCadence.join("\n")).toContain(
			"curated media"
		);
		expect(biologyMetadata?.recommendedNextWork.join("\n")).toContain(
			"CER/model-rubric"
		);

		for (const courseId of [
			"introduction-to-public-speaking",
			"middle-school-c-grammar",
			"smart-money-personal-finance",
			"money-minded-investing"
		]) {
			const metadata = (await requireCourse(courseId))
				.developmentMetadata;
			const metadataText = [
				...(metadata?.assessmentCadence ?? []),
				...(metadata?.safetyPolicy ?? []),
				...(metadata?.capstoneExpectations ?? []),
				...(metadata?.recommendedNextWork ?? [])
			].join("\n");

			expect(metadataText, courseId).not.toMatch(
				/code-tracing|source repos with starter|destructive machine changes/i
			);
		}
	});

	it("implements current AP CSA four-unit and digital FRQ alignment", async () => {
		const course = await requireCourse("ap-computer-science-a");
		const text = allText(course);

		expect(text).toContain("Unit 1 Using Objects and Methods");
		expect(text).toContain("Unit 2 Selection and Iteration");
		expect(text).toContain("Unit 3 Class Creation");
		expect(text).toContain("Unit 4 Data Collections");
		expect(text).toContain("FRQ Family 3 Data Analysis with ArrayList");
		expect(text).toContain("typed responses without compiler feedback");
		expect(course.developmentMetadata?.standards).toContain(
			"College Board AP Computer Science A CED, Fall 2025 / May 2026 framework."
		);
	});

	it(
		"adds course-specific architecture for algebra, advanced Python, C++, Java, data/AI/ML, science, systems, and Unity",
		async () => {
			for (const courseId of [
				"algebra-1a",
				"algebra-1b",
				"algebra-2a",
				"algebra-2b"
			]) {
				const text = allText(await requireCourse(courseId));

				expect(text, courseId).toContain(
					"Standards-Mapped Algebra Architecture"
				);
				expect(text, courseId).toContain("Course Item Labels");
				expect(text, courseId).toContain(
					"Required Anchor and Extension Projects"
				);
			}

			expect(allText(await requireCourse("python-level-3"))).toContain(
				"Advanced Python Algorithm and Engineering Studio"
			);
			expect(allText(await requireCourse("python-level-3"))).toContain(
				"Local Document Search Engine"
			);

			for (const courseId of [
				"c-level-1",
				"cpp-level-2",
				"cpp-level-3"
			]) {
				const text = allText(await requireCourse(courseId));

				expect(text, courseId).toContain(
					"Modern Three-Course C++ Spine"
				);
				expect(text, courseId).toContain("Object Lifetimes and Ownership");
			}

			for (const courseId of [
				"java-level-1",
				"java-level-2",
				"java-level-3"
			]) {
				expect(
					allText(await requireCourse(courseId)),
					courseId
				).toContain("Bridge");
			}

			for (const courseId of [
				"data-science-in-python",
				"ai-level-1",
				"machine-learning"
			]) {
				expect(
					allText(await requireCourse(courseId)),
					courseId
				).toContain(
					"Data Science, AI Foundations, and Machine Learning Boundary Map"
				);
			}

			expect(
				allText(await requireCourse("elementary-science"))
			).toContain("K-2 and 3-5 Online Science Scope Map");
			expect(
				allText(await requireCourse("middle-school-integrated-science"))
			).toContain("Middle School Integrated Science 6-8 Scope Map");

			for (const courseId of [
				"linux-systems",
				"network-systems",
				"network-security",
				"c-systems-engineering",
				"assembly",
				"low-level-security",
				"low-level-security-part-2",
				"rust-systems-security"
			]) {
				expect(
					allText(await requireCourse(courseId)),
					courseId
				).toContain("Defensive Lab Contract");
			}

			const unityText = allText(
				await requireCourse("unity-game-development")
			);

			expect(unityText).toContain(
				"UGD7 Testing, Profiling, Builds, CI, and Asset Pipeline"
			);
			expect(unityText).toContain(
				"UGD8 Full-Project Starter and Review Repository Plan"
			);
			expect(unityText).toContain("current full-project baseline");
		},
		COURSE_SWEEP_TIMEOUT
	);

	it(
		"keeps source-backed starter and solution links distinct",
		async () => {
			for (const courseId of Object.keys(
				courseImplementationSourceRepos
			)) {
				const course = await requireCourse(courseId);
				// Independent worksheet extensions reuse a published base project.
				// Their grading reference is the matching case key.
				const worksheetExtensions = courseId === "web-development-foundations"
					? webWorksheetExtensions(course) : undefined;
				const missingStarterSolutions = course.modules.flatMap(module =>
					[
						...module.curriculum,
						...module.supplementalProjects
					].filter(
						item =>
							item.projectLink?.includes(
								"github.com/instruction-material/"
							) &&
							item.projectLink.includes("/starter") &&
							!item.solutionLink?.includes("/solution") &&
								!(courseId === "java-level-1" &&
									javaLegacyReferenceFolders.some(folder =>
										item.projectLink === `${javaPracticeSource}/${folder}/starter` &&
										item.solutionLink === `${legacyJavaSource}/${folder}`
									)) &&
							!worksheetExtensions?.has(item) &&
							!(
								(item.learningPath === "choice" ||
									item.learningPath === "challenge") &&
								/no separate reference implementation|core reference does not (?:include|contain)|supplied reference contains no|supplied reference covers the core views, not this extra filter/i.test(
									item.content
								) &&
								module.curriculum.some(
									core =>
										core.projectLink === item.projectLink &&
										core.solutionLink?.includes("/solution")
								)
							)
					)
				);
				const duplicateSolutionItems = course.modules.flatMap(module =>
					[
						...module.curriculum,
						...module.supplementalProjects
					].filter(
						item =>
							item.projectLink?.includes(
								"github.com/instruction-material/"
							) && item.projectLink === item.solutionLink
					)
				);

				expect(missingStarterSolutions, courseId).toHaveLength(0);
				expect(duplicateSolutionItems, courseId).toHaveLength(0);
			}
		},
		COURSE_SWEEP_TIMEOUT
	);
});
