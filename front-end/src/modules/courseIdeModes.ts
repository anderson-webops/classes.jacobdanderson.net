import type { PythonIdeMode } from "./pythonIde";
import { assemblyCourseResource } from "@/modules/assemblyProjectResources";
import { c17CourseResource } from "@/modules/c17ProjectResources";
import { parseGitHubResource } from "@/modules/codePreview";
import { javascriptCourseResource } from "@/modules/javascriptCourseResources";
import { linuxCourseResource } from "@/modules/linuxProjectResources";
import { networkCourseResource } from "@/modules/networkProjectResources";
import { physicsLevel2CourseResource } from "@/modules/physicsLevel2ProjectResources";
import { rustCourseResource } from "@/modules/rustProjectResources";
import { swiftCourseResource } from "@/modules/swiftProjectResources";
import { restoredUsacoResource } from "@/modules/usacoProjectResources";
import { webCourseResource } from "@/modules/webProjectResources";
import { CODE_EXTENSION_RE } from "./codeIdeFiles";

const pythonIdeCourseModes: Record<string, PythonIdeMode> = {
	"intro-to-swift-app-development": "swift",
	"web-development-foundations": "web",
	"rust-systems-security": "rust",
	"linux-systems": "linux",
	assembly: "assembly",
	"c-systems-engineering": "c",
	"c-level-1": "cpp",
	"cpp-level-1": "cpp",
	"cpp-level-2": "cpp",
	"cpp-level-3": "cpp",
	"data-structures-and-algorithms-in-cpp": "cpp",
	"design-patterns-in-cpp": "cpp",
	"ai-level-1": "data",
	"ap-computer-science-a": "java",
	"data-science-in-python": "data",
	"design-patterns-in-java": "java",
	"design-patterns-in-java-part-2": "java",
	"java-level-1": "karel",
	"java-level-2": "java",
	"java-level-3": "java",
	"java-databases-and-http": "java",
	"machine-learning": "data",
	pygames: "pgzero",
	"pygames-classroom": "pgzero",
	"python-level-1": "turtle",
	"python-level-1-classroom": "turtle",
	"python-level-2": "python",
	"python-level-2-classroom": "python",
	"python-level-3": "python",
	"python-networking": "python",
	"software-testing": "python",
	"python-to-java-and-cpp-bridge": "java",
	"pythonic-design-patterns": "python"
};

export function pythonIdeModeForCourseId(courseId: string | null | undefined) {
	return courseId && Object.hasOwn(pythonIdeCourseModes, courseId)
		? pythonIdeCourseModes[courseId]
		: null;
}

export function isKnownCourseWorksheetResource(url: string) {
	const resource = parseGitHubResource(url);
	return (
		!!resource &&
		resource.owner.toLowerCase() === "instruction-material" &&
		((resource.repo.toLowerCase() ===
			"data-structures-and-algorithms-in-cpp" &&
			[
				"DSCPP1-Task-Manager-CLI/README.md",
				"DSCPP2-Graph-Navigation/README.md",
				"DSCPP3-Markov-Text-Generator/README.md",
				"DSCPP4-Recursive-Maze-Pathfinder/README.md",
				"DSCPP5-Quicksort-Toolkit/README.md",
				"DSA-08-dscpp0-setup-and-positioning/README.md",
				"DSA-01-dscpp0-setup-and-positioning-supplemental-2/README.md",
				"DSA-02-dscpp0-setup-and-positioning-supplemental-3/README.md"
			].includes(resource.path)) ||
			(resource.repo.toLowerCase() === "python-level-3" &&
				/^AM6-Big-O-Analysis(?:\/|$)/.test(resource.path)) ||
			(resource.repo.toLowerCase() === "cpp-level-3" &&
				(/^(?:CPPI0-Warnings-and-Debugger-Notebook|CPPI2-Recursion-Trace-Drill|CPPI3-Container-Tradeoff-Audit|CPPI4-Ownership-Rewrite-Reflection)(?:\/|$)/.test(
					resource.path
				) ||
					[
						"CPPI5-Template-Error-Reading-Drill/WORKSHEET.md",
						"CPPI6-Enum-vs-Polymorphic-State-Review/WORKSHEET.md"
					].includes(resource.path))))
	);
}

export function pythonIdeModeForCourseResource(courseId: string, url: string) {
	if (javascriptCourseResource(url, courseId)?.courseId === courseId)
		return "web";
	const resource = parseGitHubResource(url);
	if (!resource || isKnownCourseWorksheetResource(url)) return null;
	if (courseId === "intro-to-swift-app-development")
		return swiftCourseResource(url) ? "swift" : null;
	if (
		courseId === "software-testing" &&
		webCourseResource(url)?.definition.project === "credit-limit-testing"
	) {
		return "web";
	}
	if (courseId === "web-development-foundations") {
		const selected = webCourseResource(url);
		return selected && selected.definition.workflow !== "offline-typescript"
			? "web"
			: null;
	}
	if (courseId === "network-security") {
		return webCourseResource(url)?.definition.workflow ===
			"offline-typescript"
			? "web"
			: null;
	}
	if (resource.mode === "blob" && !CODE_EXTENSION_RE.test(resource.path))
		return null;
	if (
		courseId === "java-level-1" &&
		resource.owner.toLowerCase() === "instruction-material" &&
		resource.repo.toLowerCase() === "java-level-1"
	) {
		return resource.path.startsWith("Karel-Worlds/") ? "karel" : "java";
	}
	if (courseId === "network-systems")
		return networkCourseResource(url) ? "linux" : null;
	if (courseId === "linux-systems")
		return linuxCourseResource(url) ? "linux" : null;
	if (courseId === "assembly")
		return assemblyCourseResource(url) ? "assembly" : null;
	if (courseId === "rust-systems-security")
		return rustCourseResource(url) ? "rust" : null;
	if (courseId === "c-systems-engineering")
		return c17CourseResource(url) ? "c" : null;
	if (courseId === "physics-level-2")
		return physicsLevel2CourseResource(url) ? "python" : null;
	if (courseId.startsWith("usaco-")) {
		return (
			restoredUsacoResource(
				courseId,
				resource.owner,
				resource.repo,
				resource.path
			)?.mode ?? null
		);
	}
	if (
		/\.(?:cc|cpp|cxx)$/i.test(resource.path) ||
		(courseId === "python-to-java-and-cpp-bridge" &&
			(/(?:^|\/)cpp(?:\/|$)/i.test(resource.path) ||
				/^PTJ6-Python-to-CPP-Console-Port(?:\/|$)/.test(resource.path)))
	) {
		return "cpp";
	}
	if (/\.(?:c|h|hpp)$/i.test(resource.path)) return null;
	return pythonIdeModeForCourseId(courseId);
}
