import type { RawCourse, RawCourseModule } from "./types";
import { bronzeCourseGuideReadings } from "./bronzeCourseGuideReadings";
import { cppCourseGuideReadings } from "./cppCourseGuideReadings";
import { cppPracticeGuide } from "./cppPracticeGuide";
import {
	pythonLevel2GuideReadings,
	pythonLevel2PracticeBriefs
} from "./pythonLevel2GuideReadings";

type ExpansionPriority = "urgent" | "soon" | "later";

interface ResearchExpansionProfile {
	family: string;
	priority: ExpansionPriority;
	sources: string[];
	gaps: string[];
	topics: string[];
	moduleAdditions: string[];
	projectTypes: string[];
	projectBriefs?: Record<
		string,
		string | { content: string; projectLink: string; solutionLink: string }
	>;
	guideReadings?: Record<string, string>;
	assessments: string[];
	materials: string[];
	safety?: string;
}

function stableVariantIndex(seed: string, count: number) {
	let hash = 2166136261;

	for (const character of seed) {
		hash ^= character.charCodeAt(0);
		hash = Math.imul(hash, 16777619) >>> 0;
	}

	return hash % count;
}

const sourceLinks: Record<string, string> = {
	"ACS Chemistry Guidelines":
		"https://www.acs.org/education/policies/middle-and-high-school-chemistry.html",
	"Apple App Dev Training":
		"https://developer.apple.com/tutorials/app-dev-training",
	"College Board AP CSA":
		"https://apcentral.collegeboard.org/courses/ap-computer-science-a",
	"Common Core Algebra": "https://www.thecorestandards.org/Math/Content/HSA/",
	"CSTA K-12 Standards": "https://csteachers.org/k12standards/",
	"ISO C++ Core Guidelines": "https://github.com/isocpp/CppCoreGuidelines",
	"System V AMD64 ABI": "https://gitlab.com/x86-psABIs/x86-64-ABI",
	"Intel instruction set reference":
		"https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html",
	"GDB register reference":
		"https://sourceware.org/gdb/current/onlinedocs/gdb.html/Registers.html",
	"MDN JavaScript Guide":
		"https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide",
	"NGSS Appendices":
		"https://www.nextgenscience.org/resources/ngss-appendices",
	"NIST AI RMF": "https://www.nist.gov/itl/ai-risk-management-framework",
	"OWASP Web Security Testing Guide":
		"https://owasp.org/www-project-web-security-testing-guide/",
	PhET: "https://phet.colorado.edu/",
	"Pygame Documentation": "https://www.pygame.org/docs/",
	"Python Tutorial": "https://docs.python.org/3/tutorial/index.html",
	"RFC 8446 TLS 1.3": "https://www.rfc-editor.org/rfc/rfc8446",
	"RFC 9110 HTTP Semantics": "https://www.rfc-editor.org/rfc/rfc9110",
	"Rust Book": "https://doc.rust-lang.org/book/",
	"scikit-learn Model Evaluation":
		"https://scikit-learn.org/stable/modules/model_evaluation.html",
	"systemd Documentation": "https://systemd.io/",
	"Unity Learn": "https://learn.unity.com/",
	"Unity Manual": "https://docs.unity3d.com/Manual/",
	"USACO Guide": "https://usaco.guide/",
	"USACO Official": "https://usaco.org/",
	"pandas Documentation": "https://pandas.pydata.org/docs/"
};

function isScienceFamily(family: string) {
	return (
		family.includes("chemistry") ||
		family.includes("physics") ||
		(/\bscience\b/.test(family) && !family.includes("computer science"))
	);
}

function neutralizeProfileBullet(item: string) {
	const replacements: Array<[RegExp, string]> = [
		[/^Add\b/, "Adds"],
		[/^Apply\b/, "Applies"],
		[/^Audit\b/, "Audits"],
		[/^Build\b/, "Builds"],
		[/^Check\b/, "Checks"],
		[/^Choose\b/, "Chooses"],
		[/^Clarify\b/, "Clarifies"],
		[/^Compare\b/, "Compares"],
		[/^Complete\b/, "Completes"],
		[/^Create\b/, "Creates"],
		[/^Explain\b/, "Explains"],
		[/^Fix\b/, "Fixes"],
		[/^Keep\b/, "Keeps"],
		[/^Make\b/, "Makes"],
		[/^Map\b/, "Maps"],
		[/^Pass\b/, "Passes"],
		[/^Review\b/, "Reviews"],
		[/^State\b/, "States"],
		[/^Strengthen\b/, "Strengthens"],
		[/^Trace\b/, "Traces"],
		[/^Treat\b/, "Treats"],
		[/^Use\b/, "Uses"]
	];

	const trimmed = item.trim();
	for (const [pattern, replacement] of replacements) {
		if (pattern.test(trimmed)) return trimmed.replace(pattern, replacement);
	}

	return trimmed;
}

function bullets(items: string[]) {
	return items.map(item => `- ${neutralizeProfileBullet(item)}`).join("\n");
}

function sourceBullets(names: string[]) {
	return bullets(
		names.map(
			name => `${name}: ${sourceLinks[name] ?? "source to confirm"}`
		)
	);
}

function escapeRegExp(value: string) {
	return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function expansionTitle(courseLabel: string, suffix: string) {
	const [firstSuffixWord = ""] = suffix.split(/\s+/);
	if (!firstSuffixWord) return courseLabel;

	if (
		!new RegExp(`\\b${escapeRegExp(firstSuffixWord)}$`, "i").test(
			courseLabel.trim()
		)
	) {
		return `${courseLabel} ${suffix}`;
	}

	const compactSuffix = suffix
		.replace(new RegExp(`^${escapeRegExp(firstSuffixWord)}\\s+`, "i"), "")
		.trim();

	return compactSuffix ? `${courseLabel} ${compactSuffix}` : courseLabel;
}

function courseUseNote(courseLabel: string, emphasis: string) {
	return `**Reference role:** For ${courseLabel}, use the references to clarify lesson focus, project requirements, and visible course work. ${emphasis}`;
}

function standardsEvidenceNote(courseLabel: string) {
	return `**Reference-supported work:** A strong ${courseLabel} entry names the standard or documentation page, explains why it matters, and connects it to a visible task such as a worked example, project requirement, assessment item, or reflection prompt.`;
}

function sequencingEvidenceNote(courseLabel: string) {
	return `**Sequence check:** The ${courseLabel} order is defensible when prerequisites are explicit, vocabulary appears before it is required in a project, and every larger build has a smaller earlier checkpoint that exercises the same skill.`;
}

function projectEvidenceNote(courseLabel: string) {
	return `**Project evidence:** Project work in ${courseLabel} is ready when the expected artifact, success criteria, standard scenario, edge case, explanation target, and extension path are clear without guessing what the work is meant to demonstrate.`;
}

function markdownSafeGeneratedReference(value: string) {
	return value
		.replace(/\s+-\s+/g, ": ")
		.replace(/\s{2,}/g, " ")
		.trim();
}

function projectDescription(project: string) {
	return markdownSafeGeneratedReference(
		project
			.trim()
			.replace(/[.!?]+$/g, "")
			.replace(/\btodo\b/gi, "to-do")
	);
}

function titleCaseProjectWord(word: string, index: number) {
	const lower = word.toLowerCase();
	const smallWords = new Set([
		"a",
		"an",
		"and",
		"as",
		"by",
		"for",
		"in",
		"of",
		"or",
		"the",
		"to",
		"with"
	]);

	if (index > 0 && smallWords.has(lower)) return lower;
	if (word !== lower && word !== word.toUpperCase()) return word;
	if (/^[A-Z0-9-]+$/.test(word)) return word;

	return lower
		.replace(/^[a-z]/, character => character.toUpperCase())
		.replace(
			/-([a-z])/g,
			(_match, character: string) => `-${character.toUpperCase()}`
		);
}

function projectTitle(project: string) {
	return projectDescription(project)
		.replace(/:.*$/, "")
		.split(/\s+/)
		.map(titleCaseProjectWord)
		.join(" ")
		.replace(/\bTo-do\b/g, "To-Do");
}

function projectOptionGoal(
	profile: ResearchExpansionProfile,
	courseLabel: string,
	project: string
) {
	const family = profile.family.toLowerCase();
	const optionTitle = projectTitle(project);
	const optionDescription = projectDescription(project);
	const optionContext =
		optionDescription.toLowerCase() === optionTitle.toLowerCase()
			? ""
			: ` The option focus is: ${optionDescription}.`;

	if (family.includes("scratch")) {
		return `**Goal:** Build **${optionTitle}** as a playable ${courseLabel} project with clear sprite roles, event flow, state changes, and end conditions.${optionContext}`;
	}
	if (family.includes("python")) {
		return `**Goal:** Implement **${optionTitle}** for ${courseLabel} with named inputs, reusable functions or classes where helpful, and reproducible console or file output.${optionContext}`;
	}
	if (family.includes("pygame")) {
		return `**Goal:** Prototype **${optionTitle}** as a game loop with actors, controls, collision or state rules, scoring or progress feedback, and a reset path.${optionContext}`;
	}
	if (family.includes("data") || family.includes("machine learning")) {
		return `**Goal:** Complete **${optionTitle}** for ${courseLabel} as an analysis artifact with a defined question, source data, cleaning or feature choices, evidence, and limitations.${optionContext}`;
	}
	if (family.includes("ai")) {
		return `**Goal:** Build **${optionTitle}** for ${courseLabel} as a reasoning artifact with an explicit state representation, decision rule or search strategy, traceable output, and limitation note.${optionContext}`;
	}
	if (family.includes("algebra")) {
		return `**Goal:** The ${optionTitle} project models, solves, graphs, or justifies relationships in ${courseLabel} with visible steps and a reasonableness check.${optionContext}`;
	}
	if (family.includes("c++")) {
		return `**Goal:** Build **${optionTitle}** for ${courseLabel} as a program with a documented compile command, data representation, ownership or container decision, and test cases.${optionContext}`;
	}
	if (family.includes("javascript") || family.includes("web")) {
		return `**Goal:** Build **${optionTitle}** for ${courseLabel} as a browser feature with visible UI state, event handling, validation, and responsive layout evidence.${optionContext}`;
	}
	if (family.includes("java")) {
		return `**Goal:** Implement **${optionTitle}** for ${courseLabel} as a Java artifact with clear class responsibilities, method contracts, state changes, and compile/run evidence.${optionContext}`;
	}
	if (family.includes("usaco")) {
		return `**Goal:** Solve **${optionTitle}** as a contest problem for ${courseLabel} with exact input/output behavior, constraints, invariants, and complexity reasoning.${optionContext}`;
	}
	if (isScienceFamily(family)) {
		return `**Goal:** Investigate **${optionTitle}** for ${courseLabel} as a model, data, or explanation task that connects a claim to evidence and reasoning.${optionContext}`;
	}
	if (
		family.includes("security") ||
		family.includes("systems") ||
		family.includes("linux") ||
		family.includes("network")
	) {
		return `**Goal:** Complete **${optionTitle}** for ${courseLabel} as a local lab with explicit scope, allowed target, command evidence, interpretation, and rollback or remediation.${optionContext}`;
	}
	if (family.includes("swift")) {
		return `**Goal:** Build **${optionTitle}** for ${courseLabel} as an app feature with a defined screen, state owner, user flow, simulator evidence, and accessibility check.${optionContext}`;
	}
	if (family.includes("unity")) {
		return `**Goal:** Build **${optionTitle}** as a Unity scene or mechanic for ${courseLabel} with player action, state feedback, playtest evidence, and reset behavior.${optionContext}`;
	}
	return `**Goal:** Complete **${optionTitle}** for ${courseLabel} as an artifact with named inputs, expected behavior, evidence of correctness, and one limitation or edge case.${optionContext}`;
}

function projectOptionRequiredOutcome(
	profile: ResearchExpansionProfile,
	courseLabel: string,
	project: string
) {
	const family = profile.family.toLowerCase();
	const projectContext = projectDescription(project) || "this project";
	const choose = (options: string[]) =>
		options[
			stableVariantIndex(
				`${profile.family}|${project}|outcome`,
				options.length
			)
		];

	if (family.includes("scratch")) {
		return `**Outcome:**\n- Name the sprites, events, variables, broadcasts, or clones that control the project.\n- Show one standard play path and one reset, win/loss, scoring, or boundary condition.\n- Explain the main Scratch state or event-flow decision in the ${courseLabel} context.`;
	}
	if (family.includes("data") || family.includes("machine learning")) {
		return `**Outcome:**\n- For ${projectContext}, state the question, dataset, key columns or features, and cleaning or modeling choice.\n- Include a baseline, sanity check, metric, visualization, or small trace.\n- Explain what the evidence supports and one limitation of the result.`;
	}
	if (family.includes("ai")) {
		return `**Outcome:**\n- For ${projectContext}, define the state representation, action space, rule, search, or scoring method.\n- Trace one standard case and one case where the strategy behaves poorly or ambiguously.\n- Explain why the strategy is reasonable and where it is limited.`;
	}
	if (family.includes("algebra")) {
		return `**Outcome:**\n- For ${projectContext}, show the rule, equation, graph, table, or transformation being used.\n- Include one standard case and one sign, unit, intercept, domain, or boundary check.\n- Explain how the result is known to be reasonable.`;
	}
	if (isScienceFamily(family)) {
		return `**Outcome:**\n- For ${projectContext}, state the phenomenon or question, model or data source, claim, and relevant vocabulary.\n- Separate the observation, pattern, and explanation.\n- Connect ${projectContext} evidence to the claim and name one model limitation or uncertainty.`;
	}
	if (
		family.includes("security") ||
		family.includes("systems") ||
		family.includes("linux") ||
		family.includes("network")
	) {
		return `**Outcome:**\n- For ${projectContext}, state the local scope, target, starting state, allowed tools, and stop condition.\n- Record ${projectContext} command, configuration, trace, or log evidence before and after the change.\n- Explain the impact and the ${courseLabel} rollback, mitigation, or verification step.`;
	}
	if (family.includes("usaco")) {
		return `**Outcome:**\n- For ${projectContext}, translate the prompt into input format, output format, constraints, and invariant.\n- Pass the ${courseLabel} sample and at least one tiny, boundary, duplicate, tie, or adversarial custom case.\n- State the time and memory complexity in relation to the constraints.`;
	}
	if (family.includes("javascript") || family.includes("web")) {
		return `**Outcome:**\n- For ${projectContext}, identify the UI state, event handler, data flow, validation path, and visible output.\n- Test with a fresh load, normal action, empty or error case, and responsive layout when relevant.\n- Explain the main DOM, API, state, or accessibility decision.`;
	}
	if (family.includes("java")) {
		return `**Outcome:**\n- For ${projectContext}, identify the classes, fields, method contracts, and object-state changes.\n- Compile and run one ${courseLabel} standard case and one boundary or edge case.\n- Explain the main type, inheritance, interface, collection, or record decision in the ${courseLabel} context.`;
	}
	if (family.includes("c++")) {
		return `**Outcome:**\n- For ${projectContext}, name the data representation, ownership or lifetime assumption, compile command, and expected output.\n- Build with ${courseLabel} warnings when possible and test standard, boundary, and malformed input.\n- Explain the container, pointer/reference, memory, or algorithm decision.`;
	}

	return choose([
		`**Outcome:**\n- For ${projectContext}, define the inputs, output or artifact, success condition, and evidence source.\n- Include one ${courseLabel} standard case, a boundary case, and one failure-mode case.\n- Explain the main design, model, proof, or reasoning decision in the ${courseLabel} context.`,
		`**Outcome:**\n- State the ${projectContext} starting context, target result, evidence source, and one assumption that could fail.\n- Check one representative case for ${courseLabel} and one edge or transfer case.\n- Explain the reasoning choice that makes the ${courseLabel} result valid.`,
		`**Outcome:**\n- Name the ${projectContext} artifact, inputs, constraints, output, and verification evidence.\n- Test the ${courseLabel} standard path plus one boundary, exception, or changed-condition path.\n- Explain the main tradeoff or model decision in the ${courseLabel} context.`,
		`**Outcome:**\n- Identify what the ${projectContext} build or solution produces, what counts as success, and how the result will be checked.\n- Include one ${courseLabel} small traceable case and one nontrivial case.\n- Explain which ${courseLabel} concept controls the final behavior.`
	]);
}

function projectOptionExtension(
	profile: ResearchExpansionProfile,
	project: string
) {
	const family = profile.family.toLowerCase();
	const projectContext = projectDescription(project) || "this project";
	const choose = (options: string[]) =>
		options[
			stableVariantIndex(`${profile.family}|${project}`, options.length)
		];

	if (family.includes("security") || family.includes("systems")) {
		return choose([
			`**Extension:** Add one rollback, monitoring, hardening, or reproducibility check and explain how it changes the evidence.`,
			`**Extension:** Add one failure-mode or recovery check and document the command, log, or trace that proves the result.`,
			`**Extension:** Add a scope, reset, or defensive-control variation that keeps the lab local and reproducible.`
		]);
	}
	if (isScienceFamily(family)) {
		return choose([
			`**Extension:** Change one variable, data source, scale, or model assumption and predict how the claim changes.`,
			`**Extension:** Add a second evidence source or model limitation and explain whether it strengthens the claim.`,
			`**Extension:** Compare the same phenomenon at another scale, system, or condition and revise the explanation.`
		]);
	}
	if (
		family.includes("data") ||
		family.includes("ai") ||
		family.includes("machine learning")
	) {
		return choose([
			`**Extension:** Add a baseline, counterexample, alternate metric, or limitation check and compare the interpretation.`,
			`**Extension:** Add one data-quality, leakage, sampling, or evaluation check before trusting the result.`,
			`**Extension:** Compare the result with a simpler method and name what the added complexity changes.`
		]);
	}
	if (
		family.includes("scratch") ||
		family.includes("pygame") ||
		family.includes("unity")
	) {
		return choose([
			`**Extension:** Add one rule, control, level, reset, or feedback variation while preserving the main play goal.`,
			`**Extension:** Add one replay, scoring, difficulty, or collision variation and test the changed game state.`,
			`**Extension:** Add one player-feedback improvement and explain which event or state change triggers it.`
		]);
	}
	if (family.includes("usaco")) {
		return choose([
			`**Extension:** Add one harder custom case, then explain which invariant or complexity bound it stress-tests.`,
			`**Extension:** Add one tie, boundary, duplicate, or ordering case and trace why the algorithm still works.`,
			`**Extension:** Compare two possible approaches and explain which constraint decides between them.`
		]);
	}
	if (
		family.includes("javascript") ||
		family.includes("web") ||
		family.includes("swift")
	) {
		return choose([
			`**Extension:** Add one empty, error, accessibility, layout, or state-transition case and verify the visible behavior.`,
			`**Extension:** Add one reload, navigation, invalid-input, or responsive-state check and record the observed behavior.`,
			`**Extension:** Add one user-flow variation that changes state or persistence without hiding the result.`
		]);
	}
	if (
		family.includes("java") ||
		family.includes("c++") ||
		family.includes("python")
	) {
		return choose([
			`**Extension:** In ${projectContext}, add one edge case, helper, refactor, or alternate representation and explain which requirement it tests.`,
			`**Extension:** In ${projectContext}, add one changed input, object state, data structure, or ownership case and compare the result.`,
			`**Extension:** In ${projectContext}, add one small refactor plus a test or trace proving that behavior stayed equivalent.`
		]);
	}

	return choose([
		`**Extension:** In ${projectContext}, change one constraint, input, representation, or success condition and explain what stayed equivalent.`,
		`**Extension:** In ${projectContext}, add one transfer case with a changed assumption and document what still works.`,
		`**Extension:** In ${projectContext}, add a second example that tests the same idea under a different boundary condition.`
	]);
}

function courseExpansionLabel(
	course: RawCourse,
	profile: ResearchExpansionProfile
) {
	return course.name.trim() || profile.family;
}

function buildStandardsModule(
	profile: ResearchExpansionProfile,
	courseLabel: string
): RawCourseModule {
	return {
		kind: "appendix",
		title: "Standards Map",
		aliases: ["Course Foundations"],
		curriculum: [
			{
				title: expansionTitle(courseLabel, "Reference Guide"),
				aliases: [expansionTitle(courseLabel, "Source Map")],
				content: [
					`**Reference map:** ${courseLabel} uses these standards, documentation, and tooling references to keep examples, projects, and expectations aligned with current practice.`,
					`**Core references:**\n${sourceBullets(profile.sources)}`,
					standardsEvidenceNote(courseLabel),
					`**Finished ${profile.family} work shows:** ${courseLabel} examples, projects, and checkpoints can be traced back to the reference map, not only to project titles.`
				].join("\n\n")
			},
			{
				title: expansionTitle(courseLabel, "Core Skills"),
				content: [
					`**Skill map:** ${courseLabel} uses these skills for focused review, clear examples, and explicit prerequisite connections before larger projects.`,
					`**Core skills:**\n${bullets(profile.gaps)}`,
					courseUseNote(
						courseLabel,
						`Each ${courseLabel} core-skill item can become a short explanation, practice check, or focused review path depending on the current need.`
					),
					`**Practice setup:** ${courseLabel} lessons and projects are usable when one core skill has a concrete explanation, worked example, practice task, and observable work.`
				].join("\n\n")
			},
			{
				title: expansionTitle(courseLabel, "Next Topics"),
				content: [
					`**Growth areas:** ${courseLabel} next areas for deeper coverage appear in prerequisite order and connect each addition to a concrete project or checkpoint.`,
					`**Expansion topics:**\n${bullets(profile.topics)}`,
					courseUseNote(
						courseLabel,
						`${courseLabel} topic additions are strongest when they include vocabulary, one representative example, one common-error check, and one transfer task.`
					),
					`**Bridge rule:** New ${courseLabel} topics need a visible connection to a real project. When that connection is unclear in ${courseLabel}, a smaller bridge practice comes before the major project.`
				].join("\n\n")
			},
			{
				title: `${courseLabel} Boundaries`,
				content: [
					`**Scope boundary:** ${courseLabel} scope and extension topics clarify what belongs in this course and what fits better in a prerequisite, follow-up, or separate course. This keeps the course coherent instead of absorbing every adjacent topic.`,
					`**Boundary rule:** A topic belongs in ${courseLabel} when it directly supports the projects, assessments, and expected skill level. A topic belongs elsewhere when it requires a different prerequisite chain, safety model, or level of depth that would crowd out the core purpose.`,
					`**Boundary check:** The ${courseLabel} boundary, one near-term extension, and one topic reserved for a later course are explicit.`
				].join("\n\n")
			}
		],
		supplementalProjects: [
			{
				title: `${courseLabel} Prerequisite Check`,
				aliases: [
					`${courseLabel} Standards Checkpoint`,
					`${courseLabel} Readiness Check`
				],
				content: [
					`**Prerequisite check:** Deeper ${courseLabel} work relies on clear prerequisite skills, target references, and first observable success criteria.`,
					`**Course check:** ${courseLabel} separates prerequisite knowledge, required content, optional enrichment, and reference-only material. Each major skill connects to a project or assessment that shows the skill can be used independently.`,
					`**Prerequisite evidence:**\n- At least three ${courseLabel} prerequisites are named.\n- Each ${courseLabel} module cites a standard, official document, or deliberate toolchain target.\n- The first ${profile.family} success criterion is explicit.`
				].join("\n\n")
			},
			{
				title: expansionTitle(courseLabel, "Pathway Map"),
				aliases: [
					expansionTitle(courseLabel, "Sequence Map"),
					expansionTitle(courseLabel, "Learning Sequence"),
					`${courseLabel} Learning Sequence`
				],
				content: [
					`**Pathway map:** The ${courseLabel} pathway organizes prerequisite skills, core concepts, project practice, assessments, enrichment, and reference material in dependency order.`,
					`**Ordering rule:** ${courseLabel} pathway decisions are based on dependency, not convenience. If any ${courseLabel} project expects a skill that has not appeared in a worked example or smaller practice task, a bridge item belongs before that project.`,
					`**Pathway is clear when:**\n- Each prerequisite skill has a clear next action.\n- Required ${profile.family} skills appear before the project that depends on them.\n- Optional enrichment is labeled separately from required pacing.`
				].join("\n\n")
			}
		]
	};
}

function buildSequencingModule(
	profile: ResearchExpansionProfile,
	courseLabel: string
): RawCourseModule {
	return {
		kind: "appendix",
		title: "Course Roadmap",
		aliases: ["Course Next Steps"],
		curriculum: [
			{
				title: `${courseLabel} Follow-Up Path`,
				aliases: [
					`${courseLabel} Module Options`,
					`${courseLabel} Next Module Ideas`
				],
				content: [
					`**Extension path:** These ${profile.family} topics show natural directions after the ${courseLabel} core sequence. The ${courseLabel} order follows prerequisite dependency so each extension builds on skills already practiced.`,
					`**Possible next topics:**\n${bullets(profile.moduleAdditions)}`,
					sequencingEvidenceNote(courseLabel),
					`**Useful ${courseLabel} module pattern:** A complete module states the concept, explains why it matters, includes one worked example, provides one practice task, checks understanding quickly, and offers one extension.`
				].join("\n\n")
			},
			{
				title: `${courseLabel} Resource Map`,
				aliases: [`${courseLabel} Resources`],
				content: [
					`**Resource map:** ${courseLabel} materials identify the code, datasets, simulations, version choices, and references used in the course.`,
					`**Materials and tools:**\n${bullets(profile.materials)}`,
					`**Resource roles:** Each ${courseLabel} resource has a role: explanation, starter artifact, data source, simulation, rubric, answer check, or extension. ${courseLabel} links that are only background references are labeled that way so they do not look like required assignments.`,
					profile.safety
						? `**Safety or delivery boundary:** ${profile.safety}`
						: `**Safety or delivery boundary:** ${courseLabel} uses age-appropriate examples, cited references, and project scopes small enough for an online lesson.`
				].join("\n\n")
			},
			{
				title: `${courseLabel} Module Alignment Guide`,
				aliases: [`${courseLabel} Readiness Checklist`],
				content: [
					`**Alignment guide:** Strong ${courseLabel} modules connect the concept, example, project, and checkpoint to the same module outcome.`,
					`**Alignment test:** In a complete ${courseLabel} module, the concept, project, and checkpoint all practice the same skill. If the checkpoint for ${courseLabel} checks a different skill than the project practices, the module needs a clearer project target before it is ready.`,
					`**Aligned modules show:**\n- Each module in ${courseLabel} has a named prerequisite and observable outcome.\n- Each project in ${courseLabel} has required behavior, test cases, and an extension.\n- The checkpoint format for ${courseLabel} matches the work: code trace, rubric, CER response, math justification, security report, or model evaluation.\n- Any toolchain, dataset, simulation, or source-code dependency for ${courseLabel} is linked with version or access notes.`
				].join("\n\n")
			},
			{
				title: `${courseLabel} Reference Map`,
				aliases: [
					`${courseLabel} Reference Refresh`,
					`${courseLabel} Resource Updates`
				],
				content: [
					`**Reference map:** ${courseLabel} references are most useful when their role is clear: concept explanation, starter code, dataset, simulation, exam standard, official documentation, or optional background.`,
					`**Version note:** Stable ${courseLabel} concepts can use long-lived references, while tool versions, code repositories, exam links, data licenses, and simulation URLs need clear version or access notes.`,
					`**Reference check:** A useful ${courseLabel} reference note states which links or versions are stable, which materials need periodic review, and which materials are reference-only rather than assignments.`
				].join("\n\n")
			}
		],
		supplementalProjects: [
			{
				title: `${courseLabel} Prerequisite Map`,
				aliases: [`${courseLabel} Dependency Graph`],
				content: [
					`**Map purpose:** The ${courseLabel} prerequisite map shows which modules unlock later projects and which topics work as optional enrichment.`,
					`**Map reading:** Each ${courseLabel} node is a concrete skill or module, not a broad course label. Each dependency edge in ${courseLabel} explains the prerequisite in plain language, such as "requires arrays before 2D grids" or "requires variables before simulation state."`,
					`**What the map clarifies:**\n- The main ${courseLabel} modules or topic clusters are visible in prerequisite order.\n- Each dependency edge in ${courseLabel} explains why one idea needs to come before another.\n- Risky ${profile.family} ordering decisions can be spotted before they interrupt a project.`
				].join("\n\n")
			},
			{
				title: `${courseLabel} Resource Inventory`,
				aliases: [
					`${courseLabel} Materials Readiness`,
					`${courseLabel} Resource Checklist`
				],
				content: [
					`**Inventory purpose:** The ${courseLabel} resource inventory identifies source code, starter/reference files, datasets, simulations, diagrams, rubrics, and tool versions used by the course.`,
					`**Inventory reading:** A missing resource in ${courseLabel} is not automatically a blocker, but it needs a clear classification: required, replaceable, provided, created during the course, optional enrichment, or reference-only. That classification prevents unlisted materials from becoming required by accident.`,
					`**Resource checks:**\n- Required ${courseLabel} projects have a starter state or equivalent handout.\n- ${profile.family} assessments have a rubric or answer-check method.\n- External ${courseLabel} tools or sources are documented with stable URLs.`
				].join("\n\n")
			}
		]
	};
}

function buildProjectModule(
	profile: ResearchExpansionProfile,
	courseLabel: string
): RawCourseModule {
	const projects = profile.projectTypes.slice(
		0,
		Math.max(2, profile.projectTypes.length)
	);

	return {
		kind: "appendix",
		title: "Project Practice Guide",
		curriculum: [
			{
				title: `${courseLabel} Project Ladder`,
				content: [
					`**Project progression:** These ${profile.family} project types create a progression for ${courseLabel} from guided practice to independent capstone work. Every ${courseLabel} project names the artifact, required behavior, evidence of correctness, and one extension path.`,
					`**Project types:**\n${bullets(profile.projectTypes)}`,
					projectEvidenceNote(courseLabel),
					`**Project completion:** Project work in ${courseLabel} is complete when the main design, model, proof, or reasoning choice is explained, not only when it runs or produces an answer.`
				].join("\n\n")
			},
			{
				title: `${courseLabel} Checkpoints`,
				content: [
					`**Checkpoint map:** These checks identify whether ${courseLabel} concepts are ready for the next module.`,
					`**Assessment ideas:**\n${bullets(profile.assessments)}`,
					`**Checkpoint use:** Each ${courseLabel} assessment provides evidence for one named skill. The best ${courseLabel} checkpoint is small enough to complete quickly but specific enough to reveal whether the concept transfers to a changed example.`,
					`**Evidence of proficiency:** ${courseLabel} work demonstrates the ability to transfer the same idea to a new example, explain why the result is valid, and identify one limitation or edge case.`
				].join("\n\n")
			},
			{
				title: `${courseLabel} Rubric`,
				content: [
					`**Reflection:** Every major ${courseLabel} project includes a short note naming the goal, approach, evidence, bug or misconception, and one next improvement.`,
					`**Rubric use:** ${courseLabel} finished work and the explanation are evaluated separately. A project in ${courseLabel} can produce the right output while still needing a stronger explanation, clearer evidence, better edge-case coverage, or a more maintainable structure.`,
					`**Project checks:**\n- The project result for ${courseLabel} is visible, runnable, or inspectable.\n- A normal case and an edge case for ${courseLabel} are tested or justified.\n- The explanation for ${courseLabel} does not depend on reading every line or step from notes.`
				].join("\n\n")
			},
			{
				title: `${courseLabel} Capstone Gate`,
				content: [
					`**Capstone gate:** Before the ${courseLabel} capstone begins, prerequisite modules, project types, and checkpoint style are practiced on smaller artifacts.`,
					`**Gate guidance:** The ${courseLabel} capstone is ready when it combines known skills in a larger context rather than introducing several untested ideas at once. The first ${courseLabel} version stays narrow, demonstrable, and easy to verify before optional polish is added.`,
					`**Required ${courseLabel} capstone brief:** The target user or problem, exact project result, core concept reused from earlier modules, minimum viable first version, and proof evidence are all explicit.`,
					`**Capstone checks:**\n- The ${courseLabel} capstone has one ordinary path and one edge, failure, or misconception path.\n- The first milestone can be tested without completing every optional feature.\n- The explanation separates required behavior from polish.\n- Two risks are named with a mitigation, fallback, or narrowed scope.`
				].join("\n\n")
			}
		],
		supplementalProjects: projects.map(project => {
			const title = `Practice Project: ${projectTitle(project)}`;
			const brief = profile.projectBriefs?.[project];
			if (brief) {
				return {
					title,
					...(typeof brief === "string" ? { content: brief } : brief),
					contentKind: "assignment",
					preserveInstructions: true
				};
			}
			return {
				title,
				content: [
					projectOptionGoal(profile, courseLabel, project),
					projectOptionRequiredOutcome(profile, courseLabel, project),
					`**Checkpoints:**\n${bullets(projectOptionCheckpoints(profile, project))}`,
					projectOptionExtension(profile, project)
				].join("\n\n")
			};
		})
	};
}

function projectOptionCheckpoints(
	profile: ResearchExpansionProfile,
	project: string
) {
	const title = projectTitle(project);

	return profile.assessments.slice(0, 3).map(assessment => {
		const trimmed = assessment.trim().replace(/\.$/, "");
		const lowerAssessment =
			trimmed.charAt(0).toLowerCase() + trimmed.slice(1);

		return `For ${title}, ${lowerAssessment}.`;
	});
}

function buildExpansionModules(
	profile: ResearchExpansionProfile,
	courseLabel: string,
	projectGuide = buildProjectModule(profile, courseLabel)
) {
	const modules = [
		buildStandardsModule(profile, courseLabel),
		buildSequencingModule(profile, courseLabel),
		projectGuide
	];
	if (profile.guideReadings) {
		for (const module of modules) {
			for (const item of [
				...module.curriculum,
				...module.supplementalProjects
			]) {
				const reading = profile.guideReadings[item.title];
				if (reading) {
					item.content = reading;
					item.contentKind = "reading";
					item.preserveInstructions = true;
				}
			}
		}
	}
	return modules;
}

const scratchProfile: ResearchExpansionProfile = {
	family: "Scratch",
	priority: "urgent",
	sources: ["CSTA K-12 Standards"],
	gaps: [
		"Map beginner Scratch projects to events, loops, variables, decomposition, testing, and remixing.",
		"Add a stronger debugging and iteration thread across both Scratch levels.",
		"Clarify which tasks are visual-first for younger readers.",
		"Add a blocks-to-pseudocode bridge so Scratch project explanations use language that transfers to Python or JavaScript."
	],
	topics: [
		"Broadcasts, clones, lists, custom blocks, game state, sprite coordination, and remix etiquette.",
		"Computational-thinking vocabulary: sequence, event, loop, condition, variable, abstraction, and debugging.",
		"Blocks-to-pseudocode explanations, event chains, state diagrams, presentation habits, and accessibility for younger creators."
	],
	moduleAdditions: [
		"Game state and scene transitions.",
		"Clones and object-like thinking.",
		"Lists for scores, inventories, and question banks.",
		"Debugging studio for broken Scratch scripts.",
		"Capstone polish: instructions, win/loss state, difficulty, and presentation."
	],
	projectTypes: [
		"Maze with timer and collectibles.",
		"Dialogue adventure using broadcasts.",
		"Clone-based avoidance or collection game.",
		"Quiz game backed by lists.",
		"Remix-and-explain project."
	],
	assessments: [
		"Explain one event chain from click or keypress to visual result.",
		"Fix three intentionally broken scripts.",
		"Apply the Scratch project rubric."
	],
	materials: [
		"Scratch educator references and sample projects.",
		"Broken-script debugging cards.",
		"Introductory presentation rubric.",
		"Blocks-to-pseudocode glossary and project reflection prompts."
	]
};

const pythonProfile: ResearchExpansionProfile = {
	family: "Python",
	priority: "urgent",
	sources: ["Python Tutorial", "CSTA K-12 Standards"],
	gaps: [
		"Strengthen Python Level 1 and 2 project prompts with concrete inputs, outputs, tests, and extensions.",
		"Build Python Level 3 into a serious algorithms, data, and object-design ladder.",
		"Audit starter and review parity for all Python source folders."
	],
	topics: [
		"Testing small functions, debugging with trace output, files, exceptions, modules, command-line programs, APIs, and virtual environments.",
		"Dictionaries, sets, nested data, recursion, sorting, searching, and runtime reasoning.",
		"Clear separation between beginner projects, supplemental projects, targeted review, and capstones."
	],
	moduleAdditions: [
		"Python debugging and testing lab.",
		"File formats: TXT, CSV, and JSON.",
		"Command-line utilities.",
		"Nested data and data modeling.",
		"Algorithmic thinking with runtime checkpoints.",
		"Object-oriented Python capstone."
	],
	projectTypes: [
		"Contact book or gradebook stored in JSON.",
		"Text analyzer with word frequencies and stop words.",
		"CLI flashcard trainer.",
		"Recursive puzzle solver.",
		"Object-oriented model-only game."
	],
	assessments: [
		"Write function-level tests for normal and edge cases.",
		"Trace code before running it.",
		"Debug type conversion, mutation, off-by-one, and missing-return mistakes.",
		"Review capstones for requirements, test cases, organization, and explanation."
	],
	materials: [
		"Starter repos and review materials for each project.",
		"pytest or lightweight assertion examples.",
		"CSV and JSON fixtures with normal and malformed records."
	]
};

const pythonLevel1Profile: ResearchExpansionProfile = {
	...pythonProfile,
	guideReadings: {
		"Python Level 1 Boundaries":
			"The individual course opens with two Turtle previews. Predict a visible change, make the edit and explain which statement caused the result. The later sequence asks for progressively more independent planning and implementation through variables, conditionals, loops, functions, events and simple lists. The check-ins test those skills before the final project.\n\nChoose Classroom Edition for a shared launch with nine prepared projects and separate Normal and Hard sections. Both routes teach the same foundation after the launch. Python Level 2 extends that foundation into larger console programs, dictionaries and sets, and file-backed work."
	},
	gaps: [
		"Make beginner prompts explicit about expected input, visible output, and one custom test.",
		"Keep turtle, drawing, and event projects connected to variables, loops, conditionals, and functions.",
		"Add short debugging checkpoints for indentation, type conversion, off-by-one loops, and missing function calls."
	],
	topics: [
		"Variables, numeric and string input, turtle coordinates, counted loops, random values, conditionals, functions, events, and simple lists.",
		"Reading error messages, tracing loop variables, and checking small examples before adding graphics.",
		"Clear separation between beginner core projects, targeted review practice, optional art/game extensions, and final reflection."
	],
	moduleAdditions: [
		"Turtle coordinate and loop-debugging lab.",
		"Input, casting, and validation mini-lab.",
		"Functions with drawing parameters.",
		"Event-driven turtle interaction.",
		"List-backed score or inventory project.",
		"Beginner capstone with test notes and extension choices."
	],
	projectTypes: [
		"Parameterized turtle drawing with two changed inputs.",
		"Number guessing or quiz game with validation.",
		"Click or keypress interaction that changes state.",
		"Mini animation or drawing tool using functions.",
		"Beginner game capstone with one list-backed feature."
	],
	assessments: [
		"Trace a loop before running it.",
		"Fix indentation, variable-name, and type-conversion mistakes.",
		"Explain how one event changes program state.",
		"Review the capstone for required behavior, one test case, and one extension."
	],
	materials: [
		"Starter repos and turtle screenshots for core projects.",
		"Small broken-code cards for syntax and logic debugging.",
		"Input/output examples for prompts that use casting or randomness."
	]
};

const pythonLevel2Profile: ResearchExpansionProfile = {
	...pythonProfile,
	gaps: [
		"Strengthen console-project prompts with concrete inputs, outputs, edge cases, and extension paths.",
		"Make collection choice explicit when a project uses lists, dictionaries, sets, or nested data.",
		"Add more review material for file-backed data, validation, helper functions, and reusable program structure."
	],
	topics: [
		"Functions, parameters, return values, lists, dictionaries, sets, nested collections, text processing, file input, and validation.",
		"Choosing the right data representation before writing loops or helper functions.",
		"Separating direct practice, changed-case practice, supplemental projects, and capstone expectations."
	],
	moduleAdditions: [
		"Function testing and assertion lab.",
		"Text files, CSV-like rows, and dictionary-backed lookup.",
		"Nested data model for a small catalog or tracker.",
		"Set operations and duplicate detection.",
		"Command-line style utility with validation.",
		"Data-backed capstone with clear input/output contract."
	],
	projectTypes: [
		"Contact book or gradebook stored as dictionaries and lists.",
		"Text analyzer with word frequencies and stop words.",
		"Flashcard or quiz trainer with saved questions.",
		"Data-cleaning challenge with missing or repeated records.",
		"Collection-choice comparison project."
	],
	assessments: [
		"Write helper-level tests for normal and edge cases.",
		"Explain why a list, dictionary, or set fits a task.",
		"Debug mutation, missing-key, empty-input, and repeated-data mistakes.",
		"Review projects for input contract, output examples, organization, and explanation."
	],
	materials: [
		"Starter repos and review prompts for every collection-heavy project.",
		"TXT and CSV fixtures with normal, empty, repeated, and malformed records.",
		"Small assertion examples that avoid requiring a full testing framework."
	]
};

const pythonLevel3Profile: ResearchExpansionProfile = {
	...pythonProfile,
	gaps: [
		"Treat Python Level 3 as an algorithms and software-quality bridge, not only a harder project list.",
		"Include traces, runtimes, and boundary cases for recursion, stacks, searching, and sorting work.",
		"Add stronger capstone expectations around file-backed data, maintainability, tests, and explanation."
	],
	topics: [
		"Recursion, stacks, queues, searching, sorting, runtime reasoning, file I/O, data modeling, exceptions, modules, and object-oriented design.",
		"Correctness arguments, benchmark or step-count evidence, and comparison between algorithm choices.",
		"Preparing for Java, C++, data structures, or competitive programming through language-independent reasoning."
	],
	moduleAdditions: [
		"Recursion trace and base-case lab.",
		"Stack and queue problem set.",
		"Search and sort comparison notebook or script.",
		"Runtime measurement and asymptotic reasoning checkpoint.",
		"File-backed algorithm project.",
		"Object-oriented capstone with tests and design notes."
	],
	projectTypes: [
		"Recursive puzzle solver with trace output.",
		"Search benchmark over generated and file-backed data.",
		"Sorting visualizer or logging harness.",
		"Mini data-structure library with tests.",
		"Object-oriented model-only game or simulation."
	],
	assessments: [
		"Trace recursive calls and identify the base case.",
		"Compare algorithm behavior on sorted, reversed, duplicate, empty, and missing-target inputs.",
		"Explain runtime using step counts before formal notation.",
		"Review the capstone for tests, data representation, complexity, and maintainability."
	],
	materials: [
		"Starter repos with trace hooks for recursion and algorithms.",
		"Benchmark datasets small enough for hand checking and large enough to show growth.",
		"Rubrics for correctness, complexity explanation, tests, and code organization."
	]
};

const pyGameProfile: ResearchExpansionProfile = {
	family: "PyGame",
	priority: "soon",
	sources: ["Pygame Documentation", "Python Tutorial", "CSTA K-12 Standards"],
	gaps: [
		"Define the supported Pygame and Python setup flow.",
		"Turn the course into a game-loop architecture sequence rather than isolated games.",
		"Add asset licensing, debugging, and playtesting expectations."
	],
	topics: [
		"Main loop, event queues, frame rate, sprites, rectangles, collision, animation, audio, menus, level data, and save state.",
		"Separation between model logic and rendering.",
		"Debugging visual programs with reproducible playtest steps."
	],
	moduleAdditions: [
		"Game loop and event handling.",
		"Sprite architecture and collision systems.",
		"Level loading from text or JSON.",
		"Menus, pause, score, and end states.",
		"Polish with audio, animation, feedback, and playtesting."
	],
	projectTypes: [
		"Pong or Breakout clone with difficulty levels.",
		"Tile-based maze loaded from a text file.",
		"Top-down collection game with enemies.",
		"Platformer prototype with collision constraints.",
		"Arcade capstone with menu, scoring, restart, and one extension mechanic."
	],
	assessments: [
		"Explain update, draw, and event phases.",
		"Run collision edge-case checks.",
		"Maintain a playtest log with bug, reproduction step, fix, and retest.",
		"Use a rubric for controls, feedback, state, code structure, and polish."
	],
	materials: [
		"Version-pinned Pygame setup notes.",
		"Permissively licensed sprite and sound assets.",
		"Template game loop and playtest checklist."
	]
};

const dataScienceProfile: ResearchExpansionProfile = {
	family: "Data Science",
	priority: "soon",
	sources: ["pandas Documentation", "NIST AI RMF"],
	gaps: [
		"Add a stable dataset catalog with age-appropriate public data.",
		"Assess interpretation separately from coding.",
		"Expand reproducibility, data ethics, and visualization literacy."
	],
	topics: [
		"Cleaning, missing values, joins, grouping, reshaping, outliers, correlation vs causation, sampling bias, notebooks, and environments.",
		"Visualization selection and misleading chart detection.",
		"Introductory statistics for interpretation."
	],
	moduleAdditions: [
		"Data lifecycle and question design.",
		"Cleaning and validation with pandas.",
		"Exploratory analysis and visualization.",
		"Statistics for interpretation.",
		"Reproducible notebooks and project reports.",
		"Ethics, bias, privacy, and provenance."
	],
	projectTypes: [
		"Public dataset exploratory report.",
		"Messy CSV cleaning challenge.",
		"Visualization redesign project.",
		"Weather, sports, transit, or education trend analysis.",
		"Self-directed final data story with conclusions and limitations."
	],
	assessments: [
		"Create a data dictionary.",
		"Write a cleaning log that explains every change.",
		"Critique a visualization.",
		"State claim, evidence, and caveat from a dataset.",
		"Rerun a notebook from top to bottom."
	],
	materials: [
		"Dataset catalog with licenses and source URLs.",
		"Notebook template with setup, cleaning, analysis, and conclusion sections.",
		"Visualization rubric."
	]
};

const aiProfile: ResearchExpansionProfile = {
	family: "AI",
	priority: "soon",
	sources: ["CSTA K-12 Standards", "NIST AI RMF"],
	gaps: [
		"Keep AI distinct from ML by emphasizing state, search, rules, planning, and responsible decision systems.",
		"Add non-ML AI projects before model training appears.",
		"Define safe boundaries for generative AI discussion and data use."
	],
	topics: [
		"Search algorithms, heuristics, game trees, minimax, state machines, constraint satisfaction, planning, and rule systems.",
		"Evaluation of AI behavior and failure-mode examples.",
		"Responsible AI concepts: stakeholder, harm, mitigation, uncertainty, and human oversight."
	],
	moduleAdditions: [
		"State representation and search.",
		"Heuristics and pathfinding.",
		"Game-playing agents.",
		"Rules, state machines, and planning.",
		"Responsible AI and human oversight.",
		"AI behavior testing."
	],
	projectTypes: [
		"Maze solver with BFS, DFS, or A*.",
		"Tic-tac-toe or Connect Four agent with minimax.",
		"Rule-based recommendation toy system.",
		"Finite-state NPC behavior model.",
		"Constraint puzzle solver."
	],
	assessments: [
		"Draw a state graph and identify valid moves.",
		"Compare uninformed and heuristic search results.",
		"Explain one AI failure-mode example.",
		"Identify stakeholder, harm, mitigation, and uncertainty."
	],
	materials: [
		"Graph and grid fixtures.",
		"Search visualization examples.",
		"Responsible AI reflection template."
	]
};

function algebraProfile(
	family: string,
	focus: string[]
): ResearchExpansionProfile {
	return {
		family,
		priority: "urgent",
		sources: ["Common Core Algebra"],
		gaps: [
			"Align the sequence to standards-backed algebra and functions progressions.",
			"Separate lesson, practice, project, review, quiz, and cumulative assessment roles.",
			"Add graphing, modeling, and error-analysis projects rather than only procedural practice."
		],
		topics: [
			"Structure, equivalence, multiple representations, modeling, graph interpretation, and written reasoning.",
			...focus
		],
		moduleAdditions: [
			"Algebraic habits: structure, equivalence, and checking.",
			"Functions across tables, graphs, equations, and verbal rules.",
			"Modeling with real or provided data.",
			"Error-analysis workshops.",
			"Cumulative readiness and mixed-practice checks."
		],
		projectTypes: [
			"Model a real or provided dataset.",
			"Create a graph-and-equation story.",
			"Repair a worked solution with hidden errors.",
			"Build a standards-aligned mixed review set.",
			"Write a short justification for each transformation step."
		],
		assessments: [
			"Standards-aligned short quizzes.",
			"Explain-your-reasoning checkpoints.",
			"Graph interpretation checks.",
			"Error correction tasks.",
			"Cumulative mixed-practice checks every few modules."
		],
		materials: [
			"Common Core standard map.",
			"Desmos or GeoGebra graphing tasks.",
			"Worked-example and error-analysis templates."
		]
	};
}

const cppProfile: ResearchExpansionProfile = {
	family: "C++ Levels 1-3",
	priority: "urgent",
	sources: ["ISO C++ Core Guidelines"],
	gaps: [
		"Build a coherent three-course progression from introductory syntax through modern C++ design.",
		"Confirm which pointer, raw-array, and dynamic-memory concepts belong to Level 1 baseline.",
		"Keep AI and ML out of the C++ path so those topics remain unique to AI/ML courses."
	],
	topics: [
		"RAII, references, const correctness, value vs reference semantics, STL containers, iterators, algorithms, and smart pointers.",
		"Templates, inheritance, virtual functions, abstract base classes, state machines, parsers, serialization, and testing.",
		"CMake or Make, compiler warnings, sanitizers, debugger, formatting, and valgrind where appropriate."
	],
	moduleAdditions: [
		"Modern C++ object ownership and RAII.",
		"STL containers and algorithms as design tools.",
		"Interfaces with abstract base classes and virtual dispatch.",
		"Templates and generic functions/classes.",
		"State machines and command architecture.",
		"File formats, small parsers, and persistence.",
		"Capstone architecture and testing."
	],
	projectTypes: [
		"Command-line task tracker with file persistence.",
		"Inventory or gradebook using STL containers and serialization.",
		"State-machine text adventure or vending machine.",
		"Parser for a small config format.",
		"Plugin-style shape, game, or entity system using abstract base classes."
	],
	assessments: [
		"Draw a memory or ownership diagram.",
		"Include compiler-warning and sanitizer-clean builds.",
		"Review const/reference/ownership choices.",
		"Write unit tests for edge cases.",
		"Defend why a class, interface, or template is appropriate."
	],
	materials: [
		"Compiler setup notes and sanitizer commands.",
		"Starter repos and review materials for every new project.",
		"Design-review rubric for ownership, tests, and architecture."
	]
};

const dsaProfile: ResearchExpansionProfile = {
	family: "C/C++ DS&A",
	priority: "soon",
	sources: ["ISO C++ Core Guidelines", "USACO Guide"],
	guideReadings: {
		"Data Structures and Algorithms in C++ Boundaries":
			"Start after C++ Level 2. Use C++ Level 3 first when recursion, STL containers, ownership or file-backed programs still need practice. This course uses small programs to prove what an algorithm returns, trace its state, and compare the cost of container operations. The capstone compares standard sets with linked, binary-search-tree and AVL sets. Design Patterns in C++ focuses on how application code changes when responsibilities or policies change.",
		"Data Structures and Algorithms in C++ Prerequisite Check":
			"Before DSCPP0, build a small C++20 program that passes a vector by const reference. Predict how an empty vector changes what the function may read. Then trace the first search comparison by hand and state which indices are valid. If class ownership, recursion, or standard containers are unfamiliar, revisit the corresponding Level 2 or Level 3 lesson before proceeding.",
		"Data Structures and Algorithms in C++ Pathway Map":
			"DSCPP0 compares first-match searches. The task-manager and text-generation labs practise choosing representations before the recursion and quicksort units. The linked and tree units make invariants explicit before the shortest-path and benchmarking projects. The optional studio archive offers further work on one technique at a time.",
		"Data Structures and Algorithms in C++ Reference Map":
			"Reopen DSCPP0 for search bounds and the exact comparison count. Use the quicksort lab for shrinking intervals, the AVL lab for rotations after updates, and the graph lab for reconstructing a predecessor path. Use the matching starter and reference pack to inspect each contract. Record a prediction from the lesson before comparing with the reference.",
		"Data Structures and Algorithms in C++ Capstone Gate":
			"Run the benchmark project's correctness mode before collecting timings. Verify that all five set implementations agree on membership, insertion and removal for the same fixture. Include one duplicate insertion and one missing removal. Compare random and ordered workloads at sizes 128, 512 and 2048 in the same optimized build. Keep the raw samples and median for each case, and explain one result using the structure's operation count or traversal behavior."
	},
	gaps: [
		"Distinguish DS&A from C++ Level 3 by focusing on correctness, complexity, and implementation tradeoffs.",
		"Add test harnesses and benchmark-style reflections.",
		"Define prerequisites for pointers, recursion, classes, and STL."
	],
	topics: [
		"Linked lists, stacks, queues, hash tables, trees, heaps, graphs, recursion, sorting, searching, DP, and amortized analysis.",
		"Iterator invalidation and container-choice tradeoffs."
	],
	moduleAdditions: [
		"Complexity and empirical measurement.",
		"Linear structures from scratch.",
		"Trees and priority queues.",
		"Hashing and collision strategies.",
		"Graph representations and traversal.",
		"Dynamic programming patterns.",
		"Capstone comparing data-structure choices."
	],
	projectTypes: [
		"Autocomplete or spell-check trie.",
		"Maze or pathfinding graph.",
		"Task scheduler with heap.",
		"Hash-table implementation with collision tests.",
		"Expression evaluator with stack.",
		"Benchmark report comparing containers."
	],
	assessments: [
		"Justify Big-O complexity.",
		"Trace operations by hand.",
		"Pass hidden edge-case tests.",
		"Write a complexity and memory reflection."
	],
	materials: [
		"Algorithm trace worksheets.",
		"Unit test harnesses.",
		"Benchmark fixture templates."
	]
};

const cSystemsProfile: ResearchExpansionProfile = {
	family: "C Systems",
	priority: "soon",
	sources: ["systemd Documentation"],
	gaps: [
		"Define whether the course is C programming, Unix systems, or a bridge to low-level security.",
		"Add safe tooling: warnings, sanitizers, debugger, make, man pages, and reproducible local exercises.",
		"Make secure C practices explicit."
	],
	topics: [
		"Pointers, arrays, structs, allocation, file descriptors, processes, command-line arguments, parsing, binary data, errno, signals, pipes, and sockets.",
		"Memory-safety failure modes and defensive programming."
	],
	moduleAdditions: [
		"C build and debugging workflow.",
		"Memory and strings.",
		"Files and binary formats.",
		"Processes, pipes, and signals.",
		"Small network tools.",
		"Defensive C and sanitizers."
	],
	projectTypes: [
		"Mini grep or word-count utility.",
		"CSV parser with validation.",
		"Binary file inspector.",
		"Shell pipeline exerciser.",
		"Tiny local client/server toy program.",
		"Memory-safe dynamic array with tests."
	],
	assessments: [
		"Include sanitizer-clean runs.",
		"Trace memory manually.",
		"Use an error-handling checklist.",
		"Review buffer bounds and ownership."
	],
	materials: [
		"Makefile template.",
		"Sanitizer and debugger command guide.",
		"Toy input files with malformed cases."
	],
	safety: "Use local fixtures and toy programs only. Do not require changes to the real shell, network, or system services."
};

const assemblyProfile: ResearchExpansionProfile = {
	family: "Assembly",
	priority: "soon",
	sources: [
		"System V AMD64 ABI",
		"Intel instruction set reference",
		"GDB register reference"
	],
	guideReadings: {
		"Assembly Reference Guide":
			"The course projects use Linux x86-64, the System V AMD64 calling convention, and Intel-syntax assembly.\n\n- [System V AMD64 ABI](https://gitlab.com/x86-psABIs/x86-64-ABI) for register arguments, return values, and stack alignment.\n\n- [Intel instruction set reference](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html) for instruction operands and flag behavior.\n\n- [GDB register reference](https://sourceware.org/gdb/current/onlinedocs/gdb.html/Registers.html) for inspecting register state while stepping an instruction.\n\nIn Unit 6, use the ABI to predict the first two integer argument registers. Pause at function entry and verify the prediction with `info registers rdi rsi`.",
		"Assembly Core Skills":
			"1. In Unit 1, identify one symbol in the object file and the corresponding instruction in the linked program.\n2. In Units 2–4, trace a register write, a comparison, and a branch. Record the operand width and the signedness of the comparison.\n3. In Units 5–7, draw the stack before and after a call, then trace one array address from its base, index, and element size.\n4. In Units 9–11, compare two builds and use a trace or test to explain the behavior that both preserve.",
		"Assembly Next Topics":
			"After the core units, choose a studio for the skill that needs another pass. Stack Trace Studio connects local values and return addresses to instructions. ABI Integration Studio checks a C-to-assembly call with signed boundary inputs. Reverse Trace Studio turns a trace of a supplied local program into pseudocode. Keep the original trace and record the changed input and prediction for the second run.",
		"Assembly Boundaries":
			"The required projects build and inspect local Linux x86-64 programs. An editor can be used on any host, but native evidence comes from a Linux x86-64 shell. Other instruction sets and operating-system calling conventions are optional comparisons after the baseline.",
		"Assembly Follow-Up Path":
			"Complete Setup and Tooling before Unit 1. Register and branch traces from Units 2–4 prepare for the call and stack work in Units 5–6. Use those call checks when passing arrays and strings in Unit 7. Finish one instruction-level debug trace in Unit 10 before comparing compiler builds in Unit 11. Choose an archive studio only after its prerequisite work runs.",
		"Assembly Resource Map":
			"Open the starter from the project card and use its README for the source files and native build commands. Keep predictions and debugger observations with the saved project. Use the separate reference source after completing the same test inputs, then record the first point where the two traces differ.",
		"Assembly Module Alignment Guide":
			"In Unit 4, predict the first index whose value meets threshold 5 for `[4, -2, 7]`. Step through the comparisons and confirm that the routine returns index 2. Repeat with threshold 8 and confirm −1. The project and the Unit 10 debugger pass share this input so that source behavior can be compared with instruction-level evidence.",
		"Assembly Reference Map":
			"For an unexpected branch, look up the comparison and jump in the instruction reference, then inspect the operands and flags in GDB. For an unexpected result after a call, check argument and return registers in the ABI first. Record the exact instruction, register value, and test input in the trace.",
		"Assembly Project Ladder":
			"Start with one calculation and an observable return value. In the array project, check both an early match and no match. In the mixed C and assembly project, test the same function with ordinary and signed boundary inputs. Finish with a project that combines one known data layout with one verified call sequence.",
		"Assembly Checkpoints":
			"Collect a trace with an instruction address, an input register or memory value, and the first state change that proves the expected result. For a search, include the bounds check before the load. For a helper call, record the input registers at entry and the return value when control comes back.",
		"Assembly Rubric":
			"Build from the exported pack in the documented Linux shell. Demonstrate one ordinary result and one edge case, then identify the instruction or call boundary that explains each. Retain the commands and input values so another person can repeat the observations.",
		"Assembly Capstone Gate":
			"Begin with a C driver and one assembly function that already passes a small test. Name the input, output, calling convention, and required behavior in the project notes. Add a normal case and a boundary case before extending the project. Use the native trace to show where the input is read and where the result is returned."
	},
	gaps: [
		"Choose one target architecture and toolchain instead of mixing assembly dialects.",
		"Decide whether the course mainly writes assembly, reads compiler output, or studies architecture through assembly.",
		"Add trace-heavy assessment for registers, stack, and memory."
	],
	topics: [
		"Registers, addressing, stack frames, calling conventions, flags, branching, loops, functions, arrays, ABI, debugging, and compiler output.",
		"Binary, hex, signed, and unsigned interpretation."
	],
	moduleAdditions: [
		"Number representation and memory.",
		"Registers and arithmetic.",
		"Branching and loops.",
		"Functions and stack frames.",
		"Arrays and pointers from assembly view.",
		"Reading compiler output from C/C++."
	],
	projectTypes: [
		"Arithmetic and conversion routines.",
		"String length or array sum routine.",
		"Assembly-backed function called from C.",
		"Compare C code and compiler-generated assembly.",
		"Tiny VM or interpreter for a made-up instruction set."
	],
	assessments: [
		"Trace register values line by line.",
		"Draw a stack-frame diagram.",
		"Explain one compiled C function in assembly.",
		"Debug a wrong branch or calling-convention bug."
	],
	materials: [
		"Architecture and ABI choice document.",
		"Compiler Explorer examples.",
		"Debugger trace worksheet."
	],
	safety: "Keep native assembly exercises local and small. Prefer reading compiler output or toy interpreters when architecture setup is fragile."
};

const javaProfile: ResearchExpansionProfile = {
	family: "Java",
	priority: "soon",
	sources: ["College Board AP CSA", "CSTA K-12 Standards"],
	gaps: [
		"Keep optional graphics, service, and AP-style Java work coherent inside the Level 1-3 sequence.",
		"Make advanced Java sufficient after C++ Level 3.",
		"Do not treat AP CSA as the only advanced Java path."
	],
	topics: [
		"Abstract classes, interfaces, records, enums, generics, collections, exceptions, file I/O, packages, JUnit, streams, lambdas, and model-view separation.",
		"Graphics event loops and alternate non-graphics deliverables."
	],
	moduleAdditions: [
		"Modern Java data modeling with records and classes.",
		"Interfaces and abstract classes in real designs.",
		"Collections and generics.",
		"Testing with JUnit.",
		"Streams and functional-style operations.",
		"File-backed applications.",
		"Graphics branch event loop and model/view separation."
	],
	projectTypes: [
		"CLI library or inventory manager.",
		"Record-backed CSV or JSON data loader.",
		"Interface-driven simulator.",
		"Abstract class hierarchy with tests.",
		"Graphics app or non-graphics model-layer alternative.",
		"Multi-class capstone with persistence and tests."
	],
	assessments: [
		"Translate UML or design notes into code.",
		"Refactor duplicate subclasses into interface or abstract-class design.",
		"Pass JUnit hidden edge cases.",
		"Explain when to use class, record, interface, abstract class, and enum."
	],
	materials: [
		"JUnit starter project.",
		"Graphics and non-graphics alternate project specs.",
		"Design rubric for records, classes, interfaces, and inheritance."
	]
};

const apCsaProjectBriefs: Record<string, string> = {
	"AP-style class design mini-FRQs.": [
		"Two classrooms each have a supply bin of capacity 6. Write the `SupplyBin` constructor, `getQuantity()`, `add(int amount)` and `take(int amount)`. Each bin starts at the supplied quantity. A positive transfer succeeds only when the resulting quantity is between zero and capacity, inclusive. Both mutators return whether the transfer succeeded and preserve the quantity on failure.",
		"",
		"Start one bin at 4 and the other at 1. On the first bin, add 2, take 7, then take 6. Record the three return values and both final quantities. Check for `true, false, true` and quantities 0 and 1. Identify the line that prevents a failed withdrawal from changing the field. Try a deposit of zero.",
		"",
		"[Open Check-In #3 practice](/courses#ap-computer-science-a-check-in-3-ap-computer-science-a-check-in-3-curriculum-core-check-in-prompt-bank)"
	].join("\n"),
	"Array and ArrayList traversal drills with written explanations.": [
		"A list of route labels contains `A, BC, D, E, FGH`. Use `removeShortLabels(labels, 2)` to keep every label of length two or greater in its original order. Before running it, trace the index and the list after each deletion. For an array holding the same labels, describe how to build a new array of exactly the required size using one counting pass and one copying pass.",
		"",
		"Both results must contain `BC, FGH`. In the list version, removing D moves E into the vacated index. Explain why always advancing a forward index would skip it. Check an empty input, two consecutive short labels at the end, and a label exactly two characters long.",
		"",
		"[Open Check-In #4 practice](/courses#ap-computer-science-a-check-in-4-ap-computer-science-a-check-in-4-curriculum-core-check-in-prompt-bank)"
	].join("\n"),
	"2D array grid problems.": [
		"Two rooms report hourly attendance as the rows of `{{2, 0, 3}, {1, 3, 1}}`. Each row here represents one room and each column represents one hour. Trace `sumRow` for both rows, then use `isRowMagic` to test whether all row totals agree. Record the row, column, value, and running sum after each visit.",
		"",
		"Both row totals are 5 and the grid total is 10. Change the second row’s last entry from 1 to 2. Predict the new row total and the boolean result before checking the reference. Repeat on a one-row, three-column room report and explain why swapping the row and column bounds would fail.",
		"",
		"[Open Practice With Two-Dimensional Arrays practice](/courses#ap-computer-science-a-apcs10-arrays-ap-computer-science-a-apcs10-arrays-supplemental-project-practice-with-two-dimensional-arrays)"
	].join("\n"),
	"Inheritance and polymorphism trace projects.": [
		"For this optional Java exercise, make a shelf with a plain `Book` and a `PictureBook`. Give both the title `Tides`, author `Lee`, and page 8. Give the picture book illustrator `Kim`. Store both in a `Book[]`. Write a loop that prints each object, then compare the authors with `hasSameAuthor`. Predict which class supplies each printed description.",
		"",
		"The ordinary book prints `Tides by Lee (page 8)`. The picture book adds `, illustrated by Kim`. The author check returns true. Compare the completed override with the starter’s version. Explain why the shared author method works through a `Book` reference and why the picture book’s formatting still appears when that reference is printed.",
		"",
		"[Open Book and PictureBook Class practice](/courses#ap-computer-science-a-optional-inheritance-and-polymorphism-enrichment-ap-computer-science-a-optional-inheritance-and-polymorphism-enrichment-supplemental-core-project-book-and-picturebook-class)"
	].join("\n"),
	"Recursion tracing and implementation projects.": [
		'Trace the project’s `f3` with `"sun"`. Draw one row per call showing the argument, the next suffix, and the character waiting to print after the recursive call. Include the empty suffix. Predict the output before running `f3`, then repeat with an empty string and with `"a"`.',
		"",
		"The frames descend through `sun`, `un`, `n`, and the empty string. On return they print `nus`. The empty input prints no characters and the one-character input prints `a`. For optional implementation practice, move the print before the recursive call in a separate method. Use the same inputs to explain which outputs change.",
		"",
		"[Open Tracing Recursion practice](/courses#ap-computer-science-a-apcs15-recursion-ap-computer-science-a-apcs15-recursion-curriculum-core-project-tracing-recursion)"
	].join("\n"),
	"Released-FRQ-inspired practice with modified contexts.": [
		"A bus dispatches every third minute relative to minute zero. Write `public static int countMultiples(int low, int high, int divisor)` to count departures in the inclusive interval from `low` to `high`. Assume a positive divisor, bounds between −1000 and 1000, and `low <= high`. Use a loop and a remainder check. This is an original practice prompt.",
		"",
		"From −4 through 4, the departures at −3, 0, and 3 give a count of 3. From 6 through 6 the count is 1. From 7 through 8 it is 0. Score the response separately for visiting both endpoints, recognizing multiples, and returning the count. Change the divisor to 2 and predict the first result before running it again.",
		"",
		"[Open Check-In #2 practice](/courses#ap-computer-science-a-check-in-2-ap-computer-science-a-check-in-2-curriculum-core-check-in-prompt-bank)"
	].join("\n")
};

const apCsaGuideReadings: Record<string, string> = {
	"AP Computer Science A Reference Guide": [
		"The course description lays out the four units. The Java Quick Reference lists library methods available during the exam. When tracing a String method, check its parameters and return type in the reference, then apply the call to a specific string.",
		"[Course description and Java Quick Reference](/courses#ap-computer-science-a-general-course-introduction-and-setup-ap-computer-science-a-general-course-introduction-and-setup-curriculum-current-four-unit-framework-and-digital-exam)"
	].join("\n\n"),
	"AP Computer Science A Core Skills": [
		"Read an expression, predict the type and value, write a method to meet a contract, and trace the caller’s state after the call. Start with integer division: 5 / 2 yields 2. With 5 / 2.0 the result is 2.5. Explain the difference before editing the expression.",
		"[Practice expression tracing](/courses#ap-computer-science-a-apcs2-operators-ap-computer-science-a-apcs2-operators-curriculum-core-project-verifying-expressions)"
	].join("\n\n"),
	"AP Computer Science A Next Topics": [
		"After writing a loop over one array, trace a rectangular grid by row and column. Then use the same inner loop to sum one row. With rows [3, 1, 2] and [4, 5, 0], the sums are 6 and 9. Switching the dimensions confuses room count with observations per room.",
		"[Practice rectangular grids](/courses#ap-computer-science-a-apcs10-arrays-ap-computer-science-a-apcs10-arrays-supplemental-project-practice-with-two-dimensional-arrays)"
	].join("\n\n"),
	"AP Computer Science A Boundaries": [
		"Exam preparation includes writing classes and tracing recursive calls. Designing an inheritance hierarchy is optional. Choose the class contract to practise constructors and private state. Choose the enrichment guide to explore overriding after class design.",
		"[Required class design](/courses#ap-computer-science-a-apcs6-classes-part-ii-ap-computer-science-a-apcs6-classes-part-ii-curriculum-frq-family-2-class-design-contract) · [Optional inheritance](/courses#ap-computer-science-a-optional-inheritance-and-polymorphism-enrichment-ap-computer-science-a-optional-inheritance-and-polymorphism-enrichment-curriculum-inheritance-and-polymorphism-scope-guide)"
	].join("\n\n"),
	"AP Computer Science A Prerequisite Check": [
		'Predict the output of `"boat".substring(1, 3)` and `9 / 4`. Check for oa and 2. Explain the excluded endpoint and the discarded fraction. If either rule is unfamiliar, revisit the corresponding Unit 1 lesson before increasing the pace.',
		"[Check-In #1 practice](/courses#ap-computer-science-a-check-in-1-ap-computer-science-a-check-in-1-curriculum-core-check-in-prompt-bank)"
	].join("\n\n"),
	"AP Computer Science A Pathway Map": [
		"Begin with object and method calls, then use selection and iteration inside methods. Once those methods are familiar, give each object its own state in a class. Collections then hold many values or objects and loops process them. Select a pace using the placement examples.",
		"[Compare pacing tracks](/courses#ap-computer-science-a-general-course-introduction-and-setup-ap-computer-science-a-general-course-introduction-and-setup-curriculum-track-guide)"
	].join("\n\n"),
	"AP Computer Science A Follow-Up Path": [
		"After a first timed attempt, choose practice from the first failed step. If a loop skips the upper endpoint, try a one-element range. If two supposedly separate objects change together, trace assignment and construction. Repeat on an unfamiliar input before another timed set.",
		"[Review the error log](/courses#ap-computer-science-a-ap-csa-exam-alignment-and-frq-practice-map-ap-computer-science-a-ap-csa-exam-alignment-and-frq-practice-map-supplemental-ap-alignment-project-error-log-review)"
	].join("\n\n"),
	"AP Computer Science A Resource Map": [
		"For practice from the exam publisher, use the released questions and their scoring guide. Save the first response before opening the guide. Identify the first rubric requirement it misses, then test a revision against a boundary input.",
		"[Released questions and scoring guide](/courses#ap-computer-science-a-apcs17-master-projects-and-test-prep-ap-computer-science-a-apcs17-master-projects-and-test-prep-curriculum-2026-released-frq-set)"
	].join("\n\n"),
	"AP Computer Science A Module Alignment Guide": [
		"Match the expected result to the unit. A method that counts qualifying numbers in an interval uses selection and iteration. A bin whose quantity changes across calls uses class creation. A method that removes adjacent short labels applies collection traversal and mutation.",
		"[Check-In #2 practice](/courses#ap-computer-science-a-check-in-2-ap-computer-science-a-check-in-2-curriculum-core-check-in-prompt-bank) · [Check-In #3 practice](/courses#ap-computer-science-a-check-in-3-ap-computer-science-a-check-in-3-curriculum-core-check-in-prompt-bank) · [Check-In #4 practice](/courses#ap-computer-science-a-check-in-4-ap-computer-science-a-check-in-4-curriculum-core-check-in-prompt-bank)"
	].join("\n\n"),
	"AP Computer Science A Reference Map": [
		"Use a worked trace when the output differs from the prediction. For list removal, record the index and list contents before and after each removal. For recursion, record each argument on entry and each pending operation on return.",
		"[List mutation](/courses#ap-computer-science-a-apcs11-arraylists-ap-computer-science-a-apcs11-arraylists-curriculum-mutation-traversal-and-removal-rules) · [Recursive calls](/courses#ap-computer-science-a-apcs15-recursion-ap-computer-science-a-apcs15-recursion-curriculum-core-project-tracing-recursion)"
	].join("\n\n"),
	"AP Computer Science A Prerequisite Map": [
		"Binary search assumes sorted input and keeps an interval of candidate indexes. On [2, 4, 6, 8, 10], a search for 8 starts at 6 and discards the left half. A search that discards half of an unsorted input can discard the target itself.",
		"[Trace the search interval](/courses#ap-computer-science-a-apcs16-binary-search-and-merge-sort-ap-computer-science-a-apcs16-binary-search-and-merge-sort-curriculum-binary-search-preconditions)"
	].join("\n\n"),
	"AP Computer Science A Resource Inventory": [
		"For the gate-log exercise, Main.java opens the file, GateLog.java counts the observations, and gates.txt supplies the tokens. Keep the three in the same project folder. Compare a log containing only closed gates, an empty log, and a missing file.",
		"[Gate-log starter, data and worked solution](/courses#ap-computer-science-a-apcs9-software-development-lifecycle-ap-computer-science-a-apcs9-software-development-lifecycle-curriculum-unit-4-text-file-input-contract)"
	].join("\n\n"),
	"AP Computer Science A Project Ladder": [
		"Start with a method whose result depends only on its arguments. Next, design a class whose result depends on earlier calls. Finally, update a collection while preserving the order of its surviving elements. Save a trace at each stage so the change in state is visible.",
		"[Check-In #2 practice](/courses#ap-computer-science-a-check-in-2-ap-computer-science-a-check-in-2-curriculum-core-check-in-prompt-bank) · [Check-In #3 practice](/courses#ap-computer-science-a-check-in-3-ap-computer-science-a-check-in-3-curriculum-core-check-in-prompt-bank) · [Check-In #4 practice](/courses#ap-computer-science-a-check-in-4-ap-computer-science-a-check-in-4-curriculum-core-check-in-prompt-bank)"
	].join("\n\n"),
	"AP Computer Science A Checkpoints": [
		"Try one new boundary case per response. For counting multiples, make the lower and upper bounds equal. For a bin, attempt a deposit at capacity. For a rectangular grid, use a row with zero columns. Predict the result and identify which condition handles it.",
		"[Sequence the four written response types](/courses#ap-computer-science-a-ap-csa-exam-alignment-and-frq-practice-map-ap-computer-science-a-ap-csa-exam-alignment-and-frq-practice-map-curriculum-frq-cadence)"
	].join("\n\n"),
	"AP Computer Science A Rubric": [
		"For a bin already holding 5 of 5 items, add(1) must return false and leave the quantity at 5. A method that increments the quantity before returning false meets the return-value criterion but fails the state criterion. Score these independently and trace a successful deposit as well.",
		"[SupplyBin specification](/courses#ap-computer-science-a-apcs6-classes-part-ii-ap-computer-science-a-apcs6-classes-part-ii-curriculum-frq-family-2-class-design-contract)"
	].join("\n\n"),
	"AP Computer Science A Capstone Gate": [
		"Before combining classes and collections in a larger program, demonstrate one object that updates correctly, a collection that visits each object, and a test that catches an incorrect update. For example, add the same amount to two bins with different capacities and check their return values and final quantities independently.",
		"[Test a state change](/courses#ap-computer-science-a-apcs6-classes-part-ii-ap-computer-science-a-apcs6-classes-part-ii-curriculum-frq-family-2-class-design-contract) · [Traverse a collection](/courses#ap-computer-science-a-apcs11-arraylists-ap-computer-science-a-apcs11-arraylists-curriculum-core-project-practice-with-arraylists)"
	].join("\n\n")
};

const apCsaProfile: ResearchExpansionProfile = {
	family: "AP Computer Science A",
	priority: "soon",
	sources: ["College Board AP CSA"],
	gaps: [
		"Map every module to current College Board units, skills, Java subset, and FRQ styles.",
		"Improve project-to-standard links and missing solution/source parity.",
		"Add explicit FRQ practice and official-style rubric scoring."
	],
	topics: [
		"AP-style tracing, written explanations, array and ArrayList traversal, 2D arrays, class design, inheritance, polymorphism, recursion, sorting, and searching.",
		"Exam-specific misconceptions and distractor analysis."
	],
	moduleAdditions: [
		"AP skill map and diagnostic pretest.",
		"FRQ writing workshop.",
		"Multiple-choice strategy and distractor analysis.",
		"Unit review modules keyed to AP CSA units.",
		"Timed practice exam cadence."
	],
	projectTypes: Object.keys(apCsaProjectBriefs),
	projectBriefs: apCsaProjectBriefs,
	guideReadings: apCsaGuideReadings,
	assessments: [
		"Timed MCQ checkpoints.",
		"FRQ scoring with official-style rubrics.",
		"Error log by AP topic.",
		"Oral tracing for loops, recursion, and polymorphism."
	],
	materials: [
		"Current AP CSA Course and Exam Description.",
		"Released FRQs and scoring guidelines.",
		"AP topic error log template."
	]
};

const bronzePracticeProjectBriefs: Record<string, string> = {
	"Pattern notebook with solved examples.":
		"Build two notebook entries from problems you have solved. For each entry, keep the cue that suggested the pattern, a hand trace, the rule your program preserves and one input that would expose a wrong rule. For Fence Painting, `1 5` and `3 7` cover 6 units: adding the two lengths counts 3 to 5 twice. Changing the second interval to `3 5` leaves 4 units. Write the second entry for a different pattern from your own work.\n\n**Checkpoints:** Hide the problem names. Use the cues to choose a method for each entry and retrace its changed input.",
	"Problem-set playlist by concept.":
		"Build a three-problem practice list. [Fence Painting](https://usaco.org/index.php?page=viewproblem2&cpid=567) asks which lengths overlap. [The Lost Cow](https://usaco.org/index.php?page=viewproblem2&cpid=735) asks when a simulation stops. Choose a third Bronze statement addressing a specific gap from your last attempt. For each entry, save its statement link, the concept you intend to practice and one reason for its place in the order.\n\n**Checkpoints:** Mark which problems are still unseen. Pick your next attempt from the list and record what result would lead you to repeat that concept or move on.",
	"Template implementation drill.":
		"From an empty Python or Java file, rebuild the file-reading, solving and output steps for Fence Painting. Read two lines from `paint.in`, each with the endpoints of a painted interval. Return the total length covered and write just that integer and a newline to `paint.out`. For `1 5` followed by `3 7`, expect `6`. Replace the second pair with `3 5`. The expected output is `4`.\n\n**Checkpoints:** Run both inputs. Keep the two outputs and identify the line that would change if the input filename changed.",
	"Rewrite brute force into optimized solution.":
		"Keep two implementations of Bovine Genomics. For each column, the first version compares every spotty cow with every plain cow. The rewrite collects the bases in each group and checks for overlap. With N cows per group and M columns, explain the change from O(MN²) worst-case comparisons to O(MN) work using the four possible bases.\n\n**Checkpoints:** Run both versions on `cownomics.in` containing `2 3`, then `AAC`, `CGT`, `GAC`, `TGT` on separate lines. Both `cownomics.out` files give `1`. Replace `GAC` with `AAC` and expect `0` from each. Explain why the two tests for a qualifying column agree.",
	"Mock contest plus postmortem.":
		"Select three unseen Bronze statements and set one continuous contest timer. Start each solution in an empty file. Work independently throughout the timed attempt, keeping hints, AI, discussion, templates and published solutions for after the timer. Log your problem order, initial complexity estimates, submission times and results, including any problem you leave unfinished.\n\n**Checkpoints:** After time expires, preserve the last attempt for every unfinished or partially solved problem. For each, identify the first error in your reading, model, complexity estimate, implementation or testing. Save the smallest input that exposes it, its expected output and the result of a fresh independent rewrite. If all three passed, use a boundary case to test your most fragile assumption. Keep the timed log alongside the later work."
};

const usacoProfile: ResearchExpansionProfile = {
	family: "USACO",
	priority: "soon",
	sources: ["USACO Official", "USACO Guide", "ISO C++ Core Guidelines"],
	gaps: [
		"Build calibrated Bronze, Silver, and Gold ladders from official problems.",
		"Add solution explanations and complexity targets, not just problem links.",
		"Include contest workflow, debugging, and post-contest review."
	],
	topics: [
		"Bronze simulation, complete search, sorting, maps, sets, prefix sums, and greedy.",
		"Silver graphs, flood fill, binary search on answer, two pointers, DFS/BFS, and DP intro.",
		"Gold advanced DP, shortest paths, MST/DSU, Fenwick/segment trees, and graph optimization."
	],
	moduleAdditions: [
		"Contest environment and debugging.",
		"Complexity and proof habits.",
		"Bronze ladder by pattern.",
		"Silver graph and search ladder.",
		"Gold data-structure and DP ladder.",
		"Post-contest analysis and rewrite module."
	],
	projectTypes: [
		"Pattern notebook with solved examples.",
		"Problem-set playlist by concept.",
		"Template implementation drill.",
		"Rewrite brute force into optimized solution.",
		"Mock contest plus postmortem."
	],
	assessments: [
		"Run timed problem attempts.",
		"Justify complexity before coding.",
		"Debug wrong-answer cases.",
		"Pass sample and hidden-style tests."
	],
	materials: [
		"Official problem links and USACO Guide topic order.",
		"C++ template repository.",
		"Postmortem worksheet."
	]
};

const designPatternsProfile: ResearchExpansionProfile = {
	family: "Design Patterns",
	priority: "later",
	sources: ["ISO C++ Core Guidelines", "Python Tutorial"],
	gaps: [
		"Present patterns as refactoring tools, not memorized diagrams.",
		"Split Java, C++, and Python idioms instead of copying the same pattern language everywhere.",
		"Add anti-patterns and when-not-to-use-this-pattern discussions."
	],
	topics: [
		"SOLID, composition over inheritance, dependency injection, factory, strategy, observer, adapter, decorator, command, state, null object, repository, and test seams.",
		"C++ alternatives through RAII, templates, value semantics, and policy classes.",
		"Python alternatives through protocols, dataclasses, decorators, context managers, and first-class functions."
	],
	moduleAdditions: [
		"Code smells and refactoring basics.",
		"Pattern selection decision tree.",
		"Patterns by problem: creation, behavior, structure, decoupling, and state.",
		"Language-specific idiom modules.",
		"Capstone refactor of a messy app."
	],
	projectTypes: [
		"Refactor if/else behavior into Strategy.",
		"Add Observer events to a small model.",
		"Convert duplicate constructors to Factory.",
		"Implement Command-based undo.",
		"Refactor a mini-app with tests before and after."
	],
	assessments: [
		"Identify smell, choose pattern, and justify tradeoff.",
		"Review before/after design.",
		"Preserve behavior with regression tests.",
		"Explain why a simpler design may be better."
	],
	materials: [
		"Before/after code samples.",
		"Pattern decision cards.",
		"Regression test harnesses."
	]
};

function cppPatternPractice(content: string, revision: string, folder: string) {
	const source = `https://github.com/instruction-material/Design-Patterns-in-CPP/tree/${revision}/${folder}`;
	return {
		content,
		projectLink: `${source}/starter`,
		solutionLink: `${source}/solution`
	};
}

const cppDesignPatternsProfile: ResearchExpansionProfile = {
	...designPatternsProfile,
	guideReadings: {
		"Design Patterns in C++ Reference Guide":
			"Use the [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines) as a reference for ownership and lifetime in DPC1 and DPC10. In DPC0, use the [CTest tutorial](https://cmake.org/cmake/help/latest/guide/tutorial/Testing%20and%20CTest.html) to check how the formatter registers its tests. The project README records the commands for each starter.",
		"Design Patterns in C++ Core Skills":
			"Draw the owner and borrowers before editing a program. Choose a value for an independent copy, a reference for temporary access, or a unique pointer when a resource has one owner. Use the DPC1 draft exercise to trace the move, then check the original owner is empty.",
		"Design Patterns in C++ Next Topics":
			"After DPC4, use the Runtime Variation studio to swap a strategy while keeping the input fixed. After DPC6, try a second input representation against one validation function in the Structural Boundary studio. After DPC11, use the capstone studio to separate a behavior-preserving change from a feature change.",
		"Design Patterns in C++ Boundaries":
			"The source packs use C++20. Start DPC0 with classes, inheritance, containers, and basic tests. The site editor opens and exports the packs. Compile and run them locally using their README. Web frameworks, graphical toolkits and distributed services are outside the core path.",
		"Design Patterns in C++ Prerequisite Check":
			"In DPC0, build the title formatter and run CTest. Identify the demo executable, the test executable and the shared formatter library. Predict what happens when both main functions are compiled into a single executable. Then use the actual CMake targets to confirm the separation.",
		"Design Patterns in C++ Pathway Map":
			"Creation in DPC3 gives callers a stable interface for substituting strategies in DPC4. Observer and Command in DPC5 and DPC7 separate delivery and state changes from the caller. Use DPC10 to review lifetime before combining these ideas in DPC11 and DPC12.",
		"Design Patterns in C++ Follow-Up Path":
			"For a second pass after DPC12, choose one change that the capstone still makes awkward. Try a new parser format, a richer validation result, or a report that can consume an inventory snapshot. Record which files each option changes before choosing one.",
		"Design Patterns in C++ Resource Map":
			"Use the title formatter for build setup, the dashboard and simulator for pattern practice, and the asset inventory for the capstone. The starter role provides the work in progress. The reference pack shows one completed implementation. Read the role README for build requirements.",
		"Design Patterns in C++ Module Alignment Guide":
			"Track behavior and design separately. DPC3 checks that the selected factory builds a coherent family. DPC5 checks delivery order and expired listeners. DPC7 checks which commands enter history. DPC12 checks that a rejected import leaves the last accepted inventory intact.",
		"Design Patterns in C++ Reference Map":
			"Use the module titles to find an example by problem. DPC3 covers coordinated creation, DPC4 replaceable behavior, DPC6 input boundaries, and DPC10 cleanup. Reopen the corresponding project and test a changed input before applying its design to another program.",
		"Design Patterns in C++ Prerequisite Map":
			"Start with the tooling and ownership sequence in DPC0–DPC2. Use the virtual interfaces from DPC2 for the factory and strategy work. Use the weak observer handles from DPC5 and scope cleanup in DPC10 to explain who can outlive the dispatcher in DPC11.",
		"Design Patterns in C++ Resource Inventory":
			"Most practice folders contain main.cpp and a README for a C++20 console program. The DPC6 facade project uses json-c for the JSON Lines reference. The DPC12 inventory uses CMake and CTest. Download the complete pack before building so its supporting files are available.",
		"Design Patterns in C++ Project Ladder":
			"Begin with one observable change in the formatter. Compare two product families in the dashboard, then check two input formats through one validation boundary. Finish by changing the inventory parser while retaining the original totals and rejection behavior.",
		"Design Patterns in C++ Checkpoints":
			"Record the exact baseline before changing the implementation. Predict output for an ordinary case and one boundary. Run both cases after editing and describe any difference. For ownership exercises, include the owner before and after a move or scope exit.",
		"Design Patterns in C++ Rubric":
			"Present the build command and observed output, a test that detects a regression, and a short explanation of the boundary used by the project. Show which behavior remained stable and where a specific change became easier to make.",
		"Design Patterns in C++ Capstone Gate":
			"Run the four baseline CTest cases before changing the inventory. Save a valid import and the result of a malformed final row. Implement the parser refactor while those checks remain green, then introduce comma-separated input in a separate change and run all six cases."
	},
	projectBriefs: {
		"Refactor if/else behavior into Strategy.": cppPatternPractice(
			"Use the DPC4 simulator with a cart of 80 dollars. Keep shipping and membership fixed. Run the existing student and gold strategies, then add the eight-percent flash-sale policy for orders placed at most one day early. Compare one day and two days early.\n\n**Checkpoints:** Student saves 12 dollars, gold saves 4 dollars and the eligible flash sale saves 6.40 dollars. The two-day flash sale saves zero. Change the shipping policy once and verify the discount stays the same.",
			"e2c2200e69ae97d5f807fe210aeab3c183018101",
			"DPC2-Strategy-and-Policy-Simulator"
		),
		"Add Observer events to a small model.": cppPatternPractice(
			"Use the DPC5 hub to compare a general listener with a listener that records severity four or higher. Publish the same topic at severities 1, 4 and 5. Record delivery order and filtered results separately.\n\n**Checkpoints:** The general listener receives all three values in order and the filtered listener records 4 and 5. Release the filtered listener owner and publish again. The general listener still receives the new event.",
			"fa7e1c5b1f188e740685b031e196259d15f1c8bb",
			"DPC3-Observer-Event-Hub"
		),
		"Convert duplicate constructors to Factory.": cppPatternPractice(
			"Use the DPC3 dashboard to check how many products each factory makes. Supply a recording factory that returns a small widget for each requested kind, then run buildStandardDashboard. Keep the builder independent of the new factory.\n\n**Checkpoints:** Record two metrics, one badge and one button in that order. Compare all four returned rows with the order recorded by the factory. Run the two original families again.",
			"748ac87bb93688229cb03b8c3618829319578156",
			"DPC1-Factories-and-Builders-Workshop"
		),
		"Implement Command-based undo.": cppPatternPractice(
			"In the DPC7 editor, call undo on an empty history. Then add two different phrases in draft mode, run the queue and undo twice. Record the document at each boundary.\n\n**Checkpoints:** Empty undo leaves the initial document intact. The first real undo removes the second phrase and the next restores the initial document. Add one rejected edit in review mode and verify it creates no additional undo entry.",
			"e2c2200e69ae97d5f807fe210aeab3c183018101",
			"DPC5-Command-and-State-Editor"
		),
		"Refactor a mini-app with tests before and after.": cppPatternPractice(
			"Use the DPC12 inventory to compare an accepted row at the quantity limit with a rejected row above it. Run the baseline CTest cases before moving parsing and accumulation behind separate boundaries.\n\n**Checkpoints:** A space row with quantity 10000 is accepted. A later batch ending in 10001 is rejected and preserves the earlier totals. Run the same cases after the refactor and identify where parsing ends and commit begins.",
			"29eaeb6da287955edd423e56da6143664043809c",
			"DPC-09-dpc12-capstone-studio"
		)
	}
};

const chemistryProfile: ResearchExpansionProfile = {
	family: "Chemistry",
	priority: "urgent",
	sources: ["NGSS Appendices", "ACS Chemistry Guidelines", "PhET"],
	gaps: [
		"Align to NGSS and ACS guidance while keeping all required work equipment-free.",
		"Replace physical-lab assumptions with simulations, provided data, diagrams, videos, and paper modeling.",
		"Build common-error checkpoints around particles, conservation, bonding, reactions, and stoichiometry."
	],
	topics: [
		"Matter and particle model, atomic structure, periodic trends, bonding, reactions, equations, mole concept, stoichiometry, acids/bases, thermochemistry, solutions, and equilibrium intro.",
		"Quantitative chemistry with scaffolded algebra support."
	],
	moduleAdditions: [
		"Particle model and conservation of matter.",
		"Periodic table as predictive model.",
		"Bonding and molecular structure.",
		"Reaction types and balancing.",
		"Mole concept and stoichiometry.",
		"Solutions and concentration.",
		"Virtual lab and data analysis module."
	],
	projectTypes: [
		"PhET-based particle-model investigation.",
		"Periodic trend data visualization.",
		"Balance-and-explain reaction card set.",
		"Stoichiometry recipe analogy with limiting reactant.",
		"Acid/base simulation report.",
		"CER explanation using provided reaction data."
	],
	assessments: [
		"Interpret particle diagrams.",
		"Balance equations.",
		"Use units and dimensional analysis.",
		"Write claim, evidence, and reasoning.",
		"Catch misconceptions such as atoms disappearing or bonds storing energy."
	],
	materials: [
		"PhET chemistry simulations.",
		"Particle diagrams and reaction datasets.",
		"Remote-safe CER templates."
	],
	safety: "No required beakers, kits, heat, household chemicals, or physical reactions. Any demonstration must have an equivalent simulation or provided-data version."
};

const elementaryScienceProfile: ResearchExpansionProfile = {
	family: "Elementary Science",
	priority: "urgent",
	sources: ["NGSS Appendices", "PhET"],
	gaps: [
		"Decide whether to split K-2 and 3-5 or clearly label differentiated paths.",
		"Align to NGSS grade-band expectations and science/engineering practices.",
		"Build Zoom-first routines using notebooks, drawings, observations, media, and simulations."
	],
	topics: [
		"Asking questions, observations, patterns, cause/effect, systems, structure/function, weather, organisms, forces, light/sound, Earth materials, and engineering design.",
		"Early graphing and notebook habits."
	],
	moduleAdditions: [
		"Science notebook and observation habits.",
		"Patterns in nature and data.",
		"Forces and motion with diagrams.",
		"Light, sound, and signals.",
		"Weather and seasons.",
		"Living things and habitats.",
		"Engineering design with paper prototypes."
	],
	projectTypes: [
		"Draw-and-label observation notebook.",
		"Sort or classify image cards.",
		"Weather graph from provided data.",
		"Paper bridge or tower design with optional physical build.",
		"Animal habitat model with drawing and explanation."
	],
	assessments: [
		"Use vocabulary drawing checks.",
		"Explain observation vs inference.",
		"Write CER-lite sentence frames.",
		"Read simple data patterns.",
		"Reflect on plan, test, and improve."
	],
	materials: [
		"NGSS elementary performance map.",
		"Image, video, and data bank.",
		"Zoom science notebook template."
	],
	safety: "Only notes, paper, shared screen materials, and optional simple sketches are needed. No physical supplies beyond paper are required."
};

const middleScienceProfile: ResearchExpansionProfile = {
	family: "Middle School Science",
	priority: "urgent",
	sources: ["NGSS Appendices", "PhET"],
	gaps: [
		"Build an integrated NGSS middle-school sequence across physical, life, Earth/space, and engineering strands.",
		"Add data interpretation, graphing, modeling, and CER writing to every unit.",
		"Keep labs remote-first and simulation/data/media based."
	],
	topics: [
		"Matter, forces, energy, waves, cells, body systems, ecosystems, heredity, evolution, Earth systems, weather/climate, astronomy, human impact, and engineering design.",
		"Crosscutting concepts: systems, scale, cause/effect, energy/matter, structure/function, and stability/change."
	],
	moduleAdditions: [
		"Scientific modeling and CER.",
		"Matter and interactions.",
		"Forces, motion, and energy.",
		"Waves and information.",
		"Cells to ecosystems.",
		"Earth systems and climate data.",
		"Space systems.",
		"Engineering design challenge."
	],
	projectTypes: [
		"Simulation lab with graph and CER response.",
		"Ecosystem food-web model.",
		"Climate or weather data analysis.",
		"Moon phases or seasons model.",
		"Engineering tradeoff design using provided constraints."
	],
	assessments: [
		"Read graphs.",
		"Critique a model by naming what it shows and hides.",
		"Use a CER rubric.",
		"Check vocabulary in context.",
		"Explain a unit phenomenon."
	],
	materials: [
		"NGSS middle-school strand map.",
		"Simulation and public-data catalog.",
		"CER and model-critique rubrics."
	],
	safety: "No beakers, kits, or required household experiments. Use simulations, data, diagrams, and provided media."
};

const physicsProfile: ResearchExpansionProfile = {
	family: "Physics",
	priority: "urgent",
	sources: ["NGSS Appendices", "PhET"],
	gaps: [
		"Align Intro Physics and Physics Level 2 into a conceptual-to-quantitative progression.",
		"Use simulations and provided datasets instead of required physical measurements.",
		"Add graph interpretation, units, vectors, and algebra scaffolding."
	],
	topics: [
		"Kinematics, forces, energy, momentum, circular motion, waves, electricity, circuits, magnetism intro, optics, and modern physics intro.",
		"Physics Level 2 vectors, quantitative modeling, uncertainty, and multi-step reasoning."
	],
	moduleAdditions: [
		"Measurement, units, graphing, and models.",
		"Motion and forces.",
		"Energy and momentum.",
		"Waves and sound.",
		"Electricity and circuits.",
		"Fields and forces.",
		"Quantitative physics studio with simulation data."
	],
	projectTypes: [
		"Motion graph analysis from provided data.",
		"Free-body diagram portfolio.",
		"Energy skate park simulation report.",
		"Circuit simulation challenge.",
		"Wave interference simulation.",
		"Safety-feature design using energy and momentum."
	],
	assessments: [
		"Quiz units and proportional reasoning.",
		"Check free-body diagrams.",
		"Interpret graph slope and area.",
		"Write CER explanations from simulation evidence.",
		"Solve multi-step problems with written reasoning."
	],
	materials: [
		"PhET physics simulations.",
		"Provided motion and circuit datasets.",
		"Graphing and free-body diagram templates."
	],
	safety: "Use simulations and provided data. Do not require home measurements, electrical components, or physical lab equipment."
};

const swiftProfile: ResearchExpansionProfile = {
	family: "Swift",
	priority: "soon",
	sources: ["Apple App Dev Training"],
	gaps: [
		"Pin current Xcode, Swift, and SwiftUI assumptions.",
		"Decide whether the course requires Apple Developer account features or remains simulator/local only.",
		"Expand app architecture beyond isolated screens."
	],
	topics: [
		"Swift fundamentals, optionals, structs/classes, protocols, SwiftUI state, navigation, lists, forms, persistence, async networking, accessibility, lifecycle, previews, and testing."
	],
	moduleAdditions: [
		"Swift language foundations.",
		"SwiftUI layout and state.",
		"Navigation and data flow.",
		"Persistence and local data.",
		"Networking and async tasks.",
		"Accessibility and polish.",
		"Capstone app architecture."
	],
	projectTypes: [
		"Habit tracker.",
		"Flashcard app.",
		"Weather or API reader with mock fallback.",
		"Notes app with persistence.",
		"Multi-screen personal dashboard."
	],
	assessments: [
		"Explain State, Binding, and model data flow.",
		"Run UI behavior checks.",
		"Complete accessibility checklist.",
		"Demo in simulator with code review."
	],
	materials: [
		"Xcode and simulator setup guide.",
		"SwiftUI project template.",
		"Mock data and accessibility checklist."
	]
};

const unityProfile: ResearchExpansionProfile = {
	family: "Unity",
	priority: "urgent",
	sources: ["Unity Learn", "Unity Manual"],
	guideReadings: {
		"Unity Game Development Reference Guide":
			"**Editor and documentation:** The project uses Unity 6.3 LTS. Read the exact editor version from `ProjectSettings/ProjectVersion.txt` and match it in Unity Hub. Use the [Unity Manual](https://docs.unity3d.com/Manual/) for editor behavior and [Unity Learn](https://learn.unity.com/) for optional background practice.\n\n**Worked lookup:** In the Coin Collection Loop, a trigger detects an overlap without blocking movement. When a pickup fails, check the Collider's Is Trigger setting, the colliding objects' Rigidbody and layer settings, and the callback used by the script. Change one setting at a time and record whether the pickup increments the score once.",
		"Unity Game Development Core Skills":
			"1. Create and save the smoke-test scene, then reopen it from the project folder.\n2. Attach a movement script and tune a serialized field in the Inspector. In the Movement Test Room, verify that the camera follows without changing the player's movement rules.\n3. Collect a coin and touch a hazard. Trace each collision through the script that owns score, health, or reset.\n4. Start, pause, resume, finish, and restart from the UI. Verify one run of each path before adding audio, animation, or more levels.",
		"Unity Game Development Next Topics":
			"**After the capstone:** Choose one extension based on a playtest result. Add a second level if the transition and restart rules are stable. Add a new enemy or hazard if the current feedback makes the existing game rules clear.\n\n**Regression check:** Replay the original start, win, failure, and restart paths before and after the extension. Record the starting scene, inputs, and observed result for each path.",
		"Unity Game Development Boundaries":
			"The core course covers a single-player desktop game with C# scripts, editor-authored scenes, prefabs, UI, and an exported build. The capstone can be a single level with a complete start, play, finish, and restart loop.\n\nOnline multiplayer, mobile packaging, and custom rendering are follow-up topics. An optional polish pass can improve input feedback, audio, animation, or readability while preserving the original game rules.",
		"Unity Game Development Follow-Up Path":
			"Start with the smoke-test scene and Component Gallery. Build the Movement Test Room before the Coin Collection Loop so input and player movement already work when collision is added. Connect scoring and restart in the Start Menu and HUD work before adding prefab spawning and feedback.\n\nUse the Vertical Slice to connect one complete player route. Then run the Test and Build Gate and record the finishing state in the Capstone Milestone Plan.",
		"Unity Game Development Resource Map":
			"- **Starter and review projects:** Open UGD8's Starter Repo Specification. Its starter is the working copy for scene setup and implementation. The separate review project supports comparison.\n- **Practice:** Use the [Unity practice pack](/course-assets/unity/unity-game-development-practice-pack.md) for the setup, movement, collision, UI, prefab, playtest, and build cases.\n- **Verification:** Use the [Unity verification guide](/course-assets/unity/unity-game-development-verification-guide.md) to compare an observed result with the expected behavior. Keep the scene, input sequence, and result alongside the saved project.",
		"Unity Game Development Module Alignment Guide":
			"**Worked checkpoint:** In the Pause and Restart Flow project, start from the menu, enter play, collect a coin, then pause. While paused, verify that the player position and score stay fixed. Resume and finish the round. Restart and check that the player position, score, timer, and visible menu match the initial state.\n\nThe project is ready for review when the same input sequence produces the expected outcome in Play Mode and in the desktop build. Record where a failed observation first differs from the expected state.",
		"Unity Game Development Reference Map":
			"**Reopen a checkpoint:** Use the editor version in `ProjectSettings/ProjectVersion.txt`, retain `Packages/manifest.json` and `Packages/packages-lock.json`, then open the saved scene listed in the checkpoint notes. Check its named prefabs and Inspector references before entering Play Mode.\n\n**Review a build:** Record the Build Profile, target platform, scene list, and game version. Launch the resulting desktop build and replay one win and one failure, then restart from each. Use the saved scene and input sequence to compare the starter, completed work, and review example."
	},
	gaps: [
		"Rebuild around a current Unity workflow and clear beginner game-development progression.",
		"Add enough modules and projects for a complete course rather than a short sampler.",
		"Specify asset pipeline, licensing, editor setup, and C# scripting expectations."
	],
	topics: [
		"Scenes, GameObjects, components, prefabs, input, physics, collision, UI, audio, animation, cameras, tilemaps, level design, build settings, debugging, and playtesting.",
		"C# basics as used in Unity."
	],
	moduleAdditions: [
		"Unity editor and scene basics.",
		"C# scripts and components.",
		"Input, movement, and camera.",
		"Physics and collision.",
		"UI, score, health, and game state.",
		"Prefabs, spawning, and level design.",
		"Audio, animation, and polish.",
		"Capstone production cycle."
	],
	projectTypes: [
		"Roll-a-ball style collection game.",
		"2D platformer prototype.",
		"Top-down survival or arena prototype.",
		"Puzzle room with triggers.",
		"Menu-driven arcade game.",
		"Capstone with design doc, playtest, and revision."
	],
	assessments: [
		"Explain scene hierarchy.",
		"Check component and prefab usage.",
		"Maintain a playtest bug log.",
		"Use a build rubric for controls, goals, feedback, state, polish, and code organization."
	],
	materials: [
		"Unity version and template decision.",
		"Starter scenes and licensed assets.",
		"Playtest and build rubric."
	]
};

const linuxProfile: ResearchExpansionProfile = {
	family: "Linux",
	priority: "soon",
	sources: ["systemd Documentation"],
	guideReadings: {
		"Linux Systems Boundaries":
			"Linux Systems teaches administration in an owned guest. Use Ubuntu Server in a VM for the primary labs. Use WSL2 for labs whose Linux and service requirements the instance meets, and Debian for the comparison work. Confirm the active service manager before relying on a systemd lab.\n\nThe sequence moves from files, permissions and processes to package updates, logs, service recovery and backups. Record the environment and verify recovery in the same guest. C Systems Engineering covers writing and verifying native C programs. Linux Systems focuses on operating the environment in which those programs run."
	},
	gaps: [
		"Define target environment: VM, container, WSL, remote VPS, or local terminal compatibility.",
		"Add system-administration outcomes, not just command lists.",
		"Include safety around permissions, destructive commands, and network-exposed services."
	],
	topics: [
		"Filesystem hierarchy, permissions, shell scripting, processes, packages, logs, systemd services, users/groups, SSH, cron/timers, networking tools, storage, backups, and web service deployment."
	],
	moduleAdditions: [
		"Terminal and filesystem fundamentals.",
		"Permissions, users, and processes.",
		"Shell scripting and automation.",
		"Package management and services.",
		"Logs, monitoring, and troubleshooting.",
		"SSH and remote administration.",
		"Backups and recovery."
	],
	projectTypes: [
		"Personal shell toolkit.",
		"Log parser or report script.",
		"systemd service for a toy app.",
		"Secure SSH setup in a lab VM.",
		"Backup-and-restore simulation."
	],
	assessments: [
		"Explain command effect before running it.",
		"Troubleshoot a broken service.",
		"Complete permissions quiz.",
		"Review scripts for safety and idempotence."
	],
	materials: [
		"Lab VM or container setup guide.",
		"Safe command checklist.",
		"Broken-service troubleshooting fixtures."
	],
	safety: "Do not run destructive commands against the real host machine. Use lab directories, VMs, containers, or read-only examples."
};

const networkingProfile: ResearchExpansionProfile = {
	family: "Networking",
	priority: "soon",
	sources: ["RFC 9110 HTTP Semantics", "RFC 8446 TLS 1.3"],
	gaps: [
		"Build a practical network systems path covering concepts, diagnostics, and safe labs.",
		"Include IPv6, DNS, HTTP/TLS, routing basics, and packet inspection.",
		"Avoid requiring changes to a home network."
	],
	topics: [
		"OSI/TCP-IP models, IP addressing, subnetting, DNS, DHCP, routing, NAT, TCP/UDP, HTTP, TLS, packet capture, firewalls, latency, bandwidth, and troubleshooting."
	],
	moduleAdditions: [
		"Packets, addresses, and ports.",
		"DNS and name resolution.",
		"HTTP and client/server basics.",
		"TLS and secure transport.",
		"Routing, NAT, and firewalls.",
		"Packet capture and troubleshooting."
	],
	projectTypes: [
		"DNS lookup explorer.",
		"HTTP request inspector.",
		"Local client/server toy protocol.",
		"Packet capture lab using safe local traffic.",
		"Network troubleshooting case study."
	],
	assessments: [
		"Read a packet capture and identify layers.",
		"Explain DNS resolution path.",
		"Complete subnetting or addressing checks.",
		"Answer HTTP status and header questions.",
		"Build a troubleshooting flowchart."
	],
	materials: [
		"Local-only capture fixtures.",
		"HTTP and DNS command examples.",
		"Troubleshooting case studies."
	],
	safety: "Use local traffic, owned domains, or provided captures. Do not require router changes, port scans of third-party hosts, or home-network reconfiguration."
};

const securityProfile: ResearchExpansionProfile = {
	family: "Security",
	priority: "soon",
	sources: ["OWASP Web Security Testing Guide", "NIST AI RMF"],
	gaps: [
		"Define strict ethical and legal boundaries across network, low-level, and systems security.",
		"Defense, detection, secure design, and remediation stay central.",
		"Use toy applications and local labs only."
	],
	topics: [
		"Threat modeling, authentication, authorization, sessions, input validation, logging, incident response basics, vulnerability classes, secure coding, secrets management, dependency risk, and responsible disclosure.",
		"Low-level sanitizers, memory-safety concepts, mitigation awareness, and patch-first exercises."
	],
	moduleAdditions: [
		"Security mindset and lab rules.",
		"Threat modeling and risk.",
		"Web/API security basics.",
		"Defensive logging and monitoring.",
		"Secure coding and validation.",
		"Memory safety and safe parsing.",
		"Vulnerability remediation capstone."
	],
	projectTypes: [
		"Threat model for a toy app.",
		"Harden a vulnerable login flow.",
		"Fix injection or XSS-style bugs in a local toy app.",
		"Add secure logging and rate limiting.",
		"Patch memory-safety bugs found by sanitizer or fuzzer in toy code."
	],
	assessments: [
		"Write a threat model.",
		"Produce before/after vulnerability report.",
		"Review patches with test cases.",
		"Explain authorization, scope, impact, and disclosure."
	],
	materials: [
		"Local toy apps and intentionally vulnerable fixtures.",
		"Threat-model worksheet.",
		"Remediation report template."
	],
	safety: "All exercises must run against owned local fixtures or intentionally vulnerable examples. Finish with remediation, detection, or hardening."
};

const rustProfile: ResearchExpansionProfile = {
	family: "Rust",
	priority: "soon",
	sources: ["Rust Book"],
	gaps: [
		"Position Rust as a systems/security complement to C/C++, not just another syntax course.",
		"Expand ownership and borrowing with practical projects and explicit mental models.",
		"Keep unsafe Rust optional and carefully bounded."
	],
	topics: [
		"Ownership, borrowing, lifetimes intro, enums, pattern matching, traits, generics, error handling, iterators, modules/crates, testing, async intro, FFI boundaries, and safe parsing."
	],
	moduleAdditions: [
		"Ownership and borrowing through diagrams.",
		"Enums, pattern matching, and error handling.",
		"Traits and generic design.",
		"Cargo, crates, modules, and tests.",
		"Safe parsers and CLI tools.",
		"Concurrency or async intro.",
		"Unsafe boundaries as reading-only or tightly controlled advanced material."
	],
	projectTypes: [
		"CLI text utility.",
		"Config parser with robust errors.",
		"Log analyzer.",
		"Concurrent downloader simulation with mocks.",
		"Safe binary parser for a toy format."
	],
	assessments: [
		"Explain borrow-checker errors.",
		"Refactor clone-heavy code into borrowed code.",
		"Write parser tests.",
		"Explain when Result, Option, enum, trait, and struct are appropriate."
	],
	materials: [
		"Cargo project template.",
		"Borrowing diagram worksheets.",
		"Parser fixtures and expected error cases."
	],
	safety: "Unsafe and FFI content is optional, reading-heavy, and constrained to toy examples with explicit trusted boundaries."
};

const javaScriptProfile: ResearchExpansionProfile = {
	family: "JavaScript",
	priority: "later",
	sources: ["MDN JavaScript Guide"],
	gaps: [
		"Align JavaScript Levels 1-2 with modern browser JavaScript and the Web Development Foundations path.",
		"Avoid duplicating backend/database content unless clearly scoped.",
		"Add browser debugging and asynchronous programming earlier."
	],
	topics: [
		"DOM, events, modules, fetch, promises, async/await, arrays, objects, localStorage, canvas, accessibility basics, browser devtools, and security basics.",
		"Modern syntax: let/const, arrows, template literals, destructuring, and classes where useful."
	],
	moduleAdditions: [
		"Browser execution model and devtools.",
		"DOM and event-driven pages.",
		"Data from APIs and async code.",
		"Canvas and game loop.",
		"Local storage and state.",
		"Small app architecture."
	],
	projectTypes: [
		"Interactive quiz app.",
		"API-backed dashboard with mock fallback.",
		"Canvas arcade mini-game.",
		"To-do app with localStorage.",
		"Accessibility fix-it project."
	],
	assessments: [
		"Explain event flow.",
		"Debug DOM selector and event bugs.",
		"Trace async code.",
		"Check functionality, accessibility, responsiveness, and console errors."
	],
	materials: [
		"Browser devtools checklist.",
		"Mock API fixtures.",
		"Accessibility and responsive-design rubric."
	]
};

const webProfile: ResearchExpansionProfile = {
	family: "Web Development",
	priority: "soon",
	sources: ["MDN JavaScript Guide", "OWASP Web Security Testing Guide"],
	gaps: [
		"Build a full-stack path connecting HTML/CSS/JS, backend APIs, databases, auth basics, deployment, and security.",
		"Define relationship to JavaScript courses.",
		"Add accessibility, performance, and security from the beginning."
	],
	topics: [
		"Semantic HTML, CSS layout, responsive design, forms, fetch/API integration, routes, databases, auth/session concepts, validation, deployment, environment variables, observability, accessibility, performance, and secure coding."
	],
	moduleAdditions: [
		"Semantic HTML and accessible UI.",
		"CSS layout and responsive design.",
		"Client-side JS and API calls.",
		"Backend routes and validation.",
		"Databases and persistence.",
		"Auth/session basics.",
		"Deployment and operational checks.",
		"Web security fundamentals."
	],
	projectTypes: [
		"Personal site with accessibility checklist.",
		"Form-backed contact or survey app.",
		"CRUD app with database.",
		"Authenticated course dashboard.",
		"Deployed full-stack capstone with README and test plan."
	],
	assessments: [
		"Run accessibility and performance checks.",
		"Write API contract tests.",
		"Complete forms, auth, and secrets security checklist.",
		"Verify deployment from a fresh browser session.",
		"Review separation of concerns."
	],
	materials: [
		"Project templates for static, API, and full-stack apps.",
		"Accessibility and security rubrics.",
		"Deployment verification checklist."
	]
};

const machineLearningProfile: ResearchExpansionProfile = {
	family: "Machine Learning",
	priority: "soon",
	sources: [
		"scikit-learn Model Evaluation",
		"NIST AI RMF",
		"pandas Documentation"
	],
	gaps: [
		"Separate ML from AI and Data Science while requiring data literacy before model training.",
		"Make responsible ML, evaluation, leakage, validation, and limitations core topics.",
		"Choose a current toolchain and stable datasets."
	],
	topics: [
		"Train/test split, cross-validation, classification, regression, metrics, overfitting, underfitting, feature engineering, pipelines, baselines, confusion matrices, ROC/PR tradeoffs, unsupervised learning, model cards, and bias/fairness basics.",
		"Deep learning remains optional or later unless the course explicitly targets it."
	],
	moduleAdditions: [
		"ML workflow and problem framing.",
		"Data prep and leakage prevention.",
		"Classification and regression.",
		"Model evaluation and metrics.",
		"Baselines and validation.",
		"Unsupervised learning.",
		"Responsible ML and model communication.",
		"Capstone model report."
	],
	projectTypes: [
		"Classification with confusion-matrix analysis.",
		"Regression with residual/error analysis.",
		"Clustering exploration with limitations.",
		"Compare baseline vs trained model.",
		"Model card for a self-built classifier.",
		"Reproducible notebook capstone."
	],
	assessments: [
		"Identify target, features, leakage risk, and evaluation metric.",
		"Interpret metrics.",
		"Run reproducibility checks.",
		"Write limitation and ethics reflections.",
		"Use NIST AI RMF language for risk."
	],
	materials: [
		"Stable dataset catalog.",
		"Notebook and pipeline template.",
		"Model card and evaluation rubric."
	]
};

export const researchBackedExpansionProfiles: Record<
	string,
	ResearchExpansionProfile
> = {
	"ai-level-1": aiProfile,
	"algebra-1a": algebraProfile("Algebra 1A", [
		"Linear equations, slope, inequalities, systems, and linear modeling."
	]),
	"algebra-1b": algebraProfile("Algebra 1B", [
		"Polynomials, quadratics, functions, variation, and data modeling."
	]),
	"algebra-2a": algebraProfile("Algebra 2A", [
		"Complex numbers, quadratics, polynomial division, rational functions, radical functions, and piecewise functions."
	]),
	"algebra-2b": algebraProfile("Algebra 2B", [
		"Logarithms, sequences, matrices, probability, statistics, and trigonometric foundations."
	]),
	"ap-computer-science-a": apCsaProfile,
	assembly: assemblyProfile,
	"c-level-1": {
		...cppProfile,
		guideReadings: cppCourseGuideReadings["c-level-1"]
	},
	"c-systems-engineering": cSystemsProfile,
	"cpp-level-2": {
		...cppProfile,
		guideReadings: cppCourseGuideReadings["cpp-level-2"]
	},
	"cpp-level-3": {
		...cppProfile,
		guideReadings: cppCourseGuideReadings["cpp-level-3"]
	},
	"data-science-in-python": dataScienceProfile,
	"data-structures-and-algorithms-in-cpp": dsaProfile,
	"design-patterns-in-cpp": cppDesignPatternsProfile,
	"design-patterns-in-java": designPatternsProfile,
	"design-patterns-in-java-part-2": designPatternsProfile,
	"elementary-science": elementaryScienceProfile,
	"intro-to-chemistry": chemistryProfile,
	"intro-to-physics": physicsProfile,
	"intro-to-swift-app-development": swiftProfile,
	"java-level-1": {
		...javaProfile,
		gaps: [
			"Trace a robot command, then trace an input, branch and loop in a Java console program.",
			"Write and test a method before using it in a list or grid."
		],
		topics: [
			"Arrays, ArrayLists, two-dimensional grids and the single-player Battleship capstone.",
			"Optional graphics apply coordinates, loops and methods."
		],
		assessments: [
			"Predict a normal output and a boundary result before running the program.",
			"Demonstrate a fresh board, a hit, a miss, a duplicate shot and the winning hit."
		],
		materials: [
			"JDK 21 and a Main.java starter.",
			"The two check-ins, fixed Battleship fixture and optional drawing projects."
		],
		projectBriefs: {
			"CLI library or inventory manager.":
				"Start with two copies of Atlas and one of Maps. Implement checkout and return by title. Check out Atlas three times: the first two succeed and the third leaves its stock at zero. Return one copy and list both titles with their quantities.\n\n**Checkpoints:** Display Atlas as 1 and Maps as 1 at the end. Check out an unknown title and verify both quantities stay the same. Use a separate inventory method so the console driver does not directly edit the stock.",
			"Record-backed CSV or JSON data loader.":
				"Use CSV rows Atlas,2 and Maps,3. Parse each into a record with a title and a nonnegative whole quantity. Report five total copies. Add Pens,nope and check that the two valid rows still total five and the rejected row is identified.\n\n**Checkpoints:** Treat this fixture as unquoted two-column CSV. Try a negative quantity and a row with a missing title. Report both as rejected records and still total the two valid rows. Put parsing and reporting in different methods.",
			"Interface-driven simulator.":
				"Give two counters the same step() operation. Start both at zero. One adds one per step, the other adds two. Call each twice through the interface and compare the final readings 2 and 4.\n\n**Checkpoints:** Store both counters in one list typed to the interface. Step the list again and expect 3 and 6. Identify where a caller can step either counter without needing its concrete type.",
			"Abstract class hierarchy with tests.":
				"Give a base Shape an area method. Implement a rectangle and a square. Check that sides 3 by 4 give 12 and side 3 gives 9. Choose how to reject negative lengths and test that choice.\n\n**Checkpoints:** Place both shapes in an array typed to Shape and compute area through that type. Verify both expected areas. Call the constructor with a negative length and record the rejection message or exception type.",
			"Graphics app or non-graphics model-layer alternative.":
				"Represent three dots at (2,3), (5,1) and (0,4). Shift every dot two columns right. Draw the result or print its coordinates. Check (4,3), (7,1), (2,4) and explain why the rows stay fixed.\n\n**Checkpoints:** Verify the original coordinates before and after the move. Run the same fixture through a plain-text representation to check the model independently of the drawing. Compare all three column and row pairs.",
			"Multi-class capstone with persistence and tests.":
				"As optional practice after Simple Battleship, separate board state from the save file. On a fresh board record a miss at (0,0) and a hit at (2,3). Save, start a new instance and reload. Both shots appear with the same marks and count as duplicates on replay.\n\n**Checkpoints:** Compare a board before and after saving. On loading it, try a fresh shot in addition to the two duplicate shots and verify that only the fresh shot changes the board. Keep valid board data when a malformed save is rejected."
		}
	},
	"java-level-2": javaProfile,
	"java-level-3": javaProfile,
	"javascript-level-1-javascript-superstar": javaScriptProfile,
	"javascript-level-2-javascript-master": javaScriptProfile,
	"linux-systems": linuxProfile,
	"low-level-security": securityProfile,
	"low-level-security-part-2": securityProfile,
	"machine-learning": machineLearningProfile,
	"middle-school-integrated-science": middleScienceProfile,
	"network-security": securityProfile,
	"network-systems": networkingProfile,
	"physics-level-2": physicsProfile,
	pygames: pyGameProfile,
	"pygames-classroom": pyGameProfile,
	"python-level-1": pythonLevel1Profile,
	"python-level-1-classroom": {
		...pythonLevel1Profile,
		guideReadings: {
			"Python Level 1: Classroom Edition Boundaries":
				"The classroom course opens with nine shared Turtle projects. Run the prepared framework, complete one Normal task, and verify its visible result. Each Hard task extends the same project after the Normal behavior works. A showcase uses one working result and an explanation of the Python idea behind it.\n\nAfter the launch, the course follows the same foundational sequence and check-ins as the individual route. Choose the individual course for two shorter previews followed by more independently paced work. Python Level 2 follows either route and introduces larger console programs, dictionaries and sets, and file-backed work."
		}
	},
	"python-level-2": {
		...pythonLevel2Profile,
		guideReadings: pythonLevel2GuideReadings.individual,
		projectBriefs: pythonLevel2PracticeBriefs.individual
	},
	"python-level-2-classroom": {
		...pythonLevel2Profile,
		guideReadings: pythonLevel2GuideReadings.classroom,
		projectBriefs: pythonLevel2PracticeBriefs.classroom
	},
	"python-level-3": pythonLevel3Profile,
	"pythonic-design-patterns": designPatternsProfile,
	"rust-systems-security": rustProfile,
	"scratch-level-1": scratchProfile,
	"scratch-level-2": scratchProfile,
	"unity-game-development": unityProfile,
	"usaco-bronze": {
		...usacoProfile,
		projectBriefs: bronzePracticeProjectBriefs,
		guideReadings: bronzeCourseGuideReadings
	},
	"usaco-gold": usacoProfile,
	"usaco-silver": usacoProfile,
	"web-development-foundations": webProfile
};

const authoredLearnerExpansionCourseIds = new Set(["intro-to-chemistry"]);

export const researchBackedExpansionCourseIds = Object.keys(
	researchBackedExpansionProfiles
).filter(courseId => !authoredLearnerExpansionCourseIds.has(courseId));

export function applyResearchBackedExpansions(
	courseId: string,
	course: RawCourse
) {
	if (authoredLearnerExpansionCourseIds.has(courseId)) return;

	const profile = researchBackedExpansionProfiles[courseId];

	if (!profile) return;

	const label = courseExpansionLabel(course, profile);
	const alreadyExpanded = course.modules.some(
		module =>
			module.title === "Standards Map" ||
			module.title === "Course Roadmap" ||
			module.title === "Course Foundations" ||
			module.title === `${label}: Standards and Course Map` ||
			module.title.startsWith(
				`${profile.family}: Standards and Scope Expansion`
			)
	);

	if (alreadyExpanded) return;

	course.modules.push(
		...buildExpansionModules(
			profile,
			label,
			cppPracticeGuide(courseId, label)
		)
	);
}
