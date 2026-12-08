import type { RawCourse } from "./types";
import { buildSupportSectionGuidance } from "./supportSectionGuidance";

const LOW_LEVEL_SECURITY_PART_2_PRACTICE_PACK =
	"/course-assets/low-level-security-part-2/low-level-security-part-2-practice-pack.md";
const LOW_LEVEL_SECURITY_PART_2_VERIFICATION_GUIDE =
	"/course-assets/low-level-security-part-2/low-level-security-part-2-verification-guide.md";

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

	if (source.includes("low-level security lab 13")) {
		return "exploitability triage, reachability notes, attacker-controlled input assumptions, observed mitigations, and severity classification";
	}
	if (source.includes("low-level security lab 14")) {
		return "stack-corruption toy-program review, overwrite distance, stack-protection observations, safer-copy patching, and regression proof";
	}
	if (source.includes("low-level security lab 15")) {
		return "heap lifetime review, ownership invalidation, use-after-release reproduction, allocator-behavior caveats, and release-state regression checks";
	}
	if (source.includes("low-level security lab 16")) {
		return "memory-disclosure analysis, mitigation-aware observations, output redaction, binary-hardening checks, and closed-leak evidence";
	}
	if (source.includes("low-level security lab 17")) {
		return "capstone audit synthesis across multiple bug classes, issue ranking, patch justification, mitigation summaries, and regression coverage";
	}
	if (source.includes("setup") || source.includes("tooling")) {
		return "toolchain verification, sanitizer readiness, debugger setup, ethics boundaries, and repeatable local build commands";
	}
	if (source.includes("exploitability") || source.includes("triage")) {
		return "reachability, attacker-controlled input, observed mitigations, impact classification, and maintainer-facing risk notes";
	}
	if (source.includes("stack")) {
		return "frame-layout reasoning, overwrite reach, safer copy rules, stack canary context, and a patch that rejects oversized input";
	}
	if (source.includes("heap") || source.includes("lifetime")) {
		return "ownership transitions, stale handles, slot reuse, invalidation rules, and regression checks for use-after-release behavior";
	}
	if (
		source.includes("disclosure") ||
		source.includes("memory observation")
	) {
		return "trust-boundary output, stale or unintended bytes, logging and serialization controls, and evidence that the leak is closed";
	}
	if (source.includes("mitigation")) {
		return "binary hardening evidence, build-matrix comparison, mitigation-aware wording, and the distinction between reduced likelihood and fixed code";
	}
	if (source.includes("control-flow")) {
		return "control-relevant state, integrity assumptions, defensive mitigation reasoning, and safe high-level analysis without offensive construction";
	}
	if (source.includes("bug report") || source.includes("patch")) {
		return "reproduction notes, root-cause analysis, patch scope, regression evidence, and concise maintainer communication";
	}
	if (source.includes("capstone")) {
		return "finding ranking, attacker assumptions, patch justification, mitigation summaries, and regression evidence across multiple bug classes";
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
			path: `Move the **${label}** defensive method to a changed fixture, data layout, build flag, mitigation state, or report format so the invariant for ${focus} is tested outside the original example.`
		},
		"extension-practice": {
			artifact: "extension-practice security lab",
			path: `Make an independent **${label}** hardening pass with a stronger edge-case suite, a tighter maintainer note, and one limitation that remains outside the local ${focus} lab.`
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
	const requiredWork = [
		[
			"1. State the local lab boundary and the exact toy target or starter being inspected.",
			`2. Build and run **${label}** with the expected defensive tooling, such as warnings, sanitizers, debugger output, or structured trace logs where relevant.`,
			`3. Test **${label}** with one standard scenario, one malformed or boundary case, and one regression case that confirms the final behavior is intentional.`,
			`4. Write a short **${label}** audit note naming the violated assumption, the fix or hardening choice, and the evidence that supports the conclusion.`
		],
		[
			"1. Define the advanced fixture, exploitability question, mitigation state, and evidence source before touching the code.",
			"2. Reproduce the issue or risk classification with current sanitizer, debugger, hardening, or trace evidence.",
			"3. Patch or constrain the behavior, then rerun the original case, a boundary case, and a regression case.",
			"4. Write a maintainer-facing note that distinguishes reachability, impact, mitigation, and remaining uncertainty."
		],
		[
			"1. Name the local target, controlled input, hardening or mitigation assumption, and rollback path.",
			"2. Record baseline evidence before changing the fixture, build flags, parser logic, lifetime rule, or report format.",
			"3. Verify standard behavior, failure-mode behavior, and the final defensive result after the change.",
			"4. Summarize the bug class, defensive value, and evidence that would let another maintainer reproduce the conclusion."
		],
		[
			"1. Write the scope line first: authorized fixture, allowed tools, observed data, stop condition, and reset command.",
			"2. Collect the smallest useful trace, crash, warning, log, or binary-hardening evidence for the question being studied.",
			"3. Apply a narrow fix, configuration, or documentation change and retest the evidence path that exposed the issue.",
			"4. Close with an audit note naming root cause, proof of fix, prevention idea, and one limitation."
		]
	][variant];
	const completionChecks = [
		[
			"- The work stays inside the provided local lab and does not target public systems.",
			`- **${label}** security claims are backed by local build, runtime, sanitizer, debugger, or test evidence.`,
			"- The final note explains the bug class or invariant well enough for a maintainer to reproduce and verify the result."
		],
		[
			"- The fixture, toolchain, stop condition, and reset path are documented.",
			"- The evidence separates observed behavior from exploitability, impact, and mitigation claims.",
			"- Record what the patch or hardening step proves and what it does not prove."
		],
		[
			"- Baseline, failure-mode, and post-change evidence can be rerun in the local lab.",
			"- The conclusion is supported by sanitizer, debugger, trace, log, build, or binary-hardening evidence.",
			"- The final note states the remaining limitation without expanding beyond the approved target."
		],
		[
			"- The lab remains local, reversible, and defensive in purpose.",
			"- The same evidence path that exposed the problem is used to verify the fix or mitigation.",
			"- The final note is written for a maintainer: root cause, impact, remediation, verification, and prevention."
		]
	][variant];

	return [
		`**Project goal:** Complete the ${purposeText.artifact} for **${label}** that produces defensive evidence, not just a passing program.`,
		`**Focus:** ${securityLabFocus(topic)}.`,
		`**Practice path:** ${purposeText.path}`,
		"**Core work:**",
		...requiredWork,
		"**Completion checks:**",
		...completionChecks
	].join("\n\n");
}

function securityLabLabel(topic: string) {
	return topic;
}

function securityLabConceptContent(topic: string) {
	const label = securityLabLabel(topic);

	return [
		`**Concept path:** **${label}** connects the lab artifact to ${securityLabFocus(topic)}.`,
		`Begin **${label}** with the protected asset, the trust boundary, the unsafe assumption, and the invariant that stays true after the code, configuration, or report is changed. The concept is not only the bug name; it includes reachability, controllability, mitigation state, evidence source, and the defensive conclusion that can be supported.`,
		`Keep **${label}** defensive and local. A strong concept note identifies the expected behavior, the failure-mode behavior, the smallest useful remediation or hardening step, and the command, trace, sanitizer report, binary-hardening check, or test output that would let another person verify the final state.`
	].join("\n\n");
}

function securityLabExampleContent(topic: string) {
	const label = securityLabLabel(topic);
	const focus = securityLabFocus(topic);

	return [
		`**Evidence target:** Trace one small local example for **${label}** before changing the implementation.`,
		`Record the exact input, command, expected behavior, observed behavior, mitigation state, and relevant warning, sanitizer, debugger, trace, byte dump, or log output for ${focus}. The example is small enough to explain line by line, but realistic enough to show why the risk classification or defensive invariant matters.`,
		`After the trace, identify which assumption the example checks and which part of ${label} it prepares for. The later project reuses this example as the standard scenario, adds one failure-mode or boundary case, and finishes with a regression case that confirms the remediation did not only hide the original symptom.`
	].join("\n\n");
}

function securityLabReviewContent(topic: string) {
	const label = securityLabLabel(topic);
	const focus = securityLabFocus(topic);

	return [
		`**Mastery check:** Close **${label}** with a maintainer-facing audit note rather than a vague reflection.`,
		`The note summarizes the root cause, the security or reliability boundary involved, the patch or hardening choice, and the standard, failure-mode, and regression evidence that supports ${focus}. It distinguishes reachability, impact, mitigation, and remaining uncertainty so the result stays reviewable and does not overclaim.`,
		`Finish **${label}** by naming one remaining limitation without expanding beyond the provided local lab. Good review evidence includes the rerun command, the relevant output or trace, the behavior that changed, and the behavior that still needs a future test or design decision.`
	].join("\n\n");
}

const lowLevelSecurityPart2SourceCourse: RawCourse = {
	name: "Low Level Security Part 2",
	modules: [
		{
			title: "LLS Part 2 Setup and Tooling",
			curriculum: [
				{
					title: "Why Part 2 Uses LLS13 through LLS18",
					content:
						"Keep the source repository's advanced lab IDs LLS13 through LLS18. Part 1 uses LLS0 through LLS6 as its required path and retains Labs 7 through 12 as optional transfer studios; Part 2 begins at LLS13 so source folders, build targets, audit notes, and learner references stay aligned."
				},
				{
					title: "Day-One Tooling and Local-Lab Boundaries",
					content:
						"Assume a strictly local lab-only environment and make sanitizers, debugger setup, and disassembly tools part of the opening setup instead of an appendix. Verify `clang`, `lldb`, `cmake`, and `llvm-objdump` or `objdump` early so later mitigation and exploitability discussions are grounded in observable local builds rather than abstract descriptions."
				},
				{
					title: "Preferred IDEs and Platform Setup",
					content:
						"Use a local editor such as CLion or VS Code with C/C++, CMake Tools, and CodeLLDB. macOS uses Xcode command-line tools plus CMake; Linux uses Clang or GCC plus CMake; Windows uses WSL2 with an owned Ubuntu workspace. The command-line CMake route is complete, so no proprietary IDE, hosted account, or public service is required."
				},
				{
					title: "Ethics Statement and Defensive Scope",
					content:
						"This course follows `Low Level Security Part 1` and uses tightly controlled toy programs to show how a defensive engineer evaluates risk, not how to deploy offensive techniques. The opening ethics statement makes the boundary explicit: local targets only, no public services, no real-world payloads, and every risky concept ends with a patch, mitigation summary, or regression case. If AI is used anywhere in the workflow, it must stay within that same defensive scope and every suggestion must be verified locally before it enters a report or patch discussion."
				},
				{
					title: "Core Outcomes for Part 2",
					content:
						"The course outcome is precise vulnerability reasoning: distinguish a crash from an exploitable condition, explain how bug classes can lead to control-flow or data corruption, evaluate mitigations such as ASLR, NX, canaries, RELRO, and allocator behavior, and produce patch notes plus regression checks that close the bug class rather than only describing it."
				},
				{
					title: "Part 2 Preflight Evidence Record",
					content:
						"Rebuild and rerun the [Part 1 capstone](/courses?course=low-level-security#low-level-security-lls6-patching-review-and-responsible-research-low-level-security-lls6-patching-review-and-responsible-research-curriculum-lls6-capstone-audit-and-harden-a-tiny-system) or use the [Part 1 capstone worksheet](/course-assets/low-level-security/low-level-security-practice-pack.md#patch-and-capstone-audit-case) to review its audit scope and evidence. Then compile LLS13 through LLS18 with the source repository's CMake 3.20 and C++17 contract. Record versions, supported sanitizers and binary-inspection tools, one finite run, one expected and observed comparison, one reset command, and the local authorization boundary. A clean preflight confirms tool availability and reproducibility; it does not establish that every source path is safe.",
					datasetLink: `${LOW_LEVEL_SECURITY_PART_2_PRACTICE_PACK}#part-2-preflight-case`,
					mediaLink:
						"https://clang.llvm.org/docs/AddressSanitizer.html"
				}
			],
			supplementalProjects: [
				{
					title: "Audit Notebook: Setup and Tooling",
					content:
						"Keep a written audit notebook for setup and tooling that records the lab boundary, the reproducer, the attacker assumptions, the mitigations present, and the patch or verification result. Focus especially on sanitizer readiness, debugger verification, and ethics boundaries so security relevance is communicated clearly instead of stopping at “it crashed.”",
					datasetLink: `${LOW_LEVEL_SECURITY_PART_2_PRACTICE_PACK}#part-2-preflight-case`,
					mediaLink:
						"https://clang.llvm.org/docs/UndefinedBehaviorSanitizer.html"
				},
				{
					title: "Setup and Tooling Transfer Practice",
					content: securityLabProjectContent(
						"LLS Part 2 Setup and Tooling",
						"extension",
						"transfer-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-01-lls-part-2-setup-and-tooling-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-01-lls-part-2-setup-and-tooling-supplemental-2/solution"
				},
				{
					title: "Setup and Tooling Extension Practice",
					content: securityLabProjectContent(
						"LLS Part 2 Setup and Tooling",
						"extension",
						"extension-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-02-lls-part-2-setup-and-tooling-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-02-lls-part-2-setup-and-tooling-supplemental-3/solution"
				}
			]
		},
		{
			title: "Module 1: Exploitability Triage",
			curriculum: [
				{
					title: "Reachability, Controllability, Impact, and Attacker Assumptions",
					content:
						"Exploitability triage is a disciplined decision process. The triage decision checks whether untrusted input reaches the bug, whether the attacker can shape the failing bytes or state, what the likely impact is, and what assumptions about the environment are required before a maintainer's note calls the issue security-relevant."
				},
				{
					title: "Crash Taxonomy for Defensive Analysis",
					content:
						"Separate harmless aborts, denial of service, memory disclosure, and memory corruption into distinct categories instead of treating every crash as equivalent. This taxonomy matters because a null dereference, a stale debug leak, and an unchecked write may all look like “the program failed” at first glance, but they imply very different risks and priorities."
				},
				{
					title: "Write Short Exploitability Notes for Maintainers",
					content:
						"Write concise notes that name reachability, attacker control, current mitigations, likely impact, and immediate next steps. The note is short enough to be useful in a triage queue but concrete enough that another engineer can tell why the issue was classified as availability-only, disclosure-relevant, or corruption-relevant."
				},
				{
					title: "Project: LLS13 Crash Classification Lab",
					content:
						"Use the crash-classification lab to compare toy failures and convert them into maintainer-facing exploitability notes. The project requires justified classification rather than fear-driven language or vague claims about “possible exploitation.”",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS13-Crash-Classification-Lab/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS13-Crash-Classification-Lab/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Audit Notebook: Exploitability Triage",
					content:
						"Keep a written audit notebook for exploitability triage that records the lab boundary, the reproducer, the attacker assumptions, the mitigations present, and the patch or verification result. Focus especially on reachability, attacker control, and why a crash does or does not rise to security relevance so security relevance is communicated clearly instead of stopping at “it crashed.”",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS13-Crash-Classification-Lab/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS13-Crash-Classification-Lab/solution"
				},
				{
					title: "Exploitability Triage Transfer Practice",
					content: securityLabProjectContent(
						"Module 1: Exploitability Triage",
						"extension",
						"transfer-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-03-module-1-exploitability-triage-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-03-module-1-exploitability-triage-supplemental-2/solution"
				},
				{
					title: "Exploitability Triage Extension Practice",
					content: securityLabProjectContent(
						"Module 1: Exploitability Triage",
						"extension",
						"extension-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-04-module-1-exploitability-triage-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-04-module-1-exploitability-triage-supplemental-3/solution"
				}
			]
		},
		{
			title: "Module 2: Stack Corruption in Toy Programs",
			curriculum: [
				{
					title: "Saved Return Addresses, Local Buffers, and Frame Structure",
					content:
						"Review how local buffers and nearby frame data relate conceptually and why unchecked writes into stack-like storage are security-relevant. Keep the work inside intentionally vulnerable local toy binaries and models so the focus stays on understanding and hardening rather than on weaponization."
				},
				{
					title: "Why Stack Corruption Can Become Control-Flow Risk",
					content:
						"Explain at a high level why corruption of adjacent frame data can matter even before any real-world control-flow hijack discussion begins. The defensive takeaway is that once attacker-shaped input can clobber bytes that influence later execution, the issue has moved well beyond a harmless crash."
				},
				{
					title: "Safer APIs, Stack Canaries, and Layered Defenses",
					content:
						"Compare safer bounded APIs and validation-first copy rules to mitigations such as stack canaries. Canaries and hardening settings help detect or disrupt stack corruption, but they do not justify leaving unchecked copy logic in place."
				},
				{
					title: "Project: LLS14 Stack Frame Corruption Demo and Fix",
					content:
						"Use a local toy frame model to show how an oversized label or packet field can spill from a local buffer into adjacent control-shadow bytes, then patch the copy rule so oversized input is rejected before nearby frame data changes.",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS14-Stack-Frame-Corruption-Demo-and-Fix/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS14-Stack-Frame-Corruption-Demo-and-Fix/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Audit Notebook: Stack Corruption in Toy Programs",
					content:
						"Keep a written audit notebook for stack corruption in toy programs that records the lab boundary, the reproducer, the attacker assumptions, the mitigations present, and the patch or verification result. Focus especially on frame layout, overwrite reach, and which defensive change actually closes the risk so security relevance is communicated clearly instead of stopping at “it crashed.”",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS14-Stack-Frame-Corruption-Demo-and-Fix/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS14-Stack-Frame-Corruption-Demo-and-Fix/solution"
				},
				{
					title: "Stack Corruption Transfer Practice",
					content: securityLabProjectContent(
						"Module 2: Stack Corruption in Toy Programs",
						"extension",
						"transfer-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-05-module-2-stack-corruption-in-toy-programs-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-05-module-2-stack-corruption-in-toy-programs-supplemental-2/solution"
				},
				{
					title: "Stack Corruption Extension Practice",
					content: securityLabProjectContent(
						"Module 2: Stack Corruption in Toy Programs",
						"extension",
						"extension-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-06-module-2-stack-corruption-in-toy-programs-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-06-module-2-stack-corruption-in-toy-programs-supplemental-3/solution"
				}
			]
		},
		{
			title: "Module 3: Heap Lifetime and Heap Metadata Concepts",
			curriculum: [
				{
					title: "Use-After-Free, Double Free, and Stale Pointer Reuse",
					content:
						"Heap-lifetime issues are ownership and lifecycle failures, not allocator trivia. Stale references, repeated frees, and reused heap slots can turn ordinary bookkeeping mistakes into disclosure or corruption problems when old handles or pointers still reach new objects."
				},
				{
					title: "Ownership Mistakes That Escalate Risk",
					content:
						"Focus on the high-level transitions that matter: who owns an object, when it is released, whether references are invalidated, and whether later code can still observe or mutate the object through stale state. This is the core defensive lens for deciding when a heap bug is only a crash and when it becomes a security bug."
				},
				{
					title: "Allocator Behavior at a High Level",
					content:
						"Allocator reuse and heap metadata concepts matter at the level needed for defenders to reason about risk. The mental model is that reused slots and freed objects can change who a stale reference points to, without drifting into real-world exploitation kits or public-target techniques."
				},
				{
					title: "Project: LLS15 Heap Lifetime Audit",
					content:
						"Use the heap-lifetime lab to review a toy session pool where a released slot can be reused while an old handle still exists. The patch makes lifetime rules explicit and blocks stale-handle access so the ownership fix clearly closes an otherwise security-relevant confusion bug.",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS15-Heap-Lifetime-Audit/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS15-Heap-Lifetime-Audit/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Audit Notebook: Heap Lifetime and Heap Metadata Concepts",
					content:
						"Keep a written audit notebook for heap lifetime and heap metadata concepts that records the lab boundary, the reproducer, the attacker assumptions, the mitigations present, and the patch or verification result. Focus especially on ownership boundaries, stale-handle reuse, and why allocator reuse changes the threat story so the security relevance is communicated clearly instead of stopping at “it crashed.”",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS15-Heap-Lifetime-Audit/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS15-Heap-Lifetime-Audit/solution"
				},
				{
					title: "Heap Lifetime Transfer Practice",
					content: securityLabProjectContent(
						"Module 3: Heap Lifetime and Heap Metadata Concepts",
						"extension",
						"transfer-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-07-module-3-heap-lifetime-and-heap-metadata-concepts-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-07-module-3-heap-lifetime-and-heap-metadata-concepts-supplemental-2/solution"
				},
				{
					title: "Heap Lifetime Extension Practice",
					content: securityLabProjectContent(
						"Module 3: Heap Lifetime and Heap Metadata Concepts",
						"extension",
						"extension-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-08-module-3-heap-lifetime-and-heap-metadata-concepts-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-08-module-3-heap-lifetime-and-heap-metadata-concepts-supplemental-3/solution"
				}
			]
		},
		{
			title: "Module 4: Information Disclosure and Memory Observation",
			curriculum: [
				{
					title: "Uninitialized Reads, Oversized Reads, and Stale Data Disclosure",
					content:
						"Disclosure bugs are trust-boundary problems where internal bytes cross into logs, responses, or other observable outputs. A leak can matter even when the program does not crash, because addresses, object contents, and stale internal notes can still change the risk profile of a later bug."
				},
				{
					title: "Why Leaked Addresses or Object Contents Matter",
					content:
						"Leaked addresses, stale session data, or internal debug strings increase attacker knowledge and reduce uncertainty. The course keeps this defensive and local, focusing on why maintainers prioritize disclosure and harden the boundary rather than on how to weaponize the information."
				},
				{
					title: "Harden Logs, Debug Output, and Serialization Boundaries",
					content:
						"Use toy serializers and debug paths to show how disclosure bugs often come from reused buffers, unbounded lengths, or diagnostic content crossing into public output. The fix pattern is usually straightforward: clear internal state, serialize only intended public bytes, and ensure logs or diagnostics are scoped to the right audience."
				},
				{
					title: "Module 4: Information Disclosure and Memory Observation: Verification and Reflection",
					content: buildSupportSectionGuidance({
						courseFamily: "security",
						moduleTitle:
							"Module 4: Information Disclosure and Memory Observation",
						section: "verification"
					})
				},
				{
					title: "Disclosure Boundary Case Study",
					content:
						"Trace the supplied serializer transcript, identify exactly which bytes cross the public boundary, distinguish intended output from stale internal state, and propose the smallest clearing and length fix. Verify the corrected expected output with the supplied case before comparing it with the answer key. This course-specific C++ evidence prepares the LLS17 implementation and remediation handoff.",
					datasetLink: `${LOW_LEVEL_SECURITY_PART_2_PRACTICE_PACK}#disclosure-boundary-case`,
					mediaLink:
						"https://owasp.org/www-project-secure-coding-practices-quick-reference-guide/stable-en/02-checklist/05-checklist"
				}
			],
			supplementalProjects: [
				{
					title: "Audit Notebook: Information Disclosure and Memory Observation",
					content:
						"Keep a written audit notebook for information disclosure and memory observation that records the lab boundary, the reproducer, the attacker assumptions, the mitigations present, and the patch or verification result. Focus especially on what crossed the trust boundary, what leaked, and how to prove the leak is gone after the patch so security relevance is communicated clearly instead of stopping at “it crashed.”",
					datasetLink: `${LOW_LEVEL_SECURITY_PART_2_PRACTICE_PACK}#disclosure-boundary-case`,
					mediaLink:
						"https://owasp.org/www-project-secure-coding-practices-quick-reference-guide/stable-en/02-checklist/05-checklist"
				},
				{
					title: "Memory Disclosure Transfer Practice",
					content: securityLabProjectContent(
						"Module 4: Information Disclosure and Memory Observation",
						"extension",
						"transfer-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-09-module-4-information-disclosure-and-memory-observation-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-09-module-4-information-disclosure-and-memory-observation-supplemental-2/solution"
				},
				{
					title: "Memory Disclosure Extension Practice",
					content: securityLabProjectContent(
						"Module 4: Information Disclosure and Memory Observation",
						"extension",
						"extension-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-10-module-4-information-disclosure-and-memory-observation-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-10-module-4-information-disclosure-and-memory-observation-supplemental-3/solution"
				}
			]
		},
		{
			title: "Module 5: Mitigation-Aware Analysis",
			curriculum: [
				{
					title: "NX, ASLR, PIE, RELRO, Stack Canaries, and Hardened Allocators",
					content:
						"Common mitigations are factors that change exploitability analysis, not excuses to ignore the underlying bug. NX, ASLR, PIE, RELRO, stack canaries, and hardened allocators each prevent or complicate different failure paths, so the observed mitigation set changes the confidence and wording of a triage note."
				},
				{
					title: "Mitigations Shrink the Attack Surface but Do Not Replace Fixes",
					content:
						"Stress that mitigation-aware analysis is still bug analysis. A corruption bug in a hardened build may be harder to exploit than the same bug in a softer build, but the code still needs a patch and a regression case because mitigations reduce likelihood, not obligation."
				},
				{
					title: "Verify Protections in a Binary Build",
					content:
						"Inspect actual build outputs so mitigation talk stays tied to evidence. At a beginner level, that means looking for compile-time and build-time signs of PIE, sanitizers, stack protectors, or related hardening settings and recording the comparison in a small build matrix rather than relying on assumptions."
				},
				{
					title: "Project: LLS16 Mitigation Comparison Build Matrix",
					content:
						"Use the build-matrix lab to compare at least two local builds of the same toy binary and record how the observed mitigation set changes the analysis story. The point is to practice verification and nuance, not to treat hardening flags as a substitute for safer code.",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS16-Mitigation-Comparison-Build-Matrix/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS16-Mitigation-Comparison-Build-Matrix/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Audit Notebook: Mitigation-Aware Analysis",
					content:
						"Keep a written audit notebook for mitigation-aware analysis that records the lab boundary, the reproducer, the attacker assumptions, the mitigations present, and the patch or verification result. Focus especially on which protections were actually observed and how they changed the maintainer-facing risk note so security relevance is communicated clearly instead of stopping at “it crashed.”",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS16-Mitigation-Comparison-Build-Matrix/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS16-Mitigation-Comparison-Build-Matrix/solution"
				},
				{
					title: "Mitigation Analysis Transfer Practice",
					content: securityLabProjectContent(
						"Module 5: Mitigation-Aware Analysis",
						"extension",
						"transfer-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-11-module-5-mitigation-aware-analysis-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-11-module-5-mitigation-aware-analysis-supplemental-2/solution"
				},
				{
					title: "Mitigation Analysis Extension Practice",
					content: securityLabProjectContent(
						"Module 5: Mitigation-Aware Analysis",
						"extension",
						"extension-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-12-module-5-mitigation-aware-analysis-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-12-module-5-mitigation-aware-analysis-supplemental-3/solution"
				}
			]
		},
		{
			title: "Module 6: Control-Flow Thinking for Defenders",
			curriculum: [
				{
					title: "High-Level Introduction to Return-Oriented Thinking",
					content:
						"Return-oriented thinking belongs only at a high defensive level: if corruption reaches control-relevant state, modern exploitation often chains existing code rather than injecting new code directly. The concept motivates why control-flow integrity, stack protection, and safer programming models matter; it does not require offensive construction techniques."
				},
				{
					title: "Why Control-Flow Integrity Matters",
					content:
						"Control-flow integrity explains why certain corruption bugs demand urgent fixes even when a classroom demo only shows a crash or a shadow overwrite. The defensive point is that once control-relevant bytes are exposed to attacker-shaped input, integrity assumptions about future execution are weakened."
				},
				{
					title: "Why Modern Mitigations and Safer Languages Are Valuable",
					content:
						"Connect the previous modules to language and platform choice. Mitigations, safer libraries, and safer languages meaningfully reduce risk, while legacy native code and performance-sensitive systems often still require disciplined hardening rather than complete rewrites."
				},
				{
					title: "Module 6: Control-Flow Thinking for Defenders: Verification and Reflection",
					content: buildSupportSectionGuidance({
						courseFamily: "security",
						moduleTitle:
							"Module 6: Control-Flow Thinking for Defenders",
						section: "verification"
					})
				},
				{
					title: "Control-Flow Integrity Decision Case",
					content:
						"Review the supplied high-level trace of an indirect-call allowlist, identify which transitions are valid, and explain how control-flow integrity changes one risk statement without claiming that it fixes the underlying memory bug. The task is defensive analysis only: no gadget chain, payload, address calculation, or executable construction is included.",
					datasetLink: `${LOW_LEVEL_SECURITY_PART_2_PRACTICE_PACK}#control-flow-integrity-case`,
					mediaLink:
						"https://clang.llvm.org/docs/ControlFlowIntegrity.html"
				}
			],
			supplementalProjects: [
				{
					title: "Audit Notebook: Control-Flow Thinking for Defenders",
					content:
						"Keep a written audit notebook for control-flow thinking for defenders that records the lab boundary, the reproducer, the attacker assumptions, the mitigations present, and the patch or verification result. Focus especially on why control-relevant state changes the severity discussion even when the lab stays fully local so security relevance is communicated clearly instead of stopping at “it crashed.”",
					datasetLink: `${LOW_LEVEL_SECURITY_PART_2_PRACTICE_PACK}#control-flow-integrity-case`,
					mediaLink:
						"https://clang.llvm.org/docs/ControlFlowIntegrity.html"
				},
				{
					title: "Control-Flow Defense Transfer Practice",
					content: securityLabProjectContent(
						"Module 6: Control-Flow Thinking for Defenders",
						"extension",
						"transfer-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-13-module-6-control-flow-thinking-for-defenders-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-13-module-6-control-flow-thinking-for-defenders-supplemental-2/solution"
				},
				{
					title: "Control-Flow Defense Extension Practice",
					content: securityLabProjectContent(
						"Module 6: Control-Flow Thinking for Defenders",
						"extension",
						"extension-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-14-module-6-control-flow-thinking-for-defenders-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-14-module-6-control-flow-thinking-for-defenders-supplemental-3/solution"
				}
			]
		},
		{
			title: "Module 7: From Bug Report to Patch",
			curriculum: [
				{
					title: "Reproduce, Assess, Prioritize, Patch, and Add a Regression",
					content:
						"The complete defensive workflow is a loop: reproduce the bug, assess exploitability, prioritize it, patch narrowly, and add a regression case. This is the operational counterpart to exploitability analysis, because a precise triage note without a precise patch path still leaves the team exposed."
				},
				{
					title: "Communicate Clearly About Security-Relevant Bugs",
					content:
						"Practice writing maintainable communication: summary, affected path, root cause, impact, mitigation context, fix summary, and regression proof. The target audience is another engineer or maintainer who needs enough information to act confidently without a wall of vague security language."
				},
				{
					title: "Use AI to Accelerate Triage, Not Replace Evidence",
					content:
						"AI can serve as a narrow assistant for defensive work: summarize sanitizer output, propose regression cases, help structure disclosure notes, compare two patch options, or convert a long debugging session into a clearer maintainer-facing report. Its limits are part of the lesson: AI can hallucinate exploitability claims, miss the real root cause, or suggest unsafe follow-ups, so every claim must still be checked against the local toy binary, debugger output, sanitizer evidence, and the written lab boundary."
				},
				{
					title: "Patch Notes Close the Bug Class",
					content:
						"Describe not only what line changed, but what assumption was invalid and how the patch changes the invariant. This helps prevent shallow fixes that silence one reproduction case while leaving the bug class alive elsewhere in the codebase."
				},
				{
					title: "Project: LLS17 Disclosure and Triage Report",
					contentKind: "assignment",
					preserveInstructions: true,
					ideImport: true,
					content: `Implement \`publicStatus\` so the public response comes from the record’s outcome alone. Return \`accepted\` or \`denied\` for the corresponding outcome and no value for an unsupported outcome. The internal tag stays in the audit record. Before editing, predict which checks the starter passes.

**Run the checks** Open the starter in the course IDE and confirm the import. Save it and download the project. In the extracted folder, compile \`main.cpp\` with \`c++ -std=c++17 -Wall -Wextra -Werror main.cpp -o lab\` and run \`./lab\`. Check that two accepted records with different tags have the same public result. Then check denial and the unsupported outcome.

**Write the triage note** Record the input category, expected public result, and observed result for each case. Explain the public output rule and the fallback. Include fixture labels and check results.`,
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/blob/5d480af01ecd08cf3b406c3b15e1bdc5f788ece6/LLS17-Disclosure-and-Triage-Report/defensive-ide/starter/main.cpp",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/blob/5d480af01ecd08cf3b406c3b15e1bdc5f788ece6/LLS17-Disclosure-and-Triage-Report/defensive-ide/solution/main.cpp"
				}
			],
			supplementalProjects: [
				{
					title: "Audit Notebook: From Bug Report to Patch",
					contentKind: "assignment",
					preserveInstructions: true,
					content: `Use the saved Disclosure and Triage Report project to write a short note for a maintainer. Record the project revision and compiler version. Summarize the public output rule in one sentence, then make a table with the fixture label, expected result, and observed result for all four checks.

**Worked example**

For the accepted record, the expected public result is "accepted". The driver should print "accepted: pass". The check label describes the case. The word "pass" reports whether the public result matched.

**Completion checks**

Explain why changing the internal tag leaves the public result unchanged. Describe the expected behavior for one additional unsupported outcome, add a check for it, and record the result. Include the command needed to rerun the checks.`
				},
				{
					title: "Patch Workflow Transfer Practice",
					content: securityLabProjectContent(
						"Module 7: From Bug Report to Patch",
						"extension",
						"transfer-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-15-module-7-from-bug-report-to-patch-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-15-module-7-from-bug-report-to-patch-supplemental-2/solution"
				},
				{
					title: "Patch Workflow Extension Practice",
					content: securityLabProjectContent(
						"Module 7: From Bug Report to Patch",
						"extension",
						"extension-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-16-module-7-from-bug-report-to-patch-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-16-module-7-from-bug-report-to-patch-supplemental-3/solution"
				}
			]
		},
		{
			title: "Module 8: Capstone Audit",
			curriculum: [
				{
					title: "Review a Larger Intentionally Flawed Toy Codebase",
					content:
						"The capstone combines multiple bug classes in one local-only toy system so the work moves beyond one-bug-one-technique thinking. A strong response identifies the issues, explains the trust boundaries, and ranks the findings based on impact and attacker assumptions rather than on how dramatic the output looks."
				},
				{
					title: "Rank Findings, Patch, and Verify",
					content:
						"The capstone requires ranked findings, justified patches, and explicit verification checks. It is not complete when the output “looks better”; it is complete when the findings are prioritized, the patches are justified, and the regression evidence shows the bug classes are actually closed."
				},
				{
					title: "Deliver an Audit Packet and Mitigation Summary",
					content:
						"The final deliverable is an audit packet and mitigation summary, not an exploit. That packet includes the ethics statement, findings ranked by impact, attacker assumptions, the mitigations observed, the patch list, and the regression results that justify closing the issue set."
				},
				{
					title: "Project: LLS18 Exploit-Informed Hardening Capstone",
					content:
						"Use the capstone starter to review a larger intentionally flawed toy system that mixes stack-like corruption, stale-handle reuse, and disclosure boundaries. The completed review path demonstrates how exploit-informed analysis leads to narrow hardening patches and a clearer mitigation summary without ever leaving the local lab scope.",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS18-Exploit-Informed-Hardening-Capstone/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS18-Exploit-Informed-Hardening-Capstone/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Audit Notebook: Capstone Audit",
					content:
						"Keep a written audit notebook for capstone audit that records the lab boundary, the reproducer, the attacker assumptions, the mitigations present, and the patch or verification result. Focus especially on finding ranking, patch scope, mitigation notes, and regression proof so security relevance is communicated clearly instead of stopping at “it crashed.”",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS18-Exploit-Informed-Hardening-Capstone/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS18-Exploit-Informed-Hardening-Capstone/solution"
				},
				{
					title: "Capstone Audit Transfer Practice",
					content: securityLabProjectContent(
						"Module 8: Capstone Audit",
						"extension",
						"transfer-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-17-module-8-capstone-audit-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-17-module-8-capstone-audit-supplemental-2/solution"
				},
				{
					title: "Capstone Audit Extension Practice",
					content: securityLabProjectContent(
						"Module 8: Capstone Audit",
						"extension",
						"extension-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-18-module-8-capstone-audit-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-18-module-8-capstone-audit-supplemental-3/solution"
				}
			]
		},
		{
			title: "Low-Level Security Lab 13: Exploitability Triage Studio",
			curriculum: [
				{
					title: "Low-Level Security Lab 13: Core Concepts",
					content: securityLabConceptContent(
						"Low-Level Security Lab 13: Exploitability Triage Studio"
					)
				},
				{
					title: "Low-Level Security Lab 13: Guided Example",
					content: securityLabExampleContent(
						"Low-Level Security Lab 13: Exploitability Triage Studio"
					)
				},
				{
					title: "Low-Level Security Lab 13: Core Project",
					content: securityLabProjectContent(
						"Low-Level Security Lab 13: Exploitability Triage Studio",
						"core"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-07-low-level-security-lab-13/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-07-low-level-security-lab-13/solution"
				},
				{
					title: "Low-Level Security Lab 13: Review and Reflection",
					content: securityLabReviewContent(
						"Low-Level Security Lab 13: Exploitability Triage Studio"
					)
				}
			],
			supplementalProjects: [
				{
					title: "Low-Level Security Lab 13: Extension Challenge",
					content: securityLabProjectContent(
						"Low-Level Security Lab 13: Exploitability Triage Studio",
						"extension"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-07-low-level-security-lab-13/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-07-low-level-security-lab-13/solution"
				},
				{
					title: "Exploitability Studio Transfer Practice",
					content: securityLabProjectContent(
						"Low-Level Security Lab 13: Exploitability Triage Studio",
						"extension",
						"transfer-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-19-applied-studio-10-low-level-security-lab-13-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-19-applied-studio-10-low-level-security-lab-13-supplemental-2/solution"
				},
				{
					title: "Exploitability Studio Extension Practice",
					content: securityLabProjectContent(
						"Low-Level Security Lab 13: Exploitability Triage Studio",
						"extension",
						"extension-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-20-applied-studio-10-low-level-security-lab-13-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-20-applied-studio-10-low-level-security-lab-13-supplemental-3/solution"
				}
			]
		},
		{
			title: "Low-Level Security Lab 14: Stack Corruption Hardening Studio",
			curriculum: [
				{
					title: "Low-Level Security Lab 14: Core Concepts",
					content: securityLabConceptContent(
						"Low-Level Security Lab 14: Stack Corruption Hardening Studio"
					)
				},
				{
					title: "Low-Level Security Lab 14: Guided Example",
					content: securityLabExampleContent(
						"Low-Level Security Lab 14: Stack Corruption Hardening Studio"
					)
				},
				{
					title: "Low-Level Security Lab 14: Core Project",
					content: securityLabProjectContent(
						"Low-Level Security Lab 14: Stack Corruption Hardening Studio",
						"core"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-08-low-level-security-lab-14/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-08-low-level-security-lab-14/solution"
				},
				{
					title: "Low-Level Security Lab 14: Review and Reflection",
					content: securityLabReviewContent(
						"Low-Level Security Lab 14: Stack Corruption Hardening Studio"
					)
				}
			],
			supplementalProjects: [
				{
					title: "Low-Level Security Lab 14: Extension Challenge",
					content: securityLabProjectContent(
						"Low-Level Security Lab 14: Stack Corruption Hardening Studio",
						"extension"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-08-low-level-security-lab-14/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-08-low-level-security-lab-14/solution"
				},
				{
					title: "Stack Hardening Transfer Practice",
					content: securityLabProjectContent(
						"Low-Level Security Lab 14: Stack Corruption Hardening Studio",
						"extension",
						"transfer-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-21-applied-studio-11-low-level-security-lab-14-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-21-applied-studio-11-low-level-security-lab-14-supplemental-2/solution"
				},
				{
					title: "Stack Hardening Extension Practice",
					content: securityLabProjectContent(
						"Low-Level Security Lab 14: Stack Corruption Hardening Studio",
						"extension",
						"extension-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-22-applied-studio-11-low-level-security-lab-14-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-22-applied-studio-11-low-level-security-lab-14-supplemental-3/solution"
				}
			]
		},
		{
			title: "Low-Level Security Lab 15: Heap Lifetime Audit Studio",
			curriculum: [
				{
					title: "Low-Level Security Lab 15: Core Concepts",
					content: securityLabConceptContent(
						"Low-Level Security Lab 15: Heap Lifetime Audit Studio"
					)
				},
				{
					title: "Low-Level Security Lab 15: Guided Example",
					content: securityLabExampleContent(
						"Low-Level Security Lab 15: Heap Lifetime Audit Studio"
					)
				},
				{
					title: "Low-Level Security Lab 15: Core Project",
					content: securityLabProjectContent(
						"Low-Level Security Lab 15: Heap Lifetime Audit Studio",
						"core"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-09-low-level-security-lab-15/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-09-low-level-security-lab-15/solution"
				},
				{
					title: "Low-Level Security Lab 15: Review and Reflection",
					content: securityLabReviewContent(
						"Low-Level Security Lab 15: Heap Lifetime Audit Studio"
					)
				}
			],
			supplementalProjects: [
				{
					title: "Low-Level Security Lab 15: Extension Challenge",
					content: securityLabProjectContent(
						"Low-Level Security Lab 15: Heap Lifetime Audit Studio",
						"extension"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-09-low-level-security-lab-15/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-09-low-level-security-lab-15/solution"
				},
				{
					title: "Heap Lifetime Transfer Practice",
					content: securityLabProjectContent(
						"Low-Level Security Lab 15: Heap Lifetime Audit Studio",
						"extension",
						"transfer-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-23-applied-studio-12-low-level-security-lab-15-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-23-applied-studio-12-low-level-security-lab-15-supplemental-2/solution"
				},
				{
					title: "Heap Lifetime Extension Practice",
					content: securityLabProjectContent(
						"Low-Level Security Lab 15: Heap Lifetime Audit Studio",
						"extension",
						"extension-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-24-applied-studio-12-low-level-security-lab-15-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-24-applied-studio-12-low-level-security-lab-15-supplemental-3/solution"
				}
			]
		},
		{
			title: "Low-Level Security Lab 16: Disclosure Boundary Hardening Studio",
			curriculum: [
				{
					title: "Low-Level Security Lab 16: Core Concepts",
					content: securityLabConceptContent(
						"Low-Level Security Lab 16: Disclosure Boundary Hardening Studio"
					)
				},
				{
					title: "Low-Level Security Lab 16: Guided Example",
					content: securityLabExampleContent(
						"Low-Level Security Lab 16: Disclosure Boundary Hardening Studio"
					)
				},
				{
					title: "Low-Level Security Lab 16: Core Project",
					content: securityLabProjectContent(
						"Low-Level Security Lab 16: Disclosure Boundary Hardening Studio",
						"core"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-10-low-level-security-lab-16/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-10-low-level-security-lab-16/solution"
				},
				{
					title: "Low-Level Security Lab 16: Review and Reflection",
					content: securityLabReviewContent(
						"Low-Level Security Lab 16: Disclosure Boundary Hardening Studio"
					)
				}
			],
			supplementalProjects: [
				{
					title: "Low-Level Security Lab 16: Extension Challenge",
					content: securityLabProjectContent(
						"Low-Level Security Lab 16: Disclosure Boundary Hardening Studio",
						"extension"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-10-low-level-security-lab-16/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-10-low-level-security-lab-16/solution"
				},
				{
					title: "Disclosure Boundary Transfer Practice",
					content: securityLabProjectContent(
						"Low-Level Security Lab 16: Disclosure Boundary Hardening Studio",
						"extension",
						"transfer-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-25-applied-studio-13-low-level-security-lab-16-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-25-applied-studio-13-low-level-security-lab-16-supplemental-2/solution"
				},
				{
					title: "Disclosure Boundary Extension Practice",
					content: securityLabProjectContent(
						"Low-Level Security Lab 16: Disclosure Boundary Hardening Studio",
						"extension",
						"extension-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-26-applied-studio-13-low-level-security-lab-16-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-26-applied-studio-13-low-level-security-lab-16-supplemental-3/solution"
				}
			]
		},
		{
			title: "Low-Level Security Lab 17: Defensive Audit Capstone Studio",
			curriculum: [
				{
					title: "Low-Level Security Lab 17: Core Concepts",
					content: securityLabConceptContent(
						"Low-Level Security Lab 17: Defensive Audit Capstone Studio"
					)
				},
				{
					title: "Low-Level Security Lab 17: Guided Example",
					content: securityLabExampleContent(
						"Low-Level Security Lab 17: Defensive Audit Capstone Studio"
					)
				},
				{
					title: "Low-Level Security Lab 17: Core Project",
					content: securityLabProjectContent(
						"Low-Level Security Lab 17: Defensive Audit Capstone Studio",
						"core"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-11-low-level-security-lab-17/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-11-low-level-security-lab-17/solution"
				},
				{
					title: "Low-Level Security Lab 17: Review and Reflection",
					content: securityLabReviewContent(
						"Low-Level Security Lab 17: Defensive Audit Capstone Studio"
					)
				}
			],
			supplementalProjects: [
				{
					title: "Low-Level Security Lab 17: Extension Challenge",
					content: securityLabProjectContent(
						"Low-Level Security Lab 17: Defensive Audit Capstone Studio",
						"extension"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-11-low-level-security-lab-17/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS-11-low-level-security-lab-17/solution"
				},
				{
					title: "Defensive Audit Transfer Practice",
					content: securityLabProjectContent(
						"Low-Level Security Lab 17: Defensive Audit Capstone Studio",
						"extension",
						"transfer-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-27-applied-studio-14-low-level-security-lab-17-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-27-applied-studio-14-low-level-security-lab-17-supplemental-2/solution"
				},
				{
					title: "Defensive Audit Extension Practice",
					content: securityLabProjectContent(
						"Low-Level Security Lab 17: Defensive Audit Capstone Studio",
						"extension",
						"extension-practice"
					),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-28-applied-studio-14-low-level-security-lab-17-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/LLS2-28-applied-studio-14-low-level-security-lab-17-supplemental-3/solution"
				}
			]
		}
	]
};

const LOW_LEVEL_SECURITY_PART_2_SOURCE_CORE_SEQUENCE = [
	"LLS Part 2 Setup and Tooling",
	"Module 1: Exploitability Triage",
	"Module 2: Stack Corruption in Toy Programs",
	"Module 3: Heap Lifetime and Heap Metadata Concepts",
	"Module 4: Information Disclosure and Memory Observation",
	"Module 5: Mitigation-Aware Analysis",
	"Module 6: Control-Flow Thinking for Defenders",
	"Module 7: From Bug Report to Patch",
	"Module 8: Capstone Audit"
] as const;

const LOW_LEVEL_SECURITY_PART_2_APPENDICES = [
	"Low-Level Security Lab 13: Exploitability Triage Studio",
	"Low-Level Security Lab 14: Stack Corruption Hardening Studio",
	"Low-Level Security Lab 15: Heap Lifetime Audit Studio",
	"Low-Level Security Lab 16: Disclosure Boundary Hardening Studio",
	"Low-Level Security Lab 17: Defensive Audit Capstone Studio"
] as const;

interface LowLevelSecurityPart2ModuleFlow {
	displayTitle: string;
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

const LOW_LEVEL_SECURITY_PART_2_MODULE_FLOW: Record<
	(typeof LOW_LEVEL_SECURITY_PART_2_SOURCE_CORE_SEQUENCE)[number],
	LowLevelSecurityPart2ModuleFlow
> = {
	"LLS Part 2 Setup and Tooling": {
		displayTitle: "Part 2 Preflight and Defensive Evidence",
		stage: "Part 1 prerequisite and advanced local-lab preflight",
		estimatedTime: "2 sessions · 45–60 minutes each",
		keyBlocks: [
			"Part 1 evidence",
			"C++17 source",
			"tool capability",
			"finite commands",
			"source trace",
			"reset path"
		],
		practiceSection: "part-2-preflight-case",
		answerSection: "part-2-preflight-key",
		route: "Reproduce the Part 1 capstone, build LLS13–LLS18 from the direct CMake path, record platform-specific sanitizer and binary-inspection capability, set finite resource bounds, and confirm a clean reset.",
		evidence:
			"The preflight includes Part 1 prerequisite evidence, source revision, C++17 toolchain, supported diagnostics, one finite solution run, expected and observed output, platform difference, stop condition, and reset command.",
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
	"Module 1: Exploitability Triage": {
		displayTitle: "LLS13 Exploitability Triage",
		stage: "Evidence-bounded risk classification",
		estimatedTime: "2–3 sessions · 45–60 minutes each",
		keyBlocks: [
			"reachability",
			"input control",
			"observed outcome",
			"mitigations",
			"confidence",
			"maintainer note"
		],
		practiceSection: "exploitability-triage-case",
		answerSection: "exploitability-triage-key",
		route: "Classify supplied toy reports by reachability, controllable input, observed outcome, mitigation state, preconditions, and confidence before writing a concise maintainer note.",
		evidence:
			"The classification distinguishes abort, denial of service, disclosure, and corruption; every impact statement cites observed local evidence and names assumptions that remain unverified.",
		references: [
			{
				label: "NIST Secure Software Development Framework",
				url: "https://csrc.nist.gov/pubs/sp/800/218/final"
			},
			{
				label: "SEI CERT C++ coding standard",
				url: "https://wiki.sei.cmu.edu/confluence/x/Wnw-BQ"
			}
		]
	},
	"Module 2: Stack Corruption in Toy Programs": {
		displayTitle: "LLS14 Stack Corruption Hardening",
		stage: "Toy frame model, bounded write, and regression",
		estimatedTime: "3 sessions · 45–60 minutes each",
		keyBlocks: [
			"toy frame",
			"adjacent state",
			"length contract",
			"bounded copy",
			"canary context",
			"regression"
		],
		practiceSection: "stack-frame-hardening-case",
		answerSection: "stack-frame-hardening-key",
		route: "Trace the supplied frame model, compare short and oversized writes, separate observed adjacent-state corruption from broader impact assumptions, replace the unchecked copy, and rerun exact-boundary cases.",
		evidence:
			"The record identifies the first corrupted field, demonstrates rejection before the write, preserves standard behavior, includes exact-fit and oversized regressions, and treats stack protection as a layer rather than a code fix.",
		references: [
			{
				label: "Clang AddressSanitizer",
				url: "https://clang.llvm.org/docs/AddressSanitizer.html"
			},
			{
				label: "SEI CERT C++ coding standard",
				url: "https://wiki.sei.cmu.edu/confluence/x/Wnw-BQ"
			}
		]
	},
	"Module 3: Heap Lifetime and Heap Metadata Concepts": {
		displayTitle: "LLS15 Heap Lifetime and Ownership",
		stage: "Stale-handle reproduction and generation-safe ownership",
		estimatedTime: "3 sessions · 45–60 minutes each",
		keyBlocks: [
			"owner",
			"release",
			"stale handle",
			"slot reuse",
			"generation check",
			"blocked repeat"
		],
		practiceSection: "heap-lifetime-case",
		answerSection: "heap-lifetime-key",
		route: "Map ownership and release transitions, reproduce stale-handle reuse in the supplied session pool, add explicit invalidation or generation checks, and prove that reuse and repeated release fail safely.",
		evidence:
			"The trace names the owning state, shows the stale observation before correction, blocks the stale handle afterward, blocks double release, and avoids claims about allocator behavior not present in the toy model.",
		references: [
			{
				label: "Clang AddressSanitizer",
				url: "https://clang.llvm.org/docs/AddressSanitizer.html"
			},
			{
				label: "SEI CERT C++ coding standard",
				url: "https://wiki.sei.cmu.edu/confluence/x/Wnw-BQ"
			}
		]
	},
	"Module 4: Information Disclosure and Memory Observation": {
		displayTitle: "Part 2 Bridge: Disclosure Boundaries",
		stage: "Public-output boundary before the LLS17 implementation",
		estimatedTime: "2 sessions · 45–60 minutes each",
		keyBlocks: [
			"public bytes",
			"stale state",
			"visible length",
			"clearing",
			"redaction",
			"closed leak"
		],
		practiceSection: "disclosure-boundary-case",
		answerSection: "disclosure-boundary-key",
		route: "Trace a supplied serializer transcript, mark intended public bytes and stale internal bytes, select clearing and length controls, and verify the exact corrected output before implementing LLS17.",
		evidence:
			"The boundary record identifies what crossed, why it was unintended, the narrow clearing or length correction, the before-and-after bytes, a regression, and one logging or serialization limitation.",
		references: [
			{
				label: "OWASP secure coding checklist",
				url: "https://owasp.org/www-project-secure-coding-practices-quick-reference-guide/stable-en/02-checklist/05-checklist"
			}
		]
	},
	"Module 5: Mitigation-Aware Analysis": {
		displayTitle: "LLS16 Mitigation-Aware Build Analysis",
		stage: "Observed hardening matrix without risk overstatement",
		estimatedTime: "3 sessions · 45–60 minutes each",
		keyBlocks: [
			"platform format",
			"PIE",
			"stack protector",
			"sanitizer",
			"fortify context",
			"patch remains"
		],
		practiceSection: "mitigation-build-matrix-case",
		answerSection: "mitigation-build-matrix-key",
		route: "Compare two finite local builds of the same toy source, record only protections that the platform and evidence can verify, distinguish compile-time instrumentation from deployment hardening, and explain why the source correction remains necessary.",
		evidence:
			"The matrix records compiler and linker commands, executable format, observed protection evidence, unknown or unsupported checks, platform differences, risk-language change, and the unchanged need for a patch and regression.",
		references: [
			{
				label: "GCC instrumentation options",
				url: "https://gcc.gnu.org/onlinedocs/gcc/Instrumentation-Options.html"
			},
			{
				label: "Clang command-line reference",
				url: "https://clang.llvm.org/docs/ClangCommandLineReference.html"
			}
		]
	},
	"Module 6: Control-Flow Thinking for Defenders": {
		displayTitle: "Part 2 Bridge: Control-Flow Integrity",
		stage: "High-level integrity reasoning without payload construction",
		estimatedTime: "2 sessions · 45–60 minutes each",
		keyBlocks: [
			"allowed target",
			"indirect call",
			"invalid transition",
			"CFI scope",
			"memory bug",
			"risk wording"
		],
		practiceSection: "control-flow-integrity-case",
		answerSection: "control-flow-integrity-key",
		route: "Review a supplied indirect-call allowlist trace, classify valid and invalid transitions, explain what control-flow integrity constrains, and keep the underlying memory correction separate.",
		evidence:
			"The note uses only supplied high-level traces, identifies the invalid transition, states the CFI enforcement assumption, explains what remains unfixed, and contains no addresses, gadget sequence, payload, or executable construction.",
		references: [
			{
				label: "Clang Control Flow Integrity",
				url: "https://clang.llvm.org/docs/ControlFlowIntegrity.html"
			}
		]
	},
	"Module 7: From Bug Report to Patch": {
		displayTitle: "LLS17 Disclosure, Triage, and Patch Handoff",
		stage: "Reproduction-to-remediation workflow",
		estimatedTime: "3 sessions · 45–60 minutes each",
		keyBlocks: [
			"reproducer",
			"root cause",
			"impact",
			"narrow patch",
			"regression",
			"handoff"
		],
		practiceSection: "patch-and-advisory-case",
		answerSection: "patch-and-advisory-key",
		route: "Reproduce the LLS17 disclosure boundary, separate observation from inferred impact, patch clearing and visible-length behavior, rerun the exact case, and write a concise internal triage and remediation note.",
		evidence:
			"The handoff includes scope, exact reproducer, observed bytes, root cause, bounded impact, patch rationale, standard and negative regressions, mitigation context, residual limitation, and no public release requirement.",
		references: [
			{
				label: "NIST Secure Software Development Framework",
				url: "https://csrc.nist.gov/pubs/sp/800/218/final"
			},
			{
				label: "OWASP secure coding checklist",
				url: "https://owasp.org/www-project-secure-coding-practices-quick-reference-guide/stable-en/02-checklist/05-checklist"
			}
		]
	},
	"Module 8: Capstone Audit": {
		displayTitle: "LLS18 Defensive Hardening Capstone",
		stage: "Multi-finding audit, correction, and maintainer packet",
		estimatedTime: "5–6 sessions · 45–60 minutes each",
		keyBlocks: [
			"scope",
			"finding rank",
			"attacker assumptions",
			"patch set",
			"regression suite",
			"audit packet"
		],
		practiceSection: "hardening-capstone-case",
		answerSection: "hardening-capstone-key",
		route: "Audit the supplied LLS18 toy system across bounded writes, generation-checked handles, and public serialization; rank findings from observed evidence, patch narrowly, rerun the complete suite, and deliver a defensive maintainer packet.",
		evidence:
			"The packet includes source revision, scope, threat and trust-boundary map, ranked findings with confidence, exact reproducers, patch set, before-and-after evidence, mitigation matrix, regression suite, resource budget, cleanup, and residual risk.",
		references: [
			{
				label: "NIST Secure Software Development Framework",
				url: "https://csrc.nist.gov/pubs/sp/800/218/final"
			},
			{
				label: "SEI CERT C++ coding standard",
				url: "https://wiki.sei.cmu.edu/confluence/x/Wnw-BQ"
			}
		]
	}
};

function lowLevelSecurityPart2PracticeLink(section: string) {
	return `${LOW_LEVEL_SECURITY_PART_2_PRACTICE_PACK}#${section}`;
}

function lowLevelSecurityPart2VerificationLink(section: string) {
	return `${LOW_LEVEL_SECURITY_PART_2_VERIFICATION_GUIDE}#${section}`;
}

function renderLowLevelSecurityPart2References(
	flow: LowLevelSecurityPart2ModuleFlow
) {
	return flow.references
		.map(reference => `[${reference.label}](${reference.url})`)
		.join(", ");
}

function lowLevelSecurityPart2SupplementalPath(title: string) {
	return /Extension|Challenge/i.test(title)
		? ("challenge" as const)
		: ("choice" as const);
}

function lowLevelSecurityPart2ItemTitle(
	title: string,
	sourceTitle: string,
	displayTitle: string
) {
	return title.startsWith(`${sourceTitle}:`)
		? `${displayTitle}${title.slice(sourceTitle.length)}`
		: title;
}

function decorateLowLevelSecurityPart2CoreModule(
	module: RawCourse["modules"][number]
): RawCourse["modules"][number] {
	const sourceTitle =
		module.title as (typeof LOW_LEVEL_SECURITY_PART_2_SOURCE_CORE_SEQUENCE)[number];
	const flow = LOW_LEVEL_SECURITY_PART_2_MODULE_FLOW[sourceTitle];
	if (!flow) {
		throw new Error(
			`Missing Low Level Security Part 2 flow: ${module.title}`
		);
	}

	const practiceLink = lowLevelSecurityPart2PracticeLink(
		flow.practiceSection
	);
	const verificationLink = lowLevelSecurityPart2VerificationLink(
		flow.answerSection
	);
	const primaryReference = flow.references[0]?.url;

	return {
		...module,
		title: flow.displayTitle,
		kind: "module",
		estimatedTime: flow.estimatedTime,
		keyBlocks: [...flow.keyBlocks],
		curriculum: module.curriculum.map((item, index) => ({
			...item,
			title: lowLevelSecurityPart2ItemTitle(
				item.title,
				sourceTitle,
				flow.displayTitle
			),
			content:
				index === 0
					? `**Course flow:** ${flow.stage}. ${flow.route}

**Defensive analysis contract:** Separate observed behavior, reachability, controllable input, preconditions, mitigation state, likely impact, confidence, and remaining uncertainty. A crash, hardening flag, or sanitizer result does not establish exploitability or complete safety by itself.

**Scope and resource contract:** Use only supplied or learner-owned toy source in a local workspace. Record tool versions, finite input and runtime bounds, process count, stop condition, output path, and reset route. No public or third-party target, credential, exploit payload, gadget construction, persistence, unbounded campaign, or public proof of concept is part of the course.

**Evidence gate:** ${flow.evidence}

**Local continuity:** Complete the [supplied Part 2 case](${practiceLink}) before comparing it with the [verification guide](${verificationLink}). The supplied trace, source excerpt, build record, or case table is a complete route when a sanitizer, debugger, binary-inspection tool, compatible shell, or network connection is unavailable.

**Current references:** ${renderLowLevelSecurityPart2References(flow)}. Record tool and document versions because platform support, diagnostics, flags, defaults, and examples can change.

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
			title: lowLevelSecurityPart2ItemTitle(
				item.title,
				sourceTitle,
				flow.displayTitle
			),
			learningPath: lowLevelSecurityPart2SupplementalPath(item.title),
			...(item.projectLink
				? {
						datasetLink: item.datasetLink ?? practiceLink,
						mediaLink: item.mediaLink ?? primaryReference
					}
				: {})
		}))
	};
}

function decorateLowLevelSecurityPart2Appendix(
	module: RawCourse["modules"][number]
): RawCourse["modules"][number] {
	return {
		...module,
		kind: "appendix",
		estimatedTime: "Optional transfer studio · 1–2 sessions",
		keyBlocks: [
			"prior finding",
			"changed fixture",
			"finite evidence",
			"mitigation context",
			"regression",
			"handoff limit"
		],
		curriculum: module.curriculum.map((item, index) => ({
			...item,
			content:
				index === 0
					? `**Optional appendix:** Labs 13–17 repeat selected Part 2 skills after the complete preflight, LLS13–LLS18, and bridge-case path. Select this studio only for a specific transfer or support need; completing all five is not required for the LLS18 capstone.

**Bounded route:** Stay inside the linked toy fixture, preserve finite commands and reset conditions, separate observed evidence from impact assumptions, and end with a patch, mitigation decision, regression, or maintainer handoff.

${item.content}`
					: item.content,
			learningPath: "choice" as const
		})),
		supplementalProjects: module.supplementalProjects.map(item => ({
			...item,
			learningPath: lowLevelSecurityPart2SupplementalPath(item.title)
		}))
	};
}

const lowLevelSecurityPart2ModulesByTitle = new Map(
	lowLevelSecurityPart2SourceCourse.modules.map(module => [
		module.title,
		module
	])
);

const lowLevelSecurityPart2CoreModules =
	LOW_LEVEL_SECURITY_PART_2_SOURCE_CORE_SEQUENCE.map(title => {
		const module = lowLevelSecurityPart2ModulesByTitle.get(title);
		if (!module) {
			throw new Error(
				`Missing Low Level Security Part 2 module: ${title}`
			);
		}
		return decorateLowLevelSecurityPart2CoreModule(module);
	});

const lowLevelSecurityPart2Appendices =
	LOW_LEVEL_SECURITY_PART_2_APPENDICES.map(title => {
		const module = lowLevelSecurityPart2ModulesByTitle.get(title);
		if (!module) {
			throw new Error(
				`Missing Low Level Security Part 2 appendix: ${title}`
			);
		}
		return decorateLowLevelSecurityPart2Appendix(module);
	});

export const lowLevelSecurityPart2Course: RawCourse = {
	...lowLevelSecurityPart2SourceCourse,
	modules: [
		...lowLevelSecurityPart2CoreModules,
		...lowLevelSecurityPart2Appendices
	]
};
