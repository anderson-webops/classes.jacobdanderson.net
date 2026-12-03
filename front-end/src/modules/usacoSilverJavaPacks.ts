import { silverFoundationAssignment } from "./usacoSilverFoundationPacks";

const studioTitle = "Optional Historical and Applied Silver Studios";
const studioId = "usaco-silver-optional-historical-and-applied-silver-studios";
const practiceRevision = "ec45d3f9fff2496ba6322b9dd71888cdcc5daee2";
const graphContract =
	"Read N, M and the start vertex from standard input. N is 1 to 10,000 and M is 0 to 30,000. Read M directed edges as pairs of zero-based vertex numbers. Each vertex's edges retain their input order. Self loops, repeated edges and disconnected vertices are valid.";
const graphSample =
	"The sample starts at 0 and has the edges 0→1, 0→2, 1→3, 1→4, 3→1 and 2→4. Vertex 5 is disconnected.";

const silverJavaPractice = [
	{
		slug: "dfs",
		folder: "US6-DFS",
		legacySlug: "dfs",
		title: "Depth-First Search: Discovery Order",
		purpose: "Practice stack-based graph discovery after Unit 2.",
		contract: `${graphContract} Print the reachable vertices in depth-first preorder on one space-separated line. Examine outgoing edges in input order.`,
		prediction: `${graphSample} The discovery order is \`0 1 3 4 2\` because the branch through 1 finishes before 0 resumes its next edge.`,
		tasks: "Complete `discoveryOrder` in `Main.java`. Keep the next unexamined edge for each active vertex on the stack. Mark a vertex when it is discovered. Remove its frame only after all its outgoing edges have been examined. Trace the back edge from 3 to 1 before changing the code.",
		checks: "Compare with a small recursive preorder traversal. Check an isolated start, parallel edges and a self loop. The order follows input adjacency, so reordering edges can change the answer. The traversal takes O(N + M) time and O(N) extra space beyond the input graph.",
		retry: "Change the start to 2 and predict `2 4`. In a shared walkthrough, pause at the first return to the parent and explain which outgoing edge is examined next."
	},
	{
		slug: "bfs",
		folder: "US7-BFS",
		legacySlug: "bfs",
		title: "Breadth-First Search: Distances by Layer",
		purpose: "Practice shortest paths in an unweighted graph after Unit 2.",
		contract: `${graphContract} Print the minimum number of edges from the start to each vertex in vertex-number order on one space-separated line. Print -1 for unreachable vertices.`,
		prediction: `${graphSample} The distances are \`0 1 1 2 2 -1\`. Both 1 and 2 lead to 4, which enters the queue only once.`,
		tasks: "Complete `distances` in `Main.java`. Give the start distance 0 and enqueue it. When inspecting an edge from distance d, give the undiscovered neighbor distance d + 1 before enqueueing it. Trace two layers and explain why all distance-d entries leave the queue before distance-(d + 1) entries.",
		checks: "For a small graph, repeatedly relax all edges from a copy of the previous round's distances until they stop changing. Compare that result with the queue traversal. Include an isolated start, a repeated edge and two equal-length paths. Time is O(N + M) and the queue and distances take O(N) extra space.",
		retry: "Change the start to 2 and predict `-1 -1 0 -1 1 -1`. In a shared walkthrough, pause when both routes to vertex 4 have been seen and explain the first discovery."
	},
	{
		slug: "stacks",
		folder: "US6-Stacks",
		legacySlug: "usaco-silver-stacks",
		title: "Stacks: Last In, First Out",
		purpose:
			"Practice the collection behavior used by depth-first traversal.",
		contract:
			"Read a count from 0 to 30,000 followed by that many commands. PUSH takes a signed integer and adds it to the top. POP removes and returns the top. PEEK returns it while leaving the stack intact. SIZE prints the count, and EMPTY prints true or false. POP and PEEK print EMPTY when there are no values. Print one line for each command other than PUSH.",
		prediction:
			"The nine sample commands are PUSH 1, PUSH 2, PEEK, POP, SIZE, PUSH 2, POP, POP and POP. The first PEEK and POP both print 2, and SIZE then prints 1. The full output is 2, 2, 1, 2, 1 and EMPTY on separate lines.",
		tasks: "Complete `runStack` in `Main.java`. Use one end of a deque for insertion, inspection and removal. Sketch the stack after each command, then implement the operations without removing a value during PEEK.",
		checks: "Check zero commands, repeated removal on an empty stack, duplicate values, a negative value and PEEK followed by SIZE. Use a short list as an independent model. Each operation takes constant amortized time. The supplied input and output buffers and the stack take O(commands) space in total.",
		retry: "Trace PUSH 4, PUSH 9, POP and PEEK before running. The two output lines are 9 and 4. Compare this trace with the queue exercise using the same inputs."
	},
	{
		slug: "queues",
		folder: "US7-Queues",
		legacySlug: "queues",
		title: "Queues: First In, First Out",
		purpose:
			"Practice the collection behavior used by breadth-first traversal.",
		contract:
			"Read a count from 0 to 30,000 followed by that many commands. ADD takes a signed integer and appends it. POLL removes and returns the earliest remaining value. PEEK returns it while leaving the queue intact. SIZE prints the count, and EMPTY prints true or false. POLL and PEEK print EMPTY when there are no values. Print one line for each command other than ADD.",
		prediction:
			"The nine sample commands are ADD 1, ADD 2, PEEK, POLL, SIZE, ADD 2, POLL, POLL and POLL. The first PEEK and POLL both print 1, and SIZE then prints 1. The full output is 1, 1, 1, 2, 2 and EMPTY on separate lines.",
		tasks: "Complete `runQueue` in `Main.java`. Append new values at the back and inspect or remove values at the front. Trace the front and back after every operation before writing the loop.",
		checks: "Check zero commands, repeated removal on an empty queue, duplicate values, a negative value and PEEK followed by SIZE. Compare with a short list whose first element is the next one out. Each operation takes constant amortized time, and the supplied buffers and the queue take O(commands) space in total.",
		retry: "Trace ADD 4, ADD 9, POLL and PEEK before running. The two output lines are 4 and 9. Compare the order with the stack exercise."
	}
] as const;

const trainingRevision = "9a92565bf93b16c1294a001767bd7a89cd3f63ea";
const silverJavaTraining = [
	{
		slug: "hamming",
		folder: "US17-Hamming-Codes",
		save: "hamming-codes",
		oldTitle: "Hamming Codes",
		title: "Hamming Codes: XOR and Lexicographic Search",
		retryTitle: "Hamming Codes: Distance-Bound Retry",
		purpose:
			"Optional bit and search practice. Use pairwise compatibility to prune ordered choices.",
		retry: "Use N=2, B=5 and D=5. Predict why a word's only partner differs in every bit. Then lower D and trace the first newly feasible partner.",
		revision: "477295bc00487f88e1cccb70d6e51861367eb945",
		contract:
			"[USACO Training Gateway](https://usaco.training/usacogate)\n\nRead N, B and D from hamming.in. Select N integers from 0 through 2ᴮ−1 (N from 1 through 64, B from 1 through 8, D from 1 through 7). Every pair of codewords must disagree in at least D bit positions. Find the lexicographically first increasing list. Write its codewords to hamming.out with ten per line, except for a shorter last line.",
		prediction:
			"For N=4, B=3 and D=2, the answer is 0 3 5 6. Verify the six pairs. Try a perfect complement pair at D=B. For tiny bit widths, independently enumerate combinations and compare both the distances and the first matching list. A candidate-count bound can prune impossible prefixes. The reference also groups mutually incompatible candidates to bound how many more words any prefix can gain.",
		tasks: "Complete the marked tasks in Main.java. XOR gives a 1 where two bits differ, and a bit count gives their Hamming distance. Model each possible codeword as a vertex, connecting compatible pairs. Build a list in increasing order. For each candidate, keep only later codewords that are compatible with it and every earlier choice. If a prefix cannot fill the remaining slots, backtrack. The first complete list is lexicographically smallest because the search tries smaller choices first.",
		checks: "Check pair distances independently by comparing the bits. For a tiny width, enumerate combinations in order and verify the whole list and its line breaks."
	},
	{
		slug: "dance",
		folder: "US34-Dance-Mooves",
		save: "dance-mooves",
		oldTitle: "Problem: Dance Mooves",
		title: "Dance Mooves: One Round and Permutation Cycles",
		retryTitle: "Dance Mooves: Repeated-Swap Counting Retry",
		purpose:
			"Optional functional-graph practice. Use the end-of-round permutation to account for every later visit.",
		retry: "Choose two swaps that cancel. Record every intermediate visit before looking at the unchanged end arrangement. Use a second case where a single swap crosses a cycle and compare the totals with literal repeated rounds.",
		mainFile: "src/main/java/Main.java",
		placement: {
			moduleId:
				"usaco-silver-unit-2-dfs-bfs-flood-fill-trees-and-functional-graphs",
			moduleTitle:
				"Unit 2: DFS, BFS, Flood Fill, Trees, and Functional Graphs",
			itemId: "usaco-silver-unit-2-dfs-bfs-flood-fill-trees-and-functional-graphs-supplemental-problem-dance-mooves"
		},
		retryPlacement: {
			moduleId:
				"usaco-silver-unit-4-prefix-and-difference-sums-ranges-and-sliding-windows",
			moduleTitle:
				"Unit 4: Prefix and Difference Sums, Ranges, and Sliding Windows",
			itemId: "usaco-silver-unit-4-prefix-and-difference-sums-ranges-and-sliding-windows-supplemental-dance-mooves",
			previousTitle: "Dance Mooves"
		},
		revision: "477295bc00487f88e1cccb70d6e51861367eb945",
		contract:
			"[January 2021 USACO Silver, problem 1](https://usaco.org/index.php?page=viewproblem2&cpid=1086)\n\nRead N positions (2 through 100,000), K swaps (1 through 200,000), then K pairs of positions a < b, numbered from 1. Cow i starts at i. Repeat the same list of swaps indefinitely. Print each cow's number of distinct visited positions on its own line, including its starting position.",
		prediction:
			"With four cows and swaps (1,2), (2,3), the first three cows are in one end-position cycle and each sees three positions. Cow 4 sees only its start. Trace two rounds and explain why the within-round visits matter even when a swap is undone before the round ends. On tiny cases, repeat the full swap list until the whole arrangement repeats and compare all counts.",
		tasks: "Complete the marked tasks in src/main/java/Main.java. Watch one whole round. Record the positions each cow visits and where it ends. The end positions form a permutation of the round's starting positions. If a cow ends where another cow began, its next round follows that starting position's recorded path. Walk each permutation cycle and union its recorded paths. Every cow in the cycle reaches the same union.",
		checks: "Independently replay full rounds until the entire starting arrangement repeats. Include a canceled pair of swaps and a cow that never moves.",
		input: "sample.in",
		output: "stdout"
	},
	{
		slug: "rut",
		folder: "US35-Stuck-in-a-Rut-Silver",
		save: "stuck-in-a-rut-silver",
		oldTitle: "Stuck in a Rut Silver",
		title: "Stuck in a Rut: Stopping Events and Descendants",
		purpose:
			"Optional postmortem practice. Open the starter after the protected capstone attempt. Explain how stop times restrict later events.",
		retry: "Create an equal-arrival crossing and then move one starting point. Predict whether a stop appears and trace it in a simultaneous simulation.",
		mainFile: "src/main/java/Main.java",
		placement: {
			moduleId:
				"usaco-silver-unit-6-protected-silver-sets-postmortems-and-gold-readiness",
			moduleTitle:
				"Unit 6: Protected Silver Sets, Postmortems, and Gold Readiness",
			itemId: "usaco-silver-unit-6-protected-silver-sets-postmortems-and-gold-readiness-supplemental-stuck-in-a-rut-silver",
			learningPath: "challenge"
		},
		revision: "477295bc00487f88e1cccb70d6e51861367eb945",
		contract:
			"[December 2020 USACO Silver, problem 3](https://usaco.org/index.php?page=viewproblem2&cpid=1064)\n\nRead N (1 through 1,000), then the direction N or E and the starting x and y of each cow. Coordinates are from 0 through 1,000,000,000. No two cows share an x-coordinate or a y-coordinate. Each walks one cell per hour until reaching grass already eaten. Two cows arriving together both continue. Print each cow's total number of direct and indirect stops, one count per line in input order.",
		prediction:
			"Try E at (2,3), N at (3,0) and E at (0,2). The first eastbound cow stops the northbound cow at (3,3). The northbound cow has already eaten the cell (3,2) before the other eastbound cow arrives, so the counts are 2, 1 and 0. Trace that earlier visit even though the blocker has stopped by the time it matters. Compare a small version with a simultaneous hour-by-hour simulation.",
		tasks: "Complete the marked tasks in src/main/java/Main.java. For a crossing ahead of both cows, compare the two travel times. Unequal times make one possible stop. Process these possibilities by the later arrival time. Accept a stop only if the victim is still moving and the earlier cow reached and ate the crossing before its own stop. Each cow has at most one direct blocker. Count descendants for each cow by propagating totals from the leaves to their blockers.",
		checks: "Keep a time-indexed map of previously grazed cells for a tiny simulation. Apply stops before recording any grazing in that hour, so equal arrivals continue. Compare the direct blockers and all descendant counts.",
		input: "sample.in",
		output: "stdout"
	},
	{
		slug: "closest",
		folder: "US39-Closest-Cow-Wins",
		save: "closest-cow-wins",
		oldTitle: "Closest Cow Wins",
		title: "Closest Cow Wins: Strict Windows and Marginal Gains",
		purpose:
			"Optional sliding-window and greedy practice. Find the best one-cow value in a gap before allocating additional cows.",
		retry: "Change the value of the patch at position 7. Predict whether the strict half-gap window shifts to the right, then enumerate tiny placements to check.",
		mainFile: "src/main/java/Main.java",
		placement: {
			moduleId:
				"usaco-silver-optional-historical-and-applied-silver-studios",
			moduleTitle: "Optional Historical and Applied Silver Studios",
			itemId: "usaco-silver-optional-historical-and-applied-silver-studios-supplemental-closest-cow-wins"
		},
		revision: "477295bc00487f88e1cccb70d6e51861367eb945",
		contract:
			"[December 2021 USACO Silver, problem 1](https://usaco.org/index.php?page=viewproblem2&cpid=1158)\n\nRead K patches, M rival cows and N cows to place. Each count is from 1 through 200,000. Read K position-value pairs and M rival positions. All patch and rival positions are distinct integers from 0 through 1,000,000,000, and values are nonnegative and at most 1,000,000,000. New cow positions may be fractional. A patch belongs to the closer side, with ties awarded to the rival. Print the maximum total value using 64-bit arithmetic.",
		prediction:
			"With rivals at 0 and 10 and patches at 2, 6 and 7 of values 7, 6 and 5, one cow can win the patches at 2 and 6 for 13. Winning the patches at 2 and 7 together would require beating a tie at exactly half the gap. With two cows all three can be won for 18. Trace the window when the right edge moves to 7 and compare tiny cases by enumerating candidate placements between the boundary points where ownership changes.",
		tasks: "Complete the marked tasks in src/main/java/Main.java. Rival cows divide the line into independent gaps. One cow can claim the full value of an unbounded end gap. In a bounded gap of length L, a cow can win a contiguous block of patches whose span is strictly less than L/2. Use a sorted sliding window to find the best such block. Up to two placed cows can win the whole gap, so its two gains are the best one-cow value and the gap total minus that value. The first gain is at least the second, which makes taking the largest gains across the gaps feasible.",
		checks: "For each patch, find the open interval of placements that beat its nearest rival. Test midpoints between ownership boundaries and compare the best union on tiny inputs. Include exact half-gap distances and totals beyond 32 bits.",
		input: "sample.in",
		output: "stdout"
	},
	{
		slug: "custom-keys",
		folder: "US5-Custom-Classes-with-Hash-Sets-and-Hash-Maps",
		save: "custom-classes-with-hashsets-and-hashmaps",
		oldTitle: "Custom Classes with HashSets and HashMaps",
		title: "Custom Classes: Stable Equality for Set and Map Keys",
		purpose:
			"Optional Java collection practice. Implement consistent equality and hashing for immutable keys.",
		retry: "Add two students with the same first name and grade but different last names. Then add the same first name at another grade and predict which school each lookup returns.",
		placement: {
			moduleId:
				"usaco-silver-optional-historical-and-applied-silver-studios",
			moduleTitle: "Optional Historical and Applied Silver Studios",
			itemId: "usaco-silver-optional-historical-and-applied-silver-studios-supplemental-custom-classes-with-hashsets-and-hashmaps"
		},
		revision: "477295bc00487f88e1cccb70d6e51861367eb945",
		contract:
			"In this exercise a student's key is their first name and grade. Two student objects with that key are equal, even if their last names differ. Equal objects must have equal hash codes. The key fields are immutable while stored in a set or map.\n\nRead Q (1 through 10,000) and then Q commands from standard input. A name or school is a single word, and grades are integers from 1 through 12.\n\n- `ADD first last grade school` stores or updates the student's school. Print NEW when adding a new key and UPDATED otherwise.\n- `LOOKUP first grade` prints the current school or UNKNOWN.\n- `SIZE` prints the number of distinct keys.",
		prediction:
			"Start with Mira Park in grade 8 at Brook. Adding Mira Reed in grade 8 at Vale keeps a single key and changes the lookup to Vale. Adding Mira in grade 9 creates a second key. Explain how one key can retrieve a value when the query supplies no last name. Use a short list searched by first name and grade as an independent check.",
		tasks: "Complete the marked tasks in Main.java. Complete the key equality and hash code in Main.java using both first name and grade. Implement ADD and SIZE with a HashSet and use the same key for the program's HashMap. Trace a lookup made with a separate Student object.",
		checks: "Compare each command to a small list with linear first-name and grade lookup. Show that changing the last name preserves the key and that changing grade produces a distinct key.",
		input: "sample.in",
		output: "stdout"
	},
	{
		slug: "berries",
		folder: "US-Berry-Picking",
		save: "us-berry-picking",
		oldTitle: "US Berry Picking",
		title: "Berry Picking: Whole Baskets and Remainders",
		retryTitle: "Berry Picking: Empty-Basket Retry",
		purpose:
			"Optional greedy practice. Use a feasible basket size and allocate whole baskets before remainders.",
		contract:
			"[Official USACO Silver problem](https://usaco.org/index.php?page=viewproblem2&cpid=990). Read N, even K, and N positive tree yields from berries.in. N, K and each yield are at most 1000. Each basket uses at most one tree, empty baskets are allowed, and the largest K/2 baskets go to Elsie. Write the maximum total kept in the other K/2 baskets to berries.out.",
		prediction:
			"For the practice yields 6 and 4 with four baskets, try basket size 3. There are three full baskets and one remainder of 1. Elsie takes two full baskets, so Bessie keeps 3 + 1 = 4. Check whether size 2 gives the same total.",
		tasks: "Complete maximumBerries in Main.java. Try positive sizes through the largest yield. Use integer division to count full baskets and use a frequency table for the remainders. Reserve half the baskets for Elsie, then take as many full baskets as possible and fill the remaining slots with the largest remainders.",
		checks: "A larger size cannot increase the count of full baskets. Explain when that fact lets you stop the scan. Check excess basket slots. On tiny inputs, independently enumerate ways to split each tree into baskets and compare the lower-half total.",
		retry: "Give a single tree one berry and allow eight baskets. Predict what Bessie keeps. Then create a case in which a tree contributes a whole basket and a nonzero remainder, and compare with exhaustive allocations.",
		revision: "45c3bcc1150b145811365ca124065bca9f6be5cf"
	},
	{
		slug: "castle",
		folder: "US13-The-Castle",
		save: "the-castle",
		oldTitle: "The Castle",
		title: "The Castle: Label Rooms Before Removing Walls",
		retryTitle: "The Castle: Wall Tie-Break Retry",
		purpose:
			"Optional flood-fill practice. Label each room once and use its size to evaluate every wall.",
		contract:
			"[USACO Training Gateway](https://usaco.training/usacogate). Read M columns and N rows (each from 1 through 50) and a mask per cell from castle.in. Walls use flags west 1, north 2, east 4 and south 8. The outside is closed, neighbors agree on interior walls, and there are at least two rooms. Write room count, largest room, largest area after removing a wall and the wall's one-based row, column and N or E direction to castle.out, one result per line.",
		prediction:
			"The 2-by-2 practice grid has mask 15 everywhere. There are four rooms of size one, and any interior opening makes area two. The winning wall is 2 1 N because ties prefer the westernmost column, then the southernmost row, then N before E.",
		tasks: "Complete summarize in Main.java. Flood-fill through open sides and label each cell as soon as it is discovered. Record the area of each room. Visit interior north and east walls in tie order and sum the areas on the two sides when the labels differ.",
		checks: "Trace a hallway cycle to explain why a labeled cell never needs a second queue entry. For a tiny grid, independently remove each wall on both sides and flood-fill again. Compare the best area and exact wall address. Both passes take O(MN) time and space.",
		retry: "Open one horizontal wall in the practice grid. Predict the new label sizes and the first best wall in tie order, then compare with an independent remove-and-fill trace.",
		revision: "45c3bcc1150b145811365ca124065bca9f6be5cf"
	},
	{
		slug: "subsets",
		folder: "US37-Subset-Equality",
		save: "subset-equality",
		oldTitle: "Subset Equality",
		title: "Subset Equality: Compare Letter Projections",
		purpose:
			"Optional preprocessing practice. Use singleton and letter-pair comparisons to answer larger queries.",
		contract:
			"[Official USACO Silver problem](https://usaco.org/index.php?page=viewproblem2&cpid=1231). Read two strings of up to 100000 characters from a through r, then Q (1 through 100000) distinct nonempty subsets from standard input. Each subset is a strictly increasing string. Delete unselected letters without changing the order of the retained characters. Print one Y or N per query on the same line.",
		prediction:
			"For abac and baad, the query a gives aa on both sides. Keeping ab gives aba and baa. Keeping cd yields c and d, while e yields two empty strings. The four answers are YNNY.",
		tasks: "Complete compareSubsets in src/main/java/Main.java. Compare both strings for each singleton and pair of letters. Store those results in a table. Check all singletons and pairs in each query, keeping the answers in query order.",
		checks: "If a restricted string ends early, some selected letter counts differ. If the first difference is between two letters, keeping only that pair preserves the disagreement. Check missing letters and swapped order, then independently construct the full query projections on tiny inputs.",
		retry: "Swap two neighboring distinct letters and predict exactly which queries can detect the swap. Check that prediction by constructing the full projected strings.",
		input: "sample.in",
		output: "stdout",
		mainFile: "src/main/java/Main.java",
		revision: "45c3bcc1150b145811365ca124065bca9f6be5cf",
		placement: {
			moduleId: studioId,
			moduleTitle: studioTitle,
			itemId: `${studioId}-supplemental-subset-equality`
		}
	},
	{
		slug: "ariprog",
		folder: "US8-Arithmetic-Progressions",
		revision: "5bec834cfce7c7be1cfd4ec9e2bde5e521debcc7",
		save: "arithmetic-progressions",
		oldTitle: "Arithmetic Progressions",
		title: "Arithmetic Progressions: Bisquare Membership",
		purpose:
			"Optional bounded-search practice using a membership table and an ordered scan.",
		contract:
			"[USACO Training Gateway](https://usaco.training/). Read N (3 through 25) and M (1 through 250) from ariprog.in. A bisquare is p² + q², with p and q from 0 through M. Report each start a and positive step b whose N terms are all bisquares. Write one pair per line to ariprog.out in increasing b, breaking ties by increasing a. Write NONE when no pair qualifies.",
		prediction:
			"For N = 3 and M = 2, the bisquares are 0, 1, 2, 4, 5 and 8. The pairs are (0, 1), (0, 2), (2, 3) and (0, 4), in that order. Trace why (1, 1) fails when the third term would be 3.",
		tasks: "Complete writeProgressions in Main.java. Mark the bisquares, collect the marked start values in increasing order, and visit positive steps in increasing order. For each step, stop scanning starts once a + (N − 1)b exceeds 2M². Check the last term and then the interior. Write each qualifying pair as you find it.",
		checks: "Use N = 4 and M = 1 to check the NONE case. For a tiny bound, enumerate pairs of distinct bisquares as the first two terms and compare the entire ordered answer. During a walkthrough, pause at the upper bound for a start and explain why it is safe to stop. The membership table and ordered list use O(M²) space. Results stream to a temporary file so the earlier answer survives an unfinished attempt.",
		retry: "Increase N from 3 to 4 at M = 2. Predict what happens to the four earlier pairs, then use the independent first-two-terms check to look for any others.",
		placement: {
			moduleId: studioId,
			moduleTitle: studioTitle,
			itemId: `${studioId}-supplemental-arithmetic-progressions`
		}
	},
	{
		slug: "hps",
		folder: "US22-Hoof-Paper-Scissors",
		revision: "e8fb88d40a53811bb19841ed4ec0941785430887",
		save: "hoof-paper-scissors",
		oldTitle: "Hoof Paper Scissors",
		title: "Hoof, Paper, Scissors: Choosing a Split",
		retryTitle: "Hoof, Paper, Scissors: One-Switch Retry",
		purpose:
			"Optional prefix-count practice. Score the two parts of a game when each permits one fixed gesture.",
		contract:
			"[Official USACO Silver problem](https://usaco.org/index.php?page=viewproblem2&cpid=691). Read N from hps.in (1 through 100,000), followed by N opponent gestures H, P or S. H beats S, S beats P and P beats H. A tie yields zero wins. Choose a gesture for each round with at most one change, then write the maximum wins to hps.out.",
		prediction:
			"For H, H, P, P, S, split after round two. Play paper for the first two rounds and scissors for the rest. This wins four rounds. Move the split one round later and update each count to explain the new score.",
		tasks: "Complete maximumWins in Main.java. Count the three opposing gestures to the right of the starting split. A fixed gesture can win against exactly one opposing gesture, so the best score in each segment is its largest count. Move one gesture from right to left at each split and compare the two-sided sum with the best score.",
		checks: "Allow an empty side to represent no switch. Check one round, identical gestures and tied counts. For a tiny case, enumerate each split and all nine pairs of chosen gestures, then simulate the rounds. Pause at a split during a walkthrough and explain why both counts describe disjoint segments. The algorithm takes O(N) time and O(1) extra space beyond the input.",
		retry: "Use the opponent sequence H, P, S, H, P, S. Predict the best split before coding and verify it by trying all gesture pairs. Choose a second test in which no switch attains the best score and explain why a split cannot win more."
	},
	{
		slug: "sprime",
		folder: "US11-Superprime-Rib",
		save: "superprime-rib",
		oldTitle: "Superprime Rib",
		title: "Superprime Rib: Pruning Prime Prefixes",
		retryTitle: "Superprime Rib: Prefix-Pruning Retry",
		purpose:
			"Optional depth-first search practice. Prune a branch when its left prefix is composite.",
		contract:
			"Read N from sprime.in, with 1 ≤ N ≤ 8. Find every N-digit positive integer whose nonempty left prefixes are prime. Write the qualifying numbers in increasing order, one per line, to sprime.out.",
		prediction:
			"At N=2, 23 and 29 survive prefix 2. The candidates 21 and 27 fail the final primality check. The full practice result is in sample.expected. At N=1 the result is 2, 3, 5 and 7.",
		tasks: "Complete superprimes in Main.java. Start with the one-digit primes. Try 1, 3, 7 and 9 as the next digit, and visit a branch only if its new prefix is prime. At length N, emit the number. Trace why visiting digits in order gives sorted output.",
		checks: "For small N, enumerate every value and use a sieve to check each prefix. Include N=1 and a value such as 41 whose final number is prime but whose first prefix is composite. The stack has depth O(N). Each attempted extension pays its own primality-test cost.",
		retry: "Use N=3 and predict which children survive for two distinct two-digit prefixes. Compare the result with a sieve and explain which composite prefix rules out a rejected branch."
	},
	{
		slug: "sort3",
		folder: "US15-Sorting-a-Three-Valued-Sequence",
		save: "sorting-a-three-valued-sequence",
		oldTitle: "Sorting a Three Valued Sequence",
		title: "Three-Valued Sorting: Exchanges and Cycles",
		retryTitle: "Three-Valued Sorting: Cycle Retry",
		purpose:
			"Optional greedy exchange practice. Count entries in target blocks and resolve placement cycles.",
		contract:
			"Read N and then N values from sort3.in. N is from 1 to 1000 and every value is 1, 2 or 3. One operation exchanges any two positions. Write the fewest swaps to reach nondecreasing order as one integer and a newline to sort3.out.",
		prediction:
			"The practice sequence is 2,3,1,2,1,3. Swap positions 1 and 3, then 2 and 5. Four positions begin misplaced, so at least two swaps are needed. The answer is 2, as shown in sample.expected.",
		tasks: "Complete minimumSwaps in Main.java. Count values, map each position to its sorted block, and record the current values in each target block. Pair opposite misplacements, then count the remaining three-cycles at two swaps per cycle.",
		checks: "Check a sorted sequence and the three-cycle 2,3,1. Independently search all exchanges for a short array. Direct exchanges fix two positions each, and the remaining balanced misplacements form three-cycles. Time is O(N) with constant auxiliary space beyond the input.",
		retry: "Construct a case with a direct exchange and a three-cycle. Draw the misplacement table, predict the swaps for each part and verify the answer through a tiny breadth-first search."
	},
	{
		slug: "holstein",
		folder: "US16-Healthy-Holsteins",
		save: "healthy-holsteins",
		oldTitle: "Healthy Holsteins",
		title: "Healthy Holsteins: Minimum Feed Sets",
		retryTitle: "Healthy Holsteins: Tie-Break Retry",
		purpose:
			"Optional combination search practice. Minimize subset size and resolve ties by comparing index lists.",
		contract:
			"Read V and V positive requirements from holstein.in, then G and a G-by-V table of feed amounts. V is from 1 to 25 and G is from 1 to 15. Requirements are at most 1000 and feed amounts are from 0 to 1000. Use each feed at most once. The selected feeds must meet or exceed every requirement. Input guarantees an adequate selection. Write the minimum count followed by the lexicographically smallest increasing list of one-based feed numbers among ties in holstein.out.",
		prediction:
			"The practice requirements are [3,3]. The four feeds are [3,0], [0,3], [2,2] and [1,1]. Both [1,2] and [3,4] meet the requirements and every single feed falls short. The result is 2 1 2 because [1,2] comes first.",
		tasks: "Complete minimumFeedSet in Main.java. Search in increasing set size. Within each size, choose higher indices at every new depth and try indices in ascending order. Track vitamin totals, undo each failed choice and return the first adequate set.",
		checks: "For tiny inputs, enumerate all subsets and sort adequate lists by count and indices. Check ties, zero contributions and a case in which every feed is required. The search takes O(V × 2^G) time and O(V + G) auxiliary space.",
		retry: "Change the requirement so the previously chosen pair is inadequate. Construct two valid minimum solutions, predict which index list wins, and check with an independent bit-mask enumeration."
	}
] as const;

const contestRevision = "bc1146a91d69bf024b833c79c74e1b0be1cede77";
const silverJavaContest = [
	{
		slug: "helpcross",
		folder: "US24-Why-Did-the-Cow-Cross-the-Road",
		save: "why-did-the-cow-cross-the-road",
		oldTitle: "Why Did the Cow Cross the Road",
		title: "Help Cross: Earliest-Ending Match",
		purpose:
			"Optional greedy practice with sorted events and a queue of deadlines.",
		contract:
			"[Official USACO Silver problem](https://usaco.org/index.php?page=viewproblem2&cpid=714).\n\nRead C and N from helpcross.in, followed by C times and N inclusive windows A B. Both counts are from 1 through 20000. Times are from 0 through 1000000000, and A ≤ B. Each time and each window can be paired once. Write the maximum number of compatible pairs to helpcross.out.",
		prediction:
			"The practice times are 1, 1 and 4. At time 1, take the window [1,1] first, then [0,4]. Use [4,4] at time 4. All three matches are possible and sample.expected contains 3.",
		tasks: "Complete maximumPairs in Main.java. Sort the times and the windows by start. Add eligible windows to a min-heap of end times and discard ends that are strictly earlier than the current time. Match the earliest ending window still in the heap.",
		checks: "If a different window used the current time and the earliest end was used later, swap those assignments. The other window still covers that later time. Test repeated times and a match at an endpoint. For tiny cases, enumerate all matchings. Time is O((C + N) log(C + N)).",
		retry: "Create a tied-time case where choosing the longer window first loses a match. Mark each insertion and expiration before running, then compare the total with exhaustive matching.",
		retryTitle: "Help Cross: Tied-Time Retry"
	},
	{
		slug: "countcross",
		folder: "US26-Why-Did-the-Cow-Cross-the-Road-III",
		save: "why-did-the-cow-cross-the-road-iii",
		oldTitle: "Why Did the Cow Cross the Road III",
		title: "Count Cross: Road-Free Components",
		purpose:
			"Optional application of flood fill to a grid with blocked edges.",
		contract:
			"[Official USACO Silver problem](https://usaco.org/index.php?page=viewproblem2&cpid=716).\n\nRead N, K and R from countcross.in. N is from 2 through 100 and K is from 1 through min(100, N²). Read R roads between adjacent cells, then K distinct cow positions. Coordinates are one-based. Movement follows cardinal edges without roads. Write the number of unordered pairs that cannot meet along those edges to countcross.out.",
		prediction:
			"The 2-by-2 practice grid has both horizontal edges blocked. Two cows occupy the left component and one occupies the right. Exactly two pairs are separated, as shown in sample.expected.",
		tasks: "Complete countDistantPairs in Main.java. Flood-fill every unseen component while ignoring blocked edges in both directions. Count its cows. Multiply its count by the number of cows in earlier components and add the product.",
		checks: "Trace how the running sum counts each pair once. Reverse a road record without changing the result. Compare every cow pair on a small board and include a road whose endpoints remain connected by a longer route. Time and space are O(N²).",
		retry: "Move one road and predict the new component sizes and pair count before rerunning.",
		placement: {
			moduleId:
				"usaco-silver-unit-2-dfs-bfs-flood-fill-trees-and-functional-graphs",
			moduleTitle:
				"Unit 2: DFS, BFS, Flood Fill, Trees, and Functional Graphs",
			itemId: "usaco-silver-uss0-setup-and-silver-transition-supplemental-why-did-the-cow-cross-the-road-iii",
			previousModuleId: "usaco-silver-uss0-setup-and-silver-transition",
			previousModuleTitle: "USS0 Setup and Silver Transition"
		}
	},
	{
		slug: "pairup",
		folder: "US27-Paired-Up",
		save: "paired-up",
		oldTitle: "Paired Up",
		title: "Paired Up: Grouped Extremes",
		purpose:
			"Optional two-pointer practice on grouped counts. Minimize the largest pair sum without expanding the input.",
		contract:
			"[Official USACO Silver problem](https://usaco.org/index.php?page=viewproblem2&cpid=738).\n\nRead N groups from pairup.in. N is from 1 through 100000. Each row gives the count x and output y, where y is from 1 through 1000000000. The total count is even and at most 1000000000. Ignore empty groups. Pair all cows so the greatest output sum is as small as possible. Write that value to pairup.out, or zero for empty input groups with no cows.",
		prediction:
			"The practice groups represent outputs 3,4,4,4,7,7. The extreme pairings produce sums 10, 11 and 8, so sample.expected contains 11. Track which group is exhausted first.",
		tasks: "Complete minimumMaximum in Main.java. Sort the groups by output. Pair the lowest and highest remaining outputs in batches, consuming the smaller count. When the pointers meet, pair the remaining cows in that group.",
		checks: "If the extremes have separate partners, pairing the extremes and pairing their former partners cannot increase the old greatest sum. Compare against all pairings on tiny expanded inputs. Include one group and duplicate outputs. Time is O(N log N) and space is O(N).",
		retry: "Change the counts so both pointers finish in the same group and predict the maximum before rerunning.",
		placement: {
			moduleId:
				"usaco-silver-unit-3-sorting-two-pointers-compression-and-binary-search",
			moduleTitle:
				"Unit 3: Sorting, Two Pointers, Compression, and Binary Search",
			itemId: "usaco-silver-uss0-setup-and-silver-transition-supplemental-paired-up",
			previousModuleId: "usaco-silver-uss0-setup-and-silver-transition",
			previousModuleTitle: "USS0 Setup and Silver Transition"
		}
	},
	{
		slug: "cownomics",
		folder: "US28-Bovine-Genomics",
		save: "bovine-genomics",
		oldTitle: "Bovine Genomics",
		title: "Bovine Genomics: Distinguishing Triples",
		purpose:
			"Optional set-membership practice. Compare compact keys from three selected columns.",
		contract:
			"[Official USACO Silver problem](https://usaco.org/index.php?page=viewproblem2&cpid=739).\n\nRead N and M from cownomics.in, followed by N spotted and N plain rows of M letters from A, C, G and T. N is from 1 through 500 and M is from 3 through 50. Choose three distinct columns in increasing order. A triple qualifies when the resulting pattern sets share no value. Write the number of qualifying triples to cownomics.out.",
		prediction:
			"The practice rows are AAAA and AAAT. Only the fourth column differs. Three triples include that column, so the expected answer is 3.",
		tasks: "Complete distinguishingTriples in Main.java. Enumerate increasing column triples. Encode the three letters as a base-four key from 0 through 63. Record spotted keys as bits of a long and stop checking a triple as soon as a plain key collides.",
		checks: "Test identical rows, a key of 63, and M=3. Check tiny inputs using literal strings and two sets. The running time is O(N M³) with constant auxiliary space beyond the input.",
		retry: "Change which column differs and trace how many triples still contain it.",
		placement: {
			moduleId: "usaco-silver-unit-1-maps-sets-and-problem-modeling",
			moduleTitle: "Unit 1: Maps, Sets, and Problem Modeling",
			itemId: "usaco-silver-unit-1-maps-sets-and-problem-modeling-supplemental-bovine-genomics"
		}
	}
] as const;

// Exact source roles and existing lesson identities, including the transition log.
export const silverJavaPacks = [
	{
		slug: "maxcross",
		folder: "US25-Why-Did-the-Cow-Cross-the-Road-II",
		revision: "de7ac589f93fe91a2bb60c728f2a8d36e46bd27f",
		title: "Signal Repairs and Native Window Setup",
		purpose:
			"Required implementation checkpoint for native setup and the Bronze-to-Silver transition. Establish exact file I/O, predictions, a saved first attempt and a linear window invariant. Later range-query work extends this baseline; this problem does not replace the unit's other setup requirements.",
		retry: "Keep the optional practice log's purpose: record one structural idea, one failed approach, one Bronze habit that still helps and one old instinct that wastes effort. Compare O(NK) recounting with O(N) window counts. Move a broken signal so the best block changes ends, predict the new answer and explain a mismatch before revising the approach.",
		input: "maxcross.in",
		output: "maxcross.out",
		mainFile: "Main.java",
		contract:
			"[Official problem: February 2017 Silver, problem 2](https://usaco.org/index.php?page=viewproblem2&cpid=715).\nSignals are numbered 1 through N; exactly B distinct signals are broken.\nRepair as few as possible to obtain at least K consecutive working signals.\nIt suffices to check blocks of exactly K, since every longer block contains one.\n\n- Read `maxcross.in` from the process's working directory: N, K, B, then B broken\n  signal IDs. Their input order is irrelevant.\n- Limits: 1 <= N <= 100000, 1 <= K,B <= N; IDs are distinct and in 1..N.\n- Write the minimum repair count and a newline to `maxcross.out`. Zero is a\n  valid answer even though the input has at least one broken signal.\n\nThe supplied reader builds a boolean array indexed by signal ID, with zero\nunused. It rejects missing/extra integers, duplicate/out-of-range IDs and inputs\noutside the limits before trying to write an answer.",
		prediction:
			"Both roles contain the official `maxcross.in`:\n\n```text\n10 6 5\n2\n10\n1\n5\n9\n```\n\nBlocks 1..6, 2..7, 3..8, 4..9 and 5..10 need 3, 2, 1, 2 and 3 repairs.\nThe answer is `1`: block 3..8 requires only signal 5 to be repaired.\nBefore running code, explain these additional cases:\n\n| N, K, B | Broken IDs | Answer | Boundary |\n| --- | --- | --- | --- |\n| 1, 1, 1 | 1 | 1 | Single signal. |\n| 5, 3, 2 | 2, 1 | 0 | Last block already works. |\n| 4, 2, 4 | 4, 2, 1, 3 | 2 | All signals broken. |\n| 5, 5, 1 | 3 | 1 | Only one possible block. |",
		tasks: "Complete `minimumRepairs(InputData input)` in `starter/Main.java`.\n\n1. State why legal starts are 1 through N-K+1, including both end blocks.\n2. Choose prefix counts or a rolling count. If P[t] counts broken signals in\n   1..t and P[0]=0, block l..r has P[r]-P[l-1] broken signals. State that\n   invariant before filling the array. A rolling count removes the departing\n   signal and adds the entering one exactly once.\n3. Evaluate every K-length block and retain its smallest broken count. Explain\n   why this count equals the necessary repair count for that block.\n4. Target O(N) time and O(N) memory with the supplied boolean array. Recounting\n   every entire block costs O(NK), which is too slow at the maximum size.\n\nUntouched learner work throws an unfinished-task exception and exits 2 with a\nstandard-error diagnostic. It creates no answer and preserves an existing\n`maxcross.out`. The answer file opens only after parsing and learner work succeed.\nA returned result is checked only for its possible range, not its optimality.",
		checks: "For small N, independently list all blocks and count their broken IDs directly.\nCompare against the learner using unsorted IDs, K=1, K=N, all signals broken\nand a last-block optimum. At N=100000, K=N and all signals broken require\n100000 repairs. The verifier also checks a near-full alternating pattern.\n\nAfter preserving the attempt, read the reference: it sorts broken IDs and builds\nprefix counts, costing O(B log B + N) time and O(N+B) memory. Its code is\nunchanged. Match its prefix entries to the learner invariant, then construct a\nnew input whose best block lies at the opposite end of the road.",
		assignments: [
			{
				itemId: "usaco-silver-uss0-setup-and-silver-transition-curriculum-core-project-setup-and-silver-transition",
				moduleId: "usaco-silver-uss0-setup-and-silver-transition",
				moduleTitle: "USS0 Setup and Silver Transition",
				section: "curriculum",
				variant: "core",
				learningPath: "core",
				title: "Core Project: Signal Repairs and Native Window Setup"
			},
			{
				itemId: "usaco-silver-uss0-setup-and-silver-transition-supplemental-silver-log-setup-and-silver-transition",
				moduleId: "usaco-silver-uss0-setup-and-silver-transition",
				moduleTitle: "USS0 Setup and Silver Transition",
				section: "supplementalProjects",
				variant: "log",
				learningPath: "choice",
				title: "Silver Log: Setup and Window Reasoning"
			}
		]
	},
	{
		slug: "cowdance",
		folder: "US21-Cow-Dance-Show",
		revision: "de7ac589f93fe91a2bb60c728f2a8d36e46bd27f",
		title: "Cow Dance Show Scheduling and First Feasible Size",
		purpose:
			"Required implementation checkpoint for ordered simulation, a min-heap invariant and monotone feasibility. Keep arrival order, include the exact deadline and justify the first feasible stage size. Continue the unit's other greedy, bitwise and structured-simulation work separately.",
		retry: "Change the official sample deadline from 8 to 11 to 16 and predict minimum sizes 4, 3 and 2. Then use four durations of 3 with deadlines 6 and 3; predict 2 and 4. Close the reference, retain the new schedule traces and compare an ordinary slot-array checker before explaining ties and the search boundary.",
		input: "cowdance.in",
		output: "cowdance.out",
		mainFile: "Main.java",
		contract:
			"[Official problem: January 2017 Silver, problem 1](https://usaco.org/index.php?page=viewproblem2&cpid=690).\nA stage holds K cows. The first K start at time zero; whenever one finishes,\nthe next waiting cow immediately starts. Preserve the given arrival order.\nThe show ends when its last cow finishes. Find the smallest K whose finish\ntime is at most Tmax, including equality.\n\n- Read `cowdance.in`: N and Tmax, followed by N durations in order.\n- Limits: 1 <= N <= 10000, 1 <= Tmax <= 1000000; durations are in 1..100000.\n  K=N is guaranteed feasible, so every duration is at most Tmax.\n- Write K and a newline to `cowdance.out`, with 1 <= K <= N.\n- Do not sort durations or allow a cow to begin before a slot frees.\n\nThe reader validates the bounds, exact integer count and K=N guarantee.\nThese guards check input validity, not scheduling correctness.",
		prediction:
			"The supplied official `cowdance.in` is:\n\n```text\n5 8\n4\n7\n8\n6\n4\n```\n\nFor K=3, initial finish times are 4, 7 and 8. Cow 4 starts at 4 and finishes\nat 10; cow 5 starts at 7 and finishes at 11. The show ends at 11 and fails.\nFor K=4, cow 5 starts at 4 and finishes at 8; all cows finish by 8.\nK=1 takes 29 and K=2 takes 16, so the answer is `4`.\n\n| Durations | Tmax | Minimum K | Boundary |\n| --- | --- | --- | --- |\n| 7 | 7 | 1 | One cow; exact deadline. |\n| 3, 3, 3, 3 | 6 | 2 | Simultaneous departures; two waves. |\n| 3, 3, 3, 3 | 3 | 4 | All cows must start immediately. |\n| 4, 1, 1 | 6 | 1 | One slot meets the deadline exactly. |",
		tasks: "Complete both tasks in `starter/Main.java`.\n\n1. Implement `finishesWithin`: the heap holds active cows' finish times. Insert\n   the first K durations. For each waiting cow, remove the earliest finish time\n   and insert that time plus its duration. Explain why the minimum is the next\n   available slot. Repeated equal minima allow simultaneous starts without delay.\n2. At the end, compare the greatest remaining finish time with the deadline.\n   Test this predicate on the schedules above before implementing the search.\n3. Implement `minimumStageSize`. Increasing K cannot increase the finish time;\n   feasibility changes from false to true, with possible equal times. Search\n   for the first true value. Explain which half retains the answer after each\n   midpoint result, and why K=N provides a feasible upper bound.\n4. Heap insertion and polling each cost O(log K); `peek` costs O(1). One check\n   costs O(N log K) for K>1 and O(N) for K=1. Binary search gives O(N log² N)\n   worst-case time and O(N) total memory including input. The duration sum is\n   at most 1000000000, so finish times fit a Java `int` for this contract.\n\nUntouched work exits 2 with an unfinished-task diagnostic and preserves an\nexisting `cowdance.out`. The answer file opens only after parsing and learner\nwork succeed. The returned K is checked only for range, not feasibility or\nminimality.",
		checks: "For small N, try every K. Use an ordinary array of K finish times; find the\nsmallest slot by scanning and add the next duration there. Compare the first\nfeasible K against the learner. This oracle uses neither heap nor binary search.\nAt N=10000 with all durations 100000, Tmax=100000 requires K=10000 and\nTmax=1000000 requires K=1000. With all durations 1 and Tmax=1000000, K=1\nsuffices. Include exact deadlines and tied finish times.\n\nAfter preserving the attempt, compare the reference's search boundaries and\nheap state with these invariants. Two misleading comments now correctly state\nthat the search finds the minimum feasible K and polling costs O(log K).\nThe algorithm is unchanged. Change only a deadline and predict how K changes.",
		assignments: [
			{
				itemId: "usaco-silver-unit-5-greedy-priority-queues-bitwise-and-structured-simulation-curriculum-core-project-greedy-and-structured-simulation",
				moduleId:
					"usaco-silver-unit-5-greedy-priority-queues-bitwise-and-structured-simulation",
				moduleTitle:
					"Unit 5: Greedy, Priority Queues, Bitwise, and Structured Simulation",
				section: "curriculum",
				variant: "core",
				learningPath: "core",
				title: "Core Project: Cow Dance Show Scheduling and First Feasible Size"
			},
			{
				itemId: "usaco-silver-unit-5-greedy-priority-queues-bitwise-and-structured-simulation-supplemental-problem-cow-dance-show",
				moduleId:
					"usaco-silver-unit-5-greedy-priority-queues-bitwise-and-structured-simulation",
				moduleTitle:
					"Unit 5: Greedy, Priority Queues, Bitwise, and Structured Simulation",
				section: "supplementalProjects",
				variant: "retry",
				learningPath: "choice",
				title: "Cow Dance Show: Changed-Deadline Retry"
			}
		]
	},
	{
		slug: "gifts",
		folder: "US38-Redistributing-Gifts",
		revision: "de7ac589f93fe91a2bb60c728f2a8d36e46bd27f",
		title: "Silver Capstone with Gifts and Acceptable Cycles",
		purpose:
			"Required implementation checkpoint within the Silver capstone. Use acceptable exchanges and return paths to distinguish each cow's best possibility from one joint assignment. This is one capstone problem; it does not complete protected Silver sets, postmortems or Gold readiness. Run protected sets from empty files with reference browsing closed, then retain a postmortem and a later fresh attempt.",
		retry: "Predict the three-cow rows 2 3 1; 1 3 2; 1 2 3: outputs 2,1,1 are separate best possibilities, supported by legal assignments (2,1,3) and (2,3,1). Change only cow 3's row to 3 1 2 and predict 2,1,3. Draw the return paths that disappear and check all legal permutations independently. A repeated output is allowed; a one-way wish alone is insufficient.",
		input: "input.txt",
		output: "stdout",
		mainFile: "src/main/java/Main.java",
		contract:
			"[Official problem: February 2022 Silver, problem 1](https://usaco.org/index.php?page=viewproblem2&cpid=1206).\nThere are N cows and gifts, numbered 1..N. Cow i initially owns gift i.\nEach cow lists a permutation of gift IDs, best first. A legal reassignment\nuses each gift once and gives no cow a gift worse than its original one.\nFor each cow, output its best gift among all legal reassignments.\n\n- Standard input: N followed by N rows of N preference integers.\n- Limits: 1 <= N <= 500; each row is a permutation of 1..N.\n- Standard output: N gift IDs, one per line, in cow order.\n- Each line describes a separate best possibility. Output IDs may repeat and\n  need not themselves form one legal reassignment. A candidate is possible\n  only if some full legal reassignment gives that cow that gift.\n\nThe reader validates bounds, exact integer count and permutations. Arrays use\nzero-based cow/rank indices and retain gift IDs in 1..N. The supplied `rankOf`\nreturns a zero-based rank; a smaller value means a better gift.",
		prediction:
			"The supplied `input.txt` contains the official sample:\n\n```text\n4\n1 2 3 4\n1 3 2 4\n1 2 3 4\n1 2 3 4\n```\n\nThe answer is `1`, `3`, `2`, `4` on separate lines. Cows 2 and 3 can exchange\ngifts; cows 1 and 4 cannot improve. Explain why cow 3 wanting gift 1 does not\nmake it obtainable.\n\nAlso predict this teaching case:\n\n```text\n3\n2 3 1\n1 3 2\n1 2 3\n```\n\nIts answer is `2`, `1`, `1`. Assignment (2,1,3) gives cow 2 its favorite;\nassignment (2,3,1) gives cow 3 its favorite. Both are legal, but the reported\nbest possibilities (2,1,1) cannot occur together. Formatting must allow repeats.\nFor N=1 the answer is 1. If every cow ranks its own gift first, no cow improves.\nIf all first choices form one cycle, rotating gifts attains those first choices.",
		tasks: "Complete `reachability` and `bestGifts` in `starter/src/main/java/Main.java`.\n\n1. Define an edge i -> j when cow i accepts gift j, including its own gift.\n   Exclude gifts ranked after its own. Draw both teaching graphs first.\n2. Gift j is possible for cow i when acceptable edge i -> j has a return path\n   j -> i. Rotate gifts around that cycle and leave other cows unchanged.\n   Conversely, every legal full reassignment decomposes into acceptable cycles.\n   This establishes both directions of the criterion.\n3. Compute transitive reachability with Floyd-Warshall's intermediate vertex\n   as the outer loop. State which paths are represented after each iteration.\n   N<=500 permits O(N³) time and O(N²) space.\n4. For each cow scan its preferences, best first, through its own gift. Return\n   the first acceptable gift with a return path. Its own gift ensures an answer\n   exists. Preserve one edge direction and explain the ID/index conversions.\n5. Keep answers in cow order. `formatAnswers` checks length, range and that\n   each gift is no worse than that cow's original. It allows repeated IDs and\n   does not grade reachability or optimality.\n\nUntouched work exits 2 and prints only a diagnostic to standard error; the\nentire answer is buffered before writing standard output. The unchanged\nreference stores reversed acceptable edges, owner -> recipient. The cycle\ncriterion is equivalent, but restate its indices before comparing it.",
		checks: "For N<=6 enumerate all N! assignments, reject any that leave a cow worse off,\nand record each cow's best gift independently across the remaining assignments.\nThis oracle uses neither graph reachability nor Floyd-Warshall. Include the\nrepeated-output teaching case, own-first rankings, asymmetric wishes and cycles.\n\nAt N=500 with every row 1..500, cow 1 must keep gift 1, then cow 2 must keep\ngift 2, and so on. All cows retain their own gifts. A single cycle of first\nchoices gives every cow its first choice. The verifier checks both constructions\nand legal small cases. After comparing the reference, change one row and\nexplain which return paths disappear.",
		assignments: [
			{
				itemId: "usaco-silver-unit-6-protected-silver-sets-postmortems-and-gold-readiness-curriculum-core-project-silver-capstone-sets",
				moduleId:
					"usaco-silver-unit-6-protected-silver-sets-postmortems-and-gold-readiness",
				moduleTitle:
					"Unit 6: Protected Silver Sets, Postmortems, and Gold Readiness",
				section: "curriculum",
				variant: "core",
				learningPath: "core",
				title: "Core Project: Silver Capstone with Gifts and Acceptable Cycles"
			},
			{
				itemId: "usaco-silver-unit-6-protected-silver-sets-postmortems-and-gold-readiness-supplemental-problem-redistributing-gifts",
				moduleId:
					"usaco-silver-unit-6-protected-silver-sets-postmortems-and-gold-readiness",
				moduleTitle:
					"Unit 6: Protected Silver Sets, Postmortems, and Gold Readiness",
				section: "supplementalProjects",
				variant: "retry",
				learningPath: "choice",
				title: "Redistributing Gifts: Changed-Preference Retry"
			}
		]
	},
	...[...silverJavaTraining, ...silverJavaContest].map(training => {
		const placement =
			"placement" in training ? training.placement : undefined;
		const retryPlacement =
			"retryPlacement" in training ? training.retryPlacement : undefined;
		const firstAssignment = {
			itemId:
				placement?.itemId ??
				`${studioId}-supplemental-core-project-${training.save}`,
			moduleId: placement?.moduleId ?? studioId,
			moduleTitle: placement?.moduleTitle ?? studioTitle,
			previousModuleId:
				placement && "previousModuleId" in placement
					? placement.previousModuleId
					: undefined,
			previousModuleTitle:
				placement && "previousModuleTitle" in placement
					? placement.previousModuleTitle
					: undefined,
			section: "supplementalProjects" as const,
			variant: "practice" as const,
			learningPath:
				placement && "learningPath" in placement
					? placement.learningPath
					: ("choice" as const),
			previousTitle: placement
				? training.oldTitle
				: `${training.oldTitle}: Core Project`,
			title: training.title
		};
		return {
			...training,
			revision:
				("revision" in training ? training.revision : undefined) ??
				(silverJavaContest.some(pack => pack.folder === training.folder)
					? contestRevision
					: trainingRevision),
			input: "input" in training ? training.input : `${training.slug}.in`,
			output:
				"output" in training ? training.output : `${training.slug}.out`,
			mainFile: "mainFile" in training ? training.mainFile : "Main.java",
			expectedFile: "sample.expected",
			assignments: [
				firstAssignment,
				...("retryTitle" in training
					? [
							{
								...firstAssignment,
								itemId:
									retryPlacement?.itemId ??
									`${studioId}-supplemental-extension-challenge-${training.save}`,
								moduleId:
									retryPlacement?.moduleId ??
									firstAssignment.moduleId,
								moduleTitle:
									retryPlacement?.moduleTitle ??
									firstAssignment.moduleTitle,
								variant: "retry" as const,
								learningPath: "challenge" as const,
								previousTitle:
									retryPlacement?.previousTitle ??
									`${training.oldTitle}: Extension Challenge`,
								title: training.retryTitle
							}
						]
					: [])
			]
		};
	}),
	...silverJavaPractice.map(({ legacySlug, ...practice }) => ({
		...practice,
		revision: practiceRevision,
		input: "sample.in" as const,
		output: "stdout",
		mainFile: "Main.java",
		assignments: [
			{
				itemId: `${studioId}-supplemental-${legacySlug}`,
				moduleId: studioId,
				moduleTitle: studioTitle,
				section: "supplementalProjects" as const,
				variant: "practice" as const,
				learningPath: "choice" as const,
				title: practice.title
			}
		]
	}))
] as const;

export function silverJavaAssignment(itemId: string) {
	for (const pack of silverJavaPacks) {
		const assignment = pack.assignments.find(
			item => item.itemId === itemId
		);
		if (assignment) return { pack, assignment };
	}
}

export function silverJavaLegacyItemId(anchor: string) {
	for (const pack of silverJavaPacks) {
		const lesson = pack.assignments.find(
			assignment =>
				"previousModuleId" in assignment &&
				assignment.previousModuleId &&
				`${assignment.previousModuleId}-${assignment.itemId}` === anchor
		);
		if (lesson) return lesson.itemId;
	}
}

export function silverJavaProjectKey(
	courseId: string,
	itemId: string,
	role: "starter" | "reference",
	sourceUrl: string
) {
	const base = `${courseId}:${itemId}:${role}`;
	const pack =
		silverJavaAssignment(itemId)?.pack ??
		silverFoundationAssignment(itemId)?.pack;
	const pathRole = role === "reference" ? "solution" : "starter";
	return courseId === "usaco-silver" &&
		pack &&
		sourceUrl ===
			`https://github.com/instruction-material/USACO-Silver/tree/${pack.revision}/${pack.folder}/${pathRole}`
		? `${base}:native-java`
		: base;
}

export function silverJavaNativeInstructions(
	current: NonNullable<ReturnType<typeof silverJavaAssignment>>
) {
	const { pack } = current;
	const commands = [
		"The site's Java teaching preview does not execute this native Java exercise. Save the attempt, download its ZIP and extract the complete role folder. Choosing Run displays these instructions. Use JDK 17 or newer from the extracted folder, retaining its README and source paths.",
		"mkdir -p target/classes",
		`javac --release 17 -encoding UTF-8 -Xlint:all -Werror -d target/classes ${pack.mainFile}`,
		pack.slug === "gifts"
			? "java -ea -cp target/classes Main < input.txt"
			: pack.input === "sample.in"
				? "java -ea -cp target/classes Main < sample.in"
				: "java -ea -cp target/classes Main",
		"Run Java only after compilation succeeds. Keep learner and reference source and compiled classes in separate folders."
	];
	if (pack.input === "sample.in") {
		return [
			...commands,
			"Compare standard output with sample.expected. An unfinished learner exits 2 with a task message on standard error and no standard output.",
			'In PowerShell, create target/classes with New-Item -ItemType Directory -Force. Run the same javac command, check $LASTEXITCODE, then use cmd /c "java -ea -cp target/classes Main < sample.in".'
		];
	}
	if (pack.slug === "gifts") {
		return [
			...commands,
			"Gifts reads standard input and writes N separate best possibilities to standard output; IDs may repeat. There is no gifts.in/gifts.out contract. The browser Input panel does not execute this program. The untouched learner exits 2, buffers its answer and creates no answer file.",
			"To preserve answer.txt, use: if java -ea -cp target/classes Main < input.txt > answer.tmp; then mv answer.tmp answer.txt; else rm -f answer.tmp; fi. Direct > answer.txt truncates an older answer before Java starts.",
			'PowerShell: New-Item -ItemType Directory -Force target/classes; run the same javac command and stop if $LASTEXITCODE is nonzero. Use cmd /c "java -ea -cp target/classes Main < input.txt > answer.tmp"; move answer.tmp to answer.txt only if $LASTEXITCODE is zero, otherwise remove the temporary file.',
			"The reference retains its historical pom.xml. Direct JDK compilation needs no Maven or dependency download. Compare a successful reference run with sample.expected."
		];
	}
	return [
		...commands,
		`Keep ${pack.input} in the extracted working directory. Check exit status before reading ${pack.output}; the browser Input panel does not replace ${pack.input}. The untouched learner exits 2, creates no answer file and preserves an earlier answer. Input and result guards do not grade the algorithm.`,
		`PowerShell: New-Item -ItemType Directory -Force target/classes; run the same javac and java commands, stopping on a nonzero $LASTEXITCODE. Read the successful answer with Get-Content ${pack.output}. Compare with ${"expectedFile" in pack ? pack.expectedFile : `${pack.slug}.expected`}.`
	];
}

export function silverJavaCourseBrief(
	current: NonNullable<ReturnType<typeof silverJavaAssignment>>
) {
	const { pack, assignment } = current;
	const [workflow, mkdir, compile, run, ...nativeNotes] =
		silverJavaNativeInstructions(current);
	const purpose =
		assignment.variant === "core"
			? pack.purpose
			: pack.purpose.replace(
					"Required implementation checkpoint",
					assignment.variant === "log"
						? "Optional transition log and changed-case practice"
						: "Optional changed-case reconstruction"
				);
	const sequence =
		assignment.variant === "core"
			? "**Learning sequence:** Required implementation checkpoint. Predict, state an invariant, trace a tiny case, implement and save an attempt before comparing the separate reference."
			: assignment.variant === "log"
				? "**Learning sequence:** This optional practice is a transition log. Preserve the structural idea, failed approach and transfer from Bronze; use a changed case to explain the decision, not only another copy of the sample."
				: assignment.variant === "practice"
					? "**Learning sequence:** Optional practice. Predict the result, trace the state, and compare an independent check with the completed learner attempt."
					: "expectedFile" in pack
						? "**Learning sequence:** Optional changed-case reconstruction. Keep the first attempt, close the reference and solve a different case from a fresh starter."
						: "**Learning sequence:** This is optional practice after the required checkpoint. Close the reference and reconstruct a changed-case attempt with fresh predictions and a mismatch explanation. Repeating the original sample does not complete this retry.";
	return [
		`## ${assignment.title}`,
		sequence,
		purpose,
		...(assignment.variant === "practice"
			? []
			: [
					"Existing saved attempts keep their code, inputs, notes and timestamps. The confirmed Java import saves separately from earlier attempts. The existing required and optional progress entries remain separate; learner and reference have separate saved roles."
				]),
		"## Contract and reasoning",
		pack.contract,
		"## Guided implementation",
		pack.prediction,
		pack.tasks,
		"## Check and explain",
		pack.checks,
		assignment.variant === "core"
			? "Record two changed-case predictions, an independent check and a mismatch explanation. An instructor walkthrough pauses at the same invariant, trace and testing checkpoints."
			: assignment.variant === "practice" && "expectedFile" in pack
				? "Save the first attempt with a prediction, a trace and an independent comparison."
				: pack.retry,
		"## Open, save and run",
		workflow,
		`\`\`\`sh\n${[mkdir, compile, run].join("\n")}\n\`\`\``,
		...nativeNotes,
		assignment.variant === "practice"
			? "Start in IDE and confirm the import. Existing saved attempts reopen with their edits. Explain one changed case before opening the separate reference. Protected mocks and active contests start from empty files."
			: "Open the learner resource and confirm the import before fetching files. Save the learner attempt and explanation before opening the separately saved reference. The driver validates input and answer structure, not optimality. Protected mocks and active contests start from empty files and keep solution browsing closed."
	].join("\n\n");
}
