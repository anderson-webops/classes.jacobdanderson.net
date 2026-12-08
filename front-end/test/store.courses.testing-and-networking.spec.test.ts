import { createPinia, setActivePinia } from "pinia";
import { expect, it } from "vitest";
import { coursePathwayMaps } from "@/modules/coursePathwayMaps";
import { pythonIdeModeForCourseResource } from "@/modules/pythonIde";
import { webBuildInstructions } from "@/modules/webBuildInstructions";
import { webImportFiles } from "@/modules/webProjectResources";
import { useAppStore } from "@/stores/app";
import { useCoursesStore } from "@/stores/courses";

it.each([
	"software-testing",
	"python-networking",
	"java-databases-and-http"
] as const)("checks the new course workflow for %s", async id => {
	setActivePinia(createPinia());
	const app = useAppStore();
	app.setCurrentTutor({
		_id: "tutor",
		name: "Tutor",
		email: "tutor@example.invalid",
		age: 30,
		state: "GA",
		usersOfTutorLength: 0,
		coursePermissions: [id],
		editTutors: false,
		saveEdit: "Save"
	});
	const store = useCoursesStore();
	const staff = (await store.loadCourseById(id))!;
	const assignments = staff.modules.flatMap(module =>
		[...module.curriculum, ...module.supplementalProjects].filter(
			item => item.projectLink
		)
	);
	expect(assignments.some(item => item.solutionLink)).toBe(true);
	for (const { ideImport, projectLink, solutionLink } of assignments) {
		expect(ideImport).toBe(true);
		const isWeb = projectLink!.includes("/ST2-JavaScript-Credit-Limit/");
		const mode = isWeb
			? "web"
			: id === "java-databases-and-http"
				? "java"
				: "python";
		expect(pythonIdeModeForCourseResource(id, projectLink!)).toBe(mode);
		if (isWeb) {
			expect(
				webImportFiles(projectLink!)?.map(({ name }) => name)
			).toEqual([
				"index.html",
				"examples.mjs",
				"budget.mjs",
				"budget.test.mjs",
				"README.md"
			]);
			expect(webBuildInstructions(projectLink)).toContain(
				"node --test budget.test.mjs"
			);
			if (solutionLink) {
				expect(
					webImportFiles(solutionLink)?.every(({ file }) =>
						file.path.includes("/solution/")
					)
				).toBe(true);
			}
		}
	}
	app.setCurrentTutor(null);
	app.setCurrentUser({
		_id: "learner",
		name: "Learner",
		email: "learner@example.invalid",
		age: 14,
		state: "GA",
		courseAccess: [id],
		editUsers: false,
		saveEdit: "Save"
	});
	const learner = (await store.loadCourseById(id))!;
	expect(
		learner.modules
			.flatMap(module => [
				...module.curriculum,
				...module.supplementalProjects
			])
			.some(item => item.solutionLink)
	).toBe(false);
	expect(
		coursePathwayMaps.some(path =>
			path.stages.some(stage => stage.courseIds.includes(id))
		)
	).toBe(true);
});
