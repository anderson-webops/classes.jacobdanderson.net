import { createPinia, setActivePinia } from "pinia";
import { describe, expect, it } from "vitest";
import { assemblyCourseProjectKey } from "@/modules/assemblyProjectResources";
import { isLessonLearningItem } from "@/modules/courseLessonPresentation";
import { useAppStore } from "@/stores/app";
import { useCoursesStore } from "@/stores/courses";
import { assemblyCourse } from "@/stores/courses/assembly";

const EXPECTED_PRIMARY_SEQUENCE = [
	"ASM0 Setup and Tooling",
	"Unit 1: Machine Model and Toolchain",
	"Unit 2: Registers and Data Movement",
	"Unit 3: Arithmetic and Logic",
	"Unit 4: Branching and Loops",
	"Unit 5: The Stack and Function Calls",
	"Unit 6: Calling Conventions and ABI",
	"Unit 7: Memory Addressing and Data Structures",
	"Unit 8: System Calls and Runtime Interaction",
	"Unit 9: Reading Compiler Output",
	"Unit 10: Debugging at Instruction Level",
	"Unit 11: Performance and Code Shape",
	"Unit 12: Security and Reliability Visibility"
];

const REQUIRED_TRACE_IDS = [
	"assembly-unit-1-machine-model-and-toolchain-supplemental-register-trace-worksheet-machine-model-and-toolchain",
	"assembly-unit-3-arithmetic-and-logic-supplemental-register-trace-worksheet-arithmetic-and-logic",
	"assembly-unit-8-system-calls-and-runtime-interaction-supplemental-system-call-transfer-practice"
];

function requireModule(title: string) {
	const module = assemblyCourse.modules.find(
		candidate => candidate.title === title
	);
	if (!module) throw new Error(`Expected Assembly module ${title}.`);
	return module;
}

describe("assembly learner flow", () => {
	it("keeps thirteen baseline units and one optional pathway archive", () => {
		expect(
			assemblyCourse.modules.slice(0, 13).map(module => module.title)
		).toEqual(EXPECTED_PRIMARY_SEQUENCE);
		expect(assemblyCourse.modules).toHaveLength(14);
		expect(assemblyCourse.modules[13]).toMatchObject({
			kind: "appendix",
			title: "Optional Assembly Pathways and Studio Archive"
		});
	});

	it("gives every baseline unit pacing, trace targets, and explicit paths", () => {
		for (const module of assemblyCourse.modules.slice(0, 13)) {
			expect(module.estimatedTime, module.title).toMatch(/session/);
			expect(
				module.keyBlocks?.length,
				module.title
			).toBeGreaterThanOrEqual(5);
			expect(
				module.curriculum.every(item => item.learningPath === "core"),
				module.title
			).toBe(true);
			for (const item of module.supplementalProjects) {
				if (REQUIRED_TRACE_IDS.includes(item.id ?? "")) {
					const core = module.curriculum.find(candidate =>
						candidate.title.startsWith("Core Project:")
					)!;
					expect(item.learningPath).toBe("core");
					expect(item.ideImport).toBe(true);
					expect(item.projectLink).toBe(core.projectLink);
					expect(item.solutionLink).toBe(core.solutionLink);
					expect(item.content).toContain("same saved");
				} else {
					expect(["choice", "challenge"], item.title).toContain(
						item.learningPath
					);
				}
			}
			expect(module.curriculum[0]?.content, module.title).toContain(
				"**Course flow:**"
			);
		}
		expect(
			assemblyCourse.modules
				.flatMap(module => module.supplementalProjects)
				.filter(item => item.learningPath === "core")
				.map(item => item.id)
		).toEqual(REQUIRED_TRACE_IDS);
	});

	it("moves architecture comparisons and repeat studios out of the required path", () => {
		const archive = requireModule(
			"Optional Assembly Pathways and Studio Archive"
		);
		const curriculumCount = assemblyCourse.modules.reduce(
			(total, module) => total + module.curriculum.length,
			0
		);
		const optionCount = assemblyCourse.modules.reduce(
			(total, module) => total + module.supplementalProjects.length,
			0
		);
		const archiveText = [
			...archive.curriculum,
			...archive.supplementalProjects
		]
			.map(item => `${item.title}\n${item.content}`)
			.join("\n");

		// Units 1 and 3 each consolidate four short cards into one complete reading.
		expect(curriculumCount).toBe(55);
		expect(optionCount).toBe(67);
		expect(archive.supplementalProjects).toHaveLength(29);
		expect(archiveText).toContain("ASM13 Expansion Ideas and Next Steps");
		expect(archiveText).toContain("Assembly Lab 15: Stack Trace Studio");
		expect(archiveText).toContain(
			"Assembly Lab 16: ABI Integration Studio"
		);
		expect(archiveText).toContain("Assembly Lab 17: Reverse Trace Studio");
	});

	it("pins one executable target and makes ABI obligations testable", () => {
		const setup = requireModule("ASM0 Setup and Tooling");
		const calls = requireModule("Unit 6: Calling Conventions and ABI");
		const readiness = setup.curriculum.find(
			item => item.title === "Setup and Trace Readiness Checklist"
		);
		const setupText = setup.curriculum.map(item => item.content).join("\n");

		expect(setupText).toContain("x86-64 Linux");
		expect(setupText).toContain("System V AMD64 ABI");
		expect(setupText).toContain(".intel_syntax noprefix");
		expect(setupText).toContain("wsl --list --verbose");
		expect(setupText).toContain("emulated x86-64 guest");
		expect(setupText).toContain("Expect `Linux` and `x86_64`");
		expect(readiness?.content).toContain("objdump -Mintel");
		expect(calls.curriculum[0]?.content).toContain(
			"preserve every callee-saved register touched"
		);
		expect(calls.curriculum[0]?.content).toContain(
			"maintain stack alignment"
		);
	});

	it("ends with bounded defensive reverse engineering on owned fixtures", () => {
		const endpoint = requireModule(
			"Unit 12: Security and Reliability Visibility"
		);
		const contract = endpoint.curriculum.find(
			item => item.title === "Toy Program Trace Checklist"
		);

		expect(endpoint.curriculum[0]?.content).toContain(
			"course-owned toy binaries"
		);
		expect(endpoint.curriculum[0]?.content).toContain(
			"avoid exploit development or third-party targets"
		);
		expect(contract?.content).toContain(
			"does not target third-party software"
		);
		expect(contract?.content).toContain(
			"Pseudocode output matches the toy binary"
		);
	});
});

it("continues each archive activity in its original role-specific project", async () => {
	const prefix =
		"assembly-optional-assembly-pathways-and-studio-archive-supplemental-";
	const continuations = [
		[
			"expansion-ideas-and-next-steps",
			"register-trace-worksheet-expansion-ideas-and-next-steps"
		],
		["stack-trace-studio", "extension-challenge-stack-trace-studio"],
		[
			"abi-integration-studio",
			"extension-challenge-abi-integration-studio"
		],
		["reverse-trace-studio", "extension-challenge-reverse-trace-studio"]
	];
	for (const instructor of [false, true]) {
		setActivePinia(createPinia());
		if (instructor) {
			useAppStore().setCurrentTutor({
				_id: "assembly-archive-tutor",
				name: "Archive instructor",
				email: "tutor@example.invalid",
				age: 30,
				state: "UT",
				usersOfTutorLength: 0,
				coursePermissions: ["assembly"],
				editTutors: false,
				saveEdit: "Save"
			});
		}
		const course = await useCoursesStore().loadCourseById("assembly");
		const readings = course!.modules.flatMap(module => module.curriculum);
		const setup = readings.find(
			item =>
				item.id ===
				"assembly-asm0-setup-and-tooling-curriculum-asm0-project-0-target-and-trace-readiness"
		);
		expect(setup).toBeDefined();
		expect(isLessonLearningItem(setup!)).toBe(true);
		const capstone = readings.find(item =>
			item.content.includes(
				"Review these checks after Reverse-Engineer a Toy Program"
			)
		);
		expect(capstone?.aliases).toContain(
			"assembly-unit-12-security-and-reliability-visibility-curriculum-asm12-defensive-reverse-trace-completion-contract"
		);
		expect(isLessonLearningItem(capstone!)).toBe(true);
		const items = course?.modules.find(
			module => module.kind === "appendix"
		)?.supplementalProjects;
		expect(items).toBeDefined();
		for (const [projectSlug, continuationSlug] of continuations) {
			const project = items!.find(
				item => item.id === `${prefix}core-project-${projectSlug}`
			);
			const continuation = items!.find(
				item => item.id === `${prefix}${continuationSlug}`
			);
			expect(project?.projectLink, projectSlug).toBeTruthy();
			expect(continuation?.projectLink, continuationSlug).toBe(
				project?.projectLink
			);
			expect(continuation?.ideImport).toBe(true);
			expect(continuation?.id).not.toBe(project?.id);
			const starter = (id: string) =>
				assemblyCourseProjectKey(
					"assembly",
					id,
					"starter",
					project!.projectLink!
				);
			expect(starter(continuation!.id)).toBe(starter(project!.id));
			if (instructor) {
				expect(continuation!.solutionLink).toBe(project!.solutionLink);
				const reference = (id: string) =>
					assemblyCourseProjectKey(
						"assembly",
						id,
						"reference",
						project!.solutionLink!
					);
				expect(reference(continuation!.id)).toBe(
					reference(project!.id)
				);
				expect(reference(project!.id)).not.toBe(starter(project!.id));
			} else {
				expect(continuation!.solutionLink).toBeUndefined();
			}
		}
	}
});
