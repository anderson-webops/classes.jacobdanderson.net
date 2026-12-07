import type { RawCourse } from "./types";

const LOW_LEVEL_SECURITY_PRACTICE_PACK =
	"/course-assets/low-level-security/low-level-security-practice-pack.md";
const LOW_LEVEL_SECURITY_VERIFICATION_GUIDE =
	"/course-assets/low-level-security/low-level-security-verification-guide.md";

type SecurityLabMode = "core" | "extension";
type SecurityLabPurpose =
	"core" | "extension-challenge" | "transfer-practice" | "extension-practice";

function stableVariantIndex(seed: string, count: number) {
	let hash = 2166136261;

	for (const character of seed) {
		hash ^= character.charCodeAt(0);
		hash = Math.imul(hash, 16777619) >>> 0;
	}

	return hash % count;
}

function securityLabFocus(topic: string) {
	const source = topic.toLowerCase();

	if (source.includes("low-level security lab 7")) {
		return "sanitizer-output triage, minimal repro notes, failing-input classification, local impact wording, and a scoped patch proposal";
	}
	if (source.includes("low-level security lab 8")) {
		return "bounds regression matrices, exact-fit strings, rejected oversized input, terminator evidence, and byte-level before-and-after checks";
	}
	if (source.includes("low-level security lab 9")) {
		return "binary parser hardening, length-field validation, malformed records, endian assumptions, and negative fixtures";
	}
	if (source.includes("low-level security lab 10")) {
		return "integer-state safety, overflow checks, signed and unsigned boundaries, counter wraparound, and invariant-preserving updates";
	}
	if (source.includes("low-level security lab 11")) {
		return "fuzz-seed reduction, crash reproduction, sanitizer stack-trace interpretation, regression corpus preservation, and fix verification";
	}
	if (source.includes("low-level security lab 12")) {
		return "patch-review handoff, root-cause summary, narrow remediation, residual-risk notes, and maintainer-facing verification commands";
	}
	if (source.includes("memory layout")) {
		return "memory-region observation, address comparison, compiler-warning hygiene, and a short explanation of what changes between runs";
	}
	if (source.includes("bounds") || source.includes("copy")) {
		return "capacity checks, terminator handling, exact-fit inputs, oversized inputs, and explicit status reporting";
	}
	if (source.includes("parser") || source.includes("binary input")) {
		return "trust-boundary parsing, length validation, malformed-input rejection, and named negative tests";
	}
	if (source.includes("integer") || source.includes("ring")) {
		return "range validation, overflow-aware arithmetic, state invariants, and failed-operation behavior";
	}
	if (source.includes("sanitizer") || source.includes("fuzz")) {
		return "reproduction commands, sanitizer output, seed corpus management, crash triage, and regression preservation";
	}
	if (source.includes("patching") || source.includes("responsible")) {
		return "root-cause notes, narrow patch reasoning, regression checks, and responsible local-only research boundaries";
	}
	if (source.includes("offensive")) {
		return "defensive interpretation of the lab behavior, strict local scope, mitigation notes, and a hardening-oriented conclusion";
	}

	return `${securityLabLabel(topic)} local-only security evidence, clear assumptions, tool output, a patch or hardening decision, and a regression check`;
}

function securityLabPurposeText(
	topic: string,
	mode: SecurityLabMode,
	purpose: SecurityLabPurpose
) {
	const label = securityLabLabel(topic);
	const focus = securityLabFocus(topic);

	if (mode === "core") {
		return {
			artifact: "core security lab",
			path: `Build the **${label}** baseline first: reproduce the intended behavior around ${focus}, document the local boundary, and confirm one standard scenario plus one defensive edge case.`
		};
	}

	const textByPurpose: Record<
		Exclude<SecurityLabPurpose, "core">,
		{ artifact: string; path: string }
	> = {
		"extension-challenge": {
			artifact: "extension challenge security lab",
			path: `Add one meaningful **${label}** constraint beyond the core lab, such as a stricter input rule, stronger sanitizer evidence, or a clearer mitigation decision tied to ${focus}.`
		},
		"transfer-practice": {
			artifact: "transfer-practice security lab",
			path: `Move the **${label}** defensive method to a changed fixture, data layout, build flag, or record format so the invariant for ${focus} is tested outside the original example.`
		},
		"extension-practice": {
			artifact: "extension-practice security lab",
			path: `Make an independent **${label}** hardening pass with a stronger edge-case suite, a tighter audit note, and one limitation that remains outside the local ${focus} lab.`
		}
	};

	return textByPurpose[purpose === "core" ? "extension-challenge" : purpose];
}

function securityLabProjectContent(
	topic: string,
	mode: SecurityLabMode,
	purpose: SecurityLabPurpose = mode === "core"
		? "core"
		: "extension-challenge"
) {
	const label = securityLabLabel(topic);
	const purposeText = securityLabPurposeText(topic, mode, purpose);
	const variant = stableVariantIndex(`${label}|${mode}|${purpose}`, 4);
	const scopeReminder = [
		`Use only the provided **${label}** fixture, starter files, and local defensive evidence.`,
		`Keep **${label}** inside the owned local lab: no public systems, no third-party targets, and no scope expansion.`,
		`Treat **${label}** as a defensive local fixture; all claims need evidence from the supplied toy target or starter.`,
		`The authorization scope for **${label}** is the provided local lab artifact, repeatable tooling, and a rollback path for every change.`
	][variant];
	const requiredWork = [
		[
			"1. State the local lab boundary and the exact toy target or starter being inspected.",
			`2. Build and run **${label}** with the expected defensive tooling, such as warnings, sanitizers, debugger output, or structured trace logs where relevant.`,
			`3. Test **${label}** with one standard scenario, one malformed or boundary case, and one regression case that confirms the final behavior is intentional.`,
			`4. Write a short **${label}** audit note naming the violated assumption, the fix or hardening choice, and the evidence that supports the conclusion.`
		],
		[
			"1. Name the owned fixture, protected behavior, toolchain, and stop condition before running commands.",
			"2. Capture baseline output first, then change only one input, build flag, parser rule, or memory operation at a time.",
			"3. Compare a standard run, a malformed run, and a regression run after the fix or hardening change.",
			"4. Write an audit note that separates observation, root cause, patch decision, and verification evidence."
		],
		[
			"1. Define the local target, allowed files, expected safe behavior, and evidence source for this lab.",
			"2. Reproduce the relevant behavior with current compiler, sanitizer, debugger, or log evidence.",
			"3. Apply the smallest useful fix or hardening step, then rerun the original case plus a boundary case.",
			"4. Record the invariant that remains true and the command or trace that proves it."
		],
		[
			"1. Write the scope line first: local fixture, allowed tooling, data that may be observed, and rollback path.",
			"2. Run the lab from a clean state and keep enough output to explain both the starting behavior and changed behavior.",
			"3. Test ordinary input, stress or malformed input, and the final defensive behavior after the change.",
			"4. Finish with a maintainer-facing note naming impact, mitigation, residual limitation, and retest evidence."
		]
	][variant];
	const completionChecks = [
		[
			"- The work stays inside the provided local lab and does not target public systems.",
			`- **${label}** security claims are backed by local build, runtime, sanitizer, debugger, or test evidence.`,
			"- The final note explains the bug class or invariant well enough for a maintainer to reproduce and verify the result."
		],
		[
			"- The target, tooling, stop condition, and rollback path are explicit.",
			"- The before-and-after evidence comes from the controlled fixture, not from assumptions.",
			"- The final note connects the root cause to a narrow defensive fix or hardening choice."
		],
		[
			"- The standard scenario, malformed or boundary case, and regression case can be rerun.",
			"- The evidence identifies the exact warning, sanitizer finding, trace, log, or output being interpreted.",
			"- The final note states what changed and what risk remains outside the lab."
		],
		[
			"- The lab remains local, reversible, and scoped to the provided toy artifact.",
			"- The fix or hardening step is verified with the same scenario that exposed the issue.",
			"- The conclusion distinguishes observed behavior from impact and remediation."
		]
	][variant];

	return [
		`**Project goal:** Complete the ${purposeText.artifact} for **${label}** that produces defensive evidence, not just a passing program.`,
		`**Studio focus:** ${securityLabFocus(topic)}. ${scopeReminder}`,
		`**Practice path:** ${purposeText.path}`,
		"**Build steps:**",
		...requiredWork,
		"**Checkpoints:**",
		...completionChecks
	].join("\n\n");
}

function securityLabLabel(topic: string) {
	const legacyGeneratedSuffix = [":", "Implementation", "Lab"].join(" ");

	return topic.endsWith(legacyGeneratedSuffix)
		? topic.slice(0, -legacyGeneratedSuffix.length)
		: topic;
}

function securityLabConceptContent(topic: string) {
	const label = securityLabLabel(topic);

	return [
		`**Concept path:** **${label}** connects the lab artifact to ${securityLabFocus(topic)}.`,
		`For **${label}**, name the allowed target, disallowed actions, evidence source, stop condition, and defensive purpose before running commands.`,
		`Begin **${label}** with the protected asset, the trust boundary, the unsafe assumption, and the invariant that stays true after the code is changed. The concept is not only the bug name; it includes what input or state can cross the boundary, what evidence would confirm the problem, and what evidence would confirm the defensive result.`,
		`Keep **${label}** defensive and local. A strong concept note identifies the expected behavior, the failure-mode behavior, the smallest useful remediation or hardening step, and the command, trace, sanitizer report, or test output that would let another person verify the final state.`
	].join("\n\n");
}

function securityLabExampleContent(topic: string) {
	const label = securityLabLabel(topic);
	const focus = securityLabFocus(topic);

	return [
		`**Evidence target:** Trace one small local example for **${label}** before changing the implementation.`,
		`Record the exact input, command, expected behavior, observed behavior, and relevant warning, sanitizer, debugger, byte dump, or log output for ${focus}. The example is small enough to explain line by line, but realistic enough to show why the boundary or invariant matters.`,
		`After the trace, identify which assumption the example checks and which part of ${label} it prepares for. The later project reuses this example as the standard scenario, adds one boundary or malformed case, and finishes with a regression case that confirms the remediation did not only hide the original symptom.`
	].join("\n\n");
}

function securityLabReviewContent(topic: string) {
	const label = securityLabLabel(topic);
	const focus = securityLabFocus(topic);

	return [
		`**Mastery check:** Close **${label}** with a maintainer-facing audit note rather than a vague reflection.`,
		`The note summarizes the root cause, the security or reliability boundary involved, the patch or hardening choice, and the standard, malformed, and regression evidence that supports ${focus}. It separates observed evidence from inferred risk so the result stays reviewable and does not overclaim.`,
		`Finish **${label}** by naming one remaining limitation without expanding beyond the provided local lab. Good review evidence includes the rerun command, the relevant output or trace, the behavior that changed, and the behavior that still needs a future test or design decision.`
	].join("\n\n");
}

const lowLevelSecuritySourceCourse: RawCourse = {
	name: "Low Level Security",
	modules: [
		{
			title: "LLS1 Memory Layout and Security Tooling",
			curriculum: [
				{
					title: "Security Mindset at the Systems Layer",
					content:
						"Low-level security is the practice of understanding how programs use memory, process input, and fail under stress. The course focuses on defensive engineering: reading memory-related bugs, reproducing them in small local demos, explaining why they happen, and then patching them with safer code and regression tests. Three habits matter throughout: model trust boundaries, assume inputs may be malformed, and prove fixes with tooling instead of intuition alone."
				},
				{
					title: "How a Process Uses Memory",
					content:
						"The usual memory regions are code/text, read-only data, global/static storage, heap allocations, and the stack. Local variables often live on the stack, dynamic allocations live on the heap, and object lifetime is a core security skill. Diagrams can compare fast local access with long-lived heap allocations, then connect that layout to common classes of bugs such as out-of-bounds access, use-after-free, and uninitialized reads."
				},
				{
					title: "Observing Stack, Heap, and Global Addresses",
					content:
						"Open a toy program and print the addresses of a stack variable, a heap allocation, a global variable, and a static variable. Compare which addresses tend to be near each other and which are not. This lesson is about orientation, not exploitation: build comfort reading addresses, pointer values, and byte distances so later bug reports feel concrete instead of abstract."
				},
				{
					title: "Compiler Warnings, Sanitizers, and Debuggers",
					content:
						"Set up a defensive toolchain with `-Wall -Wextra -Wpedantic -g` plus AddressSanitizer and UndefinedBehaviorSanitizer when available. Each tool has a clear coverage area and a clear limit. The workflow is: compile, reproduce the problem, read the report, isolate the failing line, add a guard, and rerun the same case."
				},
				{
					title: "LLS1 Project 1: Memory Map Inspector",
					content:
						"Build a small console program that prints and compares the addresses of stack, heap, global, and static data, then records observations about layout and lifetime. Extend it by adding an array, a string, and a dynamically allocated buffer. The lab note compares which values move between runs and which stay conceptually tied to storage duration. The starter now includes a guided observation table, and the review path adds byte-distance reporting plus example interpretations.",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS1-Memory-Map-Inspector/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS1-Memory-Map-Inspector/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Supplemental: Build Script Hardening Checklist",
					content:
						"Create a one-page checklist of compiler options and runtime tools you want turned on in every low-level learning project. Include warnings, debug symbols, sanitizers, and a reminder to keep optimizations modest while debugging.",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS1-Memory-Map-Inspector/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS1-Memory-Map-Inspector/solution"
				},
				{
					title: "Memory Layout Transfer Practice",
					content: securityLabProjectContent(
						"LLS1 Memory Layout and Security Tooling",
						"extension",
						"transfer-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-01-lls1-memory-layout-and-security-tooling-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-01-lls1-memory-layout-and-security-tooling-supplemental-2/solution"
				},
				{
					title: "Memory Layout Extension Practice",
					content: securityLabProjectContent(
						"LLS1 Memory Layout and Security Tooling",
						"extension",
						"extension-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-02-lls1-memory-layout-and-security-tooling-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-02-lls1-memory-layout-and-security-tooling-supplemental-3/solution"
				}
			]
		},
		{
			title: "LLS2 Bounds, Arrays, and Safer Copy Patterns",
			curriculum: [
				{
					title: "Fixed-Size Storage and Why Bounds Matter",
					content:
						"Review arrays, character buffers, and small structs that store a limited amount of data. Every fixed-size object creates an implicit contract: only read initialized bytes, only write within capacity, and always preserve a valid terminator if the data is string-like. Connect off-by-one mistakes and unchecked copies to the much broader idea of memory corruption without describing weaponization."
				},
				{
					title: "Off-by-One Errors and Truncation Rules",
					content:
						"Use examples to show the difference between capacity and length. A buffer with room for 16 characters cannot always hold 16 visible characters if a null terminator is required. Practice converting that idea into concrete code review questions: Did we reserve space for the terminator? What happens with empty input? What happens when the input length equals the buffer size exactly?"
				},
				{
					title: "Safer APIs for Copying and Formatting",
					content:
						"Prefer interfaces that accept both a destination and its capacity. Return explicit status values like ok, truncated, or invalid-input instead of silently guessing. Small wrappers around `std::array<char, N>` and `std::string_view` make intent obvious and reduce raw pointer arithmetic in beginner code."
				},
				{
					title: "Ownership and Object Lifetime",
					content:
						"Reinforce the difference between copying bytes, borrowing a view, and owning memory outright. Explain why dangling pointers and stale references are security problems even when the code appears to compile cleanly. Tie this back to review habits: always ask who owns the data, how long it lives, and whether an API copies or aliases it."
				},
				{
					title: "LLS2 Project 2: Bounds-Checked Copy Lab",
					contentKind: "assignment",
					preserveInstructions: true,
					ideImport: true,
					content: `Implement copyUserLabel in main.cpp. The array has 16 slots, so the result can contain at most 15 visible characters. Validate the input before copying. Reserve one slot for the terminator, and return the status and number of bytes written.

**Run the lab** Open the starter in the course IDE and confirm the import. Save and download the workspace. In the extracted folder, run \`c++ -std=c++17 -Wall -Wextra -Werror main.cpp -o lab\` and then \`./lab\`. The untouched starter builds but does not pass the label-copy cases.

**Compare with the driver** Predict three written characters and a following zero for Ada. An exact-fit label writes 15 characters and a terminator. A longer valid label writes 15 characters with a truncated status. Compare the empty and invalid inputs as well. Explain which case needs a distinct status even when the output is a valid string.`,
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/blob/097f5ed0ac73ccbfdbab136cf3d8bdb7a67268dc/LLS2-Bounds-Checked-Copy/starter/main.cpp",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/blob/097f5ed0ac73ccbfdbab136cf3d8bdb7a67268dc/LLS2-Bounds-Checked-Copy/solution/main.cpp"
				}
			],
			supplementalProjects: [
				{
					title: "Supplemental: Safe Line Reader Outline",
					content:
						"Design a small helper that reads a line from standard input, trims trailing newline characters, rejects oversized input, and returns a structured status. This is a design-first exercise focused on defensive API shape.",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-Bounds-Checked-Copy/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-Bounds-Checked-Copy/solution"
				},
				{
					title: "Bounds Copy Transfer Practice",
					content: securityLabProjectContent(
						"LLS2 Bounds, Arrays, and Safer Copy Patterns",
						"extension",
						"transfer-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-03-lls2-bounds-arrays-and-safer-copy-patterns-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-03-lls2-bounds-arrays-and-safer-copy-patterns-supplemental-2/solution"
				},
				{
					title: "Bounds Copy Extension Practice",
					content: securityLabProjectContent(
						"LLS2 Bounds, Arrays, and Safer Copy Patterns",
						"extension",
						"extension-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-04-lls2-bounds-arrays-and-safer-copy-patterns-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-04-lls2-bounds-arrays-and-safer-copy-patterns-supplemental-3/solution"
				}
			]
		},
		{
			title: "LLS3 Defensive Parsers and Binary Input",
			curriculum: [
				{
					title: "Trust Boundaries and Structured Input",
					content:
						"Treat every file, network message, clipboard payload, and command-line argument as untrusted until proven otherwise. The basic parser pattern is: verify minimum length, read the header, validate lengths and tags, inspect payload bytes, and only then dispatch to deeper logic. Parser security is mostly disciplined bookkeeping and explicit checks."
				},
				{
					title: "Length Fields, Magic Values, and Versioning",
					content:
						"Show why binary formats often begin with a length, a command byte, or a magic identifier. Practice reviewing a toy protocol with questions like: Is the advertised length consistent with the actual buffer? Are unknown commands rejected cleanly? Are future versions isolated from older parsing logic?"
				},
				{
					title: "Printable Data, Encodings, and Validation",
					content:
						"Not every parser accepts arbitrary bytes. For simple educational protocols, printable ASCII or a narrow allowed character set makes malformed data and rejection paths easier to reason about. This makes it easier to write meaningful negative tests and to observe how validation gates reduce risk."
				},
				{
					title: "Negative Tests for Malformed Inputs",
					content:
						"Bug-finding starts by creating test inputs designed for rejection: too short, too long, wrong declared length, unknown opcode, invalid characters, or missing body bytes. Name each test after the assumption it challenges so the debugging story stays clear."
				},
				{
					title: "LLS3 Project 3: Length-Prefixed Parser",
					contentKind: "assignment",
					preserveInstructions: true,
					ideImport: true,
					content: `Implement parsePacket in main.cpp for the course's two-field header and printable payload. The starter checks for the header and calculates the bytes that remain. Complete the length agreement, capacity, command and character checks before returning a payload.

**Run the lab** Open the starter in the course IDE and confirm the import. Save and download the workspace. In the extracted folder, run \`c++ -std=c++17 -Wall -Wextra -Werror main.cpp -o lab\` and then \`./lab\`. The untouched starter builds but does not yet accept the valid case.

**Compare with the driver** Trace the supplied valid label through the checks and verify that the output preserves its payload. Record the named rejection for each supplied invalid case. Add an empty payload with a valid command and explain why its declared and actual lengths agree.`,
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/blob/097f5ed0ac73ccbfdbab136cf3d8bdb7a67268dc/LLS3-Length-Prefixed-Parser/starter/main.cpp",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/blob/097f5ed0ac73ccbfdbab136cf3d8bdb7a67268dc/LLS3-Length-Prefixed-Parser/solution/main.cpp"
				}
			],
			supplementalProjects: [
				{
					title: "Supplemental: File Format Review Worksheet",
					content:
						"Pick a small made-up binary format and write a review worksheet: fields, invariants, maximum sizes, and expected behavior when each field is malformed.",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS3-Length-Prefixed-Parser/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS3-Length-Prefixed-Parser/solution"
				},
				{
					title: "Parser Hardening Transfer Practice",
					content: securityLabProjectContent(
						"LLS3 Defensive Parsers and Binary Input",
						"extension",
						"transfer-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-05-lls3-defensive-parsers-and-binary-input-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-05-lls3-defensive-parsers-and-binary-input-supplemental-2/solution"
				},
				{
					title: "Parser Hardening Extension Practice",
					content: securityLabProjectContent(
						"LLS3 Defensive Parsers and Binary Input",
						"extension",
						"extension-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-06-lls3-defensive-parsers-and-binary-input-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-06-lls3-defensive-parsers-and-binary-input-supplemental-3/solution"
				}
			]
		},
		{
			title: "LLS4 Integer Safety, State, and Defensive Data Structures",
			curriculum: [
				{
					title: "Integer Overflow, Underflow, and Type Mismatch",
					content:
						"Explain why sizes, indexes, and counters deserve the same attention as raw memory access. Review signed vs. unsigned values, wraparound, narrowing conversions, and the danger of using a computed size before checking it. Build the habit of validating ranges before arithmetic rather than after."
				},
				{
					title: "State Machines Keep Parsers Honest",
					content:
						"Model low-level programs as a series of valid states instead of one large function full of special cases. Whether the code is parsing bytes or managing a queue, explicit state transitions make it easier to reject impossible conditions and easier to test error handling."
				},
				{
					title: "Designing a Ring Buffer Safely",
					content:
						"A fixed-capacity byte ring buffer makes capacity checks, wraparound, and invariants concrete. The key security lesson is that a data structure guards its own correctness: reject writes that exceed free capacity, reject reads that request more bytes than are available, and leave the buffer unchanged on failure."
				},
				{
					title: "Assertions, Invariants, and Audit Notes",
					content:
						"Add assertions for internal assumptions and structured return codes for input-driven failures. Document the invariants that must always hold, such as `count <= capacity` and head/tail indices staying inside bounds. This turns debugging into a process of checking contracts instead of guessing."
				},
				{
					title: "LLS4 Project 4: Ring Buffer Guards",
					content:
						"Implement a tiny byte ring buffer with guarded push and pop operations. The secure solution preserves invariants during wraparound and rejects impossible requests without corrupting state. Tests cover partial fills, exact fills, over-capacity writes, wraparound reads, and the requirement that failed requests leave the logical contents untouched.",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS4-Ring-Buffer-Guards/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS4-Ring-Buffer-Guards/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Supplemental: Invariant Checklist",
					content:
						"Write a review checklist for low-level containers that includes size tracking, overflow checks, wraparound behavior, and what the object guarantees after failure.",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS4-Ring-Buffer-Guards/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS4-Ring-Buffer-Guards/solution"
				},
				{
					title: "Integer State Transfer Practice",
					content: securityLabProjectContent(
						"LLS4 Integer Safety, State, and Defensive Data Structures",
						"extension",
						"transfer-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-07-lls4-integer-safety-state-and-defensive-data-structures-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-07-lls4-integer-safety-state-and-defensive-data-structures-supplemental-2/solution"
				},
				{
					title: "Ring Buffer Extension Practice",
					content: securityLabProjectContent(
						"LLS4 Integer Safety, State, and Defensive Data Structures",
						"extension",
						"extension-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-08-lls4-integer-safety-state-and-defensive-data-structures-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-08-lls4-integer-safety-state-and-defensive-data-structures-supplemental-3/solution"
				}
			]
		},
		{
			title: "LLS5 Bug Hunting with Sanitizers and Fuzzing",
			curriculum: [
				{
					title: "A Practical Bug Hunting Workflow",
					content:
						"Use a repeatable defensive workflow: reproduce the failure, freeze the input that triggers it, compile with sanitizers, read the first trustworthy report, isolate the root cause, patch narrowly, and add a regression test. Stress that a good security engineer spends as much time making bugs reproducible as they do fixing them."
				},
				{
					title: "Reading Sanitizer Reports",
					content:
						'Practice reading AddressSanitizer and UndefinedBehaviorSanitizer output. Identify the failing access, the object involved, and the call stack frame that owns the broken assumption. Convert each report into a sentence such as: "The parser trusted the declared length before verifying the buffer actually held that many bytes."'
				},
				{
					title: "Fuzzing as Structured Curiosity",
					content:
						"Fuzzing is automated exploration of weird inputs, not magic. Start with a valid seed, then mutate bytes, lengths, and command fields while watching for crashes, assertion failures, or unexpected states. Keep the target local, toy-sized, and instrumented with sanitizer builds."
				},
				{
					title: "Corpus Management and Regression Cases",
					content:
						"Store interesting failing inputs in a small regression corpus. After each fix, rerun the full corpus so the same bug class cannot quietly return. This habit scales from classroom labs to real engineering teams."
				},
				{
					title: "LLS5 Project 5: Mini Fuzzer Harness",
					content:
						"Build a tiny mutation harness around the packet parser from earlier lessons. Start from a valid packet, flip random bytes, perturb the length field, and count how often the parser rejects malformed data cleanly. The goal is not to attack anything; it is to automate edge-case discovery for a local toy parser, group rejection reasons, and preserve interesting cases for regression testing.",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS5-Mini-Fuzzer/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS5-Mini-Fuzzer/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Supplemental: Crash Triage Notebook",
					content:
						"Create a notebook template for future bug hunts with sections for reproduction command, first failing input, sanitizer output, root cause, fix summary, and regression test name.",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS5-Mini-Fuzzer/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS5-Mini-Fuzzer/solution"
				},
				{
					title: "Sanitizer Fuzzing Transfer Practice",
					content: securityLabProjectContent(
						"LLS5 Bug Hunting with Sanitizers and Fuzzing",
						"extension",
						"transfer-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-09-lls5-bug-hunting-with-sanitizers-and-fuzzing-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-09-lls5-bug-hunting-with-sanitizers-and-fuzzing-supplemental-2/solution"
				},
				{
					title: "Fuzzing Regression Extension Practice",
					content: securityLabProjectContent(
						"LLS5 Bug Hunting with Sanitizers and Fuzzing",
						"extension",
						"extension-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-10-lls5-bug-hunting-with-sanitizers-and-fuzzing-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-10-lls5-bug-hunting-with-sanitizers-and-fuzzing-supplemental-3/solution"
				}
			]
		},
		{
			title: "LLS6 Patching, Review, and Responsible Research",
			curriculum: [
				{
					title: "Patch Engineering and Narrow Fixes",
					content:
						"A secure patch does three things: stops the broken behavior, preserves legitimate behavior, and adds a test that proves the bug stays fixed. Giant rewrites are risky when a smaller targeted repair is sufficient. Compare quick guards against deeper refactors and document why the chosen fix is enough."
				},
				{
					title: "Code Review Heuristics for Low-Level Safety",
					content:
						"A short review checklist includes unchecked lengths, copies into fixed buffers, stale references after ownership changes, arithmetic on untrusted sizes, silent truncation, and missing failure paths. Review comments name the violated invariant rather than only pointing at syntax."
				},
				{
					title: "Documenting a Vulnerability Clearly",
					content:
						"Practice writing a concise vulnerability note with five parts: summary, affected input path, root cause, impact in the toy program, and patch/verification notes. This is useful for internal communication even when the issue never leaves a classroom setting."
				},
				{
					title: "Ethics and Responsible Security Learning",
					content:
						"Keep the course grounded in defensive learning. Only test code they own or toy programs specifically built for the course, avoid deploying vulnerable examples anywhere public, and use what they learn to harden software, communicate clearly, and reduce risk."
				},
				{
					title: "LLS6 Capstone: Audit and Harden a Tiny System",
					content:
						"Use the capstone starter to audit a tiny packet-driven system that combines bounded label storage with command dispatch. Perform a full pass: threat model, invariants, malformed input list, tool-assisted testing plan, patch list, and regression suite. The capstone deliverable is a short audit packet, not an exploit, and every change is justified against a specific broken assumption.",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS6-Capstone-Audit/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS6-Capstone-Audit/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Supplemental: Responsible Disclosure Roleplay",
					content:
						"Run a responsible-disclosure roleplay: one side writes a bug report, and the maintainer side responds with reproduction questions, risk assessment, and patch verification steps.",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS6-Capstone-Audit/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS6-Capstone-Audit/solution"
				},
				{
					title: "Patch Review Transfer Practice",
					content: securityLabProjectContent(
						"LLS6 Patching, Review, and Responsible Research",
						"extension",
						"transfer-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-11-lls6-patching-review-and-responsible-research-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-11-lls6-patching-review-and-responsible-research-supplemental-2/solution"
				},
				{
					title: "Responsible Research Extension Practice",
					content: securityLabProjectContent(
						"LLS6 Patching, Review, and Responsible Research",
						"extension",
						"extension-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-12-lls6-patching-review-and-responsible-research-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-12-lls6-patching-review-and-responsible-research-supplemental-3/solution"
				}
			]
		},
		{
			title: "Low-Level Security Lab 7: Sanitizer Triage Studio",
			curriculum: [
				{
					title: "Low-Level Security Lab 7: Core Concepts",
					content: securityLabConceptContent(
						"Low-Level Security Lab 7: Sanitizer Triage Studio"
					)
				},
				{
					title: "Low-Level Security Lab 7: Guided Example",
					content: securityLabExampleContent(
						"Low-Level Security Lab 7: Sanitizer Triage Studio"
					)
				},
				{
					title: "Low-Level Security Lab 7: Core Project",
					content: securityLabProjectContent(
						"Low-Level Security Lab 7: Sanitizer Triage Studio",
						"core"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-01-low-level-security-lab-7/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-01-low-level-security-lab-7/solution"
				},
				{
					title: "Low-Level Security Lab 7: Review and Reflection",
					content: securityLabReviewContent(
						"Low-Level Security Lab 7: Sanitizer Triage Studio"
					)
				}
			],
			supplementalProjects: [
				{
					title: "Low-Level Security Lab 7: Extension Challenge",
					content: securityLabProjectContent(
						"Low-Level Security Lab 7: Sanitizer Triage Studio",
						"extension"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-01-low-level-security-lab-7/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-01-low-level-security-lab-7/solution"
				},
				{
					title: "Sanitizer Triage Transfer Practice",
					content: securityLabProjectContent(
						"Low-Level Security Lab 7: Sanitizer Triage Studio",
						"extension",
						"transfer-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-23-applied-studio-12-low-level-security-lab-7-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-23-applied-studio-12-low-level-security-lab-7-supplemental-2/solution"
				},
				{
					title: "Sanitizer Triage Extension Practice",
					content: securityLabProjectContent(
						"Low-Level Security Lab 7: Sanitizer Triage Studio",
						"extension",
						"extension-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-24-applied-studio-12-low-level-security-lab-7-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-24-applied-studio-12-low-level-security-lab-7-supplemental-3/solution"
				}
			]
		},
		{
			title: "Low-Level Security Lab 8: Bounds Regression Studio",
			curriculum: [
				{
					title: "Low-Level Security Lab 8: Core Concepts",
					content: securityLabConceptContent(
						"Low-Level Security Lab 8: Bounds Regression Studio"
					)
				},
				{
					title: "Low-Level Security Lab 8: Guided Example",
					content: securityLabExampleContent(
						"Low-Level Security Lab 8: Bounds Regression Studio"
					)
				},
				{
					title: "Low-Level Security Lab 8: Core Project",
					content: securityLabProjectContent(
						"Low-Level Security Lab 8: Bounds Regression Studio",
						"core"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-02-low-level-security-lab-8/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-02-low-level-security-lab-8/solution"
				},
				{
					title: "Low-Level Security Lab 8: Review and Reflection",
					content: securityLabReviewContent(
						"Low-Level Security Lab 8: Bounds Regression Studio"
					)
				}
			],
			supplementalProjects: [
				{
					title: "Low-Level Security Lab 8: Extension Challenge",
					content: securityLabProjectContent(
						"Low-Level Security Lab 8: Bounds Regression Studio",
						"extension"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-02-low-level-security-lab-8/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-02-low-level-security-lab-8/solution"
				},
				{
					title: "Bounds Regression Transfer Practice",
					content: securityLabProjectContent(
						"Low-Level Security Lab 8: Bounds Regression Studio",
						"extension",
						"transfer-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-25-applied-studio-13-low-level-security-lab-8-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-25-applied-studio-13-low-level-security-lab-8-supplemental-2/solution"
				},
				{
					title: "Bounds Regression Extension Practice",
					content: securityLabProjectContent(
						"Low-Level Security Lab 8: Bounds Regression Studio",
						"extension",
						"extension-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-26-applied-studio-13-low-level-security-lab-8-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-26-applied-studio-13-low-level-security-lab-8-supplemental-3/solution"
				}
			]
		},
		{
			title: "Low-Level Security Lab 9: Binary Parser Hardening Studio",
			curriculum: [
				{
					title: "Low-Level Security Lab 9: Core Concepts",
					content: securityLabConceptContent(
						"Low-Level Security Lab 9: Binary Parser Hardening Studio"
					)
				},
				{
					title: "Low-Level Security Lab 9: Guided Example",
					content: securityLabExampleContent(
						"Low-Level Security Lab 9: Binary Parser Hardening Studio"
					)
				},
				{
					title: "Low-Level Security Lab 9: Core Project",
					content: securityLabProjectContent(
						"Low-Level Security Lab 9: Binary Parser Hardening Studio",
						"core"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-03-low-level-security-lab-9/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-03-low-level-security-lab-9/solution"
				},
				{
					title: "Low-Level Security Lab 9: Review and Reflection",
					content: securityLabReviewContent(
						"Low-Level Security Lab 9: Binary Parser Hardening Studio"
					)
				}
			],
			supplementalProjects: [
				{
					title: "Low-Level Security Lab 9: Extension Challenge",
					content: securityLabProjectContent(
						"Low-Level Security Lab 9: Binary Parser Hardening Studio",
						"extension"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-03-low-level-security-lab-9/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-03-low-level-security-lab-9/solution"
				},
				{
					title: "Binary Parser Transfer Practice",
					content: securityLabProjectContent(
						"Low-Level Security Lab 9: Binary Parser Hardening Studio",
						"extension",
						"transfer-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-27-applied-studio-14-low-level-security-lab-9-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-27-applied-studio-14-low-level-security-lab-9-supplemental-2/solution"
				},
				{
					title: "Binary Parser Extension Practice",
					content: securityLabProjectContent(
						"Low-Level Security Lab 9: Binary Parser Hardening Studio",
						"extension",
						"extension-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-28-applied-studio-14-low-level-security-lab-9-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-28-applied-studio-14-low-level-security-lab-9-supplemental-3/solution"
				}
			]
		},
		{
			title: "Low-Level Security Lab 10: Integer State Safety Studio",
			curriculum: [
				{
					title: "Low-Level Security Lab 10: Core Concepts",
					content: securityLabConceptContent(
						"Low-Level Security Lab 10: Integer State Safety Studio"
					)
				},
				{
					title: "Low-Level Security Lab 10: Guided Example",
					content: securityLabExampleContent(
						"Low-Level Security Lab 10: Integer State Safety Studio"
					)
				},
				{
					title: "Low-Level Security Lab 10: Core Project",
					content: securityLabProjectContent(
						"Low-Level Security Lab 10: Integer State Safety Studio",
						"core"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-04-low-level-security-lab-10/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-04-low-level-security-lab-10/solution"
				},
				{
					title: "Low-Level Security Lab 10: Review and Reflection",
					content: securityLabReviewContent(
						"Low-Level Security Lab 10: Integer State Safety Studio"
					)
				}
			],
			supplementalProjects: [
				{
					title: "Low-Level Security Lab 10: Extension Challenge",
					content: securityLabProjectContent(
						"Low-Level Security Lab 10: Integer State Safety Studio",
						"extension"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-04-low-level-security-lab-10/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-04-low-level-security-lab-10/solution"
				},
				{
					title: "Integer State Safety Transfer Practice",
					content: securityLabProjectContent(
						"Low-Level Security Lab 10: Integer State Safety Studio",
						"extension",
						"transfer-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-29-applied-studio-15-low-level-security-lab-10-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-29-applied-studio-15-low-level-security-lab-10-supplemental-2/solution"
				},
				{
					title: "Integer State Safety Extension Practice",
					content: securityLabProjectContent(
						"Low-Level Security Lab 10: Integer State Safety Studio",
						"extension",
						"extension-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-30-applied-studio-15-low-level-security-lab-10-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-30-applied-studio-15-low-level-security-lab-10-supplemental-3/solution"
				}
			]
		},
		{
			title: "Low-Level Security Lab 11: Fuzzing Regression Studio",
			curriculum: [
				{
					title: "Low-Level Security Lab 11: Core Concepts",
					content: securityLabConceptContent(
						"Low-Level Security Lab 11: Fuzzing Regression Studio"
					)
				},
				{
					title: "Low-Level Security Lab 11: Guided Example",
					content: securityLabExampleContent(
						"Low-Level Security Lab 11: Fuzzing Regression Studio"
					)
				},
				{
					title: "Low-Level Security Lab 11: Core Project",
					content: securityLabProjectContent(
						"Low-Level Security Lab 11: Fuzzing Regression Studio",
						"core"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-05-low-level-security-lab-11/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-05-low-level-security-lab-11/solution"
				},
				{
					title: "Low-Level Security Lab 11: Review and Reflection",
					content: securityLabReviewContent(
						"Low-Level Security Lab 11: Fuzzing Regression Studio"
					)
				}
			],
			supplementalProjects: [
				{
					title: "Low-Level Security Lab 11: Extension Challenge",
					content: securityLabProjectContent(
						"Low-Level Security Lab 11: Fuzzing Regression Studio",
						"extension"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-05-low-level-security-lab-11/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-05-low-level-security-lab-11/solution"
				},
				{
					title: "Fuzzing Regression Transfer Practice",
					content: securityLabProjectContent(
						"Low-Level Security Lab 11: Fuzzing Regression Studio",
						"extension",
						"transfer-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-31-applied-studio-16-low-level-security-lab-11-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-31-applied-studio-16-low-level-security-lab-11-supplemental-2/solution"
				},
				{
					title: "Fuzzing Regression Extension Practice",
					content: securityLabProjectContent(
						"Low-Level Security Lab 11: Fuzzing Regression Studio",
						"extension",
						"extension-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-32-applied-studio-16-low-level-security-lab-11-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-32-applied-studio-16-low-level-security-lab-11-supplemental-3/solution"
				}
			]
		},
		{
			title: "Low-Level Security Lab 12: Patch Review Handoff Studio",
			curriculum: [
				{
					title: "Low-Level Security Lab 12: Core Concepts",
					content: securityLabConceptContent(
						"Low-Level Security Lab 12: Patch Review Handoff Studio"
					)
				},
				{
					title: "Low-Level Security Lab 12: Guided Example",
					content: securityLabExampleContent(
						"Low-Level Security Lab 12: Patch Review Handoff Studio"
					)
				},
				{
					title: "Low-Level Security Lab 12: Core Project",
					content: securityLabProjectContent(
						"Low-Level Security Lab 12: Patch Review Handoff Studio",
						"core"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-06-low-level-security-lab-12/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-06-low-level-security-lab-12/solution"
				},
				{
					title: "Low-Level Security Lab 12: Review and Reflection",
					content: securityLabReviewContent(
						"Low-Level Security Lab 12: Patch Review Handoff Studio"
					)
				}
			],
			supplementalProjects: [
				{
					title: "Low-Level Security Lab 12: Extension Challenge",
					content: securityLabProjectContent(
						"Low-Level Security Lab 12: Patch Review Handoff Studio",
						"extension"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-06-low-level-security-lab-12/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-06-low-level-security-lab-12/solution"
				},
				{
					title: "Patch Review Handoff Transfer Practice",
					content: securityLabProjectContent(
						"Low-Level Security Lab 12: Patch Review Handoff Studio",
						"extension",
						"transfer-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-33-applied-studio-17-low-level-security-lab-12-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-33-applied-studio-17-low-level-security-lab-12-supplemental-2/solution"
				},
				{
					title: "Patch Review Handoff Extension Practice",
					content: securityLabProjectContent(
						"Low-Level Security Lab 12: Patch Review Handoff Studio",
						"extension",
						"extension-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-34-applied-studio-17-low-level-security-lab-12-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-34-applied-studio-17-low-level-security-lab-12-supplemental-3/solution"
				}
			]
		}
	]
};

const LOW_LEVEL_SECURITY_CORE_SEQUENCE = [
	"LLS0 Safe Lab Setup and Evidence Contract",
	"LLS1 Memory Layout and Security Tooling",
	"LLS2 Bounds, Arrays, and Safer Copy Patterns",
	"LLS3 Defensive Parsers and Binary Input",
	"LLS4 Integer Safety, State, and Defensive Data Structures",
	"LLS5 Bug Hunting with Sanitizers and Fuzzing",
	"LLS6 Patching, Review, and Responsible Research"
] as const;

const LOW_LEVEL_SECURITY_APPENDICES = [
	"Low-Level Security Lab 7: Sanitizer Triage Studio",
	"Low-Level Security Lab 8: Bounds Regression Studio",
	"Low-Level Security Lab 9: Binary Parser Hardening Studio",
	"Low-Level Security Lab 10: Integer State Safety Studio",
	"Low-Level Security Lab 11: Fuzzing Regression Studio",
	"Low-Level Security Lab 12: Patch Review Handoff Studio"
] as const;

const lowLevelSecuritySetupModule: RawCourse["modules"][number] = {
	title: "LLS0 Safe Lab Setup and Evidence Contract",
	curriculum: [
		{
			title: "Owned Fixture and Authorization Boundary",
			content:
				"Use only the supplied toy C++ programs in a local learner-owned workspace. Record the allowed files, defensive question, permitted tools, stop condition, and reset path before running a compiler, debugger, sanitizer, or fuzzer. Public systems, third-party binaries, real credentials, exploit payloads, and public proof-of-concept material remain outside this course."
		},
		{
			title: "Recorded C++17 Build Profiles",
			content:
				"The source repository uses CMake 3.20 and C++17. Record the operating system, architecture, compiler and version, CMake version, generator, and exact configure and build commands. Keep one warnings-and-debug profile and one supported AddressSanitizer plus UndefinedBehaviorSanitizer profile. Sanitizer builds are test instruments, not proof that no defects remain."
		},
		{
			title: "Sanitizer Capability and Symbolization Probe",
			content:
				"Run the supplied capability case before interpreting a report. Confirm which sanitizers the selected compiler and platform support, whether stack traces resolve to source lines, and whether an external symbolizer or platform-specific debug-symbol step is needed. Leak detection and symbolization differ across macOS and Linux, so the evidence record names the observed capability rather than assuming parity."
		},
		{
			title: "Bounded Work and Stable Evidence",
			content:
				"Every command has a time, input-size, output-size, and process-count limit. Fuzzing uses a supplied corpus, deterministic seed when supported, one worker by default, and explicit run or time limits. Address values vary across runs; compare storage classes, lifetimes, relative layout, and invariants rather than memorizing a fixed address."
		},
		{
			title: "LLS0 Setup Gate: Reproduce the Baseline",
			content:
				"Configure and build the six supplied starter and completed-reference pairs, run one finite reference case, and create an evidence record with expected result, observed result, platform difference, reset command, and remaining limitation. The gate is complete when another person can reproduce the same local baseline without a private service or account.",
			datasetLink: `${LOW_LEVEL_SECURITY_PRACTICE_PACK}#safe-lab-preflight-case`,
			mediaLink: "https://clang.llvm.org/docs/AddressSanitizer.html"
		}
	],
	supplementalProjects: [
		{
			title: "Toolchain Parity Comparison",
			content:
				"Compare one supplied case with two locally available compiler profiles. Record only meaningful differences in diagnostics, symbolization, or supported sanitizer behavior; do not treat different address values as a defect.",
			learningPath: "choice",
			datasetLink: `${LOW_LEVEL_SECURITY_PRACTICE_PACK}#safe-lab-preflight-case`,
			mediaLink:
				"https://clang.llvm.org/docs/UndefinedBehaviorSanitizer.html"
		},
		{
			title: "Evidence Record Extension",
			content:
				"Add one repeatability check, one deliberate build failure, and one recovery note to the setup record. Keep the change inside the supplied workspace and explain how the evidence distinguishes tool availability from program correctness.",
			learningPath: "challenge",
			datasetLink: `${LOW_LEVEL_SECURITY_PRACTICE_PACK}#safe-lab-preflight-case`,
			mediaLink:
				"https://cmake.org/cmake/help/latest/guide/tutorial/index.html"
		}
	]
};

interface LowLevelSecurityModuleFlow {
	stage: string;
	estimatedTime: string;
	keyBlocks: readonly [string, string, string, string, string, string];
	practiceSection: string;
	answerSection: string;
	route: string;
	evidence: string;
	references: readonly {
		label: string;
		url: string;
	}[];
}

const LOW_LEVEL_SECURITY_MODULE_FLOW: Record<
	(typeof LOW_LEVEL_SECURITY_CORE_SEQUENCE)[number],
	LowLevelSecurityModuleFlow
> = {
	"LLS0 Safe Lab Setup and Evidence Contract": {
		stage: "Authorized and reproducible local foundation",
		estimatedTime: "1–2 sessions · 45–60 minutes each",
		keyBlocks: [
			"owned fixture",
			"C++17 build",
			"sanitizer probe",
			"resource cap",
			"reset path",
			"evidence record"
		],
		practiceSection: "safe-lab-preflight-case",
		answerSection: "safe-lab-preflight-key",
		route: "Define scope, record the C++17 toolchain, build the supplied fixtures, probe sanitizer and symbolization support, set resource limits, and prove that the baseline can be reset and reproduced.",
		evidence:
			"The record names the owned target, exact versions and commands, supported diagnostics, finite resource budget, expected and observed output, platform difference, reset route, and one limitation.",
		references: [
			{
				label: "CMake tutorial",
				url: "https://cmake.org/cmake/help/latest/guide/tutorial/index.html"
			},
			{
				label: "Clang AddressSanitizer",
				url: "https://clang.llvm.org/docs/AddressSanitizer.html"
			}
		]
	},
	"LLS1 Memory Layout and Security Tooling": {
		stage: "Memory evidence and tool interpretation",
		estimatedTime: "2–3 sessions · 45–60 minutes each",
		keyBlocks: [
			"storage duration",
			"stack",
			"heap",
			"address variance",
			"sanitizer scope",
			"observation note"
		],
		practiceSection: "memory-layout-evidence-case",
		answerSection: "memory-layout-evidence-key",
		route: "Trace stack, heap, global, static, and read-only objects; compare lifetimes and relative layout across two runs; then connect one sanitizer report to the exact broken assumption without relying on a fixed address.",
		evidence:
			"The learner identifies each storage class, records which addresses changed, explains lifetime and ownership, reproduces one supported diagnostic, and states one defect class the selected tool does not rule out.",
		references: [
			{
				label: "Clang AddressSanitizer",
				url: "https://clang.llvm.org/docs/AddressSanitizer.html"
			}
		]
	},
	"LLS2 Bounds, Arrays, and Safer Copy Patterns": {
		stage: "Capacity contracts and valid failure state",
		estimatedTime: "3 sessions · 45–60 minutes each",
		keyBlocks: [
			"capacity",
			"visible length",
			"terminator",
			"status value",
			"ownership",
			"byte evidence"
		],
		practiceSection: "bounded-copy-contract-case",
		answerSection: "bounded-copy-contract-key",
		route: "Write the buffer contract before code, implement bounded copying with explicit status, preserve a valid destination after every call, and verify short, empty, exact-fit, oversized, and invalid input at byte level.",
		evidence:
			"The result distinguishes capacity from visible length, preserves termination, names truncation policy, leaves state valid after rejection, and matches every expected status and byte dump.",
		references: [
			{
				label: "SEI CERT C++ coding standard",
				url: "https://wiki.sei.cmu.edu/confluence/x/Wnw-BQ"
			}
		]
	},
	"LLS3 Defensive Parsers and Binary Input": {
		stage: "Fail-closed parsing at a trust boundary",
		estimatedTime: "3 sessions · 45–60 minutes each",
		keyBlocks: [
			"minimum shape",
			"length check",
			"command allowlist",
			"byte validation",
			"named rejection",
			"negative matrix"
		],
		practiceSection: "defensive-parser-case",
		answerSection: "defensive-parser-key",
		route: "Define the packet contract, validate shape and declared length before payload use, reject unknown commands and disallowed bytes, and preserve a named negative case for each assumption.",
		evidence:
			"The parser accepts the supplied valid packet, rejects every malformed fixture for the intended reason, never reads past supplied bytes, and records one new independent rejection case.",
		references: [
			{
				label: "OWASP secure coding checklist",
				url: "https://owasp.org/www-project-secure-coding-practices-quick-reference-guide/stable-en/02-checklist/05-checklist"
			}
		]
	},
	"LLS4 Integer Safety, State, and Defensive Data Structures": {
		stage: "Invariant-preserving arithmetic and state",
		estimatedTime: "3 sessions · 45–60 minutes each",
		keyBlocks: [
			"range before arithmetic",
			"signedness",
			"head tail count",
			"staged update",
			"unchanged failure",
			"invariant trace"
		],
		practiceSection: "integer-state-invariants-case",
		answerSection: "integer-state-invariants-key",
		route: "State the ring-buffer invariants, validate ranges before arithmetic, stage updates before committing state, and compare snapshots after successful, wraparound, and rejected operations.",
		evidence:
			"The trace keeps count within capacity, indexes within range, logical order intact across wraparound, and all observable state unchanged after a rejected read or write.",
		references: [
			{
				label: "Clang UndefinedBehaviorSanitizer",
				url: "https://clang.llvm.org/docs/UndefinedBehaviorSanitizer.html"
			},
			{
				label: "GCC instrumentation options",
				url: "https://gcc.gnu.org/onlinedocs/gcc/Instrumentation-Options.html"
			}
		]
	},
	"LLS5 Bug Hunting with Sanitizers and Fuzzing": {
		stage: "Bounded discovery, triage, and regression",
		estimatedTime: "3–4 sessions · 45–60 minutes each",
		keyBlocks: [
			"seed corpus",
			"deterministic harness",
			"run limit",
			"first report",
			"reduced case",
			"regression corpus"
		],
		practiceSection: "bounded-fuzzing-triage-case",
		answerSection: "bounded-fuzzing-triage-key",
		route: "Start from valid supplied seeds, keep the harness deterministic and fast, cap runs, time, input length, memory, and workers, classify the first trustworthy finding, preserve a reduced case, patch narrowly, and rerun the corpus.",
		evidence:
			"The report includes exact bounds and seed, accepts and rejections by category, one preserved interesting case, root-cause reasoning, patch evidence, corpus rerun, and an explicit statement that no finding does not prove absence of bugs.",
		references: [
			{
				label: "LLVM libFuzzer documentation",
				url: "https://llvm.org/docs/LibFuzzer.html"
			},
			{
				label: "Clang AddressSanitizer",
				url: "https://clang.llvm.org/docs/AddressSanitizer.html"
			}
		]
	},
	"LLS6 Patching, Review, and Responsible Research": {
		stage: "Defensive capstone and maintainer handoff",
		estimatedTime: "5–6 sessions · 45–60 minutes each",
		keyBlocks: [
			"threat model",
			"invariants",
			"narrow patch",
			"negative suite",
			"retest",
			"handoff note"
		],
		practiceSection: "patch-and-capstone-audit-case",
		answerSection: "patch-and-capstone-audit-key",
		route: "Audit the supplied packet-driven toy system, map trust boundaries and invariants, reproduce failures locally, select narrow fixes, rerun standard and malformed cases, and deliver a maintainer-facing remediation packet.",
		evidence:
			"The packet contains scope, assumptions, malformed-input inventory, reproduction evidence, root cause, patch rationale, regression results, residual risk, cleanup, and a short demonstration with no exploit artifact.",
		references: [
			{
				label: "SEI CERT C++ coding standard",
				url: "https://wiki.sei.cmu.edu/confluence/x/Wnw-BQ"
			},
			{
				label: "OWASP secure coding checklist",
				url: "https://owasp.org/www-project-secure-coding-practices-quick-reference-guide/stable-en/02-checklist/05-checklist"
			}
		]
	}
};

function lowLevelSecurityPracticeLink(section: string) {
	return `${LOW_LEVEL_SECURITY_PRACTICE_PACK}#${section}`;
}

function lowLevelSecurityVerificationLink(section: string) {
	return `${LOW_LEVEL_SECURITY_VERIFICATION_GUIDE}#${section}`;
}

function renderLowLevelSecurityReferences(flow: LowLevelSecurityModuleFlow) {
	return flow.references
		.map(reference => `[${reference.label}](${reference.url})`)
		.join(", ");
}

function lowLevelSecuritySupplementalPath(title: string) {
	return /Extension|Challenge/i.test(title)
		? ("challenge" as const)
		: ("choice" as const);
}

function decorateLowLevelSecurityCoreModule(
	module: RawCourse["modules"][number]
): RawCourse["modules"][number] {
	const flow =
		LOW_LEVEL_SECURITY_MODULE_FLOW[
			module.title as (typeof LOW_LEVEL_SECURITY_CORE_SEQUENCE)[number]
		];
	if (!flow) {
		throw new Error(`Missing Low Level Security flow: ${module.title}`);
	}

	const practiceLink = lowLevelSecurityPracticeLink(flow.practiceSection);
	const verificationLink = lowLevelSecurityVerificationLink(
		flow.answerSection
	);
	const primaryReference = flow.references[0]?.url;

	return {
		...module,
		kind: "module",
		estimatedTime: flow.estimatedTime,
		keyBlocks: [...flow.keyBlocks],
		curriculum: module.curriculum.map((item, index) => ({
			...item,
			content:
				index === 0
					? `**Course flow:** ${flow.stage}. ${flow.route}

**Scope and resource contract:** Work only with supplied or learner-owned toy source in a local workspace. Record the allowed target, commands, compiler profile, input and runtime bounds, stop condition, and reset path. No public target, third-party binary, exploit payload, credential, persistence, or unbounded process is part of this course.

**Evidence gate:** ${flow.evidence}

**Local continuity:** Complete the [supplied Low Level Security case](${practiceLink}) before comparing it with the [verification guide](${verificationLink}). The supplied case is a complete local route when a sanitizer, debugger, fuzzer, network connection, or compatible Unix shell is unavailable.

**Current references:** ${renderLowLevelSecurityReferences(flow)}. Record tool and document versions because diagnostics, platform support, defaults, and examples can change.

${item.content}`
					: item.content,
			learningPath: "core" as const,
			...(item.projectLink
				? {
						datasetLink: item.datasetLink ?? practiceLink,
						mediaLink: item.mediaLink ?? primaryReference
					}
				: {})
		})),
		supplementalProjects: module.supplementalProjects.map(item => ({
			...item,
			learningPath: lowLevelSecuritySupplementalPath(item.title),
			...(item.projectLink
				? {
						datasetLink: item.datasetLink ?? practiceLink,
						mediaLink: item.mediaLink ?? primaryReference
					}
				: {})
		}))
	};
}

function decorateLowLevelSecurityAppendix(
	module: RawCourse["modules"][number]
): RawCourse["modules"][number] {
	return {
		...module,
		kind: "appendix",
		estimatedTime: "Optional transfer studio · 1–2 sessions",
		keyBlocks: [
			"prior invariant",
			"changed fixture",
			"bounded run",
			"defensive evidence",
			"regression",
			"limitation"
		],
		curriculum: module.curriculum.map((item, index) => ({
			...item,
			content:
				index === 0
					? `**Optional appendix:** Labs 7–12 provide repeated transfer practice after the complete LLS0–LLS6 defensive path. Select this studio only when another pass through its named invariant, tool, or handoff skill serves a specific support need. Completing every appendix is not required for the LLS6 capstone.

**Bounded route:** Stay inside the linked toy fixture, use finite inputs and commands, preserve reset and stop conditions, and carry the result back to a mitigation or regression decision.

${item.content}`
					: item.content,
			learningPath: "choice" as const
		})),
		supplementalProjects: module.supplementalProjects.map(item => ({
			...item,
			learningPath: lowLevelSecuritySupplementalPath(item.title)
		}))
	};
}

const lowLevelSecurityModulesByTitle = new Map(
	lowLevelSecuritySourceCourse.modules.map(module => [module.title, module])
);

const lowLevelSecurityCoreModules = LOW_LEVEL_SECURITY_CORE_SEQUENCE.map(
	title => {
		const module =
			title === lowLevelSecuritySetupModule.title
				? lowLevelSecuritySetupModule
				: lowLevelSecurityModulesByTitle.get(title);
		if (!module) {
			throw new Error(`Missing Low Level Security module: ${title}`);
		}
		return decorateLowLevelSecurityCoreModule(module);
	}
);

const lowLevelSecurityAppendices = LOW_LEVEL_SECURITY_APPENDICES.map(title => {
	const module = lowLevelSecurityModulesByTitle.get(title);
	if (!module) {
		throw new Error(`Missing Low Level Security appendix: ${title}`);
	}
	return decorateLowLevelSecurityAppendix(module);
});

export const lowLevelSecurityCourse: RawCourse = {
	...lowLevelSecuritySourceCourse,
	modules: [...lowLevelSecurityCoreModules, ...lowLevelSecurityAppendices]
};
