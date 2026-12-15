import type { Plugin } from "vite";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import process from "node:process";

interface CompiledCourse {
	id: string;
	name: string;
	course: unknown;
}
export function courseCatalogPlugin(root: string): Plugin {
	const source = path.join(root, "src/stores/courses/catalogSource.ts");
	const prefix = "virtual:classes-course/";
	const lessons = new Map<string, string>();
	return {
		name: "classes-course-catalog",
		apply: "build",
		enforce: "pre",
		resolveId(id) {
			if (id.startsWith(prefix)) return `\0${id}`;
		},
		load(id) {
			if (id.startsWith(`\0${prefix}`)) {
				const data = lessons.get(id.slice(1));
				if (!data) throw new Error("Unknown course module");
				return `export default JSON.parse(${JSON.stringify(data)});`;
			}
			if (id !== source) return;
			const output = execFileSync(
				process.execPath,
				[
					createRequire(
						path.join(root, "../back-end/package.json")
					).resolve("tsx/cli"),
					"scripts/compile-courses.mts"
				],
				{ cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
			);
			const catalog: CompiledCourse[] = JSON.parse(output);
			const entries = catalog.map(({ id: courseID, name, course }) => {
				const key = prefix + courseID;
				lessons.set(key, JSON.stringify(course));
				return `{ ...${JSON.stringify({ id: courseID, name })}, load: () => import(${JSON.stringify(key)}).then(module => module.default) }`;
			});
			return `export const courseCatalog = [${entries.join(",")}];
 export const normalizeRawCourse = (_id, course) => course;`;
		}
	};
}
