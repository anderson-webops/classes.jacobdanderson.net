import { expect, it } from "vitest";
import { assemblyBuildInstructions } from "@/modules/assemblyBuildInstructions";
import {
	assemblyCourseProjectKey,
	assemblyImportFiles
} from "@/modules/assemblyProjectResources";
import { assemblyCourse } from "@/stores/courses/assembly";

it("keeps the three archive pathways optional and exports complete separate roles", () => {
	const archive = assemblyCourse.modules.find(module => module.kind === "appendix");
	expect(archive?.title).toBe("Optional Assembly Pathways and Studio Archive");

	for (const { title, files, check } of [
		{
			title: "ASM13 Expansion Ideas and Next Steps: Core Project",
			files: ["routine.S", "main.c", "helper.c"],
			check: "objdump -r routine.o"
		},
		{
			title: "Next Steps Transfer Practice",
			files: ["routine.S", "main.c", "compare.c"],
			check: "--target=aarch64-linux-gnu"
		},
		{
			title: "Next Steps Extension Practice",
			files: ["routine.S", "main.c"],
			check: "paddd"
		}
	]) {
		const item = archive?.supplementalProjects.find(item => item.title === title);
		expect(item?.ideImport, title).toBe(true);
		expect(item?.learningPath, title).toMatch(/^(?:choice|challenge)$/);
		expect(item?.content, title).toContain(check);
		const projectKeys = [];
		for (const { path, role, url } of [
			{ path: "starter", role: "starter" as const, url: item?.projectLink },
			{ path: "solution", role: "reference" as const, url: item?.solutionLink }
		]) {
			expect(url, title).toBeTruthy();
			const selected = assemblyImportFiles(url!);
			expect(selected?.map(file => file.name)).toEqual([
				...files.map(file => `${path}/${file}`),
				"README.md"
			]);
			const instructions = assemblyBuildInstructions(
				selected!.map(({ name }) => ({ name, content: "" })),
				url
			).join("\n");
			expect(instructions).toContain(`cd ${path}`);
			expect(instructions).toContain(`${files.join(" ")} -o lab`);
			projectKeys.push(assemblyCourseProjectKey("assembly", title, role, url!));
		}
		expect(new Set(projectKeys).size).toBe(2);
	}
});
