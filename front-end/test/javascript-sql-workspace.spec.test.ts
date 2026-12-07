import { webcrypto } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { strFromU8, unzipSync } from "fflate";
import { afterEach, expect, it, vi } from "vitest";
import {
	javascriptCourseProjectKey,
	javascriptCourseResource
} from "@/modules/javascriptCourseResources";
import { javascriptSqlSources } from "@/modules/javascriptSqlResources";
import { createProjectArchive } from "@/modules/projectArchive";
import {
	createPythonIdeProject,
	loadPythonIdeStarterFilesFromGitHub,
	pythonIdeModeForCourseResource
} from "@/modules/pythonIde";
import { webBuildInstructions } from "@/modules/webBuildInstructions";
import { loadRawCourse } from "@/stores/courses/index";

const courseId = "javascript-level-2-javascript-master";

afterEach(() => vi.unstubAllGlobals());

it("keeps the three required and three optional SQL assignments in one workspace", async () => {
	const course = (await loadRawCourse(courseId))!;
	const module = course.modules.find(
		item => item.title === "JSM11 SQL and Schemas"
	)!;
	const core = module.curriculum.filter(item => item.projectLink);
	const optional = module.supplementalProjects;
	expect(core).toHaveLength(3);
	expect(optional).toHaveLength(3);
	for (const [items, path] of [
		[core, "core"],
		[optional, "choice"]
	] as const) {
		for (const item of items) {
			expect(item.learningPath).toBe(path);
			expect(item.projectLink).toBe(javascriptSqlSources.starter);
			expect(item.solutionLink).toBe(javascriptSqlSources.reference);
			expect(item.content).not.toMatch(
				/viewport|clean page load|console output/
			);
			const key = javascriptCourseProjectKey(
				courseId,
				item.id,
				"starter",
				item.projectLink!
			);
			expect(key).toBe(
				javascriptCourseProjectKey(
					courseId,
					core[0].id,
					"starter",
					item.projectLink!
				)
			);
			expect(key).not.toBe(
				javascriptCourseProjectKey(
					courseId,
					item.id,
					"reference",
					item.solutionLink!
				)
			);
		}
	}
});

it.each(Object.entries(javascriptSqlSources))(
	"imports and exports the SQL %s files",
	async (role, url) => {
		const source = javascriptCourseResource(url, courseId)!;
		expect(source.role).toBe(role);
		expect(pythonIdeModeForCourseResource(courseId, url)).toBe("web");
		expect(webBuildInstructions(url).join("\n")).toContain("sqlite3 -bail");
		vi.stubGlobal("crypto", webcrypto);
		vi.stubGlobal(
			"fetch",
			vi.fn(async (value: string) => {
				expect(value).toMatch(
					/^\/course-assets\/javascript-level-2\/sql-and-schemas-v1\//
				);
				return new Response(
					readFileSync(resolve("public", value.slice(1)))
				);
			})
		);
		const files = await loadPythonIdeStarterFilesFromGitHub(url, "web");
		expect(files.map(file => file.name)).toEqual(["lab.sql", "README.md"]);
		expect(files[0].content.includes("TODO:")).toBe(role === "starter");
		const project = createPythonIdeProject("web", {
			files,
			courseID: courseId,
			starterUrl: url
		});
		const archive = unzipSync(await createProjectArchive(project));
		for (const file of files) {
			const entry = Object.entries(archive).find(([name]) =>
				name.endsWith(`/${file.name}`)
			);
			expect(strFromU8(entry![1])).toBe(file.content);
		}
	}
);
