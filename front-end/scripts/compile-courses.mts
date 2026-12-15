import process from "node:process";
import "../../scripts/course-raw-text-loader.mjs";

const { courseCatalog, loadRawCourse } =
	await import("../src/stores/courses/index");
const courses = [];
for (const { id, name } of courseCatalog) {
	const course = await loadRawCourse(id);
	if (!course || !Array.isArray(course.modules))
		throw new Error(`Could not compile ${id}`);
	courses.push({ id, name, course });
}
process.stdout.write(JSON.stringify(courses));
