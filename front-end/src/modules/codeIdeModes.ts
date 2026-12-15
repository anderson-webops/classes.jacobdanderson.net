import type { PythonIdeMode } from "./pythonIde";

export const codeIdeModes = {
	turtle: { label: "Turtle", execution: "browser", source: "python" },
	python: { label: "Python", execution: "browser", source: "python" },
	data: { label: "Data / AI", execution: "browser", source: "python" },
	pgzero: { label: "PyGame Zero", execution: "browser", source: "python" },
	java: { label: "Java", execution: "preview", source: "java" },
	karel: { label: "Karel Java", execution: "preview", source: "java" },
	web: { label: "Web", execution: "local", source: "web" },
	c: { label: "C17", execution: "local", source: "c" },
	cpp: { label: "C++", execution: "local", source: "cpp" },
	swift: { label: "SwiftUI", execution: "local", source: "swift" },
	rust: { label: "Rust", execution: "local", source: "rust" },
	linux: { label: "Linux", execution: "local", source: "linux" },
	assembly: { label: "Assembly", execution: "local", source: "assembly" }
} as const satisfies Record<
	PythonIdeMode,
	{
		label: string;
		execution: "browser" | "local" | "preview";
		source: string;
	}
>;
export const modeKeys = Object.keys(codeIdeModes) as PythonIdeMode[];
export function executionLabel(mode: PythonIdeMode) {
	return {
		browser: "Runs in browser",
		preview: "Java preview",
		local: "Run locally"
	}[codeIdeModes[mode].execution];
}
