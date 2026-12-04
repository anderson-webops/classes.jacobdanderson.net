import type { RawCourseModuleItem } from "./types";
import { cppOptionalStudioProjectKey } from "@/modules/cppOptionalStudioResources";

const course = "data-structures-and-algorithms-in-cpp";
const source =
	"https://github.com/instruction-material/Data-Structures-and-Algorithms-in-CPP/tree/8d0c409cc3676d721767fdfc5c5ede67da0e764c";

const studios = [
	{
		focus: "Sequence Invariant",
		concept:
			"A run is a contiguous range. Its values must strictly increase, so equal neighbors end the current run. Keep its starting index separate from the best run seen so far. Replace the best run only when a longer one appears.",
		example:
			"In `[4, 2, 3, 3, 5, 6]`, the repeated 3 starts a run at index 3. The final run is `[3, 5, 6]`, so the result is start 3 and length 3.",
		task: "Implement `longest_run` to return the start and length of the first longest increasing run. Return start 0 and length 0 for an empty input.",
		review: "Start with an empty input and predict the returned index and length. Then test a single value and an all-equal list. Each nonempty list has a longest run of length one, and the earliest run starts at index zero.\n\nFor `[1, 4, 0, 2, -1]`, trace the current start and length after each pair of neighbors. Report the first completed run with length two, then mark the comparison that prevents the second run of the same length from replacing it. Contrast the actual result with the index a greater-than-or-equal update would produce. End with an increasing run that lasts to the end of the input and check that it is counted.",
		challenge:
			"Measure how many adjacent comparisons the implementation makes for a list of 100 values. Explain why the data order cannot increase that count.",
		transfer:
			"Predict the first longest strictly decreasing run of `[9, 6, 2, 2, 1]`, then write a decreasing-run variant and compare the trace.",
		extension:
			"Return the first longest nondecreasing run when equal neighbors can extend it. Verify that `[2, 2, 1]` starts at 0 with length 2 and that the increasing function still returns length 1."
	},
	{
		focus: "Graph Route",
		concept:
			"Breadth-first search visits a graph in layers by hop count. Record a parent when a node first joins the queue. That one record both marks it discovered and gives the preceding vertex in its route.",
		example:
			"The supplied graph lists neighbors 1 and 2 for node 0. Node 1 first discovers node 3, so following parents back from 3 gives the forward route `[0, 1, 3]`.",
		task: "Implement `shortest_route` for a graph with valid neighbor indices. Return a route containing both endpoints. Return an empty vector for invalid endpoints or an unreachable goal.",
		review: "Use a graph with edges from 0 to 1 and 1 to 2, and a fourth isolated vertex. Predict the complete route from 0 to 2, then test the reverse direction using those same directed edges. Check start equal to goal, an isolated goal, and an endpoint outside the graph.\n\nAdd an edge from 2 back to 0. Trace the queue and parent assignments until the goal is discovered. Record exactly when node 0 is marked discovered and explain why the new cycle produces neither a repeated insertion nor a cycle in the returned parent chain. Verify that every consecutive pair in the returned route is connected by an edge in the original direction.",
		challenge:
			"Use the same project to return the number of hops alongside the route. Check that a route containing only the starting vertex has zero hops.",
		transfer:
			"Reverse the neighbor order at node 0 and predict which equally short route is now chosen. Compare the number of hops before and after.",
		extension:
			"Count queue insertions for a cyclic graph and verify that the count is bounded by the number of vertices."
	},
	{
		focus: "Recursive Search",
		concept:
			"At each position a subset search can take the current value or skip it. Both branches advance the index, so a position cannot be reused. A remaining target of zero completes the subset, including the empty subset.",
		example:
			"For values `[5, -2, 8]` and target 3, taking 5 leaves -2. Taking the next value makes the remainder 0. A negative remainder is a valid intermediate state.",
		task: "Implement `has_subset` to report whether a subset reaches the target. Keep new fixtures to at most 16 integers and an initial target in the int range.",
		review: "Try `[5, -2, 8]` for targets 3 and -2. Trace a successful path for each target by writing down the index and amount still needed at every call. Notice that a negative amount can occur partway through a valid search. Keep advancing the index on both the take and skip branches.\n\nCompare target 14 with inputs `[7, 7]` and `[7]`. Record the returned value and the positions used in the successful trace. Verify that target zero succeeds for an empty input, then test a nonzero impossible target so the empty-input failure path is exercised too. Record why an exhausted index with a nonzero remainder cannot produce a successful subset.",
		challenge:
			"Return the selected positions as an optional result. Check that target 0 yields a present, empty subset and an impossible target yields no subset.",
		transfer:
			"Count recursive calls for `[5, -2, 8]` and target 3, then reverse the values and compare both the result and the call count.",
		extension:
			"Store results for repeated states keyed by both index and remaining target. Compare the number of recursive states visited on repeated values."
	},
	{
		focus: "Partition Sorting",
		concept:
			"A three-way partition maintains a smaller prefix, an equal range, an unexamined range and a larger suffix. A swap with the larger suffix brings a new unexamined value to the current index.",
		example:
			"Partition `[3, 1, 3, 4, 0, 3]` around 3. There are two smaller values and three equal values, so the equal range starts at 2 and ends before 5.",
		task: "Implement `partition_values` in place. Return the start and excluded end of the equal range. Keep every original value, including duplicates.",
		review: "Partition `[3, 1, 3, 4, 0, 3]` around 3 and check that the returned equal range is `[2, 5)`. Verify each region by comparing its elements with the pivot. Sort a copy of the output and a copy of the original input and compare them to confirm that no value was lost or duplicated.\n\nRepeat with an all-equal list and an empty list. If either bound is wrong, trace a step where the current element is swapped with the larger suffix. Identify which index stays put and explain why the incoming element still needs classification. Include a missing-pivot case and check that the two bounds coincide at the split.",
		challenge:
			"Add a case where the pivot is absent, so the equal range has length 0. Confirm that the two sides still meet the partition contract.",
		transfer:
			"Predict the equal bounds when partitioning `[3, 1, 3, 4, 0, 3]` around 4. Check the lower region even if its internal order changes.",
		extension:
			"Use the two returned bounds in quicksort to skip the equal region. Count how many recursive calls occur on an all-equal vector."
	},
	{
		focus: "Template Linked Structure",
		concept:
			"A stack removes the most recently inserted item first. The head owns the first node and that node owns the remainder. Pop moves ownership of the successor into the head before the extracted node is destroyed.",
		example:
			"Push first, then second. The head contains second and owns a successor containing first. Popping second returns that value and leaves first available for the next pop.",
		task: "Complete `pop` for the supplied template stack. Return no value when empty. Otherwise, move the value into the result and transfer the successor into the head.",
		review: "Call pop on an empty stack and confirm that the result contains no value. Push 4, then 9, and predict both pop results before running the program. Inspect the head after each call. The first pop returns 9 and leaves a node containing 4, and the next returns 4 and leaves the head empty.\n\nRun the supplied move-only fixture to check that neither the payload nor its node needs to be copied. Sketch who owns the successor immediately before and after the head changes. Identify where the extracted node stops owning the remaining list. Push another value after draining the stack and verify that the new top can still be popped.",
		challenge:
			"Extend this stack with a const peek that borrows the top value. Document when the borrow expires and show that peek does not change the next pop.",
		transfer:
			"Push three integers onto one stack and two onto a second. Alternate pops and verify that both sequences stay independent.",
		extension:
			"Add a size function and compare the size with the number of values returned when draining a fresh stack populated with the same values."
	},
	{
		focus: "Tree Invariant",
		concept:
			"Every key in a binary search tree's left subtree must be smaller than its ancestor's key. Every key in the right subtree must be larger. Carry the tightest bounds down each path.",
		example:
			"The root is 10. Its left child is 5, whose right child is 12. Although 12 is greater than 5, it violates the inherited upper bound of 10.",
		task: "Implement `valid_tree` with optional exclusive bounds. An empty tree is valid. Duplicate keys fail and the smallest and largest int keys can appear in a valid tree.",
		review: "Build a tree rooted at zero with the smallest int on the left and the largest int on the right. Predict a valid result and record the bounds passed to both children. Check an empty tree and a left child that duplicates its parent. The duplicate reaches a bound it must stay strictly below.\n\nFor root 10, left child 5 and grandchild 12 on the right of 5, trace the lower and upper limits at the grandchild. Record the full interval inherited from the two ancestors, then identify the comparison that rejects 12 even though it is greater than its parent. Repeat with a deep descendant that violates a lower bound on the right side of the root.",
		challenge:
			"Return the first invalid node as well as the validity result. Test a deeper violation and state the traversal order used to choose the reported node.",
		transfer:
			"Construct a mirror of the inherited-bound error on the right: root 10, right child 15, and that child's left key 8. Check which lower bound rejects it.",
		extension:
			"Implement a second validator using an in-order traversal. Compare both validators on duplicates, valid extrema and a deep violation."
	},
	{
		focus: "Benchmarking Capstone",
		concept:
			"A deterministic work counter compares algorithm behavior without depending on a machine clock. Give both searches the same data and queries and count one visit whenever an element is inspected.",
		example:
			"For `[1, 3, 5, 7, 9, 11, 13]` and queries `[1, 7, 13, 2]`, linear search visits 19 elements and binary search visits 10. The first-element-only case favors linear search, 1 visit to 3.",
		task: "Implement `count_probes` for linear search and midpoint binary search over the same sorted input. Return total visits in that order. Handle empty data and empty query lists.",
		review: "Run the comparison on `[1, 3, 5, 7, 9, 11, 13]` with queries `[1, 7, 13, 2]`. Trace the element indices checked by both searches for the missing value 2. Add those counts to the counts for the three hits and compare your totals with the returned pair.\n\nRepeat with only the first element as a query and explain why linear search now checks fewer elements. Check an empty query list and record the expected zero totals. In your conclusion, describe which workload favored each search and distinguish element visits from elapsed time. Check an empty data set against a nonempty query list and confirm that neither search visits an element.",
		challenge:
			"Count visits for every target in a fixed sorted input. Report the distribution of counts as well as the total and explain the difference.",
		transfer:
			"Repeat the first-item-only workload with the last item instead. Predict the visits for each search before running the comparison.",
		extension:
			"Compare tripled sorted inputs using one documented deterministic workload with both hits and misses. Record the sizes, counts and observed growth without making a timing claim."
	}
];

export const dsaOptionalStudioActivities = studios.flatMap(
	(studio, index): RawCourseModuleItem[] => {
		const lab = index + 11;
		const title = `C++ Algorithm Lab ${lab}`;
		const folder = `DSA-${String(index + 1).padStart(2, "0")}-cpp-algorithm-lab-${lab}`;
		const roleUrl = `${source}/${folder}`;
		const projectLink = `${roleUrl}/starter`;
		const projectKey = cppOptionalStudioProjectKey(projectLink)!;
		const continuation = new URLSearchParams({
			course,
			mode: "cpp",
			projectKey
		});
		const resume = `[Continue this studio project](/ide?${continuation}). Open the Core Project starter first.`;

		return [
			{
				title: `${title}: Core Concepts`,
				content: `## ${title}: ${studio.focus === "Graph Route" ? "Graph Route Analysis" : studio.focus} Studio\n\n${studio.concept}`,
				contentKind: "reading",
				learningPath: "choice",
				preserveInstructions: true
			},
			{
				title: `${title}: Guided Example`,
				content: studio.example,
				contentKind: "reading",
				learningPath: "choice",
				preserveInstructions: true
			},
			{
				title: `${title}: Core Project`,
				content: `${studio.task}\n\nOpen the starter, then export the project to compile it locally. From the extracted folder run \`c++ -std=c++20 -Wall -Wextra -Wpedantic main.cpp -o app\` and then \`./app\`. Complete the marked function and run the supplied cases.\n\nOpen older studio attempts from the IDE project list. Compare the reference after the supplied checks and one new case pass.\n\n${studio.review}`,
				contentKind: "assignment",
				learningPath: "choice",
				preserveInstructions: true,
				ideImport: true,
				projectLink,
				solutionLink: `${roleUrl}/solution`
			},
			{
				title: `${title}: Review and Reflection`,
				content: `${studio.review}`,
				contentKind: "assignment",
				learningPath: "choice",
				preserveInstructions: true
			},
			{
				title: `${title}: Extension Challenge`,
				content: `${resume}\n\n**Extension:** ${studio.challenge}`,
				contentKind: "assignment",
				learningPath: "challenge",
				preserveInstructions: true
			},
			{
				title: `${studio.focus} Transfer Practice`,
				content: `${resume}\n\n${studio.transfer}\n\n**Completion evidence:** Record the changed input, the predicted result and the output from the native run.`,
				contentKind: "assignment",
				learningPath: "choice",
				preserveInstructions: true
			},
			{
				title: `${studio.focus} Extension Practice`,
				content: `${resume}\n\n${studio.extension}\n\n**Completion evidence:** Record the changed behavior and rerun the original cases.`,
				contentKind: "assignment",
				learningPath: "challenge",
				preserveInstructions: true
			}
		];
	}
);
