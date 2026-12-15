import { flushPromises, mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick, reactive } from "vue";
import { routeLocationKey, routerKey } from "vue-router";
import { api } from "@/api";
import CourseExplorer from "@/components/CourseExplorer.vue";
import { c17VerifiedPacks } from "@/modules/c17ProjectResources";
import { c17StudioContinuations } from "@/modules/c17StudioLessons";
import { c17UnitContinuations } from "@/modules/c17UnitLessons";
import { resetCourseAssetPreviewCache } from "@/modules/courseAssetPreview";
import { useAppStore } from "@/stores/app";
import { useCoursesStore } from "@/stores/courses";
import { listedCourseCatalog } from "@/stores/courses/index";
import {
	pendingStaticMediaNotice,
	staticMediaUrl
} from "@/stores/courses/staticMedia";
import physics2Packs from "../../test/fixtures/physics-level-2-code-packs.json";
import webContactSource from "../../test/fixtures/web-contact-source.json";
import webNotesSource from "../../test/fixtures/web-notes-source.json";
import webNotificationSource from "../../test/fixtures/web-notification-source.json";
import webModuleSource from "../../test/fixtures/web-portfolio-module-source.json";
import webPortfolioSource from "../../test/fixtures/web-portfolio-source.json";

vi.mock("@/api", () => ({
	api: {
		get: vi.fn(),
		put: vi.fn()
	}
}));

function installLocalStorageStub() {
	const values = new Map<string, string>();

	Object.defineProperty(window, "localStorage", {
		configurable: true,
		value: {
			clear: () => values.clear(),
			getItem: (key: string) => values.get(key) ?? null,
			removeItem: (key: string) => values.delete(key),
			setItem: (key: string, value: string) => {
				values.set(key, value);
			}
		}
	});
}

describe("courseExplorer.vue", () => {
	it.each([
		["python-level-2-classroom", "python-level-2-classroom"],
		["python-level-1-classroom", "python-level-2"]
	])(
		"resolves the shared Python lesson with course %s",
		async (course, expected) => {
			const pinia = createPinia();
			setActivePinia(pinia);
			useAppStore().setCurrentUser({
				_id: "shared-course-learner",
				name: "Learner",
				email: "learner@example.invalid",
				age: 14,
				state: "GA",
				courseAccess: ["python-level-2", "python-level-2-classroom"],
				courseProgress: [],
				editUsers: false,
				saveEdit: "Save"
			});
			vi.mocked(api.get).mockResolvedValue({ data: [] });
			const anchor =
				"python-level-2-ps1-variables-strings-and-input-python-level-2-ps1-variables-strings-and-input-curriculum-ps1-project-1-mad-libs";
			window.history.replaceState(
				{},
				"",
				`/courses?course=${course}#${anchor}`
			);
			const wrapper = mount(CourseExplorer, {
				global: { plugins: [pinia] }
			});
			try {
				await vi.waitFor(() => {
					expect(
						wrapper.get<HTMLSelectElement>("#course-select").element
							.value
					).toBe(expected);
					expect(wrapper.get(`#${anchor} h5`).text()).toBe(
						"PS1 Project 1: Mad Libs"
					);
				});
			} finally {
				wrapper.unmount();
				window.history.replaceState({}, "", "/courses");
			}
		}
	);

	it("shows the title number once for a numbered module", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);
		useAppStore().setCurrentUser({
			_id: "data-science-learner",
			name: "Learner",
			email: "learner@example.invalid",
			age: 14,
			state: "GA",
			courseAccess: ["data-science-in-python"],
			courseProgress: [],
			editUsers: false,
			saveEdit: "Save"
		});
		vi.mocked(api.get).mockResolvedValue({ data: [] });
		window.history.replaceState(
			{},
			"",
			"/courses#data-science-in-python-module-4-cleaning-and-validation"
		);
		const wrapper = mount(CourseExplorer, { global: { plugins: [pinia] } });
		try {
			await vi.waitFor(() => {
				expect(wrapper.get("#course-reader-panel h3").text()).toBe(
					"Module 4: Cleaning and Validation"
				);
			});
			expect(wrapper.find(".reader-eyebrow").exists()).toBe(false);
		} finally {
			wrapper.unmount();
			window.history.replaceState({}, "", "/courses");
		}
	});

	it("hides maintenance extras while retaining the original checkpoint tasks", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);
		useAppStore().setCurrentUser({
			_id: "superstar-learner",
			name: "Learner",
			email: "learner@example.invalid",
			age: 14,
			state: "GA",
			courseAccess: ["javascript-level-1-javascript-superstar"],
			courseProgress: [],
			editUsers: false,
			saveEdit: "Save"
		});
		vi.mocked(api.get).mockResolvedValue({ data: [] });
		window.history.replaceState(
			{},
			"",
			"/courses#javascript-level-1-javascript-superstar-check-in-1"
		);
		const wrapper = mount(CourseExplorer, { global: { plugins: [pinia] } });
		try {
			await flushPromises();
			await vi.waitFor(() =>
				expect(
					wrapper.find(".lesson-view-toggle button").exists()
				).toBe(true)
			);
			await wrapper.find(".lesson-view-toggle button").trigger("click");
			await vi.waitFor(() =>
				expect(wrapper.text()).toContain("userColor")
			);
			expect(wrapper.findAll(".lesson-item")).toHaveLength(3);
			expect(wrapper.text()).not.toContain("Extension Challenge");
			expect(wrapper.text()).not.toContain("Transfer Practice");
			expect(wrapper.text()).not.toContain("Extension Practice");
			expect(wrapper.text()).not.toContain("Pending Demo Media");
		} finally {
			wrapper.unmount();
		}
	});
	it.each(["learner", "instructor"])(
		"offers original Scratch imports with %s role visibility",
		async role => {
			const pinia = createPinia();
			setActivePinia(pinia);
			const app = useAppStore();
			app.setCurrentUser({
				_id: "scratch-original-learner",
				name: "Learner",
				email: "learner@example.invalid",
				age: 14,
				state: "GA",
				courseAccess: ["scratch-level-1"],
				courseProgress: [],
				editUsers: false,
				saveEdit: "Save"
			});
			if (role === "instructor") {
				app.setCurrentTutor({
					_id: "scratch-original-tutor",
					name: "Tutor",
					email: "tutor@example.invalid",
					age: 30,
					state: "GA",
					coursePermissions: ["scratch-level-1"],
					usersOfTutorLength: 0,
					editTutors: false,
					saveEdit: "Save"
				});
				app.setUsers([app.currentUser!]);
				vi.mocked(api.get).mockResolvedValueOnce({
					data: [app.currentUser!]
				});
			}
			window.history.replaceState(
				{},
				"",
				"/courses#scratch-level-1-gs2-event-listeners"
			);
			const wrapper = mount(CourseExplorer, {
				global: { plugins: [pinia] }
			});
			try {
				await flushPromises();
				await vi.waitFor(() =>
					expect(wrapper.find(".lesson-view-toggle").exists()).toBe(
						true
					)
				);
				await wrapper
					.findAll(".lesson-view-toggle button")[0]
					.trigger("click");
				await flushPromises();
				const card = wrapper
					.findAll(".lesson-item")
					.find(item =>
						item
							.find(
								'a.is-project[href="https://scratch.mit.edu/projects/287707460/"]'
							)
							.exists()
					)!;
				expect(card).toBeDefined();
				const bouncy = wrapper
					.findAll(".lesson-item")
					.find(item => item.text().includes("Bouncy Ball Room"))!;
				expect(bouncy.get(".is-playable-solution").text()).toContain(
					"Play publisher demo"
				);
				expect(
					bouncy.find('a[href*="287922077-reference"]').exists()
				).toBe(role === "instructor");
				if (role === "instructor") {
					expect(bouncy.get("a.is-solution").text()).toContain(
						"Publisher original"
					);
				}
				const links = card.findAll("a.is-ide-starter");
				expect(links).toHaveLength(role === "instructor" ? 2 : 1);
				for (const [index, link] of links.entries()) {
					const params = new URL(
						link.attributes("href"),
						"https://example.invalid"
					).searchParams;
					expect(params.get("mode")).toBe("scratch");
					expect(params.get("course")).toBe("scratch-level-1");
					expect(params.get("originalProject")).toBe(
						index === 0 ? "287707460" : "284408078"
					);
					expect(params.get("role")).toBe(
						index === 0 ? "project" : "reference"
					);
					expect(params.get("lesson")).toContain("dragonfly-events");
				}
			} finally {
				wrapper.unmount();
			}
		}
	);

	it("offers each original Bootcamp capstone direction as a distinct IDE import", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);
		useAppStore().setCurrentUser({
			_id: "scratch-bootcamp-learner",
			name: "Learner",
			email: "learner@example.invalid",
			age: 14,
			state: "GA",
			courseAccess: ["scratch-level-1-bootcamp"],
			courseProgress: [],
			editUsers: false,
			saveEdit: "Save"
		});
		window.history.replaceState(
			{},
			"",
			"/courses#scratch-level-1-bootcamp-gs4-master-project"
		);
		const wrapper = mount(CourseExplorer, { global: { plugins: [pinia] } });
		try {
			await flushPromises();
			await vi.waitFor(() =>
				expect(wrapper.find(".lesson-view-toggle").exists()).toBe(true)
			);
			await wrapper
				.findAll(".lesson-view-toggle button")[0]
				.trigger("click");
			await flushPromises();
			const links = wrapper.findAll("a.is-ide-starter");
			expect(links).toHaveLength(3);
			expect(
				links.map(link =>
					new URL(
						link.attributes("href"),
						"https://example.invalid"
					).searchParams.get("originalProject")
				)
			).toEqual(["299272518", "608768681", "608770708"]);
		} finally {
			wrapper.unmount();
		}
	});

	it.each(
		["learner", "instructor"].flatMap(role =>
			[
				"web-development-foundations-wdf0-setup-and-tooling",
				"web-development-foundations-wdf1-positioning-goals-and-suggested-course-family",
				"web-development-foundations-wdf2-stage-1-strengthen-the-existing-javascript-courses",
				"web-development-foundations-wdf3-stage-2-web-development-foundations",
				"web-development-foundations-wdf4-stage-3-front-end-applications",
				"web-development-foundations-wdf5-stage-4-back-end-basics",
				"web-development-foundations-wdf6-stage-5-databases-and-data-models"
			].map(module => ({ role, module }))
		)
	)(
		"opens the web source project from $module with $role role visibility",
		async ({ role, module }) => {
			const notes = module.includes("-wdf6-");
			const contact = module.includes("-wdf5-");
			const notification = module.includes("-wdf4-");
			const edition = module.includes("-wdf3-") ? 2 : 1;
			const source = notes
				? webNotesSource
				: contact
					? webContactSource
					: notification
						? webNotificationSource
						: edition === 2
							? webModuleSource
							: webPortfolioSource;
			const { pack, revision } = source;
			const pinia = createPinia();
			setActivePinia(pinia);
			const app = useAppStore();
			app.setCurrentUser({
				_id: "web-learner",
				name: "Learner",
				email: "learner@example.invalid",
				age: 14,
				state: "GA",
				courseAccess: ["web-development-foundations"],
				courseProgress: [],
				editUsers: false,
				saveEdit: "Save"
			});
			if (role === "instructor") {
				app.setCurrentTutor({
					_id: "web-tutor",
					name: "Tutor",
					email: "tutor@example.invalid",
					age: 30,
					state: "GA",
					coursePermissions: ["web-development-foundations"],
					usersOfTutorLength: 0,
					editTutors: false,
					saveEdit: "Save"
				});
				app.setUsers([app.currentUser!]);
				vi.mocked(api.get).mockResolvedValueOnce({
					data: [app.currentUser!]
				});
			}
			window.history.replaceState({}, "", `/courses#${module}`);
			const wrapper = mount(CourseExplorer, {
				global: { plugins: [pinia] }
			});
			try {
				await flushPromises();
				await vi.waitFor(() =>
					expect(wrapper.find(".lesson-view-toggle").exists()).toBe(
						true
					)
				);
				await wrapper
					.findAll(".lesson-view-toggle button")
					.find(button => button.text() === "Projects")!
					.trigger("click");
				await flushPromises();
				const card = wrapper
					.findAll(".lesson-item")
					.find(row =>
						row
							.find(`a.is-project[href*="/${pack}/starter"]`)
							.exists()
					)!;
				expect(card).toBeDefined();
				const links = card.findAll("a.is-ide-starter");
				expect(links).toHaveLength(role === "instructor" ? 2 : 1);
				for (const [index, link] of links.entries()) {
					const url = new URL(
						link.attributes("href"),
						"https://example.invalid"
					);
					expect(url.searchParams.get("mode")).toBe("web");
					expect(url.searchParams.get("projectKey")).toBe(
						`web-development-foundations:${notes ? "notes-api" : contact ? "contact-api" : notification ? "notification-state" : "portfolio"}:${index === 0 ? "starter" : "reference"}:web-source-v${edition}`
					);
					expect(url.searchParams.get("starterUrl")).toBe(
						`https://github.com/instruction-material/Web-Development-Foundations/tree/${revision}/${pack}/${index === 0 ? "starter" : "solution"}`
					);
				}
			} finally {
				wrapper.unmount();
			}
		}
	);

	it.each(
		["learner", "instructor"].flatMap(role => [
			{
				role,
				pack: "ASM-04-asm0-setup-and-tooling",
				module: "asm0-setup-and-tooling",
				item: "assembly-asm0-setup-and-tooling-curriculum-core-project-assembly",
				revision: "117e34fb8ff90c2046da71090c37e7b45ef20624"
			},
			{
				role,
				pack: "ASM1-Integer-Calculator",
				module: "unit-2-registers-and-data-movement",
				item: "assembly-unit-2-registers-and-data-movement-curriculum-project-integer-calculator-in-assembly",
				revision: "37756ab58d42d47a3ae1449950125f444691273f"
			},
			{
				role,
				pack: "ASM2-Array-Sum-and-Search",
				module: "unit-4-branching-and-loops",
				item: "assembly-unit-4-branching-and-loops-curriculum-project-array-sum-and-search-routines",
				revision: "4e82e4d5f02067a830f92c19e148d0822220ffe9"
			},
			{
				role,
				pack: "ASM3-String-Length-and-Copy",
				module: "unit-7-memory-addressing-and-data-structures",
				item: "assembly-unit-7-memory-addressing-and-data-structures-curriculum-project-string-length-and-copy-routines",
				revision: "3d66cd9cd20139f8176098475193b791edd2bcd8"
			},
			{
				role,
				pack: "ASM4-Call-C-Helper-from-Assembly",
				module: "unit-6-calling-conventions-and-abi",
				item: "assembly-unit-6-calling-conventions-and-abi-curriculum-project-call-a-c-helper-from-assembly",
				revision: "4519a6ecbdb0dc6e932932a8af50a24f2449c8ef"
			},
			{
				role,
				pack: "ASM5-Tiny-Command-Line-Parser",
				module: "unit-8-system-calls-and-runtime-interaction",
				item: "assembly-unit-8-system-calls-and-runtime-interaction-curriculum-project-tiny-command-line-parser",
				revision: "b87661c22a4bc08245cac18a0d6b8d672723eec8"
			},
			{
				role,
				pack: "ASM6-Reverse-Engineering-Toy-Program",
				module: "unit-12-security-and-reliability-visibility",
				item: "assembly-unit-12-security-and-reliability-visibility-curriculum-project-reverse-engineer-a-toy-program-back-into-pseudocode",
				revision: "8856f11c649863d5eee9914658c11cfb801ead4b"
			},
			{
				role,
				pack: "ASM-07-unit-5-the-stack-and-function-calls",
				module: "unit-5-the-stack-and-function-calls",
				item: "assembly-unit-5-the-stack-and-function-calls-curriculum-core-project-the-stack-and-function-calls",
				revision: "005e375894ade846a1077e96d4880faea680aed8"
			},
			{
				role,
				pack: "ASM-08-unit-9-reading-compiler-output",
				module: "unit-9-reading-compiler-output",
				item: "assembly-unit-9-reading-compiler-output-curriculum-core-project-reading-compiler-output",
				revision: "4fabbbe92deb893d14e2572121fc2393ae426c7b"
			},
			{
				role,
				pack: "ASM-09-unit-10-debugging-at-instruction-level",
				module: "unit-10-debugging-at-instruction-level",
				item: "assembly-unit-10-debugging-at-instruction-level-curriculum-core-project-debugging-at-instruction-level",
				revision: "337648e72f375e30b235936f8deb5cd9ac64cfde"
			}
		])
	)(
		"opens the $pack card with separate $role role links",
		async ({ role, pack, module, item, revision }) => {
			const pinia = createPinia();
			setActivePinia(pinia);
			const app = useAppStore();
			app.setCurrentUser({
				_id: "assembly-learner",
				name: "Learner",
				email: "learner@example.invalid",
				age: 14,
				state: "GA",
				courseAccess: ["assembly"],
				courseProgress: [],
				editUsers: false,
				saveEdit: "Save"
			});
			if (role === "instructor") {
				app.setCurrentTutor({
					_id: "assembly-tutor",
					name: "Tutor",
					email: "tutor@example.invalid",
					age: 30,
					state: "GA",
					coursePermissions: ["assembly"],
					usersOfTutorLength: 0,
					editTutors: false,
					saveEdit: "Save"
				});
				app.setUsers([app.currentUser!]);
				vi.mocked(api.get).mockResolvedValueOnce({
					data: [app.currentUser!]
				});
			}
			window.history.replaceState({}, "", `/courses#assembly-${module}`);
			const wrapper = mount(CourseExplorer, {
				global: { plugins: [pinia] }
			});
			try {
				await flushPromises();
				await vi.waitFor(() =>
					expect(wrapper.find(".lesson-view-toggle").exists()).toBe(
						true
					)
				);
				await wrapper
					.findAll(".lesson-view-toggle button")
					.find(b => b.text() === "Projects")!
					.trigger("click");
				await flushPromises();
				const card = wrapper
					.findAll(".lesson-item")
					.find(item =>
						item
							.find(`a.is-project[href*="/${pack}/starter"]`)
							.exists()
					)!;
				expect(card).toBeDefined();
				const links = card.findAll("a.is-ide-starter");
				expect(links).toHaveLength(role === "instructor" ? 2 : 1);
				for (const [index, link] of links.entries()) {
					const url = new URL(
						link.attributes("href"),
						"https://example.invalid"
					);
					expect(url.searchParams.get("mode")).toBe("assembly");
					expect(url.searchParams.get("projectKey")).toBe(
						`assembly:${item}:${index === 0 ? "starter" : "reference"}:native-assembly`
					);
					expect(url.searchParams.get("starterUrl")).toBe(
						`https://github.com/instruction-material/Assembly/tree/${revision}/${pack}/${index === 0 ? "starter" : "solution"}`
					);
				}
			} finally {
				wrapper.unmount();
			}
		}
	);

	beforeEach(() => {
		setActivePinia(createPinia());
		vi.clearAllMocks();
		vi.mocked(api.get).mockReset();
		vi.mocked(api.put).mockReset();
		resetCourseAssetPreviewCache();
		vi.useRealTimers();
		installLocalStorageStub();
		window.localStorage.clear();
		window.history.replaceState({}, "", "/courses");
	});

	afterEach(() => {
		vi.useRealTimers();
		window.localStorage.clear();
		window.history.replaceState({}, "", "/courses");
		vi.unstubAllGlobals();
	});

	it.each(
		physics2Packs.activities.flatMap(activity =>
			["learner", "instructor"].map(role => ({ ...activity, role }))
		)
	)(
		"offers the $pack Python activity with $role source visibility",
		async activity => {
			const pinia = createPinia();
			setActivePinia(pinia);
			const app = useAppStore();
			app.setCurrentUser({
				_id: "physics-learner",
				name: "Learner",
				email: "learner@example.invalid",
				age: 14,
				state: "GA",
				courseAccess: ["physics-level-2"],
				courseProgress: [],
				editUsers: false,
				saveEdit: "Save"
			});
			if (activity.role === "instructor") {
				app.setCurrentTutor({
					_id: "physics-tutor",
					name: "Tutor",
					email: "tutor@example.invalid",
					age: 30,
					state: "GA",
					coursePermissions: ["physics-level-2"],
					usersOfTutorLength: 1,
					editTutors: false,
					saveEdit: "Save"
				});
				app.setUsers([app.currentUser!]);
				vi.mocked(api.get).mockResolvedValueOnce({
					data: [app.currentUser!]
				});
			}
			window.history.replaceState({}, "", `/courses#${activity.module}`);
			const wrapper = mount(CourseExplorer, {
				global: { plugins: [pinia] }
			});
			try {
				await vi.waitFor(() =>
					expect(wrapper.find(".lesson-view-toggle").exists()).toBe(
						true
					)
				);
				await wrapper
					.findAll(".lesson-view-toggle button")[0]
					.trigger("click");
				await flushPromises();
				const card = wrapper.find(
					`#${activity.module}-${activity.item}`
				);
				expect(card.exists()).toBe(true);
				const links = card.findAll("a.is-ide-starter");
				expect(links).toHaveLength(
					activity.role === "instructor" ? 2 : 1
				);
				for (const [index, link] of links.entries()) {
					const role = index === 0 ? "starter" : "reference";
					const url = new URL(
						link.attributes("href"),
						"https://example.invalid"
					);
					expect(url.pathname).toBe("/ide");
					expect(url.searchParams.get("mode")).toBe("python");
					expect(url.searchParams.get("course")).toBe(
						"physics-level-2"
					);
					expect(url.searchParams.get("projectKey")).toBe(
						`physics-level-2:${activity.item}:${role}`
					);
					expect(url.searchParams.get("starterUrl")).toBe(
						`https://github.com/anderson-webops/classes.jacobdanderson.net/tree/${physics2Packs.revision}/${physics2Packs.sourceRoot}/${activity.pack}/${role}`
					);
				}
				expect(
					card.findAll('a[href*="physics-level-2-materials-pack.md"]')
						.length
				).toBeGreaterThan(0);
			} finally {
				wrapper.unmount();
			}
		}
	);

	it.each([
		...c17VerifiedPacks.flatMap(({ pack, revision }, index) =>
			["learner", "instructor"].map(role => ({
				pack,
				revision,
				role,
				lessonID: "",
				maintainedItemID: "",
				module: [
					"cse0-setup-and-tooling",
					"unit-1-why-c-for-systems-work",
					"unit-8-function-pointers-and-dispatch",
					"unit-10-engineering-math-in-code",
					"unit-11-systems-tooling",
					"unit-2-binary-hex-and-number-representation",
					"unit-3-bitwise-operations",
					"unit-3-bitwise-operations",
					"unit-4-memory-and-layout",
					"unit-5-strings-and-byte-buffers",
					"unit-6-files-streams-and-parsing",
					"unit-7-dynamic-memory-and-lifetime",
					"unit-6-files-streams-and-parsing",
					"unit-12-capstone-engineering-utility",
					"optional-systems-build-and-transfer-archive",
					"optional-systems-build-and-transfer-archive",
					"optional-systems-build-and-transfer-archive",
					"optional-systems-build-and-transfer-archive"
				][index]!,
				projectPrefix:
					index >= 14
						? "supplemental-core-project"
						: index === 7 || index === 12
							? "supplemental-project"
							: index >= 5
								? "curriculum-project"
								: "curriculum-core-project",
				project: [
					"c-systems-engineering",
					"why-c-for-systems-work",
					"function-pointers-and-dispatch",
					"engineering-math-in-code",
					"systems-tooling",
					"hex-and-binary-inspector",
					"bitflag-configuration-parser",
					"xor-encoder-decoder",
					"memory-visualizer-for-arrays-and-structs",
					"byte-buffer-workbench",
					"packet-serializer-deserializer",
					"dynamic-ring-buffer",
					"fixed-size-log-file-reader",
					"capstone-telemetry-transform-cli",
					"byte-inspector-studio",
					"memory-layout-studio",
					"binary-parser-studio",
					"capstone-utility-studio"
				][index]!
			}))
		),
		...[...c17StudioContinuations, ...c17UnitContinuations].flatMap(
			lesson =>
				["learner", "instructor"].map(role => ({
					pack: lesson.pack,
					revision: c17VerifiedPacks.find(
						definition => definition.pack === lesson.pack
					)!.revision,
					role,
					module: lesson.id
						.split("-supplemental-")[0]
						.replace("c-systems-engineering-", ""),
					projectPrefix: "",
					project: "",
					lessonID: lesson.id,
					maintainedItemID: lesson.baseLessonID
				}))
		)
	])(
		"opens the confirmed $pack role from the $role course card",
		async ({
			pack,
			revision,
			role,
			module,
			project,
			projectPrefix,
			lessonID,
			maintainedItemID
		}) => {
			const pinia = createPinia();
			setActivePinia(pinia);
			const appStore = useAppStore();
			appStore.setCurrentUser({
				_id: "c17-learner",
				name: "Learner",
				email: "learner@example.invalid",
				age: 14,
				state: "GA",
				courseAccess: ["c-systems-engineering"],
				courseProgress: [],
				editUsers: false,
				saveEdit: "Save"
			});
			if (role === "instructor") {
				appStore.setCurrentTutor({
					_id: "c17-tutor",
					name: "Tutor",
					email: "tutor@example.invalid",
					age: 30,
					state: "GA",
					coursePermissions: ["c-systems-engineering"],
					usersOfTutorLength: 0,
					editTutors: false,
					saveEdit: "Save"
				});
			}
			if (role === "instructor") {
				appStore.setUsers([appStore.currentUser!]);
				vi.mocked(api.get).mockResolvedValueOnce({
					data: [appStore.currentUser!]
				});
			}
			window.history.replaceState(
				{},
				"",
				`/courses#c-systems-engineering-${module}`
			);
			const wrapper = mount(CourseExplorer, {
				global: { plugins: [pinia] }
			});
			try {
				await flushPromises();
				await vi.waitFor(() =>
					expect(wrapper.find(".lesson-view-toggle").exists()).toBe(
						true
					)
				);
				await wrapper
					.findAll(".lesson-view-toggle button")
					.find(
						button =>
							button.text() ===
							(lessonID ||
							pack === "CSE1-Hex-and-Binary-Inspector" ||
							pack === "CSE3-XOR-Encoder-Decoder" ||
							pack === "CSE8-Fixed-Size-Log-File-Reader" ||
							module ===
								"optional-systems-build-and-transfer-archive"
								? "Supplemental Projects"
								: "Projects")
					)!
					.trigger("click");
				await flushPromises();
				const card = wrapper
					.findAll(".lesson-item")
					.find(item =>
						lessonID
							? item.attributes("id") ===
								`c-systems-engineering-${module}-${lessonID}`
							: item
									.find(
										`a.is-project[href*="/${pack}/starter"]`
									)
									.exists()
					);
				expect(card).toBeDefined();
				const links = card!.findAll("a.is-ide-starter");
				expect(links).toHaveLength(role === "instructor" ? 2 : 1);
				for (const [index, link] of links.entries()) {
					const url = new URL(
						link.attributes("href"),
						"https://example.invalid"
					);
					expect(url.pathname).toBe("/ide");
					expect(url.searchParams.get("mode")).toBe("c");
					expect(url.searchParams.get("projectKey")).toBe(
						`c-systems-engineering:${maintainedItemID || `c-systems-engineering-${module}-${projectPrefix}-${project}`}:${index === 0 ? "starter" : "reference"}:native-c17`
					);
					if (lessonID) {
						expect(url.searchParams.get("lesson")).toBe(
							`c-systems-engineering-${module}-${lessonID}`
						);
					}
					expect(url.searchParams.get("starterUrl")).toBe(
						`https://github.com/instruction-material/C-Systems-Engineering/tree/${revision}/${pack}/${index === 0 ? "starter" : "solution"}`
					);
				}
			} finally {
				wrapper.unmount();
			}
		}
	);

	it("labels the Gifts changed-preference learner source as a starter", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);
		useAppStore().setCurrentUser({
			_id: "synthetic-learner",
			name: "Example learner",
			email: "learner@example.invalid",
			age: 14,
			state: "GA",
			courseAccess: ["usaco-silver"],
			courseProgress: [],
			editUsers: false,
			saveEdit: "Save"
		});
		window.history.replaceState(
			{},
			"",
			"/courses#usaco-silver-unit-6-protected-silver-sets-postmortems-and-gold-readiness"
		);
		const wrapper = mount(CourseExplorer, { global: { plugins: [pinia] } });
		try {
			await flushPromises();
			await vi.waitFor(() =>
				expect(wrapper.find(".lesson-view-toggle").exists()).toBe(true)
			);
			await wrapper
				.findAll(".lesson-view-toggle button")[1]
				.trigger("click");
			await flushPromises();
			const card = wrapper
				.findAll(".lesson-item")
				.find(item => item.text().includes("Changed-Preference Retry"));
			expect(card).toBeDefined();
			expect(card!.get("a.resource-link.is-project").text()).toMatch(
				/^Starter project\s/
			);
			expect(
				card!.get("a.resource-link.is-project").attributes("href")
			).toMatch(/US38-Redistributing-Gifts\/starter$/);
			expect(card!.find("a.is-ide-starter").exists()).toBe(true);
		} finally {
			wrapper.unmount();
		}
	});

	it.each([
		{
			courseId: "algebra-2a",
			moduleId: "algebra-2a-ala1-complex-numbers",
			text: "principal complex square root"
		},
		{
			courseId: "algebra-2b",
			moduleId: "algebra-2b-alb7-data-and-statistics",
			text: "Pearson correlation is r="
		}
	])(
		"opens $courseId explanations in Learn and retains review assignments in Projects",
		async ({ courseId, moduleId, text }) => {
			const pinia = createPinia();
			setActivePinia(pinia);
			useAppStore().setCurrentUser({
				_id: "algebra-reader",
				name: "Learner",
				email: "learner@example.invalid",
				age: 16,
				state: "GA",
				courseAccess: [courseId],
				editUsers: false,
				saveEdit: "Save"
			});
			window.history.replaceState({}, "", `/courses#${moduleId}`);
			const wrapper = mount(CourseExplorer, {
				global: { plugins: [pinia] }
			});
			try {
				await flushPromises();
				await vi.waitFor(() => expect(wrapper.text()).toContain(text));
				const activeView = () =>
					wrapper
						.findAll(".lesson-view-toggle button")
						.find(
							button =>
								button.attributes("aria-pressed") === "true"
						)!
						.text();
				expect(activeView()).toBe("Learn");
				expect(wrapper.get(".lesson-list").text()).toContain(text);
				expect(wrapper.find(".learning-card").exists()).toBe(false);
				await wrapper
					.findAll(".lesson-view-toggle button")[1]
					.trigger("click");
				await flushPromises();
				expect(activeView()).toBe("Supplemental Projects");
				await vi.waitFor(() =>
					expect(wrapper.text()).toContain(
						"Create an error-analysis or modeling task"
					)
				);
				await wrapper.get(".outline-toggle").trigger("click");
				await wrapper
					.findAll(".outline-button")
					.find(button => button.text().includes("Check-In #1"))!
					.trigger("click");
				await flushPromises();
				expect(activeView()).toBe("Projects");
				await vi.waitFor(() =>
					expect(wrapper.text()).toContain(
						"Check answers and reasoning"
					)
				);
				expect(wrapper.text()).not.toContain("Answer-key highlights");
			} finally {
				wrapper.unmount();
			}
		}
	);
	it("shows completed lessons without aggregate statistics or project shortcuts", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const assignedCourse = coursesStore.courses[0];
		const course = await coursesStore.loadCourseById(assignedCourse.id);
		const firstModule = course?.modules[0];
		const firstItem = firstModule?.curriculum[0];

		appStore.setCurrentUser({
			_id: "user-1",
			name: "Student",
			email: "student@example.com",
			age: 12,
			state: "GA",
			courseAccess: [assignedCourse.id],
			courseProgress:
				firstModule && firstItem
					? [
							{
								courseId: assignedCourse.id,
								completedModuleIds: [firstModule.id],
								completedItemIds: [firstItem.id]
							}
						]
					: [],
			editUsers: false,
			saveEdit: "Save"
		});

		const wrapper = mount(CourseExplorer, {
			global: {
				plugins: [pinia]
			}
		});
		await flushPromises();

		await vi.waitFor(() => {
			expect(wrapper.find(".course-hero").exists()).toBe(false);
		});
		expect(wrapper.text()).toContain(assignedCourse.name);
		expect(wrapper.text()).toContain("Projects");
		expect(wrapper.text()).toContain("Supplemental Projects");
		expect(wrapper.text()).toContain("Learn");
		expect(wrapper.find(".course-stats").exists()).toBe(false);
		expect(wrapper.text()).toContain("Complete");
		expect(wrapper.text()).not.toContain("core items");
		expect(wrapper.text()).not.toContain("Jump to a project");
	});

	it("keeps the lesson open while secondary navigation is closed, and returns focus after choosing a lesson", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);
		const courses = useCoursesStore();
		const course = await courses.loadCourseById("scratch-level-1");
		if (!course || course.modules.length < 2)
			throw new Error("Expected lesson fixtures");
		useAppStore().setCurrentUser({
			_id: "synthetic-learner",
			name: "Example learner",
			email: "learner@example.invalid",
			age: 14,
			state: "GA",
			courseAccess: [course.id],
			editUsers: false,
			saveEdit: "Save"
		});
		const wrapper = mount(CourseExplorer, {
			attachTo: document.body,
			global: { plugins: [pinia] }
		});
		try {
			await flushPromises();
			await vi.waitFor(() =>
				expect(wrapper.find(".lesson-card").exists()).toBe(true)
			);
			expect(wrapper.find(".course-summary").exists()).toBe(false);
			expect(wrapper.find(".course-toolbar-disclosure").exists()).toBe(
				false
			);
			expect(wrapper.find("#course-search").exists()).toBe(true);
			expect(wrapper.find(".reader-link-groups").exists()).toBe(false);
			const toggle = wrapper.get(".outline-toggle");
			expect(toggle.attributes("aria-expanded")).toBe("false");
			await wrapper.get("#course-search").setValue("loops");
			expect(toggle.attributes("aria-expanded")).toBe("true");
			await wrapper.get("#course-search").setValue("");
			await toggle.trigger("click");
			await toggle.trigger("click");
			expect(toggle.attributes("aria-expanded")).toBe("true");
			await wrapper.findAll(".outline-button")[1].trigger("click");
			expect(toggle.attributes("aria-expanded")).toBe("false");
			expect(wrapper.get(".reader-header h3").text()).toBe(
				course.modules[1].title
			);
			expect(document.activeElement).toBe(
				wrapper.get("#course-reader-panel").element
			);
		} finally {
			wrapper.unmount();
		}
	});

	it("limits a course-code learner to the course granted by that code", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const assignedCourse = coursesStore.courses.find(
			course => course.id === "python-level-1"
		);
		const otherCourse = coursesStore.courses.find(
			course => course.id !== assignedCourse?.id
		);
		if (!assignedCourse || !otherCourse) {
			throw new Error("Expected at least two course catalog entries.");
		}
		vi.spyOn(coursesStore, "loadCourseById").mockResolvedValue({
			id: assignedCourse.id,
			name: assignedCourse.name,
			modules: [
				{
					curriculum: [],
					id: "python-module-1",
					supplementalProjects: [],
					title: "Python Turtle"
				}
			]
		});
		appStore.setCurrentCourseLearner({
			_id: "course-learner-1",
			username: "Student One",
			courseID: assignedCourse.id,
			courseAccess: [assignedCourse.id],
			courseStatus: { [assignedCourse.id]: "current" },
			role: "course-code",
			createdAt: "2026-07-25T12:00:00.000Z",
			lastSeenAt: "2026-07-25T12:00:00.000Z"
		});

		const wrapper = mount(CourseExplorer, {
			global: { plugins: [pinia] }
		});
		await flushPromises();

		await vi.waitFor(() => {
			expect(wrapper.text()).toContain(assignedCourse.name);
		});
		expect(wrapper.text()).not.toContain(otherCourse.name);
		expect(wrapper.text()).not.toContain("Mark module complete");
	});

	it("shows listed catalog courses publicly without learner data, tracking or solutions", async () => {
		const wrapper = mount(CourseExplorer, {
			props: { publicCatalog: true, browseAll: true }
		});
		try {
			await flushPromises();
			expect(wrapper.findAll("#course-select option")).toHaveLength(
				listedCourseCatalog.length
			);
			expect(wrapper.find("#learner-select").exists()).toBe(false);
			expect(wrapper.find(".progress-toggle").exists()).toBe(false);
			expect(wrapper.find(".solution-preview-button").exists()).toBe(
				false
			);
			expect(api.get).not.toHaveBeenCalled();
			expect(api.put).not.toHaveBeenCalled();
		} finally {
			wrapper.unmount();
		}
	});

	it("preserves staff tracking for assigned courses but never grants it to other catalog courses", async () => {
		vi.useFakeTimers();
		const app = useAppStore();
		const courses = useCoursesStore();
		const [assigned, other] = courses.courses;
		vi.spyOn(courses, "loadCourseById").mockImplementation(async id => ({
			id,
			name: id,
			modules: [
				{
					id: "module-1",
					title: "Synthetic module",
					curriculum: [
						{
							id: "item-1",
							title: "Synthetic lesson",
							content: "Fixture"
						}
					],
					supplementalProjects: []
				}
			]
		}));
		app.setCurrentTutor({
			_id: "synthetic-tutor",
			name: "Tutor",
			email: "tutor@example.invalid",
			age: 30,
			state: "GA",
			usersOfTutorLength: 1,
			coursePermissions: [assigned.id],
			editTutors: false,
			saveEdit: "Save"
		});
		vi.mocked(api.get).mockResolvedValueOnce({
			data: [
				{
					_id: "synthetic-learner",
					name: "Learner",
					email: "learner@example.invalid",
					age: 14,
					state: "GA",
					courseAccess: [assigned.id],
					courseProgress: [],
					editUsers: false,
					saveEdit: "Save"
				}
			]
		});
		vi.mocked(api.put).mockResolvedValueOnce({ data: {} });
		const wrapper = mount(CourseExplorer, { props: { browseAll: true } });
		try {
			await flushPromises();
			expect(wrapper.findAll("#course-select option")).toHaveLength(
				listedCourseCatalog.length
			);
			expect(wrapper.get("#learner-select").element).toBeTruthy();
			await wrapper
				.get(".progress-toggle.is-module input")
				.setValue(true);
			await vi.advanceTimersByTimeAsync(701);
			await flushPromises();
			expect(api.put).toHaveBeenCalledWith(
				"/users/synthetic-learner/course-progress",
				{
					courseId: assigned.id,
					completedModuleIds: ["module-1"],
					completedItemIds: []
				}
			);
			await wrapper.get("#course-select").setValue(other.id);
			await flushPromises();
			expect(wrapper.findAll(".progress-toggle")).toHaveLength(0);
			expect(api.put).toHaveBeenCalledTimes(1);
		} finally {
			wrapper.unmount();
		}
	});

	it("links Python-family courses to the integrated Code IDE", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const pythonCourse = coursesStore.courses.find(
			course => course.id === "python-level-1"
		);

		if (!pythonCourse) throw new Error("Expected Python Level 1 course.");

		vi.spyOn(coursesStore, "loadCourseById").mockResolvedValue({
			id: pythonCourse.id,
			name: pythonCourse.name,
			modules: [
				{
					curriculum: [
						{
							content: "Use Turtle to draw with coordinates.",
							id: "python-turtle-lesson",
							title: "Turtle Coordinates"
						}
					],
					id: "python-module-1",
					supplementalProjects: [],
					title: "Python Turtle"
				}
			]
		});

		appStore.setCurrentUser({
			_id: "user-1",
			name: "Student",
			email: "student@example.com",
			age: 12,
			state: "GA",
			courseAccess: [pythonCourse.id],
			courseProgress: [],
			editUsers: false,
			saveEdit: "Save"
		});

		const wrapper = mount(CourseExplorer, {
			global: {
				plugins: [pinia]
			}
		});
		await flushPromises();

		await vi.waitFor(() => {
			expect(wrapper.text()).toContain("Open workspace");
		});

		const link = wrapper
			.findAll("a")
			.find(candidate => candidate.text() === "Open workspace");
		expect(link?.exists()).toBe(true);
		const href = link?.attributes("href") ?? "";
		const query = new URLSearchParams(href.split("?")[1] ?? "");
		expect(href.startsWith("/ide?")).toBe(true);
		expect(query.get("course")).toBe("python-level-1");
		expect(query.get("mode")).toBe("turtle");
	});

	it.each([
		{
			courseId: "python-level-3",
			folder: "AM6-Big-O-Analysis/starter",
			repo: "Python-Level-3",
			mode: null
		},
		{
			courseId: "python-level-3",
			folder: "AM6-Function-Analysis/starter",
			repo: "Python-Level-3",
			mode: "python"
		},
		{
			courseId: "python-level-1",
			folder: "Turtle-Coordinates/starter",
			repo: "Python-Level-1",
			mode: "turtle"
		},
		{
			courseId: "python-to-java-and-cpp-bridge",
			folder: "PTJ5-Python-to-Java-Quiz-Game/starter",
			repo: "Python-to-Java-and-CPP-Bridge",
			mode: "java"
		},
		{
			courseId: "python-to-java-and-cpp-bridge",
			folder: "PTJ6-Python-to-CPP-Console-Port/starter",
			repo: "Python-to-Java-and-CPP-Bridge",
			mode: "cpp"
		}
	])(
		"offers an appropriate starter workflow for $folder",
		async ({ courseId, folder, repo, mode }) => {
			const pinia = createPinia();
			setActivePinia(pinia);

			const appStore = useAppStore();
			const coursesStore = useCoursesStore();
			const pythonCourse = coursesStore.courses.find(
				course => course.id === courseId
			);

			if (!pythonCourse)
				throw new Error("Expected Python Level 1 course.");

			vi.spyOn(coursesStore, "loadCourseById").mockResolvedValue({
				id: pythonCourse.id,
				name: pythonCourse.name,
				modules: [
					{
						curriculum: [
							{
								content: "Use the starter project.",
								id: "turtle-coordinates",
								projectLink: `https://github.com/instruction-material/${repo}/tree/main/${folder}`,
								title: "Turtle Coordinates"
							}
						],
						id: "python-module-1",
						supplementalProjects: [],
						title: "Python Turtle"
					}
				]
			});

			appStore.setCurrentUser({
				_id: "user-1",
				name: "Student",
				email: "student@example.com",
				age: 12,
				state: "GA",
				courseAccess: [pythonCourse.id],
				courseProgress: [],
				editUsers: false,
				saveEdit: "Save"
			});

			const wrapper = mount(CourseExplorer, {
				global: {
					plugins: [pinia]
				}
			});
			await flushPromises();

			await vi.waitFor(() => {
				expect(wrapper.text()).toContain(pythonCourse.name);
			});
			if (!mode) {
				expect(wrapper.text()).not.toContain("Start in IDE");
				if (folder === "AM6-Big-O-Analysis/starter") {
					expect(wrapper.text()).toContain("Worksheet");
					expect(
						wrapper.findComponent({ name: "CodePreview" }).exists()
					).toBe(false);
				}
				expect(
					wrapper
						.find(
							`a[href="https://github.com/instruction-material/${repo}/tree/main/${folder}"]`
						)
						.exists()
				).toBe(true);
				wrapper.unmount();
				return;
			}

			const link = wrapper
				.findAll("a")
				.find(candidate => candidate.text().includes("Start in IDE"));
			expect(link?.exists()).toBe(true);
			const href = link?.attributes("href") ?? "";
			const query = new URLSearchParams(href.split("?")[1] ?? "");
			expect(href.startsWith("/ide?")).toBe(true);
			expect(query.get("course")).toBe(courseId);
			expect(query.get("mode")).toBe(mode);
			expect(query.get("projectKey")).toBe(
				`${courseId}:turtle-coordinates:starter`
			);
			expect(query.get("starterUrl")).toBe(
				`https://github.com/instruction-material/${repo}/tree/main/${folder}`
			);
			expect(query.get("starterTitle")).toBe("Turtle Coordinates");
			expect(query.get("starterLabel")).toBe("Starter project");
			wrapper.unmount();
		}
	);

	it("opens the same saved C++ studio through the normal button and continuation", async () => {
		const id = "data-structures-and-algorithms-in-cpp";
		const pinia = createPinia();
		setActivePinia(pinia);
		const app = useAppStore();
		const courses = useCoursesStore();
		app.setCurrentUser({
			_id: "studio-student",
			name: "Student",
			email: "student@example.invalid",
			age: 14,
			state: "GA",
			courseAccess: [id],
			courseProgress: [],
			editUsers: false,
			saveEdit: "Save"
		});
		const course = (await courses.loadCourseById(id))!;
		const archive = course.modules.find(
			module => module.kind === "appendix"
		)!;
		vi.spyOn(courses, "loadCourseById").mockResolvedValue({
			...course,
			modules: [archive]
		});
		const wrapper = mount(CourseExplorer, { global: { plugins: [pinia] } });
		try {
			await flushPromises();
			const projectView = wrapper
				.findAll(".lesson-view-toggle button")
				.find(button => button.text() === "Supplemental Projects");
			await projectView?.trigger("click");
			const start = wrapper
				.findAll(".is-ide-starter")
				.find(link =>
					link.attributes("href")?.includes("cpp-algorithm-lab-11")
				);
			expect(start?.text()).toContain("Start in IDE");
			const key = `${id}:optional-studio-11:current-v1`;
			const open = new URL(
				start!.attributes("href")!,
				"https://classes.example"
			).searchParams;
			expect(open.get("projectKey")).toBe(key);
			expect(open.get("starterUrl")).toContain(
				"DSA-01-cpp-algorithm-lab-11/starter"
			);
			await vi.waitFor(() => {
				const continuation = wrapper
					.findAll(".item-content-markdown a")
					.find(link => {
						const href = link.attributes("href");
						return (
							link
								.text()
								.includes("Continue this studio project") &&
							href &&
							new URL(
								href,
								"https://classes.example"
							).searchParams.get("projectKey") === key
						);
					});
				expect(continuation?.attributes("href")).toBeTruthy();
				expect(
					new URL(
						continuation!.attributes("href")!,
						"https://classes.example"
					).searchParams.has("starterUrl")
				).toBe(false);
			});
		} finally {
			wrapper.unmount();
		}
	});

	it("marks PyGame course-level IDE links as course starters", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const pygamesCourse = coursesStore.courses.find(
			course => course.id === "pygames"
		);

		if (!pygamesCourse) throw new Error("Expected PyGames course.");

		vi.spyOn(coursesStore, "loadCourseById").mockResolvedValue({
			id: pygamesCourse.id,
			name: pygamesCourse.name,
			modules: [
				{
					curriculum: [
						{
							content: "Create a PyGame Zero window.",
							id: "pgzero-window",
							title: "Window setup"
						}
					],
					id: "pygames-module-1",
					supplementalProjects: [],
					title: "PyGame Zero"
				}
			]
		});

		appStore.setCurrentUser({
			_id: "user-1",
			name: "Student",
			email: "student@example.com",
			age: 12,
			state: "GA",
			courseAccess: [pygamesCourse.id],
			courseProgress: [],
			editUsers: false,
			saveEdit: "Save"
		});

		const wrapper = mount(CourseExplorer, {
			global: {
				plugins: [pinia]
			}
		});
		await flushPromises();

		await vi.waitFor(() => {
			expect(wrapper.text()).toContain("Open workspace");
		});

		const link = wrapper
			.findAll("a")
			.find(candidate => candidate.text() === "Open workspace");
		expect(link?.exists()).toBe(true);
		const href = link?.attributes("href") ?? "";
		const query = new URLSearchParams(href.split("?")[1] ?? "");
		expect(query.get("course")).toBe("pygames");
		expect(query.get("mode")).toBe("pgzero");
		expect(query.get("starter")).toBe("course");
		expect(query.get("projectKey")).toBe("pygames:course");
		expect(query.get("starterTitle")).toBe("PyGames Starter");
		expect(query.get("starterLabel")).toBe("Course starter");
	});

	it("offers configured worked-lesson imports while leaving other references separate", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);
		const courses = useCoursesStore();
		vi.mocked(api.get).mockResolvedValueOnce({
			data: {
				projects: [
					{
						courseProjectKey:
							"cpp-level-2:cppm2-array-basics-reference:starter"
					}
				],
				nextOffset: null
			}
		});
		const folders = [
			"CPPM2-Array-Basics-Reference",
			"CPPM2-Pointer-Arithmetic-Reference",
			"CPPM3-Two-Dimensional-Arrays-Reference"
		];
		vi.spyOn(courses, "loadCourseById").mockResolvedValue({
			id: "cpp-level-2",
			name: "C++ Level 2",
			modules: [
				{
					id: "arrays",
					title: "Arrays",
					supplementalProjects: [],
					curriculum: folders.map((folder, index) => ({
						id: folder.toLowerCase(),
						title: folder,
						content: "Predict the trace before running.",
						projectLink: `https://github.com/instruction-material/CPP-Level-2/tree/main/${folder}`,
						ideImport: index < 2
					}))
				}
			]
		});
		useAppStore().setCurrentUser({
			_id: "learner",
			name: "Learner",
			email: "learner@example.invalid",
			age: 14,
			state: "GA",
			courseAccess: ["cpp-level-2"],
			editUsers: false,
			saveEdit: "Save"
		});
		const wrapper = mount(CourseExplorer, { global: { plugins: [pinia] } });
		try {
			await flushPromises();
			await vi.waitFor(() =>
				expect(wrapper.findAll(".is-ide-starter")).toHaveLength(2)
			);
			for (const [index, item] of wrapper
				.findAll(".lesson-item")
				.entries()) {
				const link = item.find(".is-ide-starter");
				if (index === 2) {
					expect(link.exists()).toBe(false);
					continue;
				}
				const query = new URL(
					link.attributes("href"),
					"https://classes.local"
				).searchParams;
				expect(query.get("mode")).toBe("cpp");
				expect(query.get("projectKey")).toBe(
					`cpp-level-2:${folders[index].toLowerCase()}:starter`
				);
				expect(query.get("starterUrl")).toBe(
					`https://github.com/instruction-material/CPP-Level-2/tree/main/${folders[index]}`
				);
			}
			await vi.waitFor(() =>
				expect(wrapper.findAll(".is-ide-starter")[0].text()).toContain(
					"Resume project"
				)
			);
			expect(wrapper.findAll(".is-ide-starter")[1].text()).toContain(
				"Start in IDE"
			);
			expect(api.get).toHaveBeenCalledExactlyOnceWith(
				"/users/loggedin/python-projects",
				expect.objectContaining({
					headers: { "X-Code-IDE-Owner": "learner" }
				})
			);
		} finally {
			wrapper.unmount();
		}
	});
	it("keeps learner and staff-reference imports distinct without a project opt-in", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);
		const courses = useCoursesStore();
		const base =
			"https://github.com/instruction-material/CPP-Level-2/tree/main/";
		vi.spyOn(courses, "loadCourseById").mockResolvedValue({
			id: "cpp-level-2",
			name: "C++ Level 2",
			modules: [
				{
					id: "dynamic",
					title: "Dynamic Memory",
					supplementalProjects: [],
					curriculum: [
						{
							id: "grocery",
							title: "Grocery List",
							content:
								"Attempt first, then compare with the reference.",
							projectLink: `${base}CPPM4-Grocery-List-Starter`,
							solutionLink: `${base}CPPM4-Grocery-List`,
							ideImport: false
						}
					]
				}
			]
		});
		const app = useAppStore();
		app.setCurrentUser({
			_id: "learner",
			name: "Learner",
			email: "learner@example.invalid",
			age: 14,
			state: "GA",
			courseAccess: ["cpp-level-2"],
			editUsers: false,
			saveEdit: "Save"
		});
		const wrapper = mount(CourseExplorer, { global: { plugins: [pinia] } });
		try {
			await flushPromises();
			await vi.waitFor(() =>
				expect(wrapper.findAll(".is-ide-starter")).toHaveLength(1)
			);
			expect(wrapper.text()).not.toContain("Open reference in IDE");
			app.setCurrentUser(null);
			vi.mocked(api.get).mockResolvedValueOnce({
				data: [
					{
						_id: "learner",
						name: "Learner",
						email: "learner@example.invalid",
						age: 14,
						state: "GA",
						courseAccess: ["cpp-level-2"],
						courseProgress: [],
						editUsers: false,
						saveEdit: "Save"
					}
				]
			});
			app.setCurrentTutor({
				_id: "tutor",
				name: "Tutor",
				email: "tutor@example.invalid",
				age: 30,
				state: "GA",
				usersOfTutorLength: 0,
				coursePermissions: ["cpp-level-2"],
				editTutors: false,
				saveEdit: "Save"
			});
			await flushPromises();
			await vi.waitFor(() =>
				expect(wrapper.findAll(".is-ide-starter")).toHaveLength(2)
			);
			const links = wrapper.findAll(".is-ide-starter");
			for (const [index, link] of links.entries()) {
				const params = new URL(
					link.attributes("href"),
					"https://classes.local"
				).searchParams;
				expect(params.get("mode")).toBe("cpp");
				expect(params.get("projectKey")).toBe(
					`cpp-level-2:grocery:${index ? "reference" : "starter"}`
				);
				expect(params.get("starterUrl")).toBe(
					`${base}CPPM4-Grocery-List${index ? "" : "-Starter"}`
				);
			}
			expect(links[1].text()).toContain("Open reference in IDE");
		} finally {
			wrapper.unmount();
		}
	});

	it("keeps reference appendices separate from core lessons without counters", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const assignedCourse = coursesStore.courses[0];

		vi.spyOn(coursesStore, "loadCourseById").mockResolvedValue({
			id: assignedCourse.id,
			name: assignedCourse.name,
			modules: [
				{
					curriculum: [
						{
							content: "Core lesson content.",
							id: "lesson-1",
							title: "Core Lesson"
						}
					],
					id: "module-1",
					supplementalProjects: [],
					title: "Core Module"
				},
				{
					curriculum: [
						{
							content: "Reference material.",
							id: "appendix-item",
							title: "Reference Item"
						}
					],
					id: "appendix-1",
					kind: "appendix",
					supplementalProjects: [],
					title: "Reference Appendix"
				}
			]
		});

		appStore.setCurrentUser({
			_id: "user-1",
			name: "Student",
			email: "student@example.com",
			age: 12,
			state: "GA",
			courseAccess: [assignedCourse.id],
			courseProgress: [],
			editUsers: false,
			saveEdit: "Save"
		});

		const wrapper = mount(CourseExplorer, {
			global: {
				plugins: [pinia]
			}
		});
		await flushPromises();

		await vi.waitFor(() => {
			expect(wrapper.text()).toContain("Reference Appendix");
		});

		expect(wrapper.get(".outline-header").text()).toBe("Lessons");
		expect(wrapper.text()).toContain("References");
		expect(
			wrapper
				.find('[aria-label="Show appendix 1: Reference Appendix"]')
				.exists()
		).toBe(true);
	});

	it("keeps key blocks with assignments when no learning material exists", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const assignedCourse = coursesStore.courses[0];

		vi.spyOn(coursesStore, "loadCourseById").mockResolvedValue({
			id: assignedCourse.id,
			name: assignedCourse.name,
			modules: [
				{
					curriculum: [
						{
							content: "Build the required interaction.",
							id: "core-build",
							learningPath: "core",
							title: "Required Interaction"
						}
					],
					id: "module-1",
					supplementalProjects: [],
					title: "Core Module"
				},
				{
					curriculum: [
						{
							content: "Translate one block script.",
							id: "transition-core",
							learningPath: "core",
							title: "Translation Build"
						}
					],
					estimatedTime: "1 optional session",
					id: "transition-1",
					keyBlocks: ["repeat → loop", "if → condition"],
					kind: "transition",
					supplementalProjects: [
						{
							content: "Translate another script.",
							id: "transition-choice",
							learningPath: "choice",
							title: "Choose a Translation"
						},
						{
							content: "Explain a complete project.",
							id: "transition-challenge",
							learningPath: "challenge",
							title: "Portfolio Challenge"
						}
					],
					title: "Scratch-to-Python Bridge"
				}
			]
		});

		appStore.setCurrentUser({
			_id: "user-1",
			name: "Student",
			email: "student@example.com",
			age: 12,
			state: "GA",
			courseAccess: [assignedCourse.id],
			courseProgress: [],
			editUsers: false,
			saveEdit: "Save"
		});

		const wrapper = mount(CourseExplorer, {
			global: {
				plugins: [pinia]
			}
		});
		await flushPromises();

		await vi.waitFor(() => {
			expect(wrapper.text()).toContain("Scratch-to-Python Bridge");
		});
		expect(wrapper.text()).toContain("Next Steps");

		await wrapper
			.get('[aria-label="Show next step 1: Scratch-to-Python Bridge"]')
			.trigger("click");
		await flushPromises();

		expect(wrapper.text()).not.toContain("Estimated pace");
		expect(wrapper.text()).not.toContain("1 optional session");
		expect(wrapper.text()).not.toContain("Lesson guide");
		expect(wrapper.text()).toContain("repeat → loop");
		expect(wrapper.findAll(".lesson-card")).toHaveLength(1);
		expect(wrapper.text()).toContain("Translation Build");
		expect(wrapper.text()).not.toContain("Choose a Translation");
		expect(wrapper.text()).toContain("Supplemental Projects");
		await wrapper
			.get('.lesson-view-toggle button[aria-pressed="false"]')
			.trigger("click");
		expect(wrapper.findAll(".lesson-card")).toHaveLength(2);
		expect(wrapper.text()).toContain("Choose a Translation");
		expect(wrapper.text()).not.toContain("Translation Build");
		expect(
			wrapper
				.findAll(".lesson-view-toggle button")
				.map(button => button.text())
		).toEqual(["Projects", "Supplemental Projects"]);
		expect(wrapper.text()).toContain("repeat → loop");
		expect(wrapper.findAll(".lesson-card")).toHaveLength(2);
		expect(wrapper.find(".lesson-kicker").exists()).toBe(false);
		expect(wrapper.text()).not.toContain("Mark next step complete");
	});

	it("matches saved progress against stable ID aliases", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const assignedCourse = coursesStore.courses[0];
		const legacyModuleId = `${assignedCourse.id}-legacy-module-id`;
		const legacyItemId = `${assignedCourse.id}-legacy-item-id`;

		vi.spyOn(coursesStore, "loadCourseById").mockResolvedValueOnce({
			id: assignedCourse.id,
			name: assignedCourse.name,
			modules: [
				{
					aliases: [legacyModuleId],
					curriculum: [
						{
							aliases: [legacyItemId],
							content: "Read the starter and explain the result.",
							id: "stable-item-id",
							title: "Stable Lesson"
						}
					],
					id: "stable-module-id",
					supplementalProjects: [],
					title: "Stable Module"
				}
			]
		});

		appStore.setCurrentUser({
			_id: "user-1",
			name: "Student",
			email: "student@example.com",
			age: 12,
			state: "GA",
			courseAccess: [assignedCourse.id],
			courseProgress: [
				{
					courseId: assignedCourse.id,
					completedModuleIds: [legacyModuleId],
					completedItemIds: [legacyItemId]
				}
			],
			editUsers: false,
			saveEdit: "Save"
		});

		const wrapper = mount(CourseExplorer, {
			global: {
				plugins: [pinia]
			}
		});
		await flushPromises();

		await vi.waitFor(() => {
			expect(wrapper.text()).toContain("Stable Module");
		});
		expect(wrapper.find(".course-stats").exists()).toBe(false);
		expect(wrapper.text()).toContain("Complete");

		appStore.setCurrentUser({
			...appStore.currentUser!,
			courseProgress: [
				{
					courseId: assignedCourse.id,
					completedModuleIds: ["legacy-module-id"],
					completedItemIds: ["legacy-item-id"]
				}
			]
		});
		await nextTick();
		expect(wrapper.find(".complete-pill").exists()).toBe(false);
		expect(wrapper.get(".historical-progress").text()).toContain(
			"Earlier completions (2)"
		);
	});

	it("groups learner course dropdown options by current, past, and available status", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const currentCourse = coursesStore.courses.find(
			course => course.id === "python-level-1"
		);
		const pastCourse = coursesStore.courses.find(
			course => course.id === "python-level-2"
		);
		const availableCourse = coursesStore.courses.find(
			course => course.id === "python-level-3"
		);

		if (!currentCourse || !pastCourse || !availableCourse) {
			throw new Error("Expected Python course fixtures.");
		}

		appStore.setCurrentUser({
			_id: "user-1",
			name: "Student",
			email: "student@example.com",
			age: 12,
			state: "GA",
			courseAccess: [currentCourse.id, pastCourse.id, availableCourse.id],
			courseStatus: {
				[pastCourse.id]: "past",
				[currentCourse.id]: "current",
				[availableCourse.id]: "available"
			},
			courseProgress: [],
			editUsers: false,
			saveEdit: "Save"
		});

		const wrapper = mount(CourseExplorer, {
			global: {
				plugins: [pinia]
			}
		});
		await flushPromises();

		await vi.waitFor(() => {
			expect(wrapper.text()).toContain(currentCourse.name);
		});

		const groups = wrapper.findAll("optgroup");
		expect(groups.map(group => group.attributes("label"))).toEqual([
			"Current courses",
			"Past courses",
			"Other available courses"
		]);
		expect(
			wrapper
				.findAll("#course-select option")
				.map(option => option.text())
		).toEqual([currentCourse.name, pastCourse.name, availableCourse.name]);
		expect(
			wrapper.find<HTMLSelectElement>("#course-select").element.value
		).toBe(currentCourse.id);
		await vi.waitFor(() => {
			expect(wrapper.find(".course-hero").exists()).toBe(false);
		});
	});

	it("lets admins choose an all learner context and browse every course", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const assignedCourse = coursesStore.courses[0];
		const unassignedCourse =
			coursesStore.courses.find(
				course => course.id !== assignedCourse.id
			) ?? coursesStore.courses[1];

		if (!assignedCourse || !unassignedCourse) {
			throw new Error("Expected course fixtures.");
		}

		appStore.setCurrentAdmin({
			_id: "admin-1",
			name: "Admin",
			email: "admin@example.com",
			editAdmins: false,
			saveEdit: "Save"
		});

		(api.get as any).mockResolvedValueOnce({
			data: [
				{
					_id: "learner-1",
					name: "Learner",
					email: "learner@example.com",
					age: 12,
					state: "GA",
					courseAccess: [assignedCourse.id],
					courseProgress: [],
					editUsers: false,
					saveEdit: "Save"
				}
			]
		});

		const wrapper = mount(CourseExplorer, {
			global: {
				plugins: [pinia]
			}
		});
		await flushPromises();

		await vi.waitFor(() => {
			expect(
				wrapper
					.findAll("#learner-select option")
					.map(option => option.text())
			).toContain("All");
		});

		const allOption = wrapper
			.findAll("#learner-select option")
			.find(option => option.text() === "All");
		expect(allOption?.exists()).toBe(true);
		expect(
			wrapper.find<HTMLSelectElement>("#learner-select").element.value
		).toBe(allOption?.attributes("value"));

		await wrapper
			.find<HTMLSelectElement>("#learner-select")
			.setValue(allOption?.attributes("value") ?? "");
		await flushPromises();

		await vi.waitFor(() => {
			expect(
				wrapper.get("#learner-select option:checked").text()
			).toContain("All");
			expect(
				wrapper
					.findAll("#course-select option")
					.map(option => option.text())
			).toContain(unassignedCourse.name);
		});
		const pathways = wrapper.findAll("#course-select optgroup");
		expect(pathways.map(group => group.attributes("label"))).toEqual(
			expect.arrayContaining(["Scratch", "Python"])
		);
		const catalogIds = wrapper
			.findAll("#course-select option")
			.map(option => option.attributes("value"));
		expect(catalogIds.sort()).toEqual(
			listedCourseCatalog.map(course => course.id).sort()
		);
		expect(wrapper.findAll(".progress-toggle")).toHaveLength(0);
		expect(api.put).not.toHaveBeenCalled();
	});

	it("keeps the all learner context hidden from tutors", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const assignedCourse = coursesStore.courses[0];
		window.localStorage.setItem(
			"classes:course-explorer:selected-learner",
			"__all__"
		);

		appStore.setCurrentTutor({
			_id: "tutor-1",
			name: "Tutor",
			email: "tutor@example.com",
			age: 30,
			state: "GA",
			usersOfTutorLength: 1,
			coursePermissions: [assignedCourse.id],
			editTutors: false,
			saveEdit: "Save"
		});

		(api.get as any).mockResolvedValueOnce({
			data: [
				{
					_id: "learner-1",
					name: "Learner",
					email: "learner@example.com",
					age: 12,
					state: "GA",
					courseAccess: [assignedCourse.id],
					courseProgress: [],
					editUsers: false,
					saveEdit: "Save"
				}
			]
		});

		const wrapper = mount(CourseExplorer, {
			global: {
				plugins: [pinia]
			}
		});
		await flushPromises();

		await vi.waitFor(() => {
			expect(wrapper.text()).toContain("Learner");
		});
		expect(
			wrapper
				.findAll("#learner-select option")
				.map(option => option.text())
		).not.toContain("All");
		expect(
			wrapper.find<HTMLSelectElement>("#learner-select").element.value
		).toBe("learner-1");
		expect(
			wrapper
				.findAll("#course-select option")
				.map(option => option.text())
		).toContain(assignedCourse.name);
	});

	it("does not grant a tutor another tutor's learner course or its solutions", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		appStore.setCurrentTutor({
			_id: "tutor-1",
			name: "Tutor",
			email: "tutor@example.com",
			age: 30,
			state: "GA",
			usersOfTutorLength: 1,
			coursePermissions: ["scratch-level-1"],
			editTutors: false,
			saveEdit: "Save"
		});
		vi.mocked(api.get).mockResolvedValue({
			data: [
				{
					_id: "learner-1",
					name: "Learner",
					email: "learner@example.com",
					age: 12,
					state: "GA",
					courseAccess: ["ap-computer-science-a"],
					courseProgress: [],
					editUsers: false,
					saveEdit: "Save"
				}
			]
		});

		const assignedView = mount(CourseExplorer, {
			global: { plugins: [pinia] }
		});
		try {
			await flushPromises();
			expect(
				assignedView
					.findAll("#course-select option")
					.map(option => option.element.value)
			).not.toContain("ap-computer-science-a");
		} finally {
			assignedView.unmount();
		}

		const catalogView = mount(CourseExplorer, {
			props: { browseAll: true },
			global: { plugins: [pinia] }
		});
		try {
			await flushPromises();
			await catalogView
				.get("#course-select")
				.setValue("ap-computer-science-a");
			await vi.waitFor(() =>
				expect(
					catalogView.findAll(".lesson-item").length
				).toBeGreaterThan(0)
			);
			expect(catalogView.html()).not.toContain("APCS1-Mad-Libs/solution");
			expect(catalogView.findAll(".progress-toggle")).toHaveLength(0);
		} finally {
			catalogView.unmount();
		}
	});

	it("keeps progress controls hidden while learner course context realigns", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const assignedCourse = coursesStore.courses[0];

		if (!assignedCourse) throw new Error("Expected course fixtures.");

		const unassignedCourse =
			coursesStore.courses.find(
				course => course.id !== assignedCourse.id
			) ?? coursesStore.courses[1];

		if (!unassignedCourse) throw new Error("Expected course fixtures.");

		const unassignedCourseDefinition = await coursesStore.loadCourseById(
			unassignedCourse.id
		);

		if (!unassignedCourseDefinition)
			throw new Error("Expected course fixtures.");

		window.localStorage.setItem(
			"classes:course-explorer:selected-course",
			unassignedCourse.id
		);
		appStore.setCurrentAdmin({
			_id: "admin-1",
			name: "Admin",
			email: "admin@example.com",
			editAdmins: false,
			saveEdit: "Save"
		});

		(api.get as any).mockResolvedValueOnce({
			data: [
				{
					_id: "learner-1",
					name: "Learner",
					email: "learner@example.com",
					age: 12,
					state: "GA",
					courseAccess: [assignedCourse.id],
					courseProgress: [],
					editUsers: false,
					saveEdit: "Save"
				}
			]
		});
		vi.spyOn(coursesStore, "loadCourseById").mockImplementation(
			async courseId => {
				if (courseId === unassignedCourse.id) {
					return unassignedCourseDefinition;
				}
				if (courseId === assignedCourse.id) {
					return new Promise(() => {});
				}
				return null;
			}
		);

		const wrapper = mount(CourseExplorer, {
			global: {
				plugins: [pinia]
			}
		});
		await flushPromises();

		await vi.waitFor(() => {
			expect(
				wrapper.find<HTMLSelectElement>("#course-select").element.value
			).toBe(unassignedCourse.id);
		});
		expect(wrapper.get("#learner-select option:checked").text()).toContain(
			"All"
		);
		expect(wrapper.findAll(".progress-toggle")).toHaveLength(0);

		await wrapper
			.find<HTMLSelectElement>("#learner-select")
			.setValue("learner-1");
		await nextTick();

		await vi.waitFor(() => {
			expect(
				wrapper.find<HTMLSelectElement>("#course-select").element.value
			).toBe(assignedCourse.id);
		});
		expect(wrapper.findAll(".progress-toggle")).toHaveLength(0);
		expect(api.put).not.toHaveBeenCalled();
	});

	it("keeps same-name students distinct during debounced progress saves", async () => {
		vi.useFakeTimers();
		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const assignedCourse = coursesStore.courses[0];
		const course = await coursesStore.loadCourseById(assignedCourse.id);
		const firstModule = course?.modules[0];

		if (!firstModule) throw new Error("Expected test course module.");

		appStore.setCurrentTutor({
			_id: "tutor-1",
			name: "Tutor",
			email: "tutor@example.com",
			age: 30,
			state: "GA",
			usersOfTutorLength: 2,
			coursePermissions: [assignedCourse.id],
			editTutors: false,
			saveEdit: "Save"
		});

		(api.get as any).mockResolvedValueOnce({
			data: ["000001", "000002"].map(id => ({
				_id: `learner-${id}`,
				name: "Jordan Kim",
				email: "learner@example.com",
				age: 12,
				state: "GA",
				courseAccess: [assignedCourse.id],
				courseProgress: [],
				editUsers: false,
				saveEdit: "Save"
			}))
		});
		(api.put as any).mockResolvedValueOnce({ data: {} });

		const wrapper = mount(CourseExplorer, {
			global: {
				plugins: [pinia]
			}
		});

		await flushPromises();

		await vi.waitFor(() => {
			expect(wrapper.get("#learner-select option:checked").text()).toBe(
				"Jordan Kim · 000001"
			);
			expect(wrapper.text()).toContain(assignedCourse.name);
		});
		expect(wrapper.get("#learner-select").text()).toContain(
			"Jordan Kim · 000002"
		);
		expect(wrapper.get(".staff-progress-name").text()).toBe(
			"Jordan Kim · 000001"
		);
		expect(wrapper.text()).not.toContain("learner@example.com");

		await wrapper.find(".progress-toggle.is-module input").setValue(true);
		expect(api.put).not.toHaveBeenCalled();

		await vi.advanceTimersByTimeAsync(701);
		await flushPromises();

		expect(api.put).toHaveBeenCalledWith(
			"/users/learner-000001/course-progress",
			{
				courseId: assignedCourse.id,
				completedModuleIds: [firstModule.id],
				completedItemIds: []
			}
		);
		expect(wrapper.text()).toContain("Saved");
	});

	it("lets staff remove one retired completion without changing current progress", async () => {
		vi.useFakeTimers();
		const pinia = createPinia();
		setActivePinia(pinia);
		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const assignedCourse = coursesStore.courses[0];
		const course = await coursesStore.loadCourseById(assignedCourse.id);
		const currentItemId = course?.modules[0]?.curriculum[0]?.id;
		if (!currentItemId) throw new Error("Expected test course item.");
		const retiredItemId = `${assignedCourse.id}-retired-item`;

		appStore.setCurrentTutor({
			_id: "tutor-1",
			name: "Tutor",
			email: "tutor@example.com",
			age: 30,
			state: "GA",
			usersOfTutorLength: 1,
			coursePermissions: [assignedCourse.id],
			editTutors: false,
			saveEdit: "Save"
		});
		vi.mocked(api.get).mockResolvedValueOnce({
			data: [
				{
					_id: "learner-1",
					name: "Learner",
					email: "learner@example.com",
					age: 12,
					state: "GA",
					courseAccess: [assignedCourse.id],
					courseProgress: [
						{
							courseId: assignedCourse.id,
							completedModuleIds: [],
							completedItemIds: [currentItemId, retiredItemId]
						}
					],
					editUsers: false,
					saveEdit: "Save"
				}
			]
		});
		vi.mocked(api.put).mockResolvedValueOnce({ data: {} });
		const wrapper = mount(CourseExplorer, {
			global: { plugins: [pinia] }
		});
		await flushPromises();

		const history = wrapper.get(".historical-progress");
		expect(history.text()).toContain(retiredItemId);
		expect(history.text()).not.toContain(currentItemId);
		await history
			.get('button[aria-label^="Remove earlier"]')
			.trigger("click");
		await vi.advanceTimersByTimeAsync(701);
		await flushPromises();
		expect(api.put).toHaveBeenCalledWith(
			"/users/learner-1/course-progress",
			{
				courseId: assignedCourse.id,
				completedModuleIds: [],
				completedItemIds: [currentItemId]
			}
		);
		expect(wrapper.find(".historical-progress").exists()).toBe(false);
	});

	it("keeps learner progress changes queued while a save is in flight", async () => {
		vi.useFakeTimers();
		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const assignedCourse = coursesStore.courses[0];
		const course = await coursesStore.loadCourseById(assignedCourse.id);
		const firstModule = course?.modules[0];

		if (!firstModule) throw new Error("Expected test course module.");

		appStore.setCurrentTutor({
			_id: "tutor-1",
			name: "Tutor",
			email: "tutor@example.com",
			age: 30,
			state: "GA",
			usersOfTutorLength: 1,
			coursePermissions: [assignedCourse.id],
			editTutors: false,
			saveEdit: "Save"
		});

		(api.get as any).mockResolvedValueOnce({
			data: [
				{
					_id: "learner-1",
					name: "Learner",
					email: "learner@example.com",
					age: 12,
					state: "GA",
					courseAccess: [assignedCourse.id],
					courseProgress: [],
					editUsers: false,
					saveEdit: "Save"
				}
			]
		});
		let resolveFirstSave!: (value: unknown) => void;
		(api.put as any)
			.mockImplementationOnce(
				() =>
					new Promise(resolve => {
						resolveFirstSave = resolve;
					})
			)
			.mockResolvedValueOnce({ data: {} });

		const wrapper = mount(CourseExplorer, {
			global: {
				plugins: [pinia]
			}
		});

		await flushPromises();
		await vi.waitFor(() => {
			expect(wrapper.get("#learner-select option:checked").text()).toBe(
				"Learner"
			);
		});

		const moduleProgress = wrapper.find(".progress-toggle.is-module input");
		await moduleProgress.setValue(true);
		await vi.advanceTimersByTimeAsync(701);
		await flushPromises();

		expect(api.put).toHaveBeenCalledTimes(1);
		expect(api.put).toHaveBeenNthCalledWith(
			1,
			"/users/learner-1/course-progress",
			{
				courseId: assignedCourse.id,
				completedModuleIds: [firstModule.id],
				completedItemIds: []
			}
		);

		await moduleProgress.setValue(false);
		await vi.advanceTimersByTimeAsync(701);
		expect(api.put).toHaveBeenCalledTimes(1);

		resolveFirstSave({ data: {} });
		await flushPromises();

		await vi.waitFor(() => {
			expect(api.put).toHaveBeenCalledTimes(2);
		});
		expect(api.put).toHaveBeenNthCalledWith(
			2,
			"/users/learner-1/course-progress",
			{
				courseId: assignedCourse.id,
				completedModuleIds: [],
				completedItemIds: []
			}
		);
		expect(wrapper.text()).toContain("Saved");
	});

	it("restores staff learner, course, and module context on deep-link refresh", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const fallbackCourse = coursesStore.courses[0];
		const chemistryCourse = coursesStore.courses.find(
			course => course.id === "intro-to-chemistry"
		);

		if (!chemistryCourse)
			throw new Error("Expected Intro to Chemistry course.");

		const chemistryModuleId = "chm1-chemistry-basics";
		const chemistryItemId =
			"intro-to-chemistry-chm1-chemistry-basics-curriculum-mini-lab-diy-lava-lamp-and-density";
		const hashAnchor = `${chemistryModuleId}-${chemistryItemId}`;

		window.localStorage.setItem(
			"classes:course-explorer:selected-learner",
			"learner-chemistry"
		);
		window.localStorage.setItem(
			"classes:course-explorer:selected-course",
			chemistryCourse.id
		);
		window.localStorage.setItem(
			`classes:course-explorer:active-module:${chemistryCourse.id}`,
			chemistryModuleId
		);
		window.history.replaceState({}, "", `/courses#${hashAnchor}`);

		vi.spyOn(coursesStore, "loadCourseById").mockImplementation(
			async courseId => {
				if (courseId === chemistryCourse.id) {
					return {
						id: chemistryCourse.id,
						name: chemistryCourse.name,
						modules: [
							{
								curriculum: [
									{
										content:
											"Density predicts which liquid sits on top.",
										id: chemistryItemId,
										title: "Mini Lab: DIY Lava Lamp and Density"
									}
								],
								id: chemistryModuleId,
								supplementalProjects: [],
								title: "CHM1 Chemistry Basics"
							}
						]
					};
				}

				return {
					id: fallbackCourse.id,
					name: fallbackCourse.name,
					modules: [
						{
							curriculum: [
								{
									content: "Fallback content.",
									id: "fallback-item",
									title: "Fallback Lesson"
								}
							],
							id: "fallback-module",
							supplementalProjects: [],
							title: "Fallback Module"
						}
					]
				};
			}
		);

		appStore.setCurrentTutor({
			_id: "tutor-1",
			name: "Tutor",
			email: "tutor@example.com",
			age: 30,
			state: "GA",
			usersOfTutorLength: 2,
			coursePermissions: [fallbackCourse.id, chemistryCourse.id],
			editTutors: false,
			saveEdit: "Save"
		});

		(api.get as any).mockResolvedValueOnce({
			data: [
				{
					_id: "learner-fallback",
					name: "Fallback Learner",
					email: "fallback@example.com",
					age: 12,
					state: "GA",
					courseAccess: [fallbackCourse.id],
					courseProgress: [],
					editUsers: false,
					saveEdit: "Save"
				},
				{
					_id: "learner-chemistry",
					name: "Chemistry Learner",
					email: "chemistry@example.com",
					age: 13,
					state: "GA",
					courseAccess: [chemistryCourse.id],
					courseProgress: [],
					editUsers: false,
					saveEdit: "Save"
				}
			]
		});

		const wrapper = mount(CourseExplorer, {
			global: {
				plugins: [pinia]
			}
		});
		await flushPromises();

		await vi.waitFor(() => {
			expect(
				wrapper.find<HTMLSelectElement>("#learner-select").element.value
			).toBe("learner-chemistry");
			expect(
				wrapper.find<HTMLSelectElement>("#course-select").element.value
			).toBe(chemistryCourse.id);
			expect(wrapper.text()).toContain(
				"Mini Lab: DIY Lava Lamp and Density"
			);
		});

		expect(wrapper.text()).toContain(
			"Showing module 1: CHM1 Chemistry Basics."
		);
		expect(coursesStore.loadCourseById).toHaveBeenCalledWith(
			chemistryCourse.id
		);
	});

	it("uses a course hash to choose the matching learner when no stored learner exists", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const fallbackCourse = coursesStore.courses[0];
		const chemistryCourse = coursesStore.courses.find(
			course => course.id === "intro-to-chemistry"
		);

		if (!chemistryCourse)
			throw new Error("Expected Intro to Chemistry course.");

		window.history.replaceState(
			{},
			"",
			"/courses#intro-to-chemistry-chm1-chemistry-basics"
		);

		vi.spyOn(coursesStore, "loadCourseById").mockResolvedValue({
			id: chemistryCourse.id,
			name: chemistryCourse.name,
			modules: [
				{
					curriculum: [
						{
							content: "Chemistry basics content.",
							id: "chemistry-item",
							title: "Chemistry Basics Lesson"
						}
					],
					id: "chm1-chemistry-basics",
					supplementalProjects: [],
					title: "CHM1 Chemistry Basics"
				}
			]
		});

		appStore.setCurrentTutor({
			_id: "tutor-1",
			name: "Tutor",
			email: "tutor@example.com",
			age: 30,
			state: "GA",
			usersOfTutorLength: 2,
			coursePermissions: [fallbackCourse.id, chemistryCourse.id],
			editTutors: false,
			saveEdit: "Save"
		});

		(api.get as any).mockResolvedValueOnce({
			data: [
				{
					_id: "learner-fallback",
					name: "Fallback Learner",
					email: "fallback@example.com",
					age: 12,
					state: "GA",
					courseAccess: [fallbackCourse.id],
					courseProgress: [],
					editUsers: false,
					saveEdit: "Save"
				},
				{
					_id: "learner-chemistry",
					name: "Chemistry Learner",
					email: "chemistry@example.com",
					age: 13,
					state: "GA",
					courseAccess: [chemistryCourse.id],
					courseProgress: [],
					editUsers: false,
					saveEdit: "Save"
				}
			]
		});

		const wrapper = mount(CourseExplorer, {
			global: {
				plugins: [pinia]
			}
		});
		await flushPromises();

		await vi.waitFor(() => {
			expect(
				wrapper.find<HTMLSelectElement>("#learner-select").element.value
			).toBe("learner-chemistry");
			expect(
				wrapper.find<HTMLSelectElement>("#course-select").element.value
			).toBe(chemistryCourse.id);
		});
		await wrapper
			.get(".lesson-view-toggle button:last-child")
			.trigger("click");
		expect(wrapper.text()).toContain("Chemistry Basics Lesson");
	});

	it("renders starter code previews but hides solution previews for learners", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const assignedCourse = coursesStore.courses[0];

		vi.spyOn(coursesStore, "loadCourseById").mockResolvedValue({
			id: assignedCourse.id,
			name: assignedCourse.name,
			modules: [
				{
					curriculum: [
						{
							content: "Build from the starter.",
							id: "starter-item",
							projectLink:
								"https://github.com/instruction-material/APCS/tree/main/APCS1-Mad-Libs/starter",
							solutionLink:
								"https://github.com/instruction-material/APCS/tree/main/APCS1-Mad-Libs/solution",
							title: "Starter Project"
						}
					],
					id: "module-1",
					supplementalProjects: [],
					title: "Module 1"
				}
			]
		});

		appStore.setCurrentUser({
			_id: "user-1",
			name: "Student",
			email: "student@example.com",
			age: 12,
			state: "GA",
			courseAccess: [assignedCourse.id],
			courseProgress: [],
			editUsers: false,
			saveEdit: "Save"
		});

		const wrapper = mount(CourseExplorer, {
			global: {
				plugins: [pinia]
			}
		});
		await flushPromises();

		await vi.waitFor(() => {
			expect(wrapper.text()).toContain("Preview starter code");
		});

		expect(wrapper.text()).not.toContain("Preview solution code");
		expect(wrapper.text()).not.toContain("Solution repo");
	});

	it("loads one sandboxed Scratch player only after a learner asks to play", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const assignedCourse = coursesStore.courses[0];
		const embedUrl = "https://scratch.mit.edu/projects/214828609/embed";

		vi.spyOn(coursesStore, "loadCourseById").mockResolvedValue({
			id: assignedCourse.id,
			name: assignedCourse.name,
			modules: [
				{
					curriculum: [
						{
							content: "Try the activity before comparing it.",
							id: "scratch-solution-item",
							playableSolutionEmbedUrl: embedUrl,
							title: "Motion challenge"
						}
					],
					id: "module-1",
					supplementalProjects: [],
					title: "Module 1"
				}
			]
		});

		appStore.setCurrentUser({
			_id: "user-1",
			name: "Student",
			email: "student@example.com",
			age: 12,
			state: "GA",
			courseAccess: [assignedCourse.id],
			courseProgress: [],
			editUsers: false,
			saveEdit: "Save"
		});

		const wrapper = mount(CourseExplorer, {
			attachTo: document.body,
			global: { plugins: [pinia] }
		});
		await flushPromises();

		const playButton = wrapper.find<HTMLButtonElement>(
			".resource-link.is-playable-solution"
		);
		expect(playButton.text()).toContain("Play solution");
		expect(wrapper.find(".scratch-solution-frame iframe").exists()).toBe(
			false
		);
		expect(
			wrapper.find(`a[href^="https://scratch.mit.edu"]`).exists()
		).toBe(false);

		await playButton.trigger("click");
		await flushPromises();

		let frame = wrapper.find(".scratch-solution-frame iframe");
		expect(wrapper.find(".scratch-solution-description").text()).toContain(
			"Scratch may load services it controls, including third-party services."
		);
		expect(frame.attributes("src")).toBe(embedUrl);
		expect(frame.attributes("sandbox")).toBe(
			"allow-scripts allow-same-origin"
		);
		expect(frame.attributes("referrerpolicy")).toBe("no-referrer");
		expect(frame.attributes("allow")).toBe("fullscreen");
		expect(wrapper.find("dialog").attributes()).toHaveProperty("open");
		const footerClose = wrapper.find<HTMLButtonElement>(
			".scratch-solution-close--footer"
		);
		expect(footerClose.text()).toBe("Close player");
		expect(
			frame.element.compareDocumentPosition(footerClose.element) &
				Node.DOCUMENT_POSITION_FOLLOWING
		).toBeTruthy();

		await footerClose.trigger("click");
		await flushPromises();
		expect(wrapper.find(".scratch-solution-frame iframe").exists()).toBe(
			false
		);
		expect(document.activeElement).toBe(playButton.element);

		await playButton.trigger("click");
		await flushPromises();
		await wrapper.find("dialog").trigger("cancel");
		await flushPromises();
		expect(wrapper.find(".scratch-solution-frame iframe").exists()).toBe(
			false
		);

		await playButton.trigger("click");
		await flushPromises();
		frame = wrapper.find(".scratch-solution-frame iframe");
		expect(frame.exists()).toBe(true);
		await wrapper.find("dialog").trigger("click");
		await flushPromises();
		expect(wrapper.find(".scratch-solution-frame iframe").exists()).toBe(
			false
		);

		wrapper.unmount();
	});

	it("renders non-file media resources as links instead of broken images", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const assignedCourse = coursesStore.courses[0];
		const phetLink =
			"https://phet.colorado.edu/en/simulations/filter?subjects=middle-school";
		const youtubeLink = "https://youtu.be/qCuFjXGSVB4";
		const javalabLink = "https://javalab.org/en/dissolution_process_en/";

		vi.spyOn(coursesStore, "loadCourseById").mockResolvedValue({
			id: assignedCourse.id,
			name: assignedCourse.name,
			modules: [
				{
					curriculum: [
						{
							content: "Use a simulation resource.",
							id: "science-resource",
							mediaLink: phetLink,
							title: "Simulation Resource"
						},
						{
							content: "Review a safe demo video.",
							id: "video-resource",
							mediaLink: youtubeLink,
							title: "Video Resource"
						},
						{
							content: "Use an interactive chemistry simulation.",
							id: "interactive-resource",
							mediaLink: javalabLink,
							title: "Interactive Resource"
						}
					],
					id: "module-1",
					supplementalProjects: [],
					title: "Module 1"
				}
			]
		});

		appStore.setCurrentUser({
			_id: "user-1",
			name: "Student",
			email: "student@example.com",
			age: 12,
			state: "GA",
			courseAccess: [assignedCourse.id],
			courseProgress: [],
			editUsers: false,
			saveEdit: "Save"
		});

		const wrapper = mount(CourseExplorer, {
			global: {
				plugins: [pinia]
			}
		});
		await flushPromises();

		await vi.waitFor(() => {
			expect(wrapper.text()).toContain("Simulation collection");
			expect(wrapper.text()).toContain("Demo video");
			expect(wrapper.text()).toContain("Interactive simulation");
		});

		for (const resourceLink of [phetLink, youtubeLink, javalabLink]) {
			const link = wrapper.find(`a[href="${resourceLink}"]`);
			expect(link.exists()).toBe(true);
			expect(wrapper.find(`img[src="${resourceLink}"]`).exists()).toBe(
				false
			);
		}
	});

	it("shows a pending placeholder when hosted static media is unavailable", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const assignedCourse = coursesStore.courses[0];
		const missingStaticVideo =
			"https://static.classes.jacobdanderson.net/original-demo-video.mp4";

		vi.spyOn(coursesStore, "loadCourseById").mockResolvedValue({
			id: assignedCourse.id,
			name: assignedCourse.name,
			modules: [
				{
					curriculum: [
						{
							content: "Review the project demo.",
							id: "static-demo",
							mediaLink: missingStaticVideo,
							title: "Static Demo"
						}
					],
					id: "module-1",
					supplementalProjects: [],
					title: "Module 1"
				}
			]
		});

		appStore.setCurrentUser({
			_id: "user-1",
			name: "Student",
			email: "student@example.com",
			age: 12,
			state: "GA",
			courseAccess: [assignedCourse.id],
			courseProgress: [],
			editUsers: false,
			saveEdit: "Save"
		});

		const wrapper = mount(CourseExplorer, {
			global: {
				plugins: [pinia]
			}
		});
		await flushPromises();

		const video = wrapper.find("video.item-media-video");
		expect(video.exists()).toBe(true);

		await video.trigger("error");
		await nextTick();

		expect(wrapper.find("video.item-media-video").exists()).toBe(false);
		expect(wrapper.text()).not.toContain("Static asset pending");
		expect(wrapper.text()).not.toContain("Pending static asset");
		expect(wrapper.text()).not.toContain("Original static asset");
		expect(wrapper.text()).toContain("original-demo-video.mp4");
		expect(wrapper.text()).not.toContain("Static media URL");
		expect(wrapper.text()).not.toContain("This preview will show");
		expect(wrapper.text()).not.toContain(missingStaticVideo);
		expect(wrapper.find(`a[href="${missingStaticVideo}"]`).exists()).toBe(
			false
		);
		expect(wrapper.findAll(".item-media-placeholder")).toHaveLength(1);
		expect(
			wrapper.get(".item-media-placeholder").text().replace(/\s+/g, " ")
		).toBe("Media unavailable: original-demo-video.mp4.");
	});

	it("reserves known pending static media without first rendering a broken embed", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const assignedCourse = coursesStore.courses[0];
		const pendingStaticImage = staticMediaUrl("biomod1pro1im1.jpg");

		vi.spyOn(coursesStore, "loadCourseById").mockResolvedValue({
			id: assignedCourse.id,
			name: assignedCourse.name,
			modules: [
				{
					curriculum: [
						{
							content:
								"Review the reserved body systems source image.",
							id: "known-pending-static-demo",
							mediaLink: pendingStaticImage,
							title: "Known Pending Static Demo"
						}
					],
					id: "module-1",
					supplementalProjects: [],
					title: "Module 1"
				}
			]
		});

		appStore.setCurrentUser({
			_id: "user-1",
			name: "Student",
			email: "student@example.com",
			age: 12,
			state: "GA",
			courseAccess: [assignedCourse.id],
			courseProgress: [],
			editUsers: false,
			saveEdit: "Save"
		});

		const wrapper = mount(CourseExplorer, {
			global: {
				plugins: [pinia]
			}
		});
		await flushPromises();

		expect(wrapper.find("img.item-media-image").exists()).toBe(false);
		expect(wrapper.find("video.item-media-video").exists()).toBe(false);
		expect(wrapper.text()).not.toContain("Static asset pending");
		expect(wrapper.text()).not.toContain("Pending static asset");
		expect(wrapper.text()).not.toContain("Original static asset");
		expect(wrapper.text()).toContain("biomod1pro1im1.jpg");
		expect(wrapper.text()).not.toContain("Static media URL");
		expect(wrapper.text()).not.toContain("This preview will show");
		expect(wrapper.text()).not.toContain(pendingStaticImage);
		expect(wrapper.find(`a[href="${pendingStaticImage}"]`).exists()).toBe(
			false
		);
		expect(wrapper.findAll(".item-media-placeholder")).toHaveLength(1);
		expect(
			wrapper.get(".item-media-placeholder").text().replace(/\s+/g, " ")
		).toBe("Media unavailable: biomod1pro1im1.jpg.");
	});

	it("reserves source-noted pending static media before manifest updates", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const assignedCourse = coursesStore.courses[0];
		const futureStaticImage = staticMediaUrl(
			"future-original-demo-image.png"
		);

		vi.spyOn(coursesStore, "loadCourseById").mockResolvedValue({
			id: assignedCourse.id,
			name: assignedCourse.name,
			modules: [
				{
					curriculum: [
						{
							content: [
								"Review the reserved demo image when it becomes available.",
								pendingStaticMediaNotice(
									"future-original-demo-image.png"
								)
							].join("\n\n"),
							id: "source-noted-pending-static-demo",
							mediaLink: futureStaticImage,
							title: "Source-Noted Pending Static Demo"
						}
					],
					id: "module-1",
					supplementalProjects: [],
					title: "Module 1"
				}
			]
		});

		appStore.setCurrentUser({
			_id: "user-1",
			name: "Student",
			email: "student@example.com",
			age: 12,
			state: "GA",
			courseAccess: [assignedCourse.id],
			courseProgress: [],
			editUsers: false,
			saveEdit: "Save"
		});

		const wrapper = mount(CourseExplorer, {
			global: {
				plugins: [pinia]
			}
		});
		await flushPromises();

		expect(wrapper.find("img.item-media-image").exists()).toBe(false);
		expect(wrapper.find("video.item-media-video").exists()).toBe(false);
		expect(wrapper.text()).not.toContain("Static asset pending");
		expect(wrapper.text()).not.toContain("Pending static asset");
		expect(wrapper.text()).not.toContain("Original static asset");
		expect(wrapper.text()).toContain("future-original-demo-image.png");
		expect(wrapper.text()).not.toContain(futureStaticImage);
		expect(wrapper.find(".item-media-placeholder").exists()).toBe(false);
		expect(wrapper.text()).toContain(
			"Pending media: future-original-demo-image.png is not currently available."
		);
		expect(wrapper.text()).not.toContain("Space is reserved");
		expect(wrapper.find(`a[href="${futureStaticImage}"]`).exists()).toBe(
			true
		);
	});

	it.each([
		{
			id: "pre-calculus-a",
			title: "Pre-Calculus and Trigonometry A",
			archive: "Pre-Calculus A Reference Archive",
			filename: "pcta12_pset2_40.png"
		},
		{
			id: "pre-calculus-b",
			title: "Pre-Calculus and Trigonometry B",
			archive: "Pre-Calculus B Reference Archive",
			filename: "pctb3_pset4_20.png"
		},
		{
			id: "ap-calculus",
			title: "AP Calculus",
			archive: "AP Calculus Reference Archive",
			filename: "apc21_concept3_24.png"
		}
	])(
		"keeps $title pending media out of learner search and displays its archive",
		async ({ id, title, archive, filename }) => {
			const pinia = createPinia();
			setActivePinia(pinia);

			useAppStore().setCurrentUser({
				_id: "user-1",
				name: "Student",
				email: "student@example.com",
				age: 12,
				state: "GA",
				courseAccess: [id],
				courseProgress: [],
				editUsers: false,
				saveEdit: "Save"
			});

			const wrapper = mount(CourseExplorer, {
				global: { plugins: [pinia] }
			});
			await vi.waitFor(() => {
				expect(
					wrapper.get("#course-select option:checked").text()
				).toContain(title);
				expect(wrapper.text()).not.toContain("Loading course");
			});

			const search = wrapper.get("#course-search");
			await search.setValue(filename);
			await vi.waitFor(() => {
				expect(wrapper.text()).toContain("No matches yet");
			});
			expect(wrapper.text()).not.toContain("Pending Static Assets");
			expect(
				wrapper.find(`a[href="${staticMediaUrl(filename)}"]`).exists()
			).toBe(false);

			await search.setValue(archive);
			await vi.waitFor(() => {
				expect(wrapper.text()).toContain(archive);
				expect(wrapper.text()).toContain("Reference links");
			});
			expect(wrapper.text()).not.toContain("Pending Static Assets");
			wrapper.unmount();
		}
	);

	it("points supplemental pending media to the future class static URL", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const assignedCourse = coursesStore.courses[0];
		const pendingStaticVideo =
			"https://static.classes.jacobdanderson.net/supplemental-demo.mp4";

		vi.spyOn(coursesStore, "loadCourseById").mockResolvedValue({
			id: assignedCourse.id,
			name: assignedCourse.name,
			modules: [
				{
					curriculum: [],
					id: "module-1",
					supplementalProjects: [
						{
							content: "Review the supplemental project demo.",
							id: "supplemental-static-demo",
							mediaLink: pendingStaticVideo,
							title: "Supplemental Static Demo"
						}
					],
					title: "Module 1"
				}
			]
		});

		appStore.setCurrentUser({
			_id: "user-1",
			name: "Student",
			email: "student@example.com",
			age: 12,
			state: "GA",
			courseAccess: [assignedCourse.id],
			courseProgress: [],
			editUsers: false,
			saveEdit: "Save"
		});

		const wrapper = mount(CourseExplorer, {
			global: {
				plugins: [pinia]
			}
		});
		await flushPromises();

		await wrapper
			.get(".lesson-view-toggle button:nth-child(2)")
			.trigger("click");
		const video = wrapper.find("video.item-media-video");
		expect(video.exists()).toBe(true);

		await video.trigger("error");
		await nextTick();

		expect(wrapper.find("video.item-media-video").exists()).toBe(false);
		expect(wrapper.text()).not.toContain("Static asset pending");
		expect(wrapper.text()).not.toContain("Pending static asset");
		expect(wrapper.text()).not.toContain("Original static asset");
		expect(wrapper.text()).toContain("supplemental-demo.mp4");
		expect(wrapper.text()).not.toContain("Static media URL");
		expect(wrapper.text()).not.toContain("This preview will show");
		expect(wrapper.text()).not.toContain(pendingStaticVideo);
		expect(wrapper.find(`a[href="${pendingStaticVideo}"]`).exists()).toBe(
			false
		);
		expect(wrapper.findAll(".item-media-placeholder")).toHaveLength(1);
		expect(
			wrapper.get(".item-media-placeholder").text().replace(/\s+/g, " ")
		).toBe("Media unavailable: supplemental-demo.mp4.");
	});

	it("labels science reference links by purpose instead of calling every link a dataset", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const assignedCourse = coursesStore.courses[0];
		const acsLink =
			"https://www.acs.org/education/whatischemistry/periodictable.html";
		const localMaterialLink =
			"/course-assets/chemistry/chemistry-materials-pack.md#heating-curve-data";
		const namingCardsLink =
			"/course-assets/chemistry/chemistry-materials-pack.md#nomenclature-practice-cards";
		const modelCardsLink =
			"/course-assets/chemistry/chemistry-materials-pack.md#model-comparison-cards";
		const sourceMapLink =
			"/course-assets/chemistry/chemistry-materials-pack.md#project-reference-index";
		const answerKeyLink =
			"/course-assets/chemistry/chemistry-rubrics-answer-key.md#heating-curve-key";
		const phetLink =
			"https://phet.colorado.edu/en/simulations/build-an-atom";

		vi.spyOn(coursesStore, "loadCourseById").mockResolvedValue({
			id: assignedCourse.id,
			name: assignedCourse.name,
			modules: [
				{
					curriculum: [
						{
							content: "Use chemistry references.",
							datasetLink: acsLink,
							id: "chemistry-resource",
							mediaLink: phetLink,
							title: "Chemistry Resource"
						},
						{
							content: "Use local chemistry materials.",
							datasetLink: localMaterialLink,
							id: "local-chemistry-material",
							solutionLink: answerKeyLink,
							title: "Local Chemistry Material"
						},
						{
							content: "Name chemistry formulas.",
							datasetLink: namingCardsLink,
							id: "naming-cards",
							title: "Naming Cards"
						},
						{
							content: "Compare model strengths and limits.",
							datasetLink: modelCardsLink,
							id: "model-cards",
							title: "Model Cards"
						},
						{
							content: "Use the project reference map.",
							id: "source-map",
							projectLink: sourceMapLink,
							title: "Source Map"
						}
					],
					id: "module-1",
					supplementalProjects: [],
					title: "Module 1"
				}
			]
		});

		appStore.setCurrentUser({
			_id: "user-1",
			name: "Student",
			email: "student@example.com",
			age: 12,
			state: "GA",
			courseAccess: [assignedCourse.id],
			courseProgress: [],
			editUsers: false,
			saveEdit: "Save"
		});

		const wrapper = mount(CourseExplorer, {
			global: {
				plugins: [pinia]
			}
		});
		await flushPromises();

		await vi.waitFor(() => {
			expect(wrapper.text()).toContain("ACS periodic table");
			expect(wrapper.text()).toContain("Heating curve data");
			expect(wrapper.text()).toContain("Naming cards");
			expect(wrapper.text()).toContain("Model cards");
			expect(wrapper.text()).toContain("Project reference map");
			expect(wrapper.text()).toContain("PhET simulation");
			expect(wrapper.text()).toContain("Course asset");
		});

		for (const localAssetLink of [
			localMaterialLink,
			namingCardsLink,
			modelCardsLink,
			sourceMapLink
		]) {
			const rawAssetLink = wrapper.find(
				`a.resource-link[href="${localAssetLink}"]`
			);
			expect(rawAssetLink.exists()).toBe(false);
		}
		expect(wrapper.html()).toContain(
			"/course-resource?asset=%2Fcourse-assets%2Fchemistry%2Fchemistry-materials-pack.md%23heating-curve-data"
		);

		expect(wrapper.text()).not.toContain("Rubric / answer key");
		expect(wrapper.text()).not.toContain("Project link");
		expect(wrapper.text()).not.toContain("Dataset");
	});

	it("labels local non-chemistry course assets by purpose instead of as datasets", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const assignedCourse = coursesStore.courses[0];

		vi.spyOn(coursesStore, "loadCourseById").mockResolvedValue({
			id: assignedCourse.id,
			name: assignedCourse.name,
			modules: [
				{
					curriculum: [
						{
							content: "Use the course pacing guide.",
							datasetLink:
								"/course-assets/apcs/apcs-pacing-tracks.md",
							id: "apcs-track-guide",
							title: "Track Guide"
						},
						{
							content: "Use a local support handout.",
							datasetLink:
								"/course-assets/examples/support-handout.md",
							id: "local-support-handout",
							title: "Support Handout"
						},
						{
							content: "Use the Turtle scoring guide.",
							datasetLink:
								"/course-assets/python/turtle-project-reference.md#score-turtle-pattern",
							id: "turtle-score-guide",
							title: "Turtle Score Guide"
						}
					],
					id: "module-1",
					supplementalProjects: [],
					title: "Module 1"
				}
			]
		});

		appStore.setCurrentUser({
			_id: "user-1",
			name: "Student",
			email: "student@example.com",
			age: 12,
			state: "GA",
			courseAccess: [assignedCourse.id],
			courseProgress: [],
			editUsers: false,
			saveEdit: "Save"
		});

		const wrapper = mount(CourseExplorer, {
			global: {
				plugins: [pinia]
			}
		});
		await flushPromises();

		await vi.waitFor(() => {
			expect(wrapper.text()).toContain("Track guide");
			expect(wrapper.text()).toContain("Score turtle guide");
			expect(wrapper.text()).toContain("Course asset");
		});

		expect(wrapper.text()).toContain("View Track guide");
		expect(wrapper.text()).toContain("View Score turtle guide");
		expect(wrapper.text()).toContain("View Course asset");
		expect(wrapper.text()).not.toContain("Dataset");
		expect(
			wrapper
				.find('a.resource-link.is-asset[href*="apcs-pacing-tracks"]')
				.exists()
		).toBe(true);
		expect(wrapper.find("a.resource-link.is-dataset").exists()).toBe(false);
	});

	it("renders local course asset fragments inside the course viewer", async () => {
		const fetcher = vi.fn(async () => ({
			ok: true,
			text: async () =>
				[
					"# Intro to Chemistry Remote Materials Pack",
					"",
					"## Measurement Tables and Unit Conversions",
					"",
					"Measurement text that should not appear in the section preview.",
					"",
					"## Heating Curve Data",
					"",
					"Flat regions can still involve energy transfer.",
					"",
					"| Sample | Temperature behavior | Evidence note |",
					"| --- | --- | --- |",
					"| Ice-water mixture | Stays near 0 C while melting | Energy changes phase before temperature rises |",
					"",
					"## Capstone Evidence Seeds",
					"",
					"Capstone text that should not appear."
				].join("\n")
		})) as any;
		vi.stubGlobal("fetch", fetcher);

		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const assignedCourse = coursesStore.courses[0];
		const materialLink =
			"/course-assets/chemistry/chemistry-materials-pack.md#heating-curve-data";

		vi.spyOn(coursesStore, "loadCourseById").mockResolvedValue({
			id: assignedCourse.id,
			name: assignedCourse.name,
			modules: [
				{
					curriculum: [
						{
							content: "Compare local chemistry data.",
							datasetLink: materialLink,
							id: "chemistry-material",
							solutionLink:
								"/course-assets/chemistry/chemistry-rubrics-answer-key.md#heating-curve-key",
							title: "Chemistry Material"
						}
					],
					id: "module-1",
					supplementalProjects: [],
					title: "Module 1"
				}
			]
		});

		appStore.setCurrentUser({
			_id: "user-1",
			name: "Student",
			email: "student@example.com",
			age: 12,
			state: "GA",
			courseAccess: [assignedCourse.id],
			courseProgress: [],
			editUsers: false,
			saveEdit: "Save"
		});

		const wrapper = mount(CourseExplorer, {
			global: {
				plugins: [pinia]
			}
		});
		await flushPromises();

		await vi.waitFor(() => {
			expect(wrapper.text()).toContain("View Heating curve data");
		});

		expect(wrapper.text()).not.toContain("Rubric / answer key");
		expect(
			wrapper.html().indexOf("Compare local chemistry data.")
		).toBeLessThan(wrapper.html().indexOf("View Heating curve data"));

		await wrapper.find(".course-asset-preview-toggle").trigger("click");
		await flushPromises();

		await vi.waitFor(() => {
			expect(wrapper.text()).toContain("Course resource section");
			expect(wrapper.text()).toContain("Heating Curve Data");
			expect(wrapper.text()).toContain(
				"Flat regions can still involve energy transfer."
			);
			expect(
				wrapper.find(".course-asset-preview-scrollbox").exists()
			).toBe(true);
			expect(wrapper.find(".markdown-table-scroll").exists()).toBe(true);
		});

		const fullResourceLink = wrapper.find(
			".course-asset-preview-open-link"
		);
		expect(fullResourceLink.attributes("href")).toContain(
			"/course-resource?asset=%2Fcourse-assets%2Fchemistry%2Fchemistry-materials-pack.md%23heating-curve-data"
		);
		expect(fullResourceLink.attributes("href")).not.toBe(materialLink);

		expect(fetcher).toHaveBeenCalledWith(
			"/course-assets/chemistry/chemistry-materials-pack.md"
		);
		expect(wrapper.text()).not.toContain(
			"Measurement text that should not appear"
		);
		expect(wrapper.text()).not.toContain(
			"Capstone text that should not appear"
		);
	});

	it("renders solution code preview controls for staff course context", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const assignedCourse = coursesStore.courses[0];

		vi.spyOn(coursesStore, "loadCourseById").mockResolvedValue({
			id: assignedCourse.id,
			name: assignedCourse.name,
			modules: [
				{
					curriculum: [
						{
							content:
								"Compare the solution after attempting the starter.",
							id: "starter-item",
							projectLink:
								"https://github.com/instruction-material/APCS/tree/main/APCS1-Mad-Libs/starter",
							solutionLink:
								"https://github.com/instruction-material/APCS/tree/main/APCS1-Mad-Libs/solution",
							title: "Starter Project"
						},
						{
							content:
								"Compare local chemistry data against the rubric.",
							datasetLink:
								"/course-assets/chemistry/chemistry-materials-pack.md#heating-curve-data",
							id: "chemistry-material",
							solutionLink:
								"/course-assets/chemistry/chemistry-rubrics-answer-key.md#heating-curve-key",
							title: "Chemistry Material"
						}
					],
					id: "module-1",
					supplementalProjects: [],
					title: "Module 1"
				}
			]
		});

		appStore.setCurrentTutor({
			_id: "tutor-1",
			name: "Tutor",
			email: "tutor@example.com",
			age: 30,
			state: "GA",
			usersOfTutorLength: 1,
			coursePermissions: [assignedCourse.id],
			editTutors: false,
			saveEdit: "Save"
		});

		(api.get as any).mockResolvedValueOnce({
			data: [
				{
					_id: "learner-1",
					name: "Learner",
					email: "learner@example.com",
					age: 12,
					state: "GA",
					courseAccess: [assignedCourse.id],
					courseProgress: [],
					editUsers: false,
					saveEdit: "Save"
				}
			]
		});

		const wrapper = mount(CourseExplorer, {
			global: {
				plugins: [pinia]
			}
		});
		await flushPromises();

		await vi.waitFor(() => {
			expect(wrapper.text()).toContain("Preview code");
		});

		expect(wrapper.text()).toContain("Solution repo");
		expect(wrapper.text()).toContain("Heating curve data");
		expect(wrapper.text()).toContain("Rubric / answer key");
		expect(wrapper.text()).toContain("Course asset");
		expect(wrapper.html()).toContain(
			"chemistry-rubrics-answer-key.md%23heating-curve-key&amp;label=Rubric+%2F+answer+key"
		);
		expect(wrapper.html()).not.toContain(
			"chemistry-rubrics-answer-key.md%23heating-curve-key&amp;label=Course+asset"
		);
	});

	it("does not show a staff solution button for equivalent project and solution URLs", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const assignedCourse = coursesStore.courses[0];

		vi.spyOn(coursesStore, "loadCourseById").mockResolvedValue({
			id: assignedCourse.id,
			name: assignedCourse.name,
			modules: [
				{
					curriculum: [
						{
							content:
								"Use the shared graphics source as a reference build.",
							id: "shared-graphics-source",
							projectLink:
								"https://github.com/instruction-material/Java-Level-1/tree/main/JS2-Rainbow/",
							solutionLink:
								"https://github.com/instruction-material/Java-Level-1/tree/main/JS2-Rainbow",
							title: "Shared Graphics Source"
						}
					],
					id: "module-1",
					supplementalProjects: [],
					title: "Module 1"
				}
			]
		});

		appStore.setCurrentTutor({
			_id: "tutor-1",
			name: "Tutor",
			email: "tutor@example.com",
			age: 30,
			state: "GA",
			usersOfTutorLength: 1,
			coursePermissions: [assignedCourse.id],
			editTutors: false,
			saveEdit: "Save"
		});

		(api.get as any).mockResolvedValueOnce({
			data: [
				{
					_id: "learner-1",
					name: "Learner",
					email: "learner@example.com",
					age: 12,
					state: "GA",
					courseAccess: [assignedCourse.id],
					courseProgress: [],
					editUsers: false,
					saveEdit: "Save"
				}
			]
		});

		const wrapper = mount(CourseExplorer, {
			global: {
				plugins: [pinia]
			}
		});
		await flushPromises();

		await vi.waitFor(() => {
			expect(wrapper.text()).toContain("Project repo");
		});

		expect(wrapper.text()).not.toContain("Solution repo");
		expect(wrapper.findAll(".resource-link.is-project")).toHaveLength(1);
		expect(wrapper.findAll(".resource-link.is-solution")).toHaveLength(0);
	});

	it("keeps repository-root resources from posing as starter or solution links", async () => {
		const pinia = createPinia();
		setActivePinia(pinia);

		const appStore = useAppStore();
		const coursesStore = useCoursesStore();
		const assignedCourse =
			coursesStore.courses.find(course => course.id === "pygames") ??
			coursesStore.courses[0];
		const rootUrl =
			"https://github.com/instruction-material/PyGames/tree/main";
		const usacoRootUrl =
			"https://github.com/instruction-material/USACO-Bronze/tree/main";
		const starterUrl =
			"https://github.com/instruction-material/PyGames/tree/main/PG-01-pyg0-setup-editors-and-asset-workflow-supplemental-2/starter";
		const solutionUrl =
			"https://github.com/instruction-material/PyGames/tree/main/PG-01-pyg0-setup-editors-and-asset-workflow-supplemental-2/solution";

		vi.spyOn(coursesStore, "loadCourseById").mockResolvedValue({
			id: assignedCourse.id,
			name: assignedCourse.name,
			modules: [
				{
					curriculum: [
						{
							content:
								"This item has only the broad repository root and should not show a resource action.",
							id: "broad-pygame-root",
							projectLink: rootUrl,
							solutionLink: rootUrl,
							title: "Broad PyGame Root"
						},
						{
							content:
								"This reference archive intentionally points to the full repo.",
							id: "pygame-reference-archive",
							projectLink: rootUrl,
							title: "Reference Archive: PyGame Workspace"
						},
						{
							content:
								"Browse the full Bronze repo bank when the curated course spine is not enough practice.",
							id: "usaco-problem-bank",
							projectLink: usacoRootUrl,
							title: "Problem Bank: Full Bronze Repo"
						},
						{
							content:
								"This item points to a concrete starter and solution folder.",
							id: "specific-pygame-folder",
							projectLink: starterUrl,
							solutionLink: solutionUrl,
							title: "Specific PyGame Starter"
						}
					],
					id: "module-1",
					supplementalProjects: [],
					title: "Module 1"
				}
			]
		});

		appStore.setCurrentTutor({
			_id: "tutor-1",
			name: "Tutor",
			email: "tutor@example.com",
			age: 30,
			state: "GA",
			usersOfTutorLength: 1,
			coursePermissions: [assignedCourse.id],
			editTutors: false,
			saveEdit: "Save"
		});

		(api.get as any).mockResolvedValueOnce({
			data: [
				{
					_id: "learner-1",
					name: "Learner",
					email: "learner@example.com",
					age: 12,
					state: "GA",
					courseAccess: [assignedCourse.id],
					courseProgress: [],
					editUsers: false,
					saveEdit: "Save"
				}
			]
		});

		const wrapper = mount(CourseExplorer, {
			global: {
				plugins: [pinia]
			}
		});
		await flushPromises();

		await vi.waitFor(() => {
			expect(wrapper.text()).toContain("Broad PyGame Root");
			expect(wrapper.text()).toContain(
				"Reference Archive: PyGame Workspace"
			);
			expect(wrapper.text()).toContain("Problem Bank: Full Bronze Repo");
			expect(wrapper.text()).toContain("Specific PyGame Starter");
		});

		expect(
			wrapper
				.find(`a.resource-link.is-project[href="${rootUrl}"]`)
				.exists()
		).toBe(false);
		expect(
			wrapper
				.find(`a.resource-link.is-solution[href="${rootUrl}"]`)
				.exists()
		).toBe(false);
		expect(
			wrapper
				.find(`a.resource-link.is-reference[href="${rootUrl}"]`)
				.exists()
		).toBe(true);
		expect(
			wrapper
				.find(`a.resource-link.is-reference[href="${usacoRootUrl}"]`)
				.exists()
		).toBe(true);
		expect(
			wrapper
				.find(`a.resource-link.is-reference[href="${rootUrl}"]`)
				.text()
		).toContain("Source archive");
		expect(
			wrapper
				.find(`a.resource-link.is-reference[href="${usacoRootUrl}"]`)
				.text()
		).toContain("Problem bank");
		expect(
			wrapper
				.find(`a.resource-link.is-project[href="${starterUrl}"]`)
				.exists()
		).toBe(true);
		expect(
			wrapper
				.find(`a.resource-link.is-solution[href="${solutionUrl}"]`)
				.exists()
		).toBe(true);
		expect(wrapper.findAll(".resource-link.is-project")).toHaveLength(1);
		expect(wrapper.findAll(".resource-link.is-solution")).toHaveLength(1);
		expect(wrapper.findAll(".resource-link.is-reference")).toHaveLength(2);
	});
	it("carries authorized learner IDs across links and honors manual selection", async () => {
		const app = useAppStore();
		const courses = useCoursesStore();
		const assignedCourse = courses.courses[0];
		app.setCurrentTutor({
			_id: "teacher",
			name: "Teacher",
			email: "teacher@example.invalid",
			age: 30,
			state: "GA",
			usersOfTutorLength: 2,
			coursePermissions: [assignedCourse.id],
			editTutors: false,
			saveEdit: "Save"
		});
		vi.mocked(api.get).mockResolvedValue({
			data: ["a", "b"].map(id => ({
				_id: id,
				name: "Same name",
				email: "shared@example.invalid",
				age: 12,
				state: "GA",
				courseAccess: [assignedCourse.id],
				courseProgress: [],
				editUsers: false,
				saveEdit: "Save"
			}))
		});
		vi.spyOn(courses, "loadCourseById").mockResolvedValue({
			id: assignedCourse.id,
			name: assignedCourse.name,
			modules: [
				{
					id: "module",
					title: "Lesson",
					curriculum: [],
					supplementalProjects: []
				}
			]
		});
		const route = reactive({
			query: { learner: "b" } as Record<string, string>,
			hash: ""
		});
		const replace = vi.fn(
			async (target: { query: Record<string, string> }) => {
				route.query = target.query;
			}
		);
		const wrapper = mount(CourseExplorer, {
			global: {
				provide: {
					[routeLocationKey as symbol]: route,
					[routerKey as symbol]: { replace }
				}
			}
		});
		await flushPromises();
		expect(
			wrapper.get<HTMLSelectElement>("#learner-select").element.value
		).toBe("b");
		await wrapper.get("#learner-select").setValue("a");
		await flushPromises();
		expect(replace).toHaveBeenCalledWith({ query: {}, hash: "" });
		expect(
			wrapper.get<HTMLSelectElement>("#learner-select").element.value
		).toBe("a");
		route.query = { learner: "b" };
		await flushPromises();
		expect(
			wrapper.get<HTMLSelectElement>("#learner-select").element.value
		).toBe("b");
		route.query = { learner: "foreign" };
		await flushPromises();
		expect(wrapper.text()).toContain("unavailable in your teaching scope");
		expect(
			wrapper.get<HTMLSelectElement>("#learner-select").element.value
		).toBe("");
		expect(api.put).not.toHaveBeenCalled();
		wrapper.unmount();
	});

	it.each(
		["learner", "instructor"].flatMap(role => [
			{
				role,
				module: "ai-level-1-fai0-setup-and-tooling",
				folders: ["FAI1-Dog-Class", "FAI1-Deck-of-Cards"]
			},
			{
				role,
				module: "ai-level-1-unit-2-stacks-queues-and-traversal-intuition",
				folders: [
					"FAI4-Practice-with-Stacks",
					"FAI4-Practice-with-Queues",
					"FAI-Queues"
				]
			}
		])
	)(
		"offers legacy AI source actions from $module for $role",
		async ({ role, module, folders }) => {
			const pinia = createPinia();
			setActivePinia(pinia);
			const app = useAppStore();
			app.setCurrentUser({
				_id: "ai-leaf-learner",
				name: "Learner",
				email: "learner@example.invalid",
				age: 14,
				state: "GA",
				courseAccess: ["ai-level-1"],
				courseProgress: [],
				editUsers: false,
				saveEdit: "Save"
			});
			if (role === "instructor") {
				app.setCurrentTutor({
					_id: "ai-leaf-tutor",
					name: "Tutor",
					email: "tutor@example.invalid",
					age: 30,
					state: "GA",
					coursePermissions: ["ai-level-1"],
					usersOfTutorLength: 0,
					editTutors: false,
					saveEdit: "Save"
				});
				app.setUsers([app.currentUser!]);
				vi.mocked(api.get).mockResolvedValueOnce({
					data: [app.currentUser!]
				});
			}
			window.history.replaceState({}, "", `/courses#${module}`);
			const wrapper = mount(CourseExplorer, {
				global: { plugins: [pinia] }
			});
			try {
				await flushPromises();
				await vi.waitFor(() =>
					expect(wrapper.find(".lesson-view-toggle").exists()).toBe(
						true
					)
				);
				await wrapper
					.findAll(".lesson-view-toggle button")
					.find(button => button.text() === "Projects")!
					.trigger("click");
				await flushPromises();
				const actions = wrapper
					.findAll("a.is-ide-starter")
					.map(
						link =>
							new URL(
								link.attributes("href"),
								"https://example.invalid"
							)
					);
				await wrapper
					.findAll(".lesson-view-toggle button")
					.find(button => button.text() === "Supplemental Projects")!
					.trigger("click");
				await flushPromises();
				actions.push(
					...wrapper
						.findAll("a.is-ide-starter")
						.map(
							link =>
								new URL(
									link.attributes("href"),
									"https://example.invalid"
								)
						)
				);
				for (const folder of folders) {
					const matches = actions.filter(url =>
						url.searchParams
							.get("starterUrl")
							?.endsWith(`/${folder}`)
					);
					expect(matches.length, folder).toBeGreaterThan(0);
					for (const action of matches) {
						expect(action.pathname).toBe("/ide");
						expect(action.searchParams.get("course")).toBe(
							"ai-level-1"
						);
						expect(action.searchParams.get("mode")).toBe("data");
						expect(action.searchParams.get("projectKey")).toContain(
							"ai-level-1:"
						);
						expect(action.searchParams.get("starterUrl")).toMatch(
							/\/tree\/[a-f0-9]{40}\//
						);
					}
				}
				expect(
					actions.some(url =>
						/\/tree\/[a-f0-9]{40}$/.test(
							url.searchParams.get("starterUrl") ?? ""
						)
					)
				).toBe(false);
				expect(api.put).not.toHaveBeenCalled();
			} finally {
				wrapper.unmount();
			}
		}
	);
});
