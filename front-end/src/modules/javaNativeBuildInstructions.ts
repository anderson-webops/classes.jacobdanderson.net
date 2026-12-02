import {
	javaPracticeSource,
	legacyJavaSource
} from "@/stores/courses/javaLevel1PracticeSources";
import { apComputerScienceANativeInstructions } from "./apComputerScienceAResources";
import {
	javaArchitectureCoreID,
	javaArchitectureReadingID
} from "./javaArchitectureResources";
import {
	javaBehavioralCoreID,
	javaBehavioralReadingID
} from "./javaBehavioralResources";
import {
	javaBoundaryCoreID,
	javaBoundaryReadingID
} from "./javaBoundaryResources";
import {
	javaCapstoneCoreID,
	javaCapstoneReadingID
} from "./javaCapstoneResources";
import {
	javaCollaborationCoreID,
	javaCollaborationReadingID
} from "./javaCollaborationResources";
import { javaComposingNativeInstructions } from "./javaComposingResources";
import {
	javaCreationalCoreID,
	javaCreationalReadingID
} from "./javaCreationalResources";
import {
	javaFoundationsCoreID,
	javaFoundationsReadingID
} from "./javaFoundationsResources";
import {
	javaJudgmentCoreID,
	javaJudgmentReadingID
} from "./javaJudgmentResources";
import {
	javaPatternsExtensionID,
	javaPatternsPricingID,
	javaPatternsReadingID
} from "./javaPatternsResources";
import { javaRecursionProjects } from "./javaRecursionResources";
import { javaRefactoringNativeInstructions } from "./javaRefactoringResources";
import { javaRefactoringUnitNativeInstructions } from "./javaRefactoringUnits";
import {
	javaBinarySearchProjects,
	javaBinaryTreeProjects,
	javaBubbleSortProjects,
	javaCheckIn1Projects,
	javaCheckIn2Projects,
	javaCheckIn3Projects,
	javaCheckIn4Projects,
	javaCollectionPipelinesProjects,
	javaConcurrencySimulationProjects,
	javaHashTableProjects,
	javaLevel3SearchProjects,
	javaLinkedListProjects,
	javaMergeSortingProjects,
	javaObjectWorkbooks,
	javaPackageReviewProjects,
	javaPriorityMapProjects,
	javaReferenceLibraryProjects,
	javaReviewProjects,
	javaSearchProjects,
	javaStreetSearcherProjects,
	javaSustainableProjects
} from "./javaSearchResources";
import {
	javaStructuralCoreID,
	javaStructuralReadingID
} from "./javaStructuralResources";
import { javaStudioNativeInstructions } from "./javaStudioResources";
import {
	bronzeRequiredAssignment,
	bronzeRequiredNativeInstructions
} from "./usacoBronzeRequiredPacks";
import {
	goldHistoricalAssignment,
	historicalNativeInstructions
} from "./usacoHistoricalPacks";
// These saved identities belong to the verified native Gold lessons.
// Other Java and Karel lessons retain their existing teaching previews.
import {
	goldImplementationLabForItem,
	implementationLabNativeInstructions
} from "./usacoImplementationLabs";
import {
	matrixDijkstraSavedItemId,
	milkVisitsSavedItemId,
	roadblockSavedItemId,
	shortcutSavedItemId,
	timeMooneySavedItemId
} from "./usacoProjectResources";
import {
	goldRequiredCoreAssignment,
	requiredCoreNativeInstructions
} from "./usacoRequiredCorePacks";
import {
	silverFoundationAssignment,
	silverFoundationNativeInstructions
} from "./usacoSilverFoundationPacks";
import {
	silverJavaAssignment,
	silverJavaNativeInstructions
} from "./usacoSilverJavaPacks";

import {
	goldSpanningIntervalPack,
	spanningIntervalNativeInstructions
} from "./usacoSpanningIntervalPacks";

const setupItems = new Set([
	"usaco-gold-usg0-setup-contest-contract-and-gold-mindset-curriculum-core-project-native-input-output-checkpoint",
	"usaco-gold-usg0-setup-contest-contract-and-gold-mindset-supplemental-native-input-output-retry"
]);
const dijkstraItems = new Set([
	"usaco-gold-unit-2-shortest-paths-dags-and-weighted-graphs-curriculum-core-project-shortest-paths-and-weighted-graphs",
	"usaco-gold-unit-2-shortest-paths-dags-and-weighted-graphs-supplemental-problem-dijkstra-s-algorithm"
]);
const mstItems = new Set([
	"usaco-gold-unit-3-msts-dsu-and-connectivity-proofs-curriculum-core-project-msts-dsu-and-connectivity-optimization",
	"usaco-gold-unit-3-msts-dsu-and-connectivity-proofs-supplemental-problem-mst"
]);
const mootubeItems = new Set([
	"usaco-gold-usg0-setup-contest-contract-and-gold-mindset-curriculum-core-project-setup-and-gold-mindset",
	"usaco-gold-usg0-setup-contest-contract-and-gold-mindset-supplemental-gold-log-setup-and-gold-mindset"
]);
const orderingItems = new Map([
	[
		"usaco-gold-usg0-setup-contest-contract-and-gold-mindset-supplemental-why-did-the-cow-cross-the-road-iii",
		{
			title: "CircleCross",
			input: "circlecross.in",
			output: "circlecross.out",
			tasks: "five interval and Fenwick tasks",
			diagnostic: false
		}
	],
	[
		"usaco-gold-usg0-setup-contest-contract-and-gold-mindset-supplemental-snow-boots",
		{
			title: "Snow Boots",
			input: "snowboots.in",
			output: "snowboots.out",
			tasks: "six sorting, neighbor-link and maximum-gap tasks",
			diagnostic: true
		}
	]
]);
const fenwickPracticeItems = new Map([
	[
		"usaco-gold-unit-4-fenwick-and-segment-trees-ordering-and-range-structure-supplemental-problem-balanced-photo",
		{
			title: "Balanced Photo",
			input: "bphoto.in",
			output: "bphoto.out",
			meaning:
				"Count a cow only when the larger taller-side count is strictly greater than twice the smaller count. Query before marking its position; heights are distinct."
		}
	],
	[
		"usaco-gold-optional-gold-problem-bank-supplemental-problem-sleepy-cow-sorting",
		{
			title: "Sleepy Cow Sorting",
			input: "sleepy.in",
			output: "sleepy.out",
			meaning:
				"Only the first cow moves. Write the minimum count and any optimal legal move sequence; simulate every move and check the sorted final row. A sorted row needs zero moves."
		}
	],
	[
		"usaco-gold-unit-4-fenwick-and-segment-trees-ordering-and-range-structure-supplemental-problem-out-of-sorts",
		{
			title: "Out of Sorts, Gold bidirectional sweeps",
			input: "sort.in",
			output: "sort.out",
			meaning:
				"Each Gold iteration makes a forward sweep, a backward sweep, then the adjacency check. Count stable-order cut deficits with a minimum of one iteration; duplicates are allowed."
		}
	]
]);
const fenwickItems = new Set([
	"usaco-gold-unit-4-fenwick-and-segment-trees-ordering-and-range-structure-curriculum-core-project-fenwick-trees-ordering-and-range-structure",
	"usaco-gold-unit-4-fenwick-and-segment-trees-ordering-and-range-structure-supplemental-problem-binary-indexed-tree-fenwick-tree"
]);
const knapsackItem =
	"usaco-gold-unit-1-dynamic-programming-knapsack-and-state-design-supplemental-problem-0-1-knapsack";
const fruitFeastItem =
	"usaco-gold-unit-1-dynamic-programming-knapsack-and-state-design-supplemental-problem-fruit-feast";

const javaSearchExtensionInstructions: Partial<Record<string, string>> = {
	[javaSearchProjects[0].id]:
		"For the all-matches extension, run java Main all and java ContractTests all.",
	[javaBinarySearchProjects[0].id]:
		"For the midpoint-count extension, run java Main count and java ContractTests count.",
	[javaCheckIn1Projects[0].id]:
		"For the Pascal cache extension, run java Main memo and java ContractTests memo. Use java Main trace to check the workbook's recursive call order.",
	[javaMergeSortingProjects[0].id]:
		"For the stable merge extension, run java Main stable and java ContractTests stable.",
	[javaBubbleSortProjects[0].id]:
		"For the last-exchange extension, run java Main last and java ContractTests last.",
	[javaBubbleSortProjects[1].id]:
		"Keep the imported words.txt beside Main.java. The console reads it as UTF-8.",
	[javaCheckIn2Projects[0].id]:
		"For the equal-run extension, run java Main range and java ContractTests range. The optional archive trace uses java Main bubble and java ContractTests bubble.",
	[javaCheckIn2Projects[1].id]:
		"Compile all Java classes in the benchmark folder. Preserve the provided sibling source files.",
	[javaSustainableProjects[0].id]:
		"Keep Bakery.java in the same folder. Run java Main input for standard input or java ContractTests batches for the optional task.",
	[javaSustainableProjects[2].id]:
		"Keep sample.txt in the same folder. Try java Main 5 2 sample.txt to check the numeric and file arguments.",
	[javaLinkedListProjects[0].id]:
		"For the first-match extension, run java Main find and java ContractTests find.",
	[javaPriorityMapProjects[0].id]:
		"For the cutoff extension, run java Main cutoff and java ContractTests cutoff.",
	[javaCheckIn3Projects[0].id]:
		"For the grouped-count extension, run java Main groups and java ContractTests groups.",
	[javaReviewProjects[0].id]:
		"Enter the four lines from README.md. For the optional headline, run java ContractTests headline and java Main headline.",
	[javaReviewProjects[1].id]:
		"Enter a name on the first line and a favorite activity on the second line.",
	[javaReviewProjects[8].id]:
		"For the optional attendance challenge, run java ContractTests attendance and java Main attendance.",
	[javaCollectionPipelinesProjects[3].id]:
		"Keep events.txt next to Main.java. The tests verify both loop and stream counts using the bundled data.",
	[javaCollectionPipelinesProjects[4].id]:
		"Keep records.csv next to Main.java. The importer reports rejected rows and leaves its initial records intact.",
	[javaCollectionPipelinesProjects[5].id]:
		"Run java Main before editing the starter so its report can be compared with the refactored output.",
	[javaCheckIn4Projects[0].id]:
		"For the shortest-hops extension, run java Main hops and java ContractTests hops.",
	[javaBinaryTreeProjects[0].id]:
		"For the ceiling-search extension, run java Main ceiling and java ContractTests ceiling.",
	[javaHashTableProjects[0].id]:
		"For the tombstone compaction extension, run java Main compact and java ContractTests compact.",
	[javaHashTableProjects[1].id]:
		"Keep corpus.txt beside the Java files. Run java Main corpus.txt JAVA tools to choose the local corpus and search terms."
};

const javaAlgorithmsWithAdditionalClasses = new Set<string>([
	javaCollectionPipelinesProjects[0].id,
	javaReferenceLibraryProjects[2].id,
	javaCheckIn2Projects[1].id,
	javaSustainableProjects[0].id,
	javaLinkedListProjects[0].id,
	javaLinkedListProjects[1].id,
	javaHashTableProjects[0].id,
	javaHashTableProjects[1].id
]);

export function javaNativeBuildInstructions(
	courseProjectKey?: string,
	starterUrl?: string
): string[] | null {
	if (courseProjectKey?.startsWith("java-level-1:") && starterUrl) {
		const pack = starterUrl.startsWith(`${javaPracticeSource}/`)
			? starterUrl.slice(javaPracticeSource.length + 1).split("/")[0]
			: starterUrl.startsWith(`${legacyJavaSource}/`)
				? starterUrl.slice(legacyJavaSource.length + 1)
				: undefined;
		if (pack && /^JS[2346]_/.test(pack)) {
			return [
				"Export the project and extract its folder.",
				"Run javac --release 21 Main.java and then java Main.",
				"Open drawing.png in the extracted folder."
			];
		}
		if (
			pack &&
			[
				"JS9-Simple-Battleship",
				"JS9-Advanced-Battleship",
				"JS1-Mad-Libs",
				"JS7-String-to-Array",
				"JS5-Random-Number-Guesser",
				"JS5-Letter-Guesser"
			].includes(pack)
		) {
			const seeded =
				pack === "JS5-Letter-Guesser" ||
				pack === "JS5-Random-Number-Guesser";
			return [
				"Export the project and extract its folder.",
				"Run javac --release 21 Main.java and then java Main.",
				...(seeded
					? ["For a repeatable target, run java Main 12345."]
					: [])
			];
		}
	}
	const apInstructions =
		apComputerScienceANativeInstructions(courseProjectKey);
	if (apInstructions) return apInstructions;
	const unitInstructions =
		javaRefactoringUnitNativeInstructions(courseProjectKey);
	if (unitInstructions) return unitInstructions;
	const composingInstructions =
		javaComposingNativeInstructions(courseProjectKey);
	if (composingInstructions) return composingInstructions;
	const refactoringInstructions =
		javaRefactoringNativeInstructions(courseProjectKey);
	if (refactoringInstructions) return refactoringInstructions;
	const studioInstructions = javaStudioNativeInstructions(courseProjectKey);
	if (studioInstructions) return studioInstructions;
	const parts = (courseProjectKey ?? "").split(":");
	const [course, item, role, extra] = parts;
	const objectWorkbook =
		course === "java-level-2"
			? javaObjectWorkbooks.find(project => project.id === item)
			: undefined;
	if (
		objectWorkbook &&
		["starter", "reference"].includes(role ?? "") &&
		parts.length === 4 &&
		extra === "native-java-objects"
	) {
		if (
			objectWorkbook.pack === "JM4-Project-3-Vehicle-Inheritance" ||
			objectWorkbook.pack === "JM5-PROJECT-2-DealershipDatabase"
		) {
			return [
				"Java 21 packaged vehicle workbook",
				"Save and extract the ZIP with both src folders and sources.txt intact.",
				"javac --release 21 -Xlint:all -Werror -d out @sources.txt",
				"java -cp out vehicles.Main",
				"java -cp out vehicles.ContractTests",
				"Follow README.md for the expected output and project checks."
			];
		}
		return [
			"Java 21 object workbook",
			"Save and download the ZIP. Extract it and open a terminal in the extracted folder.",
			"javac --release 21 -Xlint:all -Werror *.java",
			"java Main",
			"java ContractTests",
			...(objectWorkbook.pack === "JM2-Supplemental-Project-2-Boba"
				? [
						"In the terminal, enter a flavor, Y or N for iced, and a topping on separate lines. A blank topping line means none."
					]
				: []),
			...(objectWorkbook.pack ===
			"JM6-Supplemental-Project-1-Barnyard-Orchestra"
				? [
						"In the terminal, enter cow 0, pig 0, and frog 0 on separate lines."
					]
				: []),
			...(objectWorkbook.pack === "Maze-Runner-Part-2" ||
			objectWorkbook.pack === "Maze-Runner-Part-3"
				? [
						"Enter W, D, and D on separate lines for the practice board, or Q to quit."
					]
				: []),
			...(objectWorkbook.pack === "JM10-Tic-Tac-Toe-Console"
				? [
						"Enter one row and column from 1 to 3 per line. For the guided run, enter 1 1, 2 1, 1 2, 2 2, and 1 3 on separate lines."
					]
				: []),
			...(objectWorkbook.pack === "JM-Check-in-1"
				? [
						"For the optional batch challenge, run java ContractTests extension."
					]
				: []),
			"Follow README.md for the expected output. The starter compiles and its method checks pass after the missing behavior is implemented."
		];
	}
	if (
		course === "design-patterns-in-java" &&
		[javaCapstoneCoreID, javaCapstoneReadingID].includes(item ?? "") &&
		["starter", "reference"].includes(role ?? "") &&
		parts.length === 4 &&
		extra === "native-java-capstone"
	) {
		return [
			"Java 21 runnable dispatch capstone",
			"Export the complete role folder:13 starter files or 18 reference files,including DECISIONS.md and CHECKPOINTS.md.",
			"javac --release 21 -Xlint:all -Werror -d classes @sources.txt",
			"java -cp classes ContractTests base",
			"java -cp classes ContractTests core",
			"java -cp classes Main base",
			"java -cp classes Main",
			"Baseline reports 2433 passed; core reports 4854 passed. Both Main modes print EMAIL: Hi, sent:a, 200, sent:b and [a, b] on separate lines.",
			"The starter already runs and passes core. Structural improvement needs source review and the decision record.",
			...(role === "reference"
				? [
						"java -cp classes ArchitectureTests",
						"The reference's injected-boundary harness reports 30 passed."
					]
				: []),
			"After optional batching:java -cp classes ContractTests",
			"The complete reference reports 4869 passed; core stays independent of the optional method.",
			"These programs read no standard input or network messages. Run displays native Java 21 commands."
		];
	}

	if (
		course === "design-patterns-in-java" &&
		item === javaJudgmentReadingID &&
		role === "starter" &&
		parts.length === 4 &&
		extra === "native-java-judgment"
	) {
		return [
			"Java 21 complete refactoring-judgment example",
			"Export its three files and compile in the worked example folder.",
			"javac --release 21 -Xlint:all -Werror Main.java ContractTests.java",
			"java ContractTests",
			"java Main",
			"The example reports Judgment worked contracts: 49 passed. Main prints NOTICE: HELLO three times, once per implementation.",
			"These programs read no standard input. Run displays native Java 21 commands."
		];
	}
	if (
		course === "design-patterns-in-java" &&
		[javaJudgmentReadingID, javaJudgmentCoreID].includes(item ?? "") &&
		["starter", "reference"].includes(role ?? "") &&
		parts.length === 4 &&
		extra === "native-java-judgment"
	) {
		return [
			"Java 21 behavior-preserving checkout workflow",
			"Export all nine files, including DECISIONS.md and the src/checkout package tree.",
			"javac --release 21 -Xlint:all -Werror -d classes @sources.txt",
			"java -cp classes ContractTests base",
			"java -cp classes Main base",
			"java -cp classes ContractTests core",
			"java -cp classes Main",
			"java -cp classes ContractTests",
			"Baseline reports 1221 passed before target work. Complete Checkout.quote/receipt; core reports 2435 passed. Main prints the two matching REGULAR|STANDARD|10|2000|0|2000 receipts and 2700.",
			"The final harness additionally checks optional Checkout.quoteWith and reports 2445 passed. Keep the decision record and structural comparison alongside passing behavior tests.",
			role === "starter"
				? "The untouched starter compiles and names the unfinished quote; baseline mode already runs."
				: "The reference completes core and optional behavior. Keep the learner attempt separate.",
			"These programs read no standard input. Run displays native Java 21 commands."
		];
	}

	if (
		course === "design-patterns-in-java" &&
		item === javaArchitectureReadingID &&
		role === "starter" &&
		parts.length === 4 &&
		extra === "native-java-architecture"
	) {
		return [
			"Java 21 complete architecture example",
			"Export its three files and compile in the worked example folder.",
			"javac --release 21 -Xlint:all -Werror Main.java ContractTests.java",
			"java ContractTests",
			"java Main",
			"The complete example reports Architecture worked contracts: 39 passed. Main prints 1:HI, [1=HI], 2:READY, [1=HI] and [1=HI, 2=READY] on separate lines.",
			"These programs read no standard input. Run displays native Java 21 commands."
		];
	}
	if (
		course === "design-patterns-in-java" &&
		[javaArchitectureReadingID, javaArchitectureCoreID].includes(
			item ?? ""
		) &&
		["starter", "reference"].includes(role ?? "") &&
		parts.length === 4 &&
		extra === "native-java-architecture"
	) {
		return [
			"Java 21 injected notebook architecture workflow",
			"Export all fifteen files, preserving sources.txt, src/notes and META-INF/services/notes.plugins.TextPlugin exactly.",
			"javac --release 21 -Xlint:all -Werror -d classes @sources.txt",
			"jar --create --file notebook.jar -C classes . -C . META-INF",
			"java -cp notebook.jar ContractTests core",
			"java -cp notebook.jar Main",
			"java -cp notebook.jar ContractTests",
			"Complete repository lookup/view/save, ServiceLoader discovery and pipeline application, service create/replace and presentation refresh. Core reports 102 passed; Main prints available plugin ids, committed notes and explicit view snapshots.",
			"The final harness additionally checks optional NoteService.copy and reports 112 passed. Core and Main remain usable before the optional extension.",
			role === "starter"
				? "The untouched starter compiles and names an unfinished method."
				: "The reference completes core and optional behavior. Keep the learner attempt and design evidence separate.",
			"These programs read no standard input. Run displays native Java 21 commands."
		];
	}

	if (
		course === "design-patterns-in-java" &&
		item === javaCollaborationReadingID &&
		role === "starter" &&
		parts.length === 4 &&
		extra === "native-java-collaboration"
	) {
		return [
			"Java 21 complete collaboration-pattern example",
			"Export its three files and compile in this worked example's own folder.",
			"javac --release 21 -Xlint:all -Werror Main.java ContractTests.java",
			"java ContractTests",
			"java Main",
			"The complete example reports Collaboration worked contracts: 50 passed. Main prints 0->2, true, false, 2->0, true, (2+3) and 5 on separate lines.",
			"These programs read no standard input. Run displays native Java 21 commands."
		];
	}
	if (
		course === "design-patterns-in-java" &&
		[javaCollaborationReadingID, javaCollaborationCoreID].includes(
			item ?? ""
		) &&
		["starter", "reference"].includes(role ?? "") &&
		parts.length === 4 &&
		extra === "native-java-collaboration"
	) {
		return [
			"Java 21 event, undo and visitor collaboration workflow",
			"Export all thirteen files. Keep sources.txt and the src/editor package tree together.",
			"javac --release 21 -Xlint:all -Werror -d classes @sources.txt",
			"java -cp classes ContractTests core",
			"java -cp classes Main",
			"java -cp classes ContractTests",
			"Complete snapshot restore, captured event dispatch, command execute/undo, validation, mediator replace/undo and group visiting. Core reports 130 passed. Main prints replacement/undo events, request results, Ready:0, the tree and 3.",
			"The final harness additionally checks optional EventBus.subscribeOnce and reports 142 passed. A completed core remains usable before the optional extension.",
			role === "starter"
				? "The untouched starter compiles and names an unfinished method."
				: "The reference completes core and optional behavior. Keep the learner attempt and design evidence separate.",
			"These programs read no standard input. Run displays native Java 21 commands."
		];
	}
	if (
		course === "design-patterns-in-java" &&
		item === javaBehavioralReadingID &&
		role === "starter" &&
		parts.length === 4 &&
		extra === "native-java-behavioral"
	) {
		return [
			"Java 21 complete behavioral-pattern example",
			"Export its three files and compile in this worked example's own folder.",
			"javac --release 21 -Xlint:all -Werror Main.java ContractTests.java",
			"java ContractTests",
			"java Main",
			"The complete example reports Behavioral worked contracts: 36 passed. Main prints LOCKED, READY, [-one|-two], a and b on separate lines.",
			"These programs read no standard input. Run displays native Java 21 commands."
		];
	}
	if (
		course === "design-patterns-in-java" &&
		[javaBehavioralReadingID, javaBehavioralCoreID].includes(item ?? "") &&
		["starter", "reference"].includes(role ?? "") &&
		parts.length === 4 &&
		extra === "native-java-behavioral"
	) {
		return [
			"Java 21 behavioral document workflow",
			"Export all eleven files. Keep sources.txt and the src/behavior package tree together.",
			"javac --release 21 -Xlint:all -Werror -d classes @sources.txt",
			"java -cp classes ContractTests core",
			"java -cp classes Main",
			"java -cp classes ContractTests",
			"Complete RuleContext.format, three private document transitions, ReportTemplate.render and ReviewQueue.iterator. Core reports 82 passed. Main prints the document phase, selected text, report and queue.",
			"The final harness additionally checks optional ReviewQueue.matching and reports 91 passed. A completed core remains usable before the optional extension.",
			role === "starter"
				? "The untouched starter compiles and names an unfinished method."
				: "The reference completes core and optional behavior. Keep the learner attempt and design evidence separate.",
			"These programs read no standard input. Run displays native Java 21 commands."
		];
	}
	if (
		course === "design-patterns-in-java" &&
		item === javaStructuralReadingID &&
		role === "starter" &&
		parts.length === 4 &&
		extra === "native-java-structural"
	) {
		return [
			"Java 21 complete structural-pattern example",
			"Export its three files and compile in this worked example's own folder.",
			"javac --release 21 -Xlint:all -Werror Main.java ContractTests.java",
			"java ContractTests",
			"java Main",
			"The complete example reports Structural worked contracts: 41 passed. Main prints [Ready,*WARNING: WAIT*,GO], ready@1, ready@2 and true on separate lines.",
			"These programs read no standard input. Run displays native Java 21 commands."
		];
	}
	if (
		course === "design-patterns-in-java" &&
		[javaStructuralReadingID, javaStructuralCoreID].includes(item ?? "") &&
		["starter", "reference"].includes(role ?? "") &&
		parts.length === 4 &&
		extra === "native-java-structural"
	) {
		return [
			"Java 21 structural scene workflow",
			"Export all fourteen files. Keep sources.txt and the src/scene package tree together.",
			"javac --release 21 -Xlint:all -Werror -d classes @sources.txt",
			"java -cp classes ContractTests core",
			"java -cp classes Main",
			"java -cp classes ContractTests",
			"Complete Circle.render, Group.render, Frame.render, LazyGraphic.render and GlyphPool.get first. Core reports 621 passed. Main prints the scene, two A:INK placements and true.",
			"The final harness additionally checks optional Placement.shift and reports 628 passed. A completed core remains usable before the optional extension.",
			role === "starter"
				? "The untouched starter compiles and names an unfinished method."
				: "The reference completes core and optional behavior. Keep the learner attempt and design evidence separate.",
			"These programs read no standard input. Run displays native Java 21 commands."
		];
	}
	if (
		course === "design-patterns-in-java" &&
		item === javaBoundaryReadingID &&
		role === "starter" &&
		parts.length === 4 &&
		extra === "native-java-boundary"
	) {
		return [
			"Java 21 complete boundary-pattern example",
			"Export its three files and compile in this worked example's own folder.",
			"javac --release 21 -Xlint:all -Werror Main.java ContractTests.java",
			"java ContractTests",
			"java Main",
			"The complete example reports Boundary worked contracts: 24 passed. Main prints 1, 2, T, Ready and Done on separate lines.",
			"These programs read no standard input. Run displays native Java 21 commands."
		];
	}
	if (
		course === "design-patterns-in-java" &&
		[javaBoundaryReadingID, javaBoundaryCoreID].includes(item ?? "") &&
		["starter", "reference"].includes(role ?? "") &&
		parts.length === 4 &&
		extra === "native-java-boundary"
	) {
		return [
			"Java 21 prototype, adapter and facade workflow",
			"Export all ten files. Keep sources.txt and the src/boundary package tree together.",
			"javac --release 21 -Xlint:all -Werror -d classes @sources.txt",
			"java -cp classes ContractTests core",
			"java -cp classes Main",
			"java -cp classes ContractTests",
			"Complete OrderDraft.copy, PriceAdapter.total and QuoteFacade.quote first. Core reports 4064 passed. Main prints Class order: 6 units = USD 18.00.",
			"The final harness additionally checks optional copyWithTitle and reports 4071 passed. A completed core remains usable before the optional extension.",
			role === "starter"
				? "The untouched starter compiles and names an unfinished method."
				: "The reference completes core and optional behavior. Keep the learner attempt and design evidence separate.",
			"These programs read no standard input. Run displays native Java 21 commands."
		];
	}
	if (
		course === "design-patterns-in-java" &&
		item === javaCreationalReadingID &&
		role === "starter" &&
		parts.length === 4 &&
		extra === "native-java-creational"
	) {
		return [
			"Java 21 creation choices: complete worked example",
			"Save and export the three files, then compile in this example's own folder.",
			"javac --release 21 -Xlint:all -Werror Main.java ContractTests.java",
			"java ContractTests",
			"java Main",
			"The complete example reports Creation worked contracts: 31 passed. Main compares constructors, a named static factory, Supplier, Factory Method, product families, and a fluent Builder.",
			"These programs read no standard input. Run displays the native Java 21 commands."
		];
	}
	if (
		course === "design-patterns-in-java" &&
		[javaCreationalReadingID, javaCreationalCoreID].includes(item ?? "") &&
		["starter", "reference"].includes(role ?? "") &&
		parts.length === 4 &&
		extra === "native-java-creational"
	) {
		return [
			"Java 21 packaged creation-pattern workflow",
			"Save and export all fourteen files. Keep sources.txt and the src/creation tree together.",
			"javac --release 21 -Xlint:all -Werror -d classes @sources.txt",
			"java -cp classes ContractTests factories",
			"java -cp classes ContractTests core",
			"java -cp classes Main",
			"java -cp classes ContractTests",
			"Complete the two BoxedFactory methods and boxed creation hook, then the four Builder methods. The factories stage reports 635 passed and core reports 2101 passed. Main prints the boxed Notes report, Lines: 2, and End.",
			"The final harness also checks optional toBuilder and reports 2105 passed. A completed core remains usable before that extension.",
			role === "starter"
				? "The untouched starter compiles, then names an unfinished method."
				: "The reference completes core and optional behavior. Keep a separate learner attempt and pattern-choice evidence.",
			"These programs read no standard input. Run displays native build commands."
		];
	}
	if (
		course === "design-patterns-in-java" &&
		item === javaFoundationsReadingID &&
		role === "starter" &&
		parts.length === 4 &&
		extra === "native-java-foundations"
	) {
		return [
			"Java 21 worked constructor-injection example",
			"Save and download its ZIP, extract it, and use a terminal in this example's own folder.",
			"javac --release 21 -Xlint:all -Werror Main.java ContractTests.java",
			"java ContractTests",
			"java Main",
			"The complete example has no unfinished methods. Its harness reports Seam worked contracts: 14 passed, and Main prints Ready.",
			"This example reads no standard input. Keep its Main separate from the report project. Run displays the native Java 21 commands."
		];
	}

	if (
		course === "design-patterns-in-java" &&
		[javaFoundationsReadingID, javaFoundationsCoreID].includes(
			item ?? ""
		) &&
		["starter", "reference"].includes(role ?? "") &&
		parts.length === 4 &&
		extra === "native-java-foundations"
	) {
		return [
			"Java 21 packaged foundations workflow",
			"Save and download the ZIP, extract it, and use a terminal in its project root. Keep sources.txt and the src package tree intact.",
			"javac --release 21 -Xlint:all -Werror -d classes @sources.txt",
			"java -cp classes ContractTests core",
			"java -cp classes Main",
			"java -cp classes ContractTests",
			"Complete the three core methods first. Core checks report 649 passed, and Main prints Weekly report, Ready, Checked on separate lines. The complete harness additionally checks the optional uppercase-title method and reports 654 passed.",
			role === "starter"
				? "The untouched starter compiles, then reports a named UnsupportedOperationException. An unfinished optional extension must leave completed core work usable."
				: "The reference supplies complete core and optional methods. Package arrows and the refactoring explanation remain separate completion evidence.",
			"These programs read no standard input. Run displays native build instructions; the full compiler and contract checks run in Java 21."
		];
	}

	if (
		course === "design-patterns-in-java" &&
		[
			javaPatternsPricingID,
			javaPatternsReadingID,
			javaPatternsExtensionID
		].includes(item ?? "") &&
		["starter", "reference"].includes(role ?? "") &&
		parts.length === 4 &&
		extra === "native-java-patterns"
	) {
		const pricing = item === javaPatternsPricingID;
		return [
			"Java 21 design-patterns workflow",
			"Save the attempt, download its ZIP, extract it, and open a terminal in the project folder.",
			pricing
				? "javac --release 21 -Xlint:all -Werror Main.java PricingStrategy.java BulkPricingStrategy.java ContractTests.java"
				: "javac --release 21 -Xlint:all -Werror Main.java ContractTests.java",
			...(!pricing ? ["java ContractTests base"] : []),
			"java ContractTests",
			"java Main",
			pricing
				? "Main prints 18.0. The completed pricing harness reports 10014 passed."
				: "Main prints 1800, 2420, 1620, 2240 on separate lines. The baseline reports 20052 passed; the full reference reports 28070 passed.",
			role === "starter"
				? `The starter compiles. Its full harness rejects the named unfinished method until it is implemented.${pricing ? "" : " The comparison baseline already passes in the extension starter."}`
				: "The reference checks input and pricing/shipping behavior. A design decision and explanation remain separate completion evidence.",
			"Each project defines Main; compile projects in separate folders. Run displays these native instructions. README.md contains the complete contract."
		];
	}
	if (
		course === "java-level-3" &&
		javaRecursionProjects.some(project => project.id === item) &&
		["starter", "reference"].includes(role ?? "") &&
		parts.length === 4 &&
		extra === "native-java-recursion"
	) {
		return [
			"Java 21 recursion workflow",
			"Save the attempt, download its ZIP, extract it, and open a terminal in the folder containing Main.java and ContractTests.java.",
			"javac --release 21 -Xlint:all -Werror Main.java ContractTests.java",
			"java ContractTests",
			"java Main",
			"Compile each project in its own folder. Both course projects define Main, so combining their files creates duplicate classes.",
			role === "starter"
				? "The untouched starter compiles, then reports UnsupportedOperationException for its unfinished methods. Implement the method bodies before expecting the contract harness to pass."
				: "The reference harness checks the documented numerical and input-error contracts. A learner's recursive implementation and call/return trace remain separate completion evidence.",
			item === javaRecursionProjects[1].id
				? "The console accepts whitespace-separated integers until quit or end-of-input; an invalid or out-of-range token prints Invalid integer. and processing continues."
				: "The console prints demonstrations of the five recursive methods. Full input domains, bounds and failure contracts are in README.md.",
			"Run displays these native build instructions for this pack. Use the terminal's standard input for the console driver."
		];
	}
	if (
		course === "java-level-3" &&
		(javaPackageReviewProjects.some(project => project.id === item) ||
			javaConcurrencySimulationProjects.some(
				project => project.id === item
			)) &&
		["starter", "reference"].includes(role ?? "") &&
		parts.length === 4 &&
		extra === "native-java-search"
	) {
		return [
			"Java 21 packaged workbook",
			"Save and extract the ZIP with its src directory intact. Run these commands from the folder containing sources.txt.",
			"javac --release 21 -Xlint:all -Werror -d out @sources.txt",
			"java -cp out checks.ContractTests",
			"java -cp out runner.Main",
			item === javaPackageReviewProjects[2].id && role === "starter"
				? "Before changing the starter, record the old behavior with java -cp out checks.ContractTests characterize."
				: item === javaConcurrencySimulationProjects[1].id
					? "Keep requests.txt beside sources.txt. Run java -cp out checks.ContractTests extension for the snapshot exercise."
					: "Read README.md for the exercise contract and expected output."
		];
	}
	if (
		course === "java-level-3" &&
		item === javaStreetSearcherProjects[0].id &&
		["starter", "reference"].includes(role ?? "") &&
		parts.length === 4 &&
		extra === "native-java-search"
	) {
		return [
			"Java 21 Street Searcher workflow",
			"Save the project and extract its ZIP. Keep roads.txt in the folder with the Java files.",
			"javac --release 21 -Xlint:all -Werror *.java",
			"java ContractTests graph",
			"java ContractTests load",
			"java ContractTests route",
			"java Main roads.txt Harbor Station",
			"Run java ContractTests for all three required stages. For optional closures, run java ContractTests avoid and java Main roads.txt Harbor Station Market."
		];
	}
	if (
		course === "java-level-3" &&
		javaLevel3SearchProjects.some(project => project.id === item) &&
		["starter", "reference"].includes(role ?? "") &&
		parts.length === 4 &&
		extra === "native-java-search"
	) {
		return [
			"Java 21 search and growth workflow",
			"Save and download the ZIP. Extract it and open a terminal in the folder containing Main.java and ContractTests.java.",
			javaAlgorithmsWithAdditionalClasses.has(item ?? "")
				? "javac --release 21 -Xlint:all -Werror *.java"
				: "javac --release 21 -Xlint:all -Werror Main.java ContractTests.java",
			"java Main",
			"java ContractTests",
			javaSearchExtensionInstructions[item ?? ""] ??
				"Read README.md for the project contract and expected output.",
			"Compile each pack in a separate folder. Run displays these native build instructions."
		];
	}
	const bronze = bronzeRequiredAssignment(course ?? "", item ?? "");
	if (
		bronze?.pack.mode === "java" &&
		["starter", "reference"].includes(role ?? "") &&
		(parts.length === 3 || (parts.length === 4 && extra === "native-java"))
	) {
		return bronzeRequiredNativeInstructions(bronze);
	}
	const foundation = silverFoundationAssignment(item ?? "");
	if (
		course === "usaco-silver" &&
		foundation &&
		["starter", "reference"].includes(role ?? "") &&
		(parts.length === 3 || (parts.length === 4 && extra === "native-java"))
	) {
		return silverFoundationNativeInstructions(foundation);
	}
	const silver = silverJavaAssignment(item ?? "");
	if (
		course === "usaco-silver" &&
		silver &&
		["starter", "reference"].includes(role ?? "") &&
		((parts.length === 3 &&
			silver.assignment.variant !== "practice" &&
			!("expectedFile" in silver.pack)) ||
			(parts.length === 4 && extra === "native-java"))
	) {
		return silverJavaNativeInstructions(silver);
	}
	const requiredCore = goldRequiredCoreAssignment(item ?? "");
	if (
		course === "usaco-gold" &&
		requiredCore &&
		["starter", "reference"].includes(role ?? "") &&
		(parts.length === 3 || (parts.length === 4 && extra === "native-java"))
	) {
		return requiredCoreNativeInstructions(requiredCore);
	}
	const spanning = goldSpanningIntervalPack(item ?? "");
	if (
		course === "usaco-gold" &&
		spanning &&
		["starter", "reference"].includes(role ?? "") &&
		(parts.length === 3 || (parts.length === 4 && extra === "native-java"))
	) {
		return spanningIntervalNativeInstructions(spanning);
	}
	const historical = goldHistoricalAssignment(item ?? "");
	if (
		course === "usaco-gold" &&
		historical &&
		["starter", "reference"].includes(role ?? "") &&
		(parts.length === 3 || (parts.length === 4 && extra === "native-java"))
	) {
		return historicalNativeInstructions(historical);
	}
	const implementationLab = goldImplementationLabForItem(item ?? "");
	if (
		course !== "usaco-gold" ||
		(!implementationLab &&
			!dijkstraItems.has(item ?? "") &&
			!mstItems.has(item ?? "") &&
			!fenwickItems.has(item ?? "") &&
			!setupItems.has(item ?? "") &&
			!mootubeItems.has(item ?? "") &&
			!orderingItems.has(item ?? "") &&
			!fenwickPracticeItems.has(item ?? "") &&
			item !== shortcutSavedItemId &&
			item !== roadblockSavedItemId &&
			item !== matrixDijkstraSavedItemId &&
			item !== milkVisitsSavedItemId &&
			item !== timeMooneySavedItemId &&
			item !== knapsackItem &&
			item !== fruitFeastItem) ||
		!["starter", "reference"].includes(role ?? "") ||
		extra !== undefined
	) {
		return null;
	}
	if (implementationLab)
		return implementationLabNativeInstructions(implementationLab);
	if (item === milkVisitsSavedItemId || item === timeMooneySavedItemId) {
		const milk = item === milkVisitsSavedItemId;
		const input = milk ? "milkvisits.in" : "time.in";
		const output = milk ? "milkvisits.out" : "time.out";
		return [
			`Save and download this project's ZIP, then extract it. Keep the included ${input} beside Main.java.`,
			`This optional ${milk ? "tree-path application" : "bounded-time graph DP practice"} requires a native JDK 17 or newer. The site's Java teaching preview does not execute its file I/O or ${milk ? "tree-path algorithm" : "graph DP algorithm"}.`,
			"Preserve earlier source, inputs and answers. Run inside the extracted folder:",
			"javac --release 17 -encoding UTF-8 -Xlint:all -Werror Main.java",
			"java -ea -Xmx256m Main",
			`Check exit status first; read ${output} only after success. The browser Input panel does not replace ${input}. These commands also work in PowerShell.`,
			milk
				? "The Gold Milk Visits contract allows 100000 farms and queries, with types 1..N. Write one bit per inclusive tree path, in query order, without spaces. The official sample answers are 10110 and 0110. Complete the four marked learner tasks: iterative ancestor intervals, endpoint queries and active type stacks, inclusive path decisions, and exit cleanup. Keep the JVM's default stack; use explicit traversal frames on a deep chain."
				: "Each directed road takes one day and earns its destination's reward, including repeated visits. Finish at city 1 and subtract C*T*T once for the whole trip; no trip earns 0. The sample answer is 24. Complete the four marked learner tasks: prove a useful time bound, initialize reachable day/city states, transition from the previous day, and maximize net profit only on returns to city 1. Rewards at most 1000 and C>=1 bound useful time by 1000 days.",
			"An untouched learner exits with status 2 and creates no answer file. Missing input, refused input and unfinished work preserve an earlier answer. The supplied driver checks contract and result structure; it does not grade a completed algorithm. The historical reference expects valid contract input.",
			milk
				? "Compare tiny trees with an independent BFS path checker, including identical endpoints, a matching ancestor, an absent type and sibling branches. At full scale, compare a 100000-farm unique-type chain with interval membership. Expected time and memory are O(N+M)."
				: "Compare tiny cases with independently enumerated bounded walks, including no return route, zero rewards, high cost and repeated cycles. A layered algorithm uses O(H*(N+M)) time and O(N+M) memory for H<=1000; storing all layers uses O(H*N+M) memory. The historical reference adds priority-queue overhead.",
			"Preserve the first attempt, a state trace and two changed cases before opening the separately saved reference. Protected mocks and active contests begin from empty files without these practice packs."
		];
	}

	if (item === shortcutSavedItemId) {
		return [
			"Save and download this project's ZIP, then extract it. Keep Main.java and the included shortcut.in in the same folder.",
			"Shortcut is optional traffic practice after weighted shortest paths and tree rooting. Use a native JDK 17 or newer. The site's Java teaching preview does not execute its file I/O or tree-traffic algorithm.",
			"Preserve earlier source, inputs and answers. Run inside the extracted folder:",
			"javac --release 17 -encoding UTF-8 -Xlint:all -Werror Main.java",
			"java -ea -Xmx256m Main",
			"The commands also work in PowerShell. Check exit status first, then read shortcut.out with cat shortcut.out or Get-Content shortcut.out. The browser Input panel does not replace shortcut.in.",
			"The January 2019 Gold contract reads N M T, N cow counts, then M undirected a b time trails: N in 1..10000, M in N-1..50000, T in 1..10000, cows in 0..10000, endpoints in 1..N and positive times in 1..25000. All fields reach barn 1; parallel trails and positive loops are allowed, and N=1, M=0 is valid. Write one maximum reduction in total travel time.",
			"Keep usual shortest routes fixed. Compare tied field-label sequences toward the barn. Only cows whose usual route encounters the candidate may use its trail. Gain is traffic[v] * max(0, distance[v] - T), using long before multiplication. On the sample, field 4 uses 4,2,1; field 5 uses 5,3,1. A shortcut at 5 saves 40, reducing total travel from 101 to 61; field 4's cows do not detour toward it.",
			"Complete the four marked learner tasks with the supplied shortestRoutes helper: build child lists and explain ties, accumulate long traffic in an iterative postorder, compare fixed-route savings, then return and explain the greatest nonnegative gain. A 10000-field chain must not depend on recursive call-stack depth.",
			"An untouched learner exits with status 2 and creates no answer file. Missing input, refused input and unfinished work preserve an earlier answer. The numeric range guard does not grade algorithm correctness. The reference expects valid contract input; its included shortcut.out is an expected sample answer, not proof of a new run.",
			"For tiny graphs, enumerate simple routes and select the least (time, toward-barn field sequence); independently simulate shortcut encounters without rerouting. Check ties, zero cows, slow shortcuts, changed cow counts, reversed trails, parallel trails and loops. The supplied helper costs O((N+M) log(M+1)); iterative tree aggregation adds O(N). The preserved reference instead traces each origin's route, which can cost O(N²), with separate queue overhead.",
			"Save a learner attempt, route/traffic trace and two changed cases before comparing the separately saved reference. Reconstruct the reasoning on a fresh case later. Protected mocks and active contests start from empty files."
		];
	}
	if (item === roadblockSavedItemId) {
		return [
			"Save and download this project's ZIP, then extract it. Keep Main.java and the included rblock.in in the same folder.",
			"Roadblock is optional shortest-path sensitivity practice after the core weighted-graph lesson. Its origin is February 2014 Silver. Use a native JDK 17 or newer. The site's Java teaching preview does not execute its file I/O or sensitivity algorithm.",
			"Preserve earlier source, inputs and answers. Run inside the extracted folder:",
			"javac --release 17 -encoding UTF-8 -Xlint:all -Werror Main.java",
			"java -ea -Xmx256m Main",
			"These commands also work in PowerShell. Check exit status first; read rblock.out only after success. The browser Input panel does not replace rblock.in.",
			"Read N M and M undirected A B length records: 1..250 fields, 1..25000 roads, endpoints in 1..N, lengths in 1..1000000, unique undirected pairs and a connected network. Travel from 1 to N. Double exactly one road and maximize the increase over the unchanged optimum, not the new total distance. The sample baseline is 6; the changed optimum is 8, so the answer is 2.",
			"Complete the four marked learner tasks with the supplied dense shortest-path helper: preserve one baseline predecessor path, prove its roads suffice including tied optima, compute single-road increases against the same baseline, and restore both matrix directions even after a failed trial. A positive loop cannot improve a route; coincident endpoints use an empty route.",
			"An untouched learner exits with status 2 and creates no answer file. Missing input, refused input and unfinished work preserve an earlier answer. Numeric range guards do not grade algorithm correctness. The historical reference expects valid contract input.",
			"Use a tiny independent all-road perturbation oracle with Floyd-Warshall or repeated edge relaxation. Include ties, a bridge, a replacement route and successive trials. The supplied dense helper uses O(N²) time per call; at most N calls give O(N³) total time and O(N²) storage. The preserved reference has different queue and stale-entry overhead.",
			"Save the first attempt, a trial-state table and two changed cases before opening the separately saved reference. Reconstruct the reasoning on a fresh graph later. Protected mocks and active contests start from empty files."
		];
	}
	if (item === matrixDijkstraSavedItemId) {
		return [
			"Save and download this project's ZIP, then extract it. Keep the included dijkstra.in beside Main.java.",
			"This optional matrix-representation comparison requires a native JDK 17 or newer; source acceptance uses JDK 17 and 21. The site's Java teaching preview does not execute its file I/O or shortest-path algorithm.",
			"Preserve earlier inputs and answers. Run inside the extracted folder:",
			"javac --release 17 -encoding UTF-8 -Xlint:all -Werror Main.java",
			"java -ea -Xmx256m Main",
			"Check exit status and read dijkstra.out only after success. The browser Input panel does not replace dijkstra.in. The included sample's destination distances are 7, 9, 20, 20 and 11.",
			"Complete the four marked matrix Dijkstra tasks: initialize long distances and predecessors, seed the queue, skip stale states and relax existing edges on strict improvement. Zero weight is an edge; only -1 means absent. Minimum parallel weights are retained. Any tied minimum-cost path is valid; unreachable vertices have explicit Unreachable lines.",
			"An untouched learner exits with status 2 and creates no answer file. Missing input, refused input and unfinished work preserve an earlier answer. Its path validator checks consistency; an independent Bellman-Ford model checks minimum distances. The historical reference expects valid contract input.",
			"Compare matrix row scans and storage with the core adjacency-list lesson on a chain, star and dense graph. Preserve the learner attempt before consulting the separately saved reference. Include parallel records in both orders, a zero-weight cycle, an isolated vertex and totals beyond int range."
		];
	}
	if (item === knapsackItem) {
		return [
			"Save and download this project's ZIP, then extract it.",
			"This Knapsack demonstration requires a native JDK 17 or newer. The site's Java teaching preview does not execute its dynamic programming or traceback.",
			"Run inside the extracted folder:",
			"javac -encoding UTF-8 Main.java",
			"java Main",
			"This demonstration reads no input file or standard input and creates no answer file. Edit weights, values and capacity in Main.java for changed cases. The reference also has numItems, which must match the arrays; the learner derives that count.",
			"The default optimum is 9 with distinct indices 1 and 2 in either order. Check feasibility and optimality, not one fixed index ordering. A single weight-2, value-3 item at capacity 4 can be selected only once.",
			"Complete the five marked learner tasks: table bases, the preceding-row skip/take recurrence, traceback selection, moving past every considered item and the final result. The untouched starter exits with status 2 and prints no answer. Check the native exit status.",
			"Preserve the attempt before the separately saved reference. Compare tiny datasets with subset enumeration and estimate O(n*W) time and table storage before increasing the constants. The browser Input panel has no data contract for this demonstration."
		];
	}
	if (item === fruitFeastItem) {
		return [
			"Save and download this project's ZIP, then extract it.",
			"This Fruit Feast project requires a native JDK 17 or newer. The site's Java teaching preview does not execute its file I/O or dynamic programming.",
			"Preserve earlier inputs and answers, then create feast.in from sample.in and run inside the extracted folder:",
			"cp sample.in feast.in",
			"In PowerShell, use Copy-Item sample.in feast.in.",
			"javac -encoding UTF-8 Main.java",
			"java Main",
			"Read feast.out only after a successful run. The browser Input panel does not replace feast.in. The sample 8 5 6 reaches 8 by eating 6, drinking to 3 and eating 5.",
			"Complete the five marked learner tasks: before-water states, eating transitions, floor-halving seeds, after-water eating and the maximum across both phases. Water is optional and may be used at most once. An untouched run exits with status 2 and creates no answer file; missing input, refused input and unfinished work preserve an earlier answer.",
			"The reference assumes valid contest input. Its normal run prints no diagnostics; java Main --trace is an optional small-case reference walkthrough. The learner accepts no arguments. Predict changed cases and compare tiny cases with an independent search of (fullness, waterUsed) states before revisiting the separate reference."
		];
	}
	if (setupItems.has(item!)) {
		return [
			"Save and download this project's ZIP, then extract it.",
			"This Gold setup project requires a native JDK 17 or newer. The site's Java teaching preview does not execute this native input/output checkpoint.",
			"Keep sample.in beside Main.java and run inside the extracted folder:",
			"javac -encoding UTF-8 Main.java",
			"java Main < sample.in",
			"In PowerShell, use Get-Content sample.in | java Main for this numeric input.",
			"Read the sum in the native terminal. This program reads standard input and prints standard output; it creates no answer file. The site's Input panel does not run this native project.",
			"Complete calculateTotal using a long accumulator. The untouched starter reports unfinished work; refused input exits with status 2. Both print no answer. Check exit status before accepting a result.",
			"Change sample.in and predict the new sum before rerunning. Check N=0, negative values, cancellation, a sum beyond int range and missing or extra tokens. Preserve the first attempt before the optional changed-case retry."
		];
	}
	const practice = fenwickPracticeItems.get(item!);
	if (practice) {
		return [
			"Save and download this project's ZIP, then extract it.",
			`This ${practice.title} project requires a native JDK 17 or newer. The site's Java teaching preview does not execute its file I/O or ordering algorithm.`,
			`Create ${practice.input} from sample.in and run inside the extracted folder:`,
			`cp sample.in ${practice.input}`,
			`In PowerShell, use Copy-Item sample.in ${practice.input}.`,
			"javac -encoding UTF-8 Main.java",
			"java Main",
			`Read ${practice.output} only after a successful run. The browser Input panel does not replace the native file.`,
			"Complete the five marked learner tasks. Every valid untouched run exits with status 2 and creates no answer file, including the smallest or already sorted case. Missing input, malformed input or unfinished work preserves earlier output; check exit status. The preserved reference assumes valid contest input.",
			practice.meaning,
			"Preserve the attempt, predict changed cases and explain mismatches before revisiting the separately saved reference."
		];
	}
	const ordering = orderingItems.get(item!);
	if (ordering) {
		return [
			"Save and download this project's ZIP, then extract it.",
			`This ${ordering.title} project requires a native JDK 17 or newer. The site's Java teaching preview does not execute its file I/O or ordering algorithm.`,
			`Create ${ordering.input} from sample.in and run inside the extracted folder:`,
			`cp sample.in ${ordering.input}`,
			`In PowerShell, use Copy-Item sample.in ${ordering.input}.`,
			"javac -encoding UTF-8 Main.java",
			"java Main",
			`Read ${ordering.output} only after a successful run. The browser Input panel does not replace the native file.`,
			`The learner has ${ordering.tasks}. An untouched learner exits with status 2 and creates no answer file. Malformed input or unfinished work preserves earlier output; check exit status. The preserved reference assumes valid contest input.`,
			ordering.diagnostic
				? "Snow Boots writes one 0/1 answer per boot in original input order. Its historical reference prints gap diagnostics in the terminal; those lines are not answers."
				: "CircleCross writes one unordered crossing-pair count. Predict strict endpoint alternation and compare tiny cases with direct pair counting.",
			"Preserve the attempt, change cases and explain the new predictions before revisiting the separately saved reference."
		];
	}
	if (mootubeItems.has(item!)) {
		return [
			"Save and download this project's ZIP, then extract it.",
			"This MooTube project requires a native JDK 17 or newer. The site's Java teaching preview does not execute its file I/O or offline connectivity algorithm.",
			"Create mootube.in from sample.in and run inside the extracted folder:",
			"cp sample.in mootube.in",
			"In PowerShell, use Copy-Item sample.in mootube.in.",
			"javac -encoding UTF-8 Main.java",
			"java Main",
			"Read mootube.out after a successful run. The browser Input panel does not replace the native file.",
			"Complete the six DSU and ordered-sweep tasks. An untouched learner exits with status 2 and creates no answer file. Input or task failure preserves an earlier answer; check exit status before accepting a result. The historical reference assumes valid contest input.",
			"Change edge weights, thresholds and query order; predict filtered component sizes minus one. Preserve the first practice attempt before the separate changed-case retry."
		];
	}
	if (fenwickItems.has(item!)) {
		return [
			"Save and download this project's ZIP, then extract it.",
			"This Fenwick tree project requires a native JDK 17 or newer. The site's Java teaching preview does not execute its input-driven data structure.",
			"Keep sample.in beside Main.java and run these commands inside the extracted folder:",
			"javac -encoding UTF-8 Main.java",
			"java Main < sample.in",
			"Read the answers in the native terminal. This program reads standard input and prints standard output; it creates no answer file. The site's Input panel does not run this native project.",
			"The untouched starter reports unfinished work and prints no answer. Refused input exits with status 2 and prints no answer. Check the exit status before accepting a new result.",
			"Change sample.in, predict the updates and inclusive range sums, and rerun. ADD adds a delta; PREFIX -1 is the empty prefix. Use long sums and compare with a plain-array oracle."
		];
	}
	if (mstItems.has(item!)) {
		return [
			"Save and download this project's ZIP, then extract it.",
			"This minimum spanning tree project requires a native JDK 17 or newer. The site's Java teaching preview does not execute its file I/O or matrix algorithm.",
			"Keep prim.in beside Main.java and run these commands inside the extracted folder:",
			"javac -encoding UTF-8 Main.java",
			"java Main",
			"Inspect prim.out after a successful run. Change prim.in, predict the selected tree edges and total weight, and rerun.",
			"The untouched starter reports unfinished work and creates no answer. Refused input preserves an earlier answer; do not treat that old file as a new result.",
			"Use the lesson's contract to check real edges, connectivity, cycles, minimal total cost and long totals. A disconnected graph has no spanning tree."
		];
	}
	return [
		"Save and download this project's ZIP, then extract it.",
		"This Dijkstra project requires a native JDK 17 or newer. The site's Java teaching preview does not execute its file I/O or priority queue.",
		"Keep dijkstra.in beside Main.java and run these commands inside the extracted folder:",
		"javac -encoding UTF-8 Main.java",
		"java Main",
		"Inspect dijkstra.out after a successful run. Change dijkstra.in, predict the new paths, and rerun.",
		"The untouched starter reports unfinished work and creates no answer. Refused input preserves an earlier answer file; do not treat that old file as a new result.",
		"Use the lesson's contract and checks to explain paths, unreachable vertices and long distances."
	];
}
