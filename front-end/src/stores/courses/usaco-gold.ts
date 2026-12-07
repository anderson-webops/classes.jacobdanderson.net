import type { RawCourse, RawCourseModuleItem } from "./types";
import {
	goldHistoricalAssignment,
	goldHistoricalAssignments,
	goldHistoricalTopics
} from "../../modules/usacoHistoricalPacks";
import {
	goldImplementationLabRevision,
	goldImplementationLabs
} from "../../modules/usacoImplementationLabs";
import {
	matrixDijkstraSavedItemId,
	milkVisitsSavedItemId,
	roadblockSavedItemId,
	shortcutSavedItemId,
	timeMooneySavedItemId
} from "../../modules/usacoProjectResources";
import { goldRequiredCorePacks } from "../../modules/usacoRequiredCorePacks";
import {
	goldSpanningIntervalPacks,
	spanningIntervalCourseBrief
} from "../../modules/usacoSpanningIntervalPacks";
import { buildImplementationLabGuidance } from "./implementationLabGuidance";
import { buildProjectGuidance } from "./projectGuidance";
import { placeGoldSetupProjects } from "./usacoGoldSetupPlacement";

const usacoGoldTreasureInputAppendixId = "usaco-gold-pending-static-assets";
const treasureChestStudioId =
	"usaco-gold-optional-historical-and-applied-gold-studios";
const treasureChestItemId = `${treasureChestStudioId}-supplemental-treasure-chest`;

const usacoGoldSourceCourse: RawCourse = {
	name: "USACO Gold",
	modules: [
		{
			title: "USG0 Setup and Gold Mindset",
			curriculum: [
				{
					title: "Gold as Algorithmic Structure",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"Two questions separate the method from the story. What information about earlier work is still needed? Which operation on that information repeats? A prefix sum answers a fixed range sum in constant time after linear setup. A Fenwick tree stores partial sums so that an update and a prefix query both take logarithmic time. A shortest-path algorithm stores a best known distance per vertex instead of enumerating complete routes.\n\nSuppose an array is [2, 5, 1, 4]. The sum of the second through fourth entries is 10. A prefix table gives 12 − 2 = 10. After adding 3 to the second entry, the answer is 13, but a fixed prefix table has to repair every later prefix. Choose a fixed prefix table for a read-only array and a Fenwick tree when updates and queries interleave."
				},
				{
					title: "Implementation Discipline at Higher Complexity",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"Separate the input contract, the algorithm, and the reported result. At each boundary, record one observable fact. A weighted edge has valid endpoints and the required weight sign. A relaxation preserves the distance of any unchanged vertex. An unreachable vertex is reported according to the output contract.\n\nFor edges A→B of weight 7, A→C of weight 2, and C→B of weight 3, record the sequence of best known distances to B. It goes from infinity to 7 to 5. A priority queue can still contain the old entry for distance 7. Compare the popped value with the current stored distance before processing its edges. Add an isolated vertex and verify that its distance remains infinite."
				},
				{
					title: "From Pattern Recognition to Proof Sketches",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"A proof sketch states what stays true, why it is true initially, how one step preserves it, and what the final state implies. Include the assumptions needed for the step.\n\nFor the shortest-path example, the next unsettled vertex with the smallest tentative distance is C at distance 2. Consider a route through a different unsettled vertex. At the first edge from a settled vertex to an unsettled one, relaxation has already recorded a tentative distance no greater than the route’s length to that point. Every unsettled tentative distance is at least 2, and nonnegative edges cannot shorten the remaining route. This is the reason the chosen distance is final in Dijkstra’s algorithm. A negative edge invalidates this step."
				},
				{
					title: "Read Constraints as Design Signals",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"Write the maximum sizes and estimate how many states, transitions, or queries the algorithm must process. Compare operation counts and memory before choosing an implementation. Also check numeric bounds separately from the time bound.\n\nWith N = 200,000, visiting every unordered pair takes 19,999,900,000 iterations. Sorting and then scanning takes O(N log N) comparisons and a linear pass. A sum of 200,000 values of 1,000,000,000 can reach 200,000,000,000,000, which fits a signed 64-bit integer and exceeds a signed 32-bit integer."
				},
				{
					title: "USG0 Setup and Gold Mindset: Core Project",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "USG0 Setup and Gold Mindset",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG21-Moo-Tube/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG21-Moo-Tube/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Gold Log: Setup and Gold Mindset",
					content:
						"Keep a compact Gold-level log for setup and gold mindset that records the core recurrence or invariant, one discarded approach, and one note about which constraint or invariant most clearly signals the right solution family. Gold progress depends on being able to explain the structure of a solution, not just implement it.",
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG21-Moo-Tube/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG21-Moo-Tube/solution"
				},
				{
					title: "Why Did the Cow Cross the Road III",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Why Did the Cow Cross the Road III",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG24-Why-Did-the-Cow-Cross-the-Road-III/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG24-Why-Did-the-Cow-Cross-the-Road-III/solution"
				},
				{
					title: "Snow Boots",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Snow Boots",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG27-Snow-Boots/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG27-Snow-Boots/solution"
				}
			]
		},
		{
			title: "Unit 1: Dynamic Programming Foundations",
			curriculum: [
				{
					title: "State Design and Recurrence Thinking",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"For a 0–1 knapsack, define dp[i][c] as the best value obtainable using the first i items with capacity at most c. The state records the item boundary and the capacity allowed in that subproblem. Assume positive item weights and permit selecting no items.\n\nFor one item of weight 2 and value 3, dp[1][1] is 0 and dp[1][2] is 3. With a second item of weight 3 and value 4, dp[2][4] is 4, since the two items together weigh 5. dp[2][5] is 7. These cases check the meaning of capacity and the rule that each item can be taken once."
				},
				{
					title: "Transitions, Base Cases, and Ordering",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"Start with dp[0][c] = 0 for every capacity. For an item of weight w and value v, skipping it gives dp[i−1][c]. If c ≥ w, taking it gives dp[i−1][c−w] + v. Store the larger feasible value. Both choices read the previous row, so compute the rows in item order.\n\nFor the two items from the previous reading, evaluate capacity 5 on the second row. Skipping the second item gives 3. Taking it leaves capacity 2 for the first item and gives 3 + 4 = 7. At capacity 4, taking it leaves capacity 1 and yields 0 + 4 = 4."
				},
				{
					title: "Space and Time Tradeoffs",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"With N items and capacity C, filling the knapsack table takes O(NC) time and O(NC) space. Keeping only the previous and current rows uses O(C) space. A one-row version also uses O(C) space when capacities are visited in descending order. The smaller capacity read by the take branch then still belongs to the previous item.\n\nWith a single item of weight 2 and value 3 and capacity 4, an ascending update first sets dp[2] to 3 and then reuses it to set dp[4] to 6. Descending order gives the correct result 3. If an assignment also asks for the chosen items, the final one-row table alone does not retain every decision. Keep the choices or reconstruct them with a method that preserves enough history."
				},
				{
					title: "Recognize DP in the Wild",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"A useful DP state makes future choices independent of the details it omits. The last two values suffice for Fibonacci. Knapsack needs an item boundary and capacity. In Teamwork, the best score for a prefix suffices once the position and size of the next group are fixed.\n\nFor skills [1, 10, 1] with groups of at most two, score each group as its size times its maximum. The best score for the first two skills is 20. At the third skill, a final group of size one yields 20 + 1 = 21. A final group of size two yields 1 + 2 × 10 = 21. Trace both splits and explain why no other final group length is allowed."
				},
				{
					title: "Unit 1: Dynamic Programming Foundations: Core Project",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Unit 1: Dynamic Programming Foundations",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG1-Dynamic-Programming-with-Fibonacci/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG1-Dynamic-Programming-with-Fibonacci/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Problem: Dynamic Programming with Fibonacci",
					content:
						"Use a simple recurrence to make the DP mindset explicit before harder state spaces are introduced. The checkpoint is not the Fibonacci answer itself, but the ability to name the state, base cases, transition, evaluation order, and improvement from repeated recursion to stored subproblems.",
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG1-Dynamic-Programming-with-Fibonacci/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG1-Dynamic-Programming-with-Fibonacci/solution"
				},
				{
					title: "Problem: 0-1 Knapsack",
					content:
						"Use a classic optimization recurrence to practice state design, choices, and table updates. Define whether each state means best value after considering items, remaining capacity, or used capacity, then explain why each item creates exactly two choices: take it or skip it.",
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG2-0-1-Knapsack/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG2-0-1-Knapsack/solution"
				},
				{
					title: "Problem: Teamwork",
					content:
						"Use grouped decisions and transition design to move beyond the most basic DP templates. The solution describes how a final group is chosen, how that group affects score, and why checking bounded group lengths keeps the recurrence feasible.",
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG3-Teamwork/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG3-Teamwork/solution"
				},
				{
					title: "Problem: Fruit Feast",
					content:
						"Use a state-space DP problem to test whether reachable states and transitions can be managed without losing clarity.",
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG40-Fruit-Feast/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG40-Fruit-Feast/solution"
				}
			]
		},
		{
			title: "Unit 2: Shortest Paths and Weighted Graphs",
			curriculum: [
				{
					title: "Weighted Graph Modeling",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"A node represents a state from which the same moves are possible. An edge is one legal move, and its weight is the cost incurred by taking it. In a travel graph, a one-way road creates one directed edge. A bidirectional road creates two, and the two costs can differ. An adjacency list stores only the legal outgoing edges.\n\nWith A→B costing 4 and B→C costing 3, A reaches C with cost 7 while C cannot return to A using these edges. If the price of leaving B depends on whether a discount has been used, use nodes (location, discount status). A distance for B alone would combine two states with different options."
				},
				{
					title: "Dijkstra's Algorithm and Relaxation",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"Set the source distance to zero and all others to infinity. Repeatedly pop the smallest recorded distance. If it differs from the current distance for that vertex, the entry is stale. Otherwise, for each edge u→v of cost w, replace d[v] with d[u] + w when the candidate is smaller, and push the improved entry. The algorithm assumes nonnegative edge weights.\n\nFor A→B of cost 8, A→C of cost 2, and C→B of cost 3, processing A adds (8,B) and (2,C). Processing C improves B to 5. The heap later pops (8,B), which is skipped because d[B] is already 5. A vertex with no route from A stays at infinity."
				},
				{
					title: "Use Distance Information Strategically",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"A shortest-path array can be an intermediate result. To minimize the cost of traveling from S to T through a checkpoint in a directed graph, compute distances from S in the original graph and distances from T in the reversed graph. The latter gives the original cost from each vertex to T.\n\nIf reaching P costs 3 and P→T costs 9, the route through P costs 12. If reaching Q costs 6 and Q→T costs 2, the route through Q costs 8. Ignore a checkpoint with an infinite value on either side. Explain why the best path via a fixed checkpoint can use a shortest route on each side."
				},
				{
					title: "Be Explicit about Complexity",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"Count graph construction, the search, and any later passes separately. An adjacency list for a graph with V vertices and E directed edges uses O(V+E) storage. With duplicate heap entries, a successful relaxation can push a new entry, so there are O(E+1) pushes and pops in the search.\n\nThe heap can hold O(E+1) entries. A bound for this implementation is O(V+E+(E+1) log(E+2)) time and O(V+E) space. For a simple graph, log E is O(log V). A second Dijkstra run doubles the search work without changing its asymptotic order."
				},
				{
					title: "Unit 2: Shortest Paths and Weighted Graphs: Core Project",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle:
							"Unit 2: Shortest Paths and Weighted Graphs",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG9-Dijkstras-Algorithm/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG9-Dijkstras-Algorithm/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Problem: Dijkstra's Algorithm",
					content:
						"Use a direct shortest-path implementation to make priority-queue relaxation fully concrete. Track distance estimates, stale queue entries, and edge relaxations explicitly, then explain why nonnegative weights allow the smallest queued distance to become final.",
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG9-Dijkstras-Algorithm/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG9-Dijkstras-Algorithm/solution"
				},
				{
					id: shortcutSavedItemId,
					title: "Problem: Shortcut",
					content:
						"Use shortest-path information inside a second optimization question so distance arrays become tools, not endpoints. After building shortest-path structure, reason about how many cows use each path segment and which shortcut location creates the largest time savings.",
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/27e470c08a053c265fcadd619776bcb4b8d0d9df/UG11-Shortcut/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/27e470c08a053c265fcadd619776bcb4b8d0d9df/UG11-Shortcut/solution"
				},
				{
					title: "Problem: Fine Dining",
					content:
						"Use a more layered graph task to test whether shortest-path ideas can be adapted to a richer condition set.",
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG30-Fine-Dining/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG30-Fine-Dining/solution"
				},
				{
					title: "Why Did the Cow Cross the Road II",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle:
							"Unit 2: Shortest Paths and Weighted Graphs",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG31-Why-Did-the-Cow-Cross-the-Road-II/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG31-Why-Did-the-Cow-Cross-the-Road-II/solution"
				}
			]
		},
		{
			title: "Unit 3: MSTs, DSU, and Connectivity Optimization",
			curriculum: [
				{
					title: "Minimum Spanning Tree Intuition",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"A spanning tree connects every vertex of an undirected graph and has no cycles. Among spanning trees, an MST minimizes the sum of its selected edge weights. The path between two specific vertices in that tree need not minimize their travel cost in the original graph.\n\nIn a triangle with edges AB = 2, BC = 2, and AC = 3, the MST uses AB and BC at total cost 4. It reaches C from A along a cost-4 path, while the direct edge AC costs 3. If the input graph is disconnected, the analogous result is a minimum spanning forest."
				},
				{
					title: "Disjoint Set Union as a Connectivity Tool",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"Initially every vertex is its own component. The find operation identifies a component's representative. Union joins two components whose representatives differ. Path compression makes nodes encountered by find point closer to the root. Union by size attaches the smaller component to the larger one.\n\nAfter connecting A with B and C with D, A and D have different representatives. Adding B–C joins the components, which makes A and D connected even without a direct edge. In Kruskal's algorithm, an edge within one existing component would create a cycle and is skipped."
				},
				{
					title: "Edge Ordering and Greedy Validity",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"A cut partitions the vertices into two sets. If the cut separates one component of the current forest from the rest, no chosen edge crosses it. A minimum-weight edge crossing the cut is safe to add.\n\nTo see why, start with an MST containing the current forest. If it lacks the chosen edge, add that edge and find the resulting cycle. The cycle includes another crossing edge outside the forest. Replacing that edge keeps a spanning tree and cannot increase the cost. Equal weights may give several valid MSTs."
				},
				{
					title: "Connectivity Problems beyond the Template",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"When queries ask about connectivity at different minimum edge weights, sort edges and queries by decreasing threshold. Add each edge once, as soon as its weight meets the current threshold. DSU then answers queries against exactly the permitted edges.\n\nFor A–B of weight 7 and B–C of weight 4, A is connected to B at threshold 5, while C is separate. At threshold 4 both edges qualify. Process edges whose weight equals the threshold before answering that query. Restore the original query order in the output."
				},
				{
					title: "Unit 3: MSTs, DSU, and Connectivity Optimization: Core Project",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle:
							"Unit 3: MSTs, DSU, and Connectivity Optimization",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG14-MST/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG14-MST/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Problem: MST",
					content:
						"Use a direct MST implementation to practice sorted edges, cycle avoidance, and connection cost reasoning. The explanation names the objective, shows why adding a cycle cannot help, and connects the sorted-edge process to the cheapest safe next choice.",
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG14-MST/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG14-MST/solution"
				},
				{
					title: "Problem: Disjoint Sets and Kruskal's",
					content:
						"Use a dedicated DSU and Kruskal exercise to make the structure and proof idea explicit. Implement find and union with clear component meaning, then use the DSU state to justify exactly when an edge connects two components versus creating a cycle.",
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG19-Disjoint-Sets-and-Kruskals/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG19-Disjoint-Sets-and-Kruskals/solution"
				},
				{
					title: "Problem: Moocast",
					content:
						"Use a connectivity optimization problem that turns graph reachability and distance structure into a stronger Gold-style challenge. Model power or distance as an edge threshold, test connectivity under that threshold, and explain how the search or MST view finds the minimum sufficient value.",
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG17-Moocast/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG17-Moocast/solution"
				}
			]
		},
		{
			title: "Unit 4: Fenwick Trees, Ordering, and Range Structure",
			curriculum: [
				{
					title: "Prefix Structure beyond Simple Arrays",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"Let P[0] = 0 and P[i] equal the sum of the first i values. With one-based positions, the inclusive range from l to r is P[r] − P[l−1]. This uses O(N) preprocessing and O(1) per query when the values stay fixed.\n\nFor [2, 5, 1, 4], P is [0, 2, 7, 8, 12] and the range [2, 4] sums to 10. Updating position 2 affects P[2], P[3], and P[4]. A Fenwick tree maintains range sums when point updates and sum queries interleave."
				},
				{
					title: "Fenwick Tree Mechanics",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"Using one-based indices, lowbit(i) = i & −i gives the length of the sum stored at index i. That node covers [i − lowbit(i) + 1, i]. To query a prefix, add the current node and subtract its low bit until the index reaches zero. For a point update, add the delta to the current node and advance by its low bit until the index exceeds N.\n\nFor prefix 7 the query visits 7, 6, then 4. Their ranges are [7,7], [5,6], and [1,4]. Updating index 3 visits 3, 4, and 8 when N is at least 8. A zero index has no positive low bit, so the update routine must start at index 1 or above."
				},
				{
					title: "Ordering Problems with Hidden Statistics",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"An inversion is a pair i < j with a[i] > a[j]. Coordinate compression maps equal values to the same rank. Scan left to right and store counts of earlier ranks in a Fenwick tree. For the current rank r, the number of earlier values strictly greater is the number already seen minus the inclusive prefix count through r.\n\nFor [3, 1, 3, 2], the contributions are 0, 1, 0, and 2, for a total of 3. The earlier 3 is equal to the later 3 and contributes no inversion to that step. Using a prefix through r−1 would incorrectly count that tie."
				},
				{
					title: "Choose the Smallest Structure that Works",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"Choose a structure by the operations the problem actually needs. A fixed sum query suits prefix sums. Point additions with range sums suit a Fenwick tree. Range minima with point changes suit a segment tree that combines child minima. An offline sweep can sometimes answer all queries with a sort and scan when earlier answers do not affect later inputs.\n\nFor [8, 2, 6], the range minimum is 2. After replacing the 2 with 9, the minimum is 6. Subtracting two prefix minima cannot recover an arbitrary range minimum because the smaller value discarded the information about later values. A segment tree keeps disjoint ranges that can be recombined."
				},
				{
					title: "Unit 4: Fenwick Trees, Ordering, and Range Structure: Core Project",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle:
							"Unit 4: Fenwick Trees, Ordering, and Range Structure",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG22-Binary-Indexed-Tree-Fenwick-Tree/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG22-Binary-Indexed-Tree-Fenwick-Tree/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Problem: Binary Indexed Tree / Fenwick Tree",
					content:
						"Build a direct Fenwick tree checkpoint that connects the data structure to concrete prefix-query behavior. The solution explains what each internal index stores, why lowbit moves to the next responsible range, and how updates and prefix queries stay logarithmic.",
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG22-Binary-Indexed-Tree-Fenwick-Tree/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG22-Binary-Indexed-Tree-Fenwick-Tree/solution"
				},
				{
					title: "Problem: Balanced Photo",
					content:
						"Use relative ordering and imbalance counts to practice range-style reasoning around positions. Count taller cows to the left and right of each cow with an ordered or Fenwick-style structure, then state the imbalance condition precisely before tallying the answer.",
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG23-Balanced-Photo/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG23-Balanced-Photo/solution"
				},
				{
					title: "Problem: Out of Sorts",
					content:
						"Use the Gold modified bubble algorithm: each iteration makes a forward adjacent-swap sweep, a backward sweep, then an adjacency check, and runs at least once. Retain stable order for equal values. Mark the original positions of the smallest k values and count the desired left-side values still across each cut; the maximum cut requirement, with a minimum of one, gives the iteration count.",
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG26-Out-of-Sorts/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG26-Out-of-Sorts/solution"
				},
				{
					title: "Circular Barn",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle:
							"Unit 4: Fenwick Trees, Ordering, and Range Structure",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG37-Circular-Barn/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG37-Circular-Barn/solution"
				}
			]
		},
		{
			title: "Unit 5: Advanced Graph Modeling and Geometry-Flavored Problems",
			curriculum: [
				{
					title: "Model the Right Nodes, Not the Obvious Ones",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"For a grid route with one wall break, model each state as (row, column, breaks used). A move to an open cell preserves the last coordinate. A move into a wall increases it by one and is available only when no break has been used.\n\nTwo paths can reach the same open cell, one with the break available and one without. If a later route reaches a second wall, those two states have different continuations. A visited flag per cell would lose that difference. Breaks used can be 0 or 1, so the graph has at most twice as many states as grid cells."
				},
				{
					title: "Combine Structure with Optimization",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"A feasibility test can support binary search when turning the limit upward never makes a feasible instance infeasible. For a route that minimizes the maximum edge weight, test a threshold by keeping edges whose weights are at most the threshold and checking reachability.\n\nA route with edges 4 and 7 is feasible at threshold 7 and above. A second route with edges 6 and 6 is feasible at 6 and therefore has the better bottleneck, even though its sum is larger. Sort the distinct possible edge weights or search a bounded numeric interval. State how to detect that no route exists."
				},
				{
					title: "Keep Spatial Reasoning Precise",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"Fix the coordinate frame and decide whether touching counts. For closed axis-aligned rectangles, the x intervals overlap when max(left edges) ≤ min(right edges), and the y intervals must overlap too. For overlap with positive area, use strict inequality in both tests.\n\nThe rectangles [0,2] × [0,2] and [2,3] × [1,3] share a vertical segment at x = 2 and have zero overlap area. Include that boundary case, a strictly separated case, and a contained rectangle before using the test inside a larger algorithm."
				},
				{
					title: "Know When the Model Is the Real Challenge",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"Test a model by translating legal actions in both directions. Each legal action sequence should map to a path in the model; each allowed path should map back to a legal action sequence with the same cost. The second direction rules out shortcuts invented by the model.\n\nIf moving into a cell requires a key found earlier, a graph that connects every pair of adjacent open cells invents paths through locked doors. Add key possession to the state and include the state change when the path reaches the key. Then review a tiny map where the shortest geometric route is still illegal."
				},
				{
					title: "Unit 5: Advanced Graph Modeling and Geometry-Flavored Problems: Core Project",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle:
							"Unit 5: Advanced Graph Modeling and Geometry-Flavored Problems",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG33-Lasers-and-Mirrors/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG33-Lasers-and-Mirrors/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Problem: Lasers and Mirrors",
					content:
						"Use a spatially flavored graph problem to practice turning geometry into a graph you can actually search. Treat shared rows and columns as transitions, search mirror changes rather than every coordinate step, and verify that the graph model preserves the meaning of a reflection.",
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG33-Lasers-and-Mirrors/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG33-Lasers-and-Mirrors/solution"
				},
				{
					title: "Problem: Lights Out",
					content:
						"Use geometric structure and path reasoning to test whether multiple interpretations of distance and position stay aligned. Compare path signatures around the polygon, determine when a position becomes uniquely identifiable, and connect that ambiguity to the extra distance traveled.",
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG35-Lights-Out/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG35-Lights-Out/solution"
				},
				{
					title: "Problem: Circular Barn Revisited",
					content:
						"Use a more involved structural problem to push representation and optimization thinking together. Break the circular dependency deliberately, define the DP state for doors and covered segments, and justify how rotation choices or preprocessing keep the recurrence consistent.",
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG36-Circular-Barn-Revisited/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG36-Circular-Barn-Revisited/solution"
				}
			]
		},
		{
			title: "Unit 6: Advanced DP and Combinatorics",
			curriculum: [
				{
					title: "DP beyond the First Table",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"A state sometimes needs another dimension because identical locations can have different futures. In a trip with a time-dependent penalty, define dp[t][v] as the greatest reward on reaching v after exactly t steps. Keep unreachable states separate from states with zero reward, then apply the penalty to eligible ending states.\n\nSuppose the only trips from a start back to itself take two or four steps, with rewards 12 and 20. If the final objective subtracts t², the scores are 8 and 4. Keep both time layers until the objective is evaluated. Choosing the higher raw reward first gives the wrong answer."
				},
				{
					title: "Count Carefully, Mod Carefully",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"Define each counted object and a rule that assigns it to one transition. In grid path counting, every path into an interior cell ends with a step from above or from the left. These cases are disjoint, so their counts can be added, with the start initialized to one empty path.\n\nFrom the upper left to the lower right of a 3×3 grid, two right moves and two down moves give six paths. Blocking the center removes four, leaving two. When the problem asks for an answer modulo M, reduce each addition modulo M. Reducing counts preserves the final residue and cannot be used to infer reachability."
				},
				{
					title: "Blend Math Insight with Algorithm Design",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"Use the mathematical description to see which choices are equivalent. The number of unordered pairs of N items is N(N−1)/2 because every ordered pair of distinct items is counted twice. With groups of equal labels, pairs from the same group can be subtracted to obtain the number of pairs with different labels.\n\nFor labels A, A, B, C, there are six total unordered pairs and one pair with both labels A, leaving five. A frequency table computes the same-label counts without enumerating pairs. Accumulate products in a type wide enough for the maximum frequency."
				},
				{
					title: "Explain the Transition in Words",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"Describe the state and the transition as one sentence with a checkable claim. In Teamwork, the best score for the first i students comes from choosing the last group length g, adding its score to the best score for the first i−g students, and maximizing over legal g.\n\nThe sentence explains why a prefix table works: each group is a consecutive block and shares no students with the earlier prefix. It also gives a test for g = 1 and for a prefix shorter than the group limit. If groups could skip students, this prefix recurrence would need a different model."
				},
				{
					title: "Unit 6: Advanced DP and Combinatorics: Core Project",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Unit 6: Advanced DP and Combinatorics",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG28-Cow-Poetry/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG28-Cow-Poetry/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Problem: Cow Poetry",
					content:
						"Use combinatorial counting and dynamic programming together in a problem where explanation matters as much as implementation. Compute syllable-count possibilities, group words by rhyme class, and explain how the poem pattern multiplies choices without double-counting equivalent rhyme assignments.",
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG28-Cow-Poetry/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG28-Cow-Poetry/solution"
				},
				{
					title: "Problem: Stamp Painting",
					content:
						"Use a counting DP problem to practice recurrence design under modular arithmetic constraints. State what is counted directly and what is easier to subtract, keep the recurrence compatible with modular arithmetic, and test tiny lengths where manual counting is possible.",
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG32-Stamp-Painting/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG32-Stamp-Painting/solution"
				},
				{
					id: timeMooneySavedItemId,
					title: "Problem: Time is Mooney",
					content:
						"Use a richer optimization problem that blends repeated transitions and scoring over time. Define the state by city and day, update scores along directed edges, and explain the stopping bound so the search does not become an unbounded walk.",
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG-Time-is-Mooney/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG-Time-is-Mooney/solution"
				},
				{
					id: milkVisitsSavedItemId,
					title: "Problem: Milk Visits",
					content:
						"Use a stronger capstone-style problem to test whether multiple Gold ideas can be held together in one coherent solution.",
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG-Milk-Visits/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG-Milk-Visits/solution"
				}
			]
		},
		{
			title: "Unit 7: Gold Capstone Sets",
			curriculum: [
				{
					title: "Mix Families on Purpose",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"Before solving a mixed set, classify by the facts that change. Repeated choices over ordered subproblems suggest DP. Cheapest travel through a static weighted graph suggests shortest paths. Repeated point updates with range sums suggest a range structure. The statement's setting can be the same for all three.\n\nCompare three questions about farms: choose a sequence of contiguous training groups, find the cheapest route between two barns, and maintain the total grain across an interval while stores change. Name the state or query for each, then identify one alternative that cannot handle its required operation efficiently."
				},
				{
					title: "Write Proof Sketches and Design Notes",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"A short design note contains the state or invariant, a correctness argument, the cost, and one case that would expose a wrong implementation. In a proof for a DP recurrence, explain why every valid solution belongs to a listed case and why combining valid parts produces a valid solution.\n\nFor a 0–1 item, the cases are skip and take. A take uses the previous item row, so no item can be counted twice. A single item of weight 2 and value 3 with capacity 4 checks the invariant: the result is 3. A result of 6 indicates that the current row was reused."
				},
				{
					title: "Identify Personal Strengths and Gaps",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"Record where a solution first failed: choosing a model, deriving a transition, analyzing cost, or implementing a correct plan. Use the earliest failure to select the next exercise. An implementation error and a wrong algorithm require different practice.\n\nIf a shortest-path program matches ordinary examples but prints zero for an isolated node, the model may be sound and the output contract needs attention. If a solution for a graph with negative edges finalizes a distance too soon, the algorithm's assumptions failed. Save one small failing fixture, explain the cause, and rerun it after the repair."
				},
				{
					title: "Prepare for Independent Gold and Beyond",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"Use a fixed review cycle after each practice attempt. Keep the first explanation and its test case, repair the earliest wrong step, and solve a changed case later from the contract alone. The changed case tests transfer more directly than copying the repaired code.\n\nA useful sequence is to solve one timed problem, write a short proof or recurrence, compare against a reference, and then change one condition. For example, allow point updates in a formerly static range-sum task. Explain which part of the original method still holds and which structure needs to change."
				},
				{
					title: "Unit 7: Gold Capstone Sets: Core Project",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Unit 7: Gold Capstone Sets",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG34-Radio-Contact/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG34-Radio-Contact/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Problem: Radio Contact",
					content:
						"Use a capstone-style state problem that blends movement and optimization in a way that rewards careful representation. Model the state as how many moves each route has consumed, compare the three possible next-step choices, and verify the energy calculation at synchronized and unsynchronized positions.",
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG34-Radio-Contact/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG34-Radio-Contact/solution"
				},
				{
					title: "Problem: Cowpatibility",
					content:
						"Use a richer counting or combinatorial problem as one more test of explanation and implementation discipline. Count shared flavor subsets with inclusion-exclusion, explain why subset size changes the sign, and validate the final incompatible count by subtracting compatible pairs from all pairs.",
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG29-Cowpatibility/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG29-Cowpatibility/solution"
				},
				{
					title: "Bovine Genomics",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Unit 7: Gold Capstone Sets",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG38-Bovine-Genomics/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG38-Bovine-Genomics/solution"
				}
			]
		},
		{
			title: "Unit 8: Optional Gold Problem Bank",
			curriculum: [
				{
					title: "Why Gold Needs a Bigger Library",
					content:
						"The `USACO-Gold` repo is broader than the main course by design. A larger technique-indexed library supports pattern recognition at this level because advanced classification depends on seeing many structurally similar problems."
				},
				{
					title: "Advanced DP and Optimization Bank",
					content:
						"Optional DP-heavy and optimization folders include `UG1 Dynamic Programming Practice`, `UG1 Hoof Paper Scissors`, `UG2 Talent Show`, `UG4 Cow Checklist`, `UG5 Marathon`, `UG6 248`, `UG7 Treasure Chest`, and `UG8 Bookshelf`."
				},
				{
					title: "Graph, MST, and Shortest-Path Extensions",
					content:
						"Optional graph-heavy extensions include `UG10 Roadblock`, `UG12/UG24/UG31 Why Did the Cow Cross the Road`, `UG13 Cow Routing`, `UG14 MST II`, `UG15 Superbull`, `UG16 Watering the Fields`, `UG18 I Would Walk 500 Miles`, `UG20 Fenced In`, `UG21 MooTube`, and `UG9 Dijkstra's Algorithm II`."
				},
				{
					title: "Late Gold Counting and Structure Bank",
					content:
						"Additional late-Gold folders include `UG25 Sleepy Cow Sorting`, `UG27 Snow Boots`, `UG28 Cow Poetry`, `UG29 Cowpatibility`, `UG32 Stamp Painting`, `UG36 Circular Barn Revisited`, `UG37 Circular Barn`, `UG38 Bovine Genomics`, `UG-Milk-Visits`, and `UG-Time-is-Mooney`."
				}
			],
			supplementalProjects: [
				{
					id: roadblockSavedItemId,
					title: "Problem: Roadblock",
					content:
						"Use shortest-path sensitivity analysis to deepen understanding of weighted-graph optimization. Start with the original shortest path, test how doubling each edge on that path changes the result, and explain why edges outside the chosen path do not need the same brute-force treatment.",
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/95af2241de8b316112a6a308c2d45819b63ed3e6/UG10-Roadblock/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/95af2241de8b316112a6a308c2d45819b63ed3e6/UG10-Roadblock/solution"
				},
				{
					title: "Problem: Superbull",
					content:
						"Use an MST-style optimization problem as a stronger extension of connectivity and edge-choice reasoning. Translate team pair scores into complete-graph edge weights, choose a maximum spanning tree rather than a minimum one, and justify why connecting all teams once captures the tournament objective.",
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG15-Superbull/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG15-Superbull/solution"
				},
				{
					title: "Problem: Fenced In",
					content:
						"Use a richer connectivity and cost-optimization problem to strengthen MST and graph-structure judgment. Convert fence gaps into grid edge costs, reason about repeated horizontal and vertical connections, and connect the optimized construction to MST principles without materializing unnecessary edges.",
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG20-Fenced-In/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG20-Fenced-In/solution"
				},
				{
					title: "Problem: Sleepy Cow Sorting",
					content:
						"Use a strong ordering and invariants problem to test whether the work can reason about progress without brute force.",
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG25-Sleepy-Cow-Sorting/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG25-Sleepy-Cow-Sorting/solution"
				}
			]
		},
		{
			title: "Dynamic Programming Practice: Practice Studio",
			curriculum: [
				{
					title: "Dynamic Programming Practice: Core Concepts",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle:
							"Dynamic Programming Practice: Practice Studio",
						section: "concepts"
					})
				},
				{
					title: "Dynamic Programming Practice: Guided Example",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle:
							"Dynamic Programming Practice: Practice Studio",
						section: "example"
					})
				},
				{
					title: "Dynamic Programming Practice: Core Project",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle:
							"Dynamic Programming Practice: Practice Studio",
						section: "coreProject",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG1-Dynamic-Programming-Practice/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG1-Dynamic-Programming-Practice/solution"
				},
				{
					title: "Dynamic Programming Practice: Review and Reflection",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle:
							"Dynamic Programming Practice: Practice Studio",
						section: "review"
					})
				}
			],
			supplementalProjects: [
				{
					title: "Dynamic Programming Practice: Extension Challenge",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle:
							"Dynamic Programming Practice: Practice Studio",
						section: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG1-Dynamic-Programming-Practice/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG1-Dynamic-Programming-Practice/solution"
				},
				{
					title: "Cow Checklist",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle:
							"Dynamic Programming Practice: Practice Studio",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG4-Cow-Checklist/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG4-Cow-Checklist/solution"
				},
				{
					title: "Marathon",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle:
							"Dynamic Programming Practice: Practice Studio",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG5-Marathon/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG5-Marathon/solution"
				}
			]
		},
		{
			title: "Hoof Paper Scissors: Practice Studio",
			curriculum: [
				{
					title: "Hoof Paper Scissors: Core Concepts",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Hoof Paper Scissors: Practice Studio",
						section: "concepts"
					})
				},
				{
					title: "Hoof Paper Scissors: Guided Example",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Hoof Paper Scissors: Practice Studio",
						section: "example"
					})
				},
				{
					title: "Hoof Paper Scissors: Core Project",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Hoof Paper Scissors: Practice Studio",
						section: "coreProject",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG1-Hoof-Paper-Scissors/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG1-Hoof-Paper-Scissors/solution"
				},
				{
					title: "Hoof Paper Scissors: Review and Reflection",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Hoof Paper Scissors: Practice Studio",
						section: "review"
					})
				}
			],
			supplementalProjects: [
				{
					title: "Hoof Paper Scissors: Extension Challenge",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Hoof Paper Scissors: Practice Studio",
						section: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG1-Hoof-Paper-Scissors/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG1-Hoof-Paper-Scissors/solution"
				},
				{
					title: "248",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Hoof Paper Scissors: Practice Studio",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG6-248/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG6-248/solution"
				},
				{
					title: "Treasure Chest",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Hoof Paper Scissors: Practice Studio",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG7-Treasure-Chest/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG7-Treasure-Chest/solution"
				}
			]
		},
		{
			title: "Why Did the Cow Cross the Road: Practice Studio",
			curriculum: [
				{
					title: "Why Did the Cow Cross the Road: Core Concepts",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle:
							"Why Did the Cow Cross the Road: Practice Studio",
						section: "concepts"
					})
				},
				{
					title: "Why Did the Cow Cross the Road: Guided Example",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle:
							"Why Did the Cow Cross the Road: Practice Studio",
						section: "example"
					})
				},
				{
					title: "Why Did the Cow Cross the Road: Core Project",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle:
							"Why Did the Cow Cross the Road: Practice Studio",
						section: "coreProject",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG12-Why-Did-the-Cow-Cross-the-Road/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG12-Why-Did-the-Cow-Cross-the-Road/solution"
				},
				{
					title: "Why Did the Cow Cross the Road: Review and Reflection",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle:
							"Why Did the Cow Cross the Road: Practice Studio",
						section: "review"
					})
				}
			],
			supplementalProjects: [
				{
					title: "Why Did the Cow Cross the Road: Extension Challenge",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle:
							"Why Did the Cow Cross the Road: Practice Studio",
						section: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG12-Why-Did-the-Cow-Cross-the-Road/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG12-Why-Did-the-Cow-Cross-the-Road/solution"
				},
				{
					title: "Bookshelf",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle:
							"Why Did the Cow Cross the Road: Practice Studio",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG8-Bookshelf/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG8-Bookshelf/solution"
				},
				{
					id: matrixDijkstraSavedItemId,
					title: "Dijkstra II: Matrix Representation Comparison",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle:
							"Dijkstra II: Matrix Representation Comparison",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG9-Dijkstras-Algorithm-II/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG9-Dijkstras-Algorithm-II/solution"
				}
			]
		},
		{
			title: "Cow Routing: Practice Studio",
			curriculum: [
				{
					title: "Cow Routing: Core Concepts",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Cow Routing: Practice Studio",
						section: "concepts"
					})
				},
				{
					title: "Cow Routing: Guided Example",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Cow Routing: Practice Studio",
						section: "example"
					})
				},
				{
					title: "Cow Routing: Core Project",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Cow Routing: Practice Studio",
						section: "coreProject",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG13-Cow-Routing/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG13-Cow-Routing/solution"
				},
				{
					title: "Cow Routing: Review and Reflection",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Cow Routing: Practice Studio",
						section: "review"
					})
				}
			],
			supplementalProjects: [
				{
					title: "Cow Routing: Extension Challenge",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Cow Routing: Practice Studio",
						section: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG13-Cow-Routing/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG13-Cow-Routing/solution"
				},
				{
					title: "Cow Routing Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Cow Routing: Practice Studio",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG-01-applied-studio-13-cow-routing-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG-01-applied-studio-13-cow-routing-supplemental-2/solution"
				},
				{
					title: "Cow Routing Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Cow Routing: Practice Studio",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG-02-applied-studio-13-cow-routing-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG-02-applied-studio-13-cow-routing-supplemental-3/solution"
				}
			]
		},
		{
			title: "MST II: Practice Studio",
			curriculum: [
				{
					title: "MST II: Core Concepts",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "MST II: Practice Studio",
						section: "concepts"
					})
				},
				{
					title: "MST II: Guided Example",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "MST II: Practice Studio",
						section: "example"
					})
				},
				{
					title: "MST II: Core Project",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "MST II: Practice Studio",
						section: "coreProject",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG14-MST-II/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG14-MST-II/solution"
				},
				{
					title: "MST II: Review and Reflection",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "MST II: Practice Studio",
						section: "review"
					})
				}
			],
			supplementalProjects: [
				{
					title: "MST II: Extension Challenge",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "MST II: Practice Studio",
						section: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG14-MST-II/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG14-MST-II/solution"
				},
				{
					title: "MST II Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "MST II: Practice Studio",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG-03-applied-studio-14-mst-ii-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG-03-applied-studio-14-mst-ii-supplemental-2/solution"
				},
				{
					title: "MST II Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "MST II: Practice Studio",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG-04-applied-studio-14-mst-ii-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG-04-applied-studio-14-mst-ii-supplemental-3/solution"
				}
			]
		},
		{
			title: "Watering the Fields: Practice Studio",
			curriculum: [
				{
					title: "Watering the Fields: Core Concepts",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Watering the Fields: Practice Studio",
						section: "concepts"
					})
				},
				{
					title: "Watering the Fields: Guided Example",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Watering the Fields: Practice Studio",
						section: "example"
					})
				},
				{
					title: "Watering the Fields: Core Project",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Watering the Fields: Practice Studio",
						section: "coreProject",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG16-Watering-the-Fields/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG16-Watering-the-Fields/solution"
				},
				{
					title: "Watering the Fields: Review and Reflection",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Watering the Fields: Practice Studio",
						section: "review"
					})
				}
			],
			supplementalProjects: [
				{
					title: "Watering the Fields: Extension Challenge",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Watering the Fields: Practice Studio",
						section: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG16-Watering-the-Fields/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG16-Watering-the-Fields/solution"
				},
				{
					title: "Watering the Fields Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Watering the Fields: Practice Studio",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG-05-applied-studio-15-watering-the-fields-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG-05-applied-studio-15-watering-the-fields-supplemental-2/solution"
				},
				{
					title: "Watering the Fields Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Watering the Fields: Practice Studio",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG-06-applied-studio-15-watering-the-fields-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG-06-applied-studio-15-watering-the-fields-supplemental-3/solution"
				}
			]
		},
		{
			title: "I Would Walk 500 Miles: Practice Studio",
			curriculum: [
				{
					title: "I Would Walk 500 Miles: Core Concepts",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "I Would Walk 500 Miles: Practice Studio",
						section: "concepts"
					})
				},
				{
					title: "I Would Walk 500 Miles: Guided Example",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "I Would Walk 500 Miles: Practice Studio",
						section: "example"
					})
				},
				{
					title: "I Would Walk 500 Miles: Core Project",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "I Would Walk 500 Miles: Practice Studio",
						section: "coreProject",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG18-I-Would-Walk-500-Miles/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG18-I-Would-Walk-500-Miles/solution"
				},
				{
					title: "I Would Walk 500 Miles: Review and Reflection",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "I Would Walk 500 Miles: Practice Studio",
						section: "review"
					})
				}
			],
			supplementalProjects: [
				{
					title: "I Would Walk 500 Miles: Extension Challenge",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "I Would Walk 500 Miles: Practice Studio",
						section: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG18-I-Would-Walk-500-Miles/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG18-I-Would-Walk-500-Miles/solution"
				},
				{
					title: "I Would Walk 500 Miles Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "I Would Walk 500 Miles: Practice Studio",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG-07-applied-studio-16-i-would-walk-500-miles-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG-07-applied-studio-16-i-would-walk-500-miles-supplemental-2/solution"
				},
				{
					title: "I Would Walk 500 Miles Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "I Would Walk 500 Miles: Practice Studio",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG-08-applied-studio-16-i-would-walk-500-miles-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG-08-applied-studio-16-i-would-walk-500-miles-supplemental-3/solution"
				}
			]
		},
		{
			title: "Talent Show: Practice Studio",
			curriculum: [
				{
					title: "Talent Show: Core Concepts",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Talent Show: Practice Studio",
						section: "concepts"
					})
				},
				{
					title: "Talent Show: Guided Example",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Talent Show: Practice Studio",
						section: "example"
					})
				},
				{
					title: "Talent Show: Core Project",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Talent Show: Practice Studio",
						section: "coreProject",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG2-Talent-Show/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG2-Talent-Show/solution"
				},
				{
					title: "Talent Show: Review and Reflection",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Talent Show: Practice Studio",
						section: "review"
					})
				}
			],
			supplementalProjects: [
				{
					title: "Talent Show: Extension Challenge",
					content: buildImplementationLabGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Talent Show: Practice Studio",
						section: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG2-Talent-Show/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG2-Talent-Show/solution"
				},
				{
					title: "Talent Show Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Talent Show: Practice Studio",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG-09-applied-studio-17-talent-show-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG-09-applied-studio-17-talent-show-supplemental-2/solution"
				},
				{
					title: "Talent Show Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "USACO Gold",
						moduleTitle: "Talent Show: Practice Studio",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG-10-applied-studio-17-talent-show-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/USACO-Gold/tree/main/UG-10-applied-studio-17-talent-show-supplemental-3/solution"
				}
			]
		},
		{
			id: usacoGoldTreasureInputAppendixId,
			kind: "appendix",
			title: "Treasure Chest Worked Example",
			curriculum: [
				{
					id: `${usacoGoldTreasureInputAppendixId}-curriculum-usaco-gold-asset-status`,
					title: "Treasure Chest Sample Input",
					contentKind: "reading",
					content: [
						`Open the [Treasure Chest project](/courses#${treasureChestStudioId}-${treasureChestItemId}) and import its starter into the IDE. The supplied \`treasure.in\` contains four coins worth 30, 25, 10 and 35. A completed program writes 60 to \`treasure.out\`.`,
						"To trace a second case, replace `treasure.in` with the following. The first line gives the coin count. Each remaining line gives one coin value in order.",
						"```text\n4\n8\n15\n3\n7\n```",
						"Take 7 from the right. The opponent can take 8 or 3, leaving 15 exposed in either case. Taking 15 gives a total of 22. If the first move takes 8 instead, the opponent can take 15 and hold the first player to 15. Predict the result before running the program, then compare the two first moves in a walkthrough."
					].join("\n\n")
				}
			],
			supplementalProjects: []
		}
	]
};

const USACO_GOLD_CONTESTS = "https://usaco.org/index.php?page=contests";
const USACO_GOLD_RULES = "https://usaco.org/index.php?page=instructions";
const USACO_GOLD_DETAILS = "https://usaco.org/index.php?page=details";
const USACO_GOLD_GUIDE = "https://usaco.guide/gold";
const USACO_GOLD_RANGE_GUIDE =
	"https://usaco.guide/gold/point-update-range-sum";
const USACO_GOLD_EULER_GUIDE = "https://usaco.guide/gold/tree-euler";
const USACO_GOLD_TREE_DP_GUIDE = "https://usaco.guide/gold/dp-trees";
const USACO_GOLD_REROOTING_GUIDE = "https://usaco.guide/gold/all-roots";
const USACO_GOLD_BITMASK_GUIDE = "https://usaco.guide/gold/dp-bitmasks";
const USACO_GOLD_2026_THIRD_RESULTS =
	"https://usaco.org/index.php?page=season26contest3results";

const USACO_GOLD_PRIMARY_TITLES = new Set([
	"USG0 Setup and Gold Mindset",
	"Unit 1: Dynamic Programming Foundations",
	"Unit 2: Shortest Paths and Weighted Graphs",
	"Unit 3: MSTs, DSU, and Connectivity Optimization",
	"Unit 4: Fenwick Trees, Ordering, and Range Structure",
	"Unit 5: Advanced Graph Modeling and Geometry-Flavored Problems",
	"Unit 6: Advanced DP and Combinatorics",
	"Unit 7: Gold Capstone Sets"
]);

const USACO_GOLD_FLOW: Record<
	string,
	{
		title: string;
		estimatedTime: string;
		keyBlocks: string[];
		flowNote: string;
		workedExample: string;
		masteryCheck: string;
	}
> = {
	"USG0 Setup and Gold Mindset": {
		title: "USG0 Setup, Contest Contract, and Gold Mindset",
		estimatedTime: "3 sessions · 60–90 minutes each",
		keyBlocks: [
			"Silver readiness",
			"current Gold rules",
			"certified result window",
			"language and I/O workflow",
			"complexity budget",
			"protected practice"
		],
		flowNote:
			"Verify independent Silver fluency, establish one reliable Gold contest language and standard-I/O workflow, read the live Gold and certified-result rules, and begin a proof-and-counterexample log before adding advanced algorithms.",
		workedExample:
			"Count pairs `i < j` with `a[i] > a[j]` in `[3,1,2]`. Direct enumeration finds two pairs. A merge-based count splits the array into `[3]` and `[1,2]`. When the merge takes 1, the remaining 3 adds one pair. Taking 2 adds another. In a larger merge, taking a right-side value smaller than the first unused left value adds one pair for every unused left value, since that half is sorted. Counting during merges costs `O(n log n)` time and `O(n)` extra space.",
		masteryCheck:
			"Compare both methods on `[2,2,1]`. The result is 2 because equal values form no pair. At 200,000 values, a direct scan over all pairs can take about 20 billion comparisons. Use the direct count as an independent oracle for small inputs and store the full-size answer in a 64-bit integer."
	},
	"Unit 1: Dynamic Programming Foundations": {
		title: "Unit 1: Dynamic Programming, Knapsack, and State Design",
		estimatedTime: "7 sessions · 60–100 minutes each",
		keyBlocks: [
			"state definition",
			"base cases",
			"push and pull transitions",
			"evaluation order",
			"knapsack and grid DP",
			"slow oracle"
		],
		flowNote:
			"Design states from the minimum information needed for future choices, prove transitions and evaluation order, validate against a slow oracle, and transfer the same discipline to knapsack and grid-state problems.",
		workedExample:
			"With capacity 5, choose each of the weight-value pairs `(2,4)`, `(3,5)`, and `(4,7)` at most once. Define `best[c]` as the greatest value possible within capacity `c` using only the items processed so far. Start with all zeros. For an item of weight `w` and value `v`, compare the current `best[c]` with `best[c-w] + v`. Process capacities from largest to smallest so `best[c-w]` still belongs to the previous step. The first item yields `[0,0,4,4,4,4]`, and the second yields `[0,0,4,5,5,9]`. The final item raises `best[4]` to 7 while `best[5]` stays 9.",
		masteryCheck:
			"Trace the first item with capacities visited in ascending order. Capacity 4 reads the new value at capacity 2 and incorrectly gives 8 by reusing the same item. Enumerate all eight subsets to verify the final answer of 9. The table uses `O(capacity)` space and the updates take `O(items × capacity)` time."
	},
	"Unit 2: Shortest Paths and Weighted Graphs": {
		title: "Unit 2: Shortest Paths, DAGs, and Weighted Graphs",
		estimatedTime: "7 sessions · 60–100 minutes each",
		keyBlocks: [
			"weighted graph model",
			"relaxation invariant",
			"shortest-path selection",
			"topological ordering",
			"DAG dynamic programming",
			"complexity proof"
		],
		flowNote:
			"Choose a shortest-path method from edge weights, source count, and graph size; reject stale priority-queue work; and use topological order when dependencies form a DAG.",
		workedExample:
			"Use directed edges `A→B:6`, `A→C:2`, `C→B:1`, `B→D:3`, and `C→D:8`. From A, the heap first records tentative distances 6 to B and 2 to C. Popping C lowers B to 3 and discovers D at 10. Popping B at 3 lowers D to 6. Skip the older B entry at 6 and the older D entry at 10 because their keys differ from the current best distances. With nonnegative weights, a minimum current heap entry cannot be improved through a later vertex.",
		masteryCheck:
			"Change `A→B` to 2, `A→C` to 5, and `C→B` to −4. Finalizing B at distance 2 would miss the distance 1 through C. This graph is still acyclic, so relax in the topological order A, C, B, D. That gives distances 0, 5, 1, and 4 in that order. Include a disconnected vertex and mark its distance unreachable."
	},
	"Unit 3: MSTs, DSU, and Connectivity Optimization": {
		title: "Unit 3: MSTs, DSU, and Connectivity Proofs",
		estimatedTime: "6 sessions · 60–100 minutes each",
		keyBlocks: [
			"component invariant",
			"path compression",
			"union by size",
			"Kruskal and Prim",
			"cut and exchange proof",
			"connectivity threshold"
		],
		flowNote:
			"Maintain an exact disjoint-set component invariant, compare Kruskal and Prim from the graph representation, and justify every accepted edge with a cut or exchange argument.",
		workedExample:
			"Sort undirected edges `AB:1`, `BC:2`, `AC:2`, `CD:4`, and `BD:5` by weight. Initially each vertex is a separate disjoint-set component. Accept AB, then accept one of BC or AC. Reject the other weight-2 edge since its endpoints already share a component. Accept CD to join the two remaining components. The three chosen edges form a spanning tree of weight 7. A minimum-weight edge across a cut that separates a current component from the rest can be added by exchanging it for an edge of no smaller weight.",
		masteryCheck:
			"Swap the tie order of AC and BC. Check that the selected edges may differ and the total stays 7. Then remove every edge touching D. The algorithm ends with two components and a minimum spanning forest of weight 3. The edge count and component count show why that result fails a spanning-tree requirement."
	},
	"Unit 4: Fenwick Trees, Ordering, and Range Structure": {
		title: "Unit 4: Fenwick and Segment Trees, Ordering, and Range Structure",
		estimatedTime: "7 sessions · 60–100 minutes each",
		keyBlocks: [
			"point update",
			"prefix and range query",
			"Fenwick tree",
			"segment tree",
			"coordinate compression",
			"inversion counting"
		],
		flowNote:
			"Choose the smallest range structure whose updates and queries match the statement, derive index boundaries before coding, and connect compressed order statistics to inversion and sweep problems.",
		workedExample:
			"Store `[2,1,4,3]` in a one-based Fenwick tree for sums. Entry `i` covers the last `i & -i` positions ending at `i`, so the four tree entries are `[2,3,4,10]`. Prefix 3 reads entries 3 and 2, yielding 7. The inclusive range from 2 to 3 has sum `prefix(3) - prefix(1) = 5`. Adding 5 at index 2 changes tree entries 2 and 4 to 8 and 15. The same range query now gives 10. Prefix queries subtract the lowest set bit to reach the previous block, while updates add it to reach the next covering block.",
		masteryCheck:
			"Trace a prefix ending at 0 and a sum over the entire array after the update. The results are 0 and 15. For a range-minimum query, subtracting two prefix minima fails to recover the requested minimum. Use a segment tree whose parent stores the smaller minimum of its two child intervals. Both structures support their respective point updates and range queries in logarithmic time."
	},
	"Unit 5: Advanced Graph Modeling and Geometry-Flavored Problems": {
		title: "Unit 5: Tree Algorithms, Euler Tours, and Advanced Graph Modeling",
		estimatedTime: "7 sessions · 60–100 minutes each",
		keyBlocks: [
			"tree rooting",
			"Euler tour flattening",
			"subtree range",
			"tree dynamic programming",
			"rerooting",
			"state-graph modeling"
		],
		flowNote:
			"Root trees only when it clarifies state, flatten subtrees into ranges with Euler-tour timestamps, build and reroot tree DP, and preserve the existing graph and geometry projects as model-selection practice.",
		workedExample:
			"Root a tree at A with edges AB, AC, BD, and BE. Give A, B, C, D, and E weights 2, 3, 5, 7, and 11. A depth-first preorder A, B, D, E, C gives the flat array `[2,3,7,11,5]`. Record an entry timestamp before visiting children and an exclusive exit timestamp after visiting all descendants. B occupies `[1,4)`, so its subtree sum is 21. A's interval is `[0,5)`, and a leaf occupies exactly one index.",
		masteryCheck:
			"Reroot at E and predict B's subtree sum before drawing a new traversal. It now contains B, D, A, and C and sums to 17. For a separate rerooting check, compute the sum of distances from A as 6. Moving the root from A to B shortens the distance to the three nodes in B's original subtree by one and lengthens the other two by one, giving 5. Compare this with the distances counted directly from B."
	},
	"Unit 6: Advanced DP and Combinatorics": {
		title: "Unit 6: Advanced DP, Bitmask State, and Combinatorics",
		estimatedTime: "7 sessions · 60–110 minutes each",
		keyBlocks: [
			"bitmask state",
			"range and digit DP awareness",
			"modular arithmetic",
			"combinatorics",
			"modular inverse",
			"transition proof"
		],
		flowNote:
			"Extend state design to subsets and other compact dimensions, separate counting logic from modular implementation, and use range or digit DP only when the state and complexity genuinely fit.",
		workedExample:
			"Assign three people to separate tasks using cost rows `[2,4,7]`, `[3,1,6]`, and `[5,8,2]`. Let `best[mask]` be the minimum cost of assigning the first `popcount(mask)` people to exactly the occupied tasks. Initialize the empty mask to zero and the other states to infinity. For each unused bit, add that task to the mask, add its cost for the next person, and keep the smaller candidate. Number tasks from 0. Choosing tasks 0, 1, and 2 in order visits masks `001`, `011`, and `111` with costs 2, 3, and 5.",
		masteryCheck:
			"Enumerate the six assignments to verify that 5 is the minimum. Change person 0's cost for task 0 to 10. The new optimum is 9 by choosing tasks 1, 0, and 2. Explain why the mask already identifies the next person and why there are `2^n` states with up to `n` transitions each."
	},
	"Unit 7: Gold Capstone Sets": {
		title: "Unit 7: Protected Gold Sets, Postmortems, and Platinum Readiness",
		estimatedTime: "8–10 sessions · 90–240 minutes each",
		keyBlocks: [
			"current official set",
			"four-hour protected mock",
			"certified-mode rehearsal",
			"subtask strategy",
			"delayed rewrite",
			"Gold or Platinum next step"
		],
		flowNote:
			"Calibrate with recent official Gold tasks, complete protected four-hour sets, repair failures through delayed independent rewrites, and use repeated results to choose continued Gold work or a Platinum transition.",
		workedExample:
			"Suppose a shortest-path solution passes the tiny sample and then fails on large weights. A three-vertex path with two edges of weight 1,500,000,000 is enough to expose the issue. Each edge fits a signed 32-bit integer, but the total distance of 3,000,000,000 exceeds its maximum. Trace the relaxation in the type actually used for the addition and for the heap key. Both must carry the same valid distance. Choose a 64-bit representation and a sentinel above the maximum feasible path total, and avoid adding an edge to an unreachable distance.",
		masteryCheck:
			"Keep the failing source and case in the postmortem. Then verify the rewrite on that path, an unreachable vertex, and a competing shorter route. Classify the failure as a representation error because the relaxation argument stayed valid. Explain the path-weight bound before the next timed set. Keep any shared diagnosis and solution comparison outside the protected timer."
	}
};

function goldOptionPath(title: string) {
	return /extension|advanced|full gold repo|treasure|248|bookshelf|dijkstras algorithm ii|transfer practice|lights out|circular barn|bovine genomics|superbull|fenced in|roadblock/i.test(
		title
	)
		? ("challenge" as const)
		: ("choice" as const);
}

function insertGoldItem(
	items: RawCourseModuleItem[],
	beforeTitle: string,
	item: RawCourseModuleItem
) {
	const index = items.findIndex(candidate => candidate.title === beforeTitle);
	if (index === -1) return [...items, item];
	return [...items.slice(0, index), item, ...items.slice(index)];
}

function decorateGoldModule(
	module: RawCourse["modules"][number]
): RawCourse["modules"][number] {
	const flow = USACO_GOLD_FLOW[module.title];
	let curriculum: RawCourseModuleItem[] = module.curriculum.map(item => ({
		...item,
		learningPath: "core" as const
	}));
	const coreProjectTitle = curriculum.at(-1)?.title ?? "";

	if (module.title === "USG0 Setup and Gold Mindset") {
		curriculum = insertGoldItem(curriculum, coreProjectTitle, {
			title: "Current Gold Contest and Certified-Result Contract",
			content: [
				"**Format:** A normal online contest usually uses one continuous four-hour window; the US Open uses five hours. The live schedule, promotion cutoff, problem count, and special event conditions remain authoritative.",
				"",
				"**Certified Gold result:** Gold problems are currently released at 12:00 p.m. ET on Saturday. A start between 12:00 and 12:15 earns a certified score, and a certified result is required for promotion from Gold to Platinum. Recheck this rule before every event.",
				"",
				"**Promotion:** A perfect score can promote during a contest; other promotion cutoffs vary by contest. Treat every published cutoff as evidence about that set, not a permanent target.",
				"",
				"**I/O:** Current problems use statement-specified standard input and output. Print no prompts or debug text, check 64-bit range, honor aggregate test-case bounds, and match every required newline."
			].join("\n"),
			projectLink: USACO_GOLD_DETAILS,
			learningPath: "core"
		});
		curriculum = insertGoldItem(curriculum, coreProjectTitle, {
			title: "Active-Contest Integrity and Protected Practice",
			content: [
				"**Active-contest boundary:** Work alone. Generative AI, Copilot-style assistance, discussion, shared code, prewritten templates, solution resources, and automated submissions are prohibited. Only basic language syntax, library, and input/output references are permitted.",
				"",
				"**Course practice:** Guided hints and editorial comparison occur only after a preserved attempt. A protected mock begins from empty files and follows the active-contest boundary for its full timer.",
				"",
				"**Evidence:** Retain source, submissions, judge outcomes, timing notes, and the smallest counterexample. Write the postmortem after the timer ends."
			].join("\n"),
			projectLink: USACO_GOLD_RULES,
			learningPath: "core"
		});
		curriculum = insertGoldItem(curriculum, coreProjectTitle, {
			title: "Gold Language, Numeric, and Performance Contract",
			content: [
				"USACO currently accepts C, C++, Java, and Python, but higher-division full solutions may exceed Python's practical speed even with a larger time allowance. C++ is the only language supported at IOI. Select one contest language before a training block and learn its fast input, priority queues, ordered containers, recursion limits, integer widths, and memory costs.",
				"",
				"Estimate operations and storage before coding. Use 64-bit integers whenever sums, products, path lengths, or counts can exceed 32-bit range, and verify the live compiler or interpreter versions instead of relying on an old course note."
			].join("\n"),
			projectLink: USACO_GOLD_RULES,
			learningPath: "core"
		});
	}

	if (module.title === "Unit 1: Dynamic Programming Foundations") {
		curriculum = insertGoldItem(curriculum, coreProjectTitle, {
			title: "DP State, Transition, and Validation Contract",
			content: [
				"**State:** Write one sentence defining exactly what `dp[state]` means and which choices from the original problem are already fixed.",
				"**Base and order:** List base cases, whether transitions push or pull, and the evaluation order that guarantees dependencies are ready.",
				"**Complexity:** Count reachable states and transitions per state; include memory and any dimension compression.",
				"**Validation:** First implement or reason through a slower correct oracle, compare random tiny cases, and preserve the smallest mismatch before optimizing."
			].join("\n"),
			projectLink: USACO_GOLD_GUIDE,
			learningPath: "core"
		});
		curriculum = insertGoldItem(curriculum, coreProjectTitle, {
			title: "Knapsack and Grid-State Transfer",
			content:
				"Practice 0–1 and bounded-choice knapsack, then transfer the same state discipline to paths on grids. Identify when iteration direction prevents reusing an item, when obstacles or string alignment create a two-dimensional state, and when rolling rows preserve every dependency. The table shape is a consequence of the recurrence, not the starting point.",
			projectLink: "https://usaco.guide/gold/knapsack",
			learningPath: "core"
		});
	}

	if (module.title === "Unit 2: Shortest Paths and Weighted Graphs") {
		curriculum = insertGoldItem(curriculum, coreProjectTitle, {
			title: "Shortest-Path Selection and Relaxation Contract",
			content: [
				"Choose BFS for unit edges, 0–1 BFS for binary weights, Dijkstra for nonnegative weights, Bellman–Ford when negative edges require it, and Floyd–Warshall only when the graph is small enough for all-pairs cubic work.",
				"",
				"For every method, define the distance meaning, unreachable sentinel, relaxation condition, numeric range, and proof for when a value becomes final. In Dijkstra, permit duplicate queue entries and discard any entry whose distance is no longer current."
			].join("\n"),
			projectLink: "https://usaco.guide/gold/shortest-paths",
			learningPath: "core"
		});
		curriculum = insertGoldItem(curriculum, coreProjectTitle, {
			title: "Topological Ordering and DAG Dynamic Programming",
			content:
				"When directed dependencies have no cycle, compute a topological order and process each edge only after its predecessor state is ready. Define how indegrees or DFS finish order prove the ordering, detect a cycle rather than silently producing a partial order, and use the order for longest paths, counts, or reachability DP on a DAG.",
			projectLink: "https://usaco.guide/gold/toposort",
			learningPath: "core"
		});
	}

	if (module.title === "Unit 3: MSTs, DSU, and Connectivity Optimization") {
		curriculum = insertGoldItem(curriculum, coreProjectTitle, {
			title: "DSU, Kruskal, Prim, and MST Proof Contract",
			content: [
				"**DSU:** Each representative identifies one current component. Use path compression plus union by size or rank, and count a successful merge only when representatives differ.",
				"**Kruskal:** Process edges in nondecreasing weight and justify a chosen edge through the cut or exchange property.",
				"**Prim:** Maintain the cheapest edge that can expand the current tree; reject stale candidates and compare its representation cost with Kruskal.",
				"**Boundary:** Detect disconnected input, equal-weight ties, overflow in total cost, and problems asking for a threshold or forest rather than one MST."
			].join("\n"),
			projectLink: USACO_GOLD_GUIDE,
			learningPath: "core"
		});
	}

	if (
		module.title === "Unit 4: Fenwick Trees, Ordering, and Range Structure"
	) {
		curriculum = insertGoldItem(curriculum, coreProjectTitle, {
			title: "Fenwick-versus-Segment-Tree Contract",
			content: [
				"Use a Fenwick tree for compact invertible prefix aggregation such as sums, or a segment tree when the merge operation, query shape, or stored node information needs more flexibility.",
				"",
				"Define whether indices are zero- or one-based, whether ranges are closed or half-open, what each internal node stores, and how a point update changes every affected aggregate. Test one element, the first and last index, an empty range if permitted, and repeated updates."
			].join("\n"),
			projectLink: USACO_GOLD_RANGE_GUIDE,
			learningPath: "core"
		});
		curriculum = insertGoldItem(curriculum, coreProjectTitle, {
			title: "Compressed Order Statistics and Inversion Counting",
			content:
				"Compress values only when relative order and equality are sufficient, preserve a reverse map when original values remain observable, and count each pair exactly once. Use a Fenwick tree, segment tree, ordered set, or merge-sort counting according to the required updates. Compare against an `O(n²)` inversion oracle on tiny permutations.",
			projectLink: USACO_GOLD_RANGE_GUIDE,
			learningPath: "core"
		});
	}

	if (
		module.title ===
		"Unit 5: Advanced Graph Modeling and Geometry-Flavored Problems"
	) {
		curriculum = insertGoldItem(curriculum, coreProjectTitle, {
			title: "Euler-Tour Flattening and Subtree Ranges",
			content: [
				"Root the tree and assign each vertex an entry time before exploring its children. A subtree then occupies one contiguous interval from `tin[v]` through `tout[v]` under the chosen convention.",
				"",
				"Prove the interval convention on a tiny tree, skip the parent edge, and combine the flattened array with a Fenwick or segment tree for subtree queries and point updates."
			].join("\n"),
			projectLink: USACO_GOLD_EULER_GUIDE,
			learningPath: "core"
		});
		curriculum = insertGoldItem(curriculum, coreProjectTitle, {
			title: "Tree DP and Rerooting Contract",
			content: [
				"**First pass:** Define a subtree state and combine child contributions in postorder.",
				"**All roots:** Identify what contribution is lost and gained when the root crosses one edge; carry the outside-subtree information in a second traversal.",
				"**Proof:** Explain why each directed parent-child relation is processed a constant number of times and why the rerooted value includes every vertex exactly once.",
				"**Safety:** Use iterative traversal when depth can exceed the language stack."
			].join("\n"),
			projectLink: USACO_GOLD_TREE_DP_GUIDE,
			solutionLink: USACO_GOLD_REROOTING_GUIDE,
			learningPath: "core"
		});
	}

	if (module.title === "Unit 6: Advanced DP and Combinatorics") {
		curriculum = insertGoldItem(curriculum, coreProjectTitle, {
			title: "Bitmask, Range, and Digit-DP Scope Ladder",
			content:
				"Use bitmask DP when a small set of independent choices makes subsets the natural state, with complexity stated in terms of `2^n`. Treat range DP and digit DP as specialized extensions: define interval boundaries or digit-prefix restrictions precisely, and reject the method when the state count multiplied by transition cost exceeds the full constraints.",
			projectLink: USACO_GOLD_BITMASK_GUIDE,
			learningPath: "core"
		});
		curriculum = insertGoldItem(curriculum, coreProjectTitle, {
			title: "Modular Arithmetic and Combinatorics Contract",
			content: [
				"State what is being counted before applying a modulus. Normalize subtraction, multiply in a wide enough type, and use a modular inverse only when the modulus and denominator make the inverse valid.",
				"",
				"For combinations, precompute factorials and inverse factorials only within the proven maximum input; for tree or DP counting, separate the structural recurrence from the modular operations and verify tiny answers by enumeration."
			].join("\n"),
			projectLink: "https://usaco.guide/gold/modular",
			learningPath: "core"
		});
	}

	if (module.title === "Unit 7: Gold Capstone Sets") {
		curriculum = insertGoldItem(curriculum, coreProjectTitle, {
			title: "Current Gold Archive and Analysis-Mode Workflow",
			content:
				"Use the official contest archive to select recent Gold tasks, download released test data and solutions only after an attempt, and submit in analysis mode for judge feedback. Read all problems before choosing an order, identify available subtasks, and preserve the last timed submission before beginning post-contest repair.",
			projectLink: USACO_GOLD_CONTESTS,
			learningPath: "core"
		});
		curriculum = insertGoldItem(curriculum, coreProjectTitle, {
			title: "2026 Third-Contest Gold Calibration",
			content:
				"Use the official 2026 third-contest Gold set—`Good Cyclic Shifts`, `Picking Flowers`, and `Random Tree Generation`—as a recent three-problem calibration. Its released analyses combine inversion/range structure and prefix reasoning, layered graph DP, modular inverses, subtree sizes, and tree rerooting. The reported 750 promotion cutoff belongs to this contest, and Gold-to-Platinum promotion still requires a certified result under the live rules.",
			projectLink: USACO_GOLD_2026_THIRD_RESULTS,
			learningPath: "core"
		});
		curriculum = insertGoldItem(curriculum, coreProjectTitle, {
			title: "Protected Gold Mock and Postmortem Contract",
			content: [
				"**Mock:** Use three unseen Gold problems, one continuous four-hour timer, an empty file per problem, permitted syntax/library references only, and no AI, hints, discussion, templates, or solution viewing.",
				"**During the timer:** Record statement triage, estimated complexity, subtask opportunities, attempt order, submission time, and judge outcome without turning the log into outside assistance.",
				"**Postmortem:** Preserve every partial attempt, classify the failure, find the smallest counterexample, study the released analysis, then complete a delayed rewrite from an empty file.",
				"**Certified rehearsal:** Occasionally begin exactly on a scheduled start and use the full contest setup, while clearly distinguishing a course rehearsal from an official certified score."
			].join("\n"),
			projectLink: USACO_GOLD_RULES,
			learningPath: "core"
		});
		curriculum = insertGoldItem(curriculum, coreProjectTitle, {
			title: "Continue in Gold or Pursue Platinum",
			content:
				"Across at least two protected Gold mocks, demonstrate one independent full solve per set, meaningful verified partial progress on another problem, a correct delayed rewrite, and clear explanations of state, invariant, proof, and full-constraint complexity. Continue targeted Gold practice when one family remains fragile. Pursue Platinum study only when this evidence is repeatable; the official certified promotion result remains the authority for contest division.",
			projectLink: USACO_GOLD_DETAILS,
			learningPath: "core"
		});
	}

	curriculum = curriculum.map((item, index) => ({
		...item,
		contentKind: index === 0 ? "reading" : item.contentKind,
		content:
			index === 0
				? [
						`**Course flow:** ${flow.flowNote}`,
						item.content,
						`**Worked example**\n\n${flow.workedExample}`,
						`**Mastery check**\n\n${flow.masteryCheck}`
					].join("\n\n")
				: item.content
	}));

	return {
		...module,
		title: flow.title,
		estimatedTime: flow.estimatedTime,
		keyBlocks: flow.keyBlocks,
		curriculum,
		supplementalProjects: module.supplementalProjects.map(item => ({
			...item,
			learningPath: goldOptionPath(item.title)
		}))
	};
}

function buildGoldProblemBankAppendix(
	module: RawCourse["modules"][number]
): RawCourse["modules"][number] {
	return {
		kind: "appendix",
		title: "Optional Gold Problem Bank",
		estimatedTime:
			"Choose targeted problems after a unit gate or contest postmortem",
		keyBlocks: [
			"pattern repair",
			"historical archive",
			"starter and solution pairs",
			"analysis-mode retry",
			"spaced independent solve"
		],
		curriculum: [
			{
				title: "Problem Bank Scope Guide",
				aliases: [
					"usaco-gold-optional-gold-problem-bank-supplemental-core-project-optional-gold-problem-bank",
					"usaco-gold-optional-gold-problem-bank-supplemental-problem-bank-full-gold-repo"
				],
				contentKind: "reading",
				preserveInstructions: true,
				preserveAssignment: true,
				content: [
					"Choose an optional problem to practice an algorithm, proof, or implementation skill identified in a unit or postmortem. Use Roadblock to explain which edge changes can affect a shortest path, or Sleepy Cow Sorting to trace how insertion positions change while sorting. Open the starter from the selected problem card.",
					"Preserve the first attempt and diagnose a concrete failure before comparing it with the reference. In a later session, rewrite from an empty file and verify both the repair and its complexity. The [full Gold problem library](https://github.com/instruction-material/USACO-Gold/tree/main) includes more training problems."
				].join("\n\n"),
				learningPath: "core"
			}
		],
		supplementalProjects: [
			...module.curriculum,
			...module.supplementalProjects
		].map(item => ({
			...item,
			learningPath: goldOptionPath(item.title)
		}))
	};
}

function buildGoldStudioAppendix(
	modules: RawCourse["modules"]
): RawCourse["modules"][number] {
	return {
		kind: "appendix",
		title: "Optional Historical and Applied Gold Studios",
		estimatedTime:
			"Choose one studio for a diagnosed algorithm or implementation gap",
		keyBlocks: [
			"guided reconstruction",
			"historical Gold practice",
			"implementation fluency",
			"transfer problem",
			"delayed rewrite"
		],
		curriculum: [
			{
				title: "Studio Scope Guide",
				content:
					"**Course flow:** These eight studios preserve the complete guided practice collection without placing every repository folder in the required spine. Choose one when a specific DP, shortest-path, MST, range-structure, or implementation weakness remains after the matching unit; close reference code before the transfer attempt.",
				learningPath: "core"
			}
		],
		supplementalProjects: modules.flatMap(module =>
			[...module.curriculum, ...module.supplementalProjects].map(
				item => ({
					...item,
					learningPath: goldOptionPath(item.title)
				})
			)
		)
	};
}

placeGoldSetupProjects(usacoGoldSourceCourse);

const usacoGoldPrimaryModules = usacoGoldSourceCourse.modules
	.filter(module => USACO_GOLD_PRIMARY_TITLES.has(module.title))
	.map(decorateGoldModule);
const usacoGoldProblemBank = usacoGoldSourceCourse.modules.find(
	module => module.title === "Unit 8: Optional Gold Problem Bank"
);
const usacoGoldStudios = usacoGoldSourceCourse.modules.filter(
	module =>
		!USACO_GOLD_PRIMARY_TITLES.has(module.title) &&
		module.title !== "Unit 8: Optional Gold Problem Bank" &&
		module.id !== usacoGoldTreasureInputAppendixId
);
const usacoGoldInputAppendix = usacoGoldSourceCourse.modules.find(
	module => module.id === usacoGoldTreasureInputAppendixId
);

if (!usacoGoldProblemBank) {
	throw new Error("USACO Gold optional problem bank is missing.");
}

if (!usacoGoldInputAppendix) {
	throw new Error("USACO Gold Treasure Chest example is missing.");
}

export const usacoGoldCourse: RawCourse = {
	...usacoGoldSourceCourse,
	modules: [
		...usacoGoldPrimaryModules,
		buildGoldProblemBankAppendix(usacoGoldProblemBank),
		buildGoldStudioAppendix(usacoGoldStudios),
		usacoGoldInputAppendix
	]
};

// Preserve the observed normalized identities before pinning the newly accepted roles.
for (const module of usacoGoldCourse.modules) {
	for (const item of [...module.curriculum, ...module.supplementalProjects]) {
		const lab = goldImplementationLabs.find(entry =>
			item.projectLink?.endsWith(`/${entry.folder}/starter`)
		);
		if (!lab) continue;
		item.id =
			lab.itemIds[item.title.includes("Extension Challenge") ? 1 : 0];
		item.projectLink = `https://github.com/instruction-material/USACO-Gold/tree/${goldImplementationLabRevision}/${lab.folder}/starter`;
		item.solutionLink = `https://github.com/instruction-material/USACO-Gold/tree/${goldImplementationLabRevision}/${lab.folder}/solution`;
	}
}

// Redirect only observed assignments; older saved source projects remain available.
for (const module of usacoGoldCourse.modules) {
	for (const item of [...module.curriculum, ...module.supplementalProjects]) {
		const assignment = goldHistoricalAssignments.find(
			entry =>
				item.projectLink?.includes(`/${entry.previousFolder}`) &&
				(!("previousTitle" in entry) ||
					item.title.includes(entry.previousTitle))
		);
		if (assignment) {
			const { pack } = goldHistoricalAssignment(assignment.id)!;
			item.id = assignment.id;
			item.title = assignment.title;
			item.learningPath =
				assignment.variant === "first" ? "choice" : "challenge";
			item.projectLink = `https://github.com/instruction-material/USACO-Gold/tree/${pack.revision}/${pack.folder}/starter`;
			item.solutionLink = `https://github.com/instruction-material/USACO-Gold/tree/${pack.revision}/${pack.folder}/solution`;
		}
		if (item.title === "Hoof Paper Scissors: Review and Reflection") {
			item.content =
				"Explain the meaning of each prefix, budget and gesture dimension, then compare your original prediction with the saved implementation and two changed tiny inputs. Distinguish literal Bessie H/P/S labels from the reference's beaten-opponent H/P/S labels. Explain why the budget permits at most K changes, why ties add no win, and why changing the first gesture spends no switch. Record a mismatch and its repair, justify O(N(K+1)) cost, and describe how two separate rolling layers preserve the previous-round invariant. For an instructor walkthrough, use the same prediction, trace, comparison and reflection. Keep the first attempt for the optional changed-case retry after at least two days.";
		}
		const topic = goldHistoricalTopics.find(
			pack =>
				item.title === `${pack.title}: Core Concepts` ||
				item.title === `${pack.title}: Guided Example`
		);
		if (topic) {
			item.content = item.title.endsWith("Core Concepts")
				? [
						topic.purpose,
						"## Contract",
						topic.contract,
						"## State and reasoning",
						topic.model
					].join("\n\n")
				: [
						topic.prediction,
						"Predict one transition before coding, then trace and explain it independently or with an instructor.",
						topic.tasks,
						topic.checks
					].join("\n\n");
		}
	}
}

// Keep observed saved identities when improving optional placement and source roles.
for (const pack of goldSpanningIntervalPacks) {
	const matches = usacoGoldCourse.modules.flatMap(module =>
		module.supplementalProjects
			.filter(item =>
				item.projectLink?.endsWith(`/${pack.folder}/starter`)
			)
			.map(item => ({ module, item }))
	);
	const destination = usacoGoldCourse.modules.find(
		module => module.title === pack.moduleTitle
	);
	if (matches.length !== 1 || !destination) {
		throw new Error(
			`Missing or ambiguous Gold source placement: ${pack.folder}`
		);
	}
	const { module, item } = matches[0]!;
	item.id = pack.itemId;
	item.title = pack.title;
	item.learningPath = pack.learningPath;
	item.content = spanningIntervalCourseBrief(pack);
	item.projectLink = `https://github.com/instruction-material/USACO-Gold/tree/${pack.revision}/${pack.folder}/starter`;
	item.solutionLink = `https://github.com/instruction-material/USACO-Gold/tree/${pack.revision}/${pack.folder}/solution`;
	if (module !== destination) {
		module.supplementalProjects.splice(
			module.supplementalProjects.indexOf(item),
			1
		);
		destination.supplementalProjects.push(item);
	}
}

// Preserve both existing checkpoint and optional retry identities in their units.
for (const pack of goldRequiredCorePacks) {
	for (const assignment of pack.assignments) {
		const matches = usacoGoldCourse.modules.flatMap(module =>
			module[assignment.section]
				.filter(item =>
					item.projectLink?.endsWith(`/${pack.folder}/starter`)
				)
				.map(item => ({ module, item }))
		);
		if (
			matches.length !== 1 ||
			matches[0]!.module.title !== assignment.moduleTitle
		) {
			throw new Error(
				`Missing or ambiguous required Gold source: ${pack.folder}`
			);
		}
		const { item } = matches[0]!;
		item.id = assignment.itemId;
		item.title = assignment.title;
		item.learningPath = assignment.learningPath;
		item.projectLink = `https://github.com/instruction-material/USACO-Gold/tree/${pack.revision}/${pack.folder}/starter`;
		item.solutionLink = `https://github.com/instruction-material/USACO-Gold/tree/${pack.revision}/${pack.folder}/solution`;
	}
}
