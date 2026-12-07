import type { RawCourse } from "./types";
import { buildProjectGuidance } from "./projectGuidance";
import { buildSupportSectionGuidance } from "./supportSectionGuidance";

const rustSystemsSecuritySourceCourse: RawCourse = {
	name: "Rust Systems Security",
	modules: [
		{
			title: "RSS0 Tooling, Cargo, and Why Rust Exists",
			curriculum: [
				{
					title: "Rustup, Cargo, rustfmt, and Clippy",
					content:
						"Rustup selects the toolchain. Cargo reads the manifest and drives builds and tests. Rustfmt checks layout, while Clippy flags code patterns worth reviewing. From the supplied CLI folder, record `rustc -Vv` and `cargo -V`, then run `cargo fmt --all -- --check` and `cargo test --locked`. A clean format check establishes consistent formatting. The tests establish the behavior covered by their inputs."
				},
				{
					title: "The Comparative Framing",
					content:
						"Systems code has to account for who owns a resource, how long a view stays valid, and how failures reach the caller. In the label CLI, parsing yields either a cleaned label or a typed error. Follow one of each from input to output. Write down the step responsible for cleanup and the step responsible for reporting failure."
				},
				{
					title: "Compiler Guidance as an Engineering Tool",
					content:
						'Read the first diagnostic with its source span, then identify what type or lifetime the compiler expected. To see the diagnostic, assign the integer `42` to a binding declared as `String` and run `cargo check`. Replace the initializer with `String::from("42")` and check again. A clean type check establishes that the types agree. A test still needs to verify that the text has the intended value.'
				},
				{
					title: "Tooling, Cargo, and Why Rust Exists: Verification and Reflection",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"In the label CLI, record the toolchain and run formatting and locked tests before checking the executable. The default run prints `packet-42`. Passing the single argument `A B_c/9` prints `ABc9`. Capture both outputs and show that the dependency lockfile has the same bytes before and after.\n\nIf a check fails, identify whether it was formatting, compilation, a failed test, or a difference in program output. Resolve the first failing layer and repeat the same check before trying a new input."
				},
				{
					title: "RSS0 Tooling, Cargo, and Why Rust Exists: Core Project",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle: "RSS0 Tooling, Cargo, and Why Rust Exists",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-01-rss0-tooling-cargo-and-why-rust-exists-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-01-rss0-tooling-cargo-and-why-rust-exists-supplemental-2/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Project: First Cargo Audit CLI",
					content:
						"Set up a small Cargo-based CLI and use it to compare a clean Rust workspace with a fragile manual C/C++ build loop.",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-01-rss0-tooling-cargo-and-why-rust-exists-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-01-rss0-tooling-cargo-and-why-rust-exists-supplemental-2/solution"
				},
				{
					title: "Tooling, Cargo, and Why Rust Exists Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle: "RSS0 Tooling, Cargo, and Why Rust Exists",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-01-rss0-tooling-cargo-and-why-rust-exists-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-01-rss0-tooling-cargo-and-why-rust-exists-supplemental-2/solution"
				},
				{
					title: "Tooling, Cargo, and Why Rust Exists Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle: "RSS0 Tooling, Cargo, and Why Rust Exists",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-02-rss0-tooling-cargo-and-why-rust-exists-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-02-rss0-tooling-cargo-and-why-rust-exists-supplemental-3/solution"
				}
			]
		},
		{
			title: "RSS1 Ownership, Moves, and Memory Responsibility",
			curriculum: [
				{
					title: "Single Ownership as a Memory Rule",
					content:
						"Ownership means one clear owner for a resource at a time. In the resource ledger, `label_count(&original)` borrows the batch, leaving its owner unchanged. Passing `original` to `normalize` transfers ownership into that function. Trace the owner before each call, inside the call, and after binding the returned batch."
				},
				{
					title: "Moves, Copies, and Clone",
					content:
						"Assigning one `u32` binding to another copies the value. Assigning a `String` to another binding moves the owned string, so the old binding can no longer be read. `String::clone` creates a second owned string. Count how many independent strings are needed when one function only reads a label and a second task edits its own copy."
				},
				{
					title: "Drop Timing and Scope",
					content:
						'An active local owner is normally dropped when its scope ends. Create `let name = String::from("cat");` inside an inner block and trace where it is dropped. Repeat the trace with the block returning `name` into an outer binding. Ownership moves out of the block, so the drop point follows the outer owner.'
				},
				{
					title: "Ownership, Moves, and Memory Responsibility: Verification and Reflection",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"Trace the owner and the independent snapshot in the resource ledger. After appending 9, the updated batch contains [3, 1, 4, 9] and the snapshot still contains [3, 1, 4]. Show which call borrows the batch and which call consumes it and returns ownership. Repeat with the empty mode, where the snapshot remains empty and the updated batch contains only 9.\n\nCompare the predicted and observed cleanup order. The second inner value drops before the first, the explicit drop precedes its following message, and the outer value drops last. Explain one discrepancy using the scope of the current owner."
				},
				{
					title: "RSS1 Ownership, Moves, and Memory Responsibility: Core Project",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle:
							"RSS1 Ownership, Moves, and Memory Responsibility",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-03-rss1-ownership-moves-and-memory-responsibility-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-03-rss1-ownership-moves-and-memory-responsibility-supplemental-2/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Project: Ownership and Move Tracer",
					content:
						"Build a small CLI that moves strings, vectors, and structs through helper functions to make ownership transfers and necessary clones visible.",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-03-rss1-ownership-moves-and-memory-responsibility-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-03-rss1-ownership-moves-and-memory-responsibility-supplemental-2/solution"
				},
				{
					title: "Ownership, Moves, and Memory Responsibility Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle:
							"RSS1 Ownership, Moves, and Memory Responsibility",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-03-rss1-ownership-moves-and-memory-responsibility-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-03-rss1-ownership-moves-and-memory-responsibility-supplemental-2/solution"
				},
				{
					title: "Ownership, Moves, and Memory Responsibility Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle:
							"RSS1 Ownership, Moves, and Memory Responsibility",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-04-rss1-ownership-moves-and-memory-responsibility-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-04-rss1-ownership-moves-and-memory-responsibility-supplemental-3/solution"
				}
			]
		},
		{
			title: "RSS2 Borrowing, Aliasing, and Lifetimes",
			curriculum: [
				{
					title: "Shared vs. Mutable Borrowing",
					content:
						"A shared reference such as `&str` lets several callers read the same text. A mutable reference such as `&mut String` gives its borrower exclusive access while that borrow is in use. In the label lab, read the first label, use it to make owned text, and then append. Mark where the shared reference is last used before the vector changes."
				},
				{
					title: "Lifetime Reasoning without Mysticism",
					content:
						"A reference must stay within the lifetime of the value it points to. A function can return a slice of its input label because the caller owns that label. A slice of a local `String` would refer to a value dropped as the function returns. Sketch both timelines, then choose an owned return value when the label is created inside the function."
				},
				{
					title: "Why Borrow Checking Matters for Security",
					content:
						"Growing a vector can move its elements to a new allocation. Safe Rust rejects retaining an element reference across a mutation that needs exclusive access while the reference is still used. In the practice case, compare returning the borrowed first label with returning the owned normalized label. The owned result remains usable after the append."
				},
				{
					title: "Borrowing, Aliasing, and Lifetimes: Verification and Reflection",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"Make a timeline for the borrowed first label, the owned normalized value, and the update to the collection. In the default run the selected label is `alpha` and the final line is `owned-after-drop=alpha`. Explain why the owned result can still be read after the original input is dropped.\n\nCompare that output with the empty-counter run. Mark the last use of each shared view and the place where mutation becomes valid. If the compiler rejects a change, use the diagnostic to identify the two operations that overlap, then shorten the borrow or return an owned result as the contract requires."
				},
				{
					title: "RSS2 Borrowing, Aliasing, and Lifetimes: Core Project",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle: "RSS2 Borrowing, Aliasing, and Lifetimes",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-05-rss2-borrowing-aliasing-and-lifetimes-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-05-rss2-borrowing-aliasing-and-lifetimes-supplemental-2/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Project: Borrowing and Aliasing Lab",
					content:
						"Refactor a small parser or buffer-manipulation exercise until it satisfies Rust's borrowing model without cloning away the real ownership story.",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-05-rss2-borrowing-aliasing-and-lifetimes-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-05-rss2-borrowing-aliasing-and-lifetimes-supplemental-2/solution"
				},
				{
					title: "Borrowing, Aliasing, and Lifetimes Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle: "RSS2 Borrowing, Aliasing, and Lifetimes",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-05-rss2-borrowing-aliasing-and-lifetimes-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-05-rss2-borrowing-aliasing-and-lifetimes-supplemental-2/solution"
				},
				{
					title: "Borrowing, Aliasing, and Lifetimes Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle: "RSS2 Borrowing, Aliasing, and Lifetimes",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-06-rss2-borrowing-aliasing-and-lifetimes-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-06-rss2-borrowing-aliasing-and-lifetimes-supplemental-3/solution"
				}
			]
		},
		{
			title: "RSS3 Option, Result, and Typed Error Paths",
			curriculum: [
				{
					title: "Option instead of Null-like Conventions",
					content:
						"Use `Option<T>` when a value may be absent for an ordinary reason. For example, a search for a separator in `tag:blue` returns `Some(3)`. The same search in `blue` returns `None`. A separator at the beginning gives `Some(0)`, so zero cannot safely serve as an absence marker. Trace these three cases before choosing what the caller does when the separator is missing."
				},
				{
					title: "Result, Match, and the Question-Mark Operator",
					content:
						"Use `Result<T, E>` when an operation can fail and the caller needs a reason. A label parser can return `Ok(label)` or `Err(LabelError::UnknownKind)`. Match both variants at the caller when their actions differ. Inside a function returning a compatible `Result`, `?` takes the value out of `Ok` and returns early on an error, converting the error type if needed. Trace which statements run when parsing returns the error."
				},
				{
					title: "Error Handling and Security Posture",
					content:
						"Give each failure a stable meaning at the boundary. An absent optional comment can remain `None`. An empty required label produces a validation error. Display a short reason such as “required label is empty” without echoing raw input. Compare valid, absent, malformed, and boundary-length fixtures and verify that each follows its documented return path without panicking."
				},
				{
					title: "Option, Result, and Typed Error Paths: Verification and Reflection",
					content: buildSupportSectionGuidance({
						courseFamily: "Rust systems security",
						moduleTitle: "Option, Result, and Typed Error Paths",
						section: "verification"
					})
				},
				{
					title: "RSS3 Option, Result, and Typed Error Paths: Core Project",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle:
							"RSS3 Option, Result, and Typed Error Paths",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-07-rss3-option-result-and-typed-error-paths-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-07-rss3-option-result-and-typed-error-paths-supplemental-2/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Project: Option and Result Audit Tool",
					content:
						"Build a small input-validation or config-parsing tool that uses `Option`, `Result`, and `?` instead of ad hoc null checks or integer status flags.",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-07-rss3-option-result-and-typed-error-paths-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-07-rss3-option-result-and-typed-error-paths-supplemental-2/solution"
				},
				{
					title: "Option, Result, and Typed Error Paths Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle:
							"RSS3 Option, Result, and Typed Error Paths",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-07-rss3-option-result-and-typed-error-paths-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-07-rss3-option-result-and-typed-error-paths-supplemental-2/solution"
				},
				{
					title: "Option, Result, and Typed Error Paths Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle:
							"RSS3 Option, Result, and Typed Error Paths",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-08-rss3-option-result-and-typed-error-paths-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-08-rss3-option-result-and-typed-error-paths-supplemental-3/solution"
				}
			]
		},
		{
			title: "RSS4 Strings, Slices, Collections, and Bounds Safety",
			curriculum: [
				{
					title: "String, str, Vec, and Slice Differences",
					content:
						"A `String` owns growable UTF-8 text and `&str` borrows a text range. A `Vec<T>` owns growable elements and `&[T]` borrows a range of consecutive elements. The text `café` has five bytes and four Unicode scalar values. Predict why the range `..4` cannot produce a valid string slice, then check what `s.get(..4)` returns."
				},
				{
					title: "Indexing, Iteration, and Safer Access Patterns",
					content:
						"In a three-byte slice, `bytes[3]` panics, while `bytes.get(3)` returns `None`. Use iteration when all elements need the same operation, and `get` when a requested position may be absent. Use `enumerate` when the result also needs the index. Trace both patterns on an empty slice and a one-element slice to identify where the caller handles absence."
				},
				{
					title: "Parser-Facing Safety",
					content:
						"For a classroom record whose first byte declares the payload length, read the header with `first`, reject lengths above the documented cap, and check that the declared length matches the remaining slice. Decode UTF-8 only after the length check. Compare the byte fixtures `[2, 111, 107]` and `[3, 111, 107]`: the first contains “ok” and the second is truncated. Check exactly which validation step rejects the second fixture."
				},
				{
					title: "Strings, Slices, Collections, and Bounds Safety: Verification and Reflection",
					content: buildSupportSectionGuidance({
						courseFamily: "Rust systems security",
						moduleTitle:
							"Strings, Slices, Collections, and Bounds Safety",
						section: "verification"
					})
				},
				{
					title: "RSS4 Strings, Slices, Collections, and Bounds Safety: Core Project",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle:
							"RSS4 Strings, Slices, Collections, and Bounds Safety",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-09-rss4-strings-slices-collections-and-bounds-safety-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-09-rss4-strings-slices-collections-and-bounds-safety-supplemental-2/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Project: Slice and Bounds Workbench",
					content:
						"Implement a byte-buffer or log-slice utility that compares safe slicing patterns with familiar off-by-one and unchecked indexing bugs from low-level work.",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-09-rss4-strings-slices-collections-and-bounds-safety-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-09-rss4-strings-slices-collections-and-bounds-safety-supplemental-2/solution"
				},
				{
					title: "Strings, Slices, Collections, and Bounds Safety Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle:
							"RSS4 Strings, Slices, Collections, and Bounds Safety",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-09-rss4-strings-slices-collections-and-bounds-safety-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-09-rss4-strings-slices-collections-and-bounds-safety-supplemental-2/solution"
				},
				{
					title: "Strings, Slices, Collections, and Bounds Safety Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle:
							"RSS4 Strings, Slices, Collections, and Bounds Safety",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-10-rss4-strings-slices-collections-and-bounds-safety-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-10-rss4-strings-slices-collections-and-bounds-safety-supplemental-3/solution"
				}
			]
		},
		{
			title: "RSS5 Structs, Enums, and Safer State Models",
			curriculum: [
				{
					title: "Structs for Explicit Data Modeling",
					content:
						"A struct groups data that belongs together. An import job can own its label and keep its status private. A constructor can trim the label and return an error for an empty result before building the job. Compare the resulting state for a title of ` blue ` and for a title containing only spaces. The second case produces an error and no usable job."
				},
				{
					title: "Enums and Impossible States",
					content:
						"An enum can store the data specific to each state. A fictional job might be `Pending`, `Running`, or `Finished { imported: usize }`. A pending job cannot carry a finished count in this model. Sketch the same job with independent flags and an optional count, then identify a combination the enum removes. Transition rules still belong in the functions that change state."
				},
				{
					title: "Pattern Matching as Validation",
					content:
						"Match on the current state and requested event together. A start event in `Pending` yields `Running`. A finish event in `Pending` yields a transition error and leaves the job unchanged. List the remaining state and event combinations before coding. A match with explicit arms lets the compiler point out a newly added variant that needs a decision."
				},
				{
					title: "Structs, Enums, and Safer State Models: Verification and Reflection",
					content: buildSupportSectionGuidance({
						courseFamily: "Rust systems security",
						moduleTitle: "Structs, Enums, and Safer State Models",
						section: "verification"
					})
				},
				{
					title: "RSS5 Structs, Enums, and Safer State Models: Core Project",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle:
							"RSS5 Structs, Enums, and Safer State Models",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-11-rss5-structs-enums-and-safer-state-models-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-11-rss5-structs-enums-and-safer-state-models-supplemental-2/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Project: State Machine Refactor",
					content:
						"Convert a fragile status-code workflow into structs and enums so the compiler helps enforce legal transitions.",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-11-rss5-structs-enums-and-safer-state-models-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-11-rss5-structs-enums-and-safer-state-models-supplemental-2/solution"
				},
				{
					title: "Structs, Enums, and Safer State Models Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle:
							"RSS5 Structs, Enums, and Safer State Models",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-11-rss5-structs-enums-and-safer-state-models-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-11-rss5-structs-enums-and-safer-state-models-supplemental-2/solution"
				},
				{
					title: "Structs, Enums, and Safer State Models Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle:
							"RSS5 Structs, Enums, and Safer State Models",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-12-rss5-structs-enums-and-safer-state-models-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-12-rss5-structs-enums-and-safer-state-models-supplemental-3/solution"
				}
			]
		},
		{
			title: "RSS6 Traits, Iterators, and API Contracts",
			curriculum: [
				{
					title: "Traits as Behavior Contracts",
					content:
						"A trait names behavior that multiple types can supply. A label validation rule might provide `check(&self, label: &str) -> Result<(), LabelError>`. The borrowed input lets rules inspect the same label without taking ownership. Compare a rule that checks length with one that checks emptiness. Both can use the same interface, and the caller can report the reason each rule returns."
				},
				{
					title: "Iterator Safety vs. Invalidation Risk",
					content:
						"For a vector of scores, `iter` borrows each element, `iter_mut` grants mutable access to each element in turn, and `into_iter` consumes the vector when called on the owned value. A loop using `iter` cannot also push onto that vector while the borrow is active. Collect pending additions separately, then append after traversal. Trace which vector owns the elements at each step."
				},
				{
					title: "Secure API Boundaries",
					content:
						"Have a validation function return a type that represents an accepted label. Keep its fields private and construct it only after validation. The next stage can require that type and avoid rechecking raw strings. Decide whether a batch will stop at the first invalid label or retain a result for every label. Compare those policies with the three inputs `red`, an empty string, and `blue`."
				},
				{
					title: "Traits, Iterators, and API Contracts: Verification and Reflection",
					content: buildSupportSectionGuidance({
						courseFamily: "Rust systems security",
						moduleTitle: "Traits, Iterators, and API Contracts",
						section: "verification"
					})
				},
				{
					title: "RSS6 Traits, Iterators, and API Contracts: Core Project",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle:
							"RSS6 Traits, Iterators, and API Contracts",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-13-rss6-traits-iterators-and-api-contracts-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-13-rss6-traits-iterators-and-api-contracts-supplemental-2/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Project: Trait-Based Validation Pipeline",
					content:
						"Build a multi-step validation pipeline with traits and iterator-based transforms so the work can compare clean contracts with ad hoc callback spaghetti.",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-13-rss6-traits-iterators-and-api-contracts-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-13-rss6-traits-iterators-and-api-contracts-supplemental-2/solution"
				},
				{
					title: "Traits, Iterators, and API Contracts Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle:
							"RSS6 Traits, Iterators, and API Contracts",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-13-rss6-traits-iterators-and-api-contracts-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-13-rss6-traits-iterators-and-api-contracts-supplemental-2/solution"
				},
				{
					title: "Traits, Iterators, and API Contracts Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle:
							"RSS6 Traits, Iterators, and API Contracts",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-14-rss6-traits-iterators-and-api-contracts-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-14-rss6-traits-iterators-and-api-contracts-supplemental-3/solution"
				}
			]
		},
		{
			title: "RSS7 Files, Parsers, and Secure CLI Design",
			curriculum: [
				{
					title: "File I/O and Parser Discipline",
					content:
						"Separate reading bytes, decoding text, and parsing records. For a small bounded fixture, read at most the limit plus one byte so an oversized file can be detected without loading it all. Reject an oversized or invalid UTF-8 input before parsing lines. Compare an unreadable file, invalid text, and a malformed record so each produces a distinct outcome."
				},
				{
					title: "Input Validation and Trust Boundaries",
					content:
						"Validate text when it crosses into the program. For a fixture containing `blue:3`, check the delimiter, allowed label, numeric conversion, and count range before adding a parsed record to the result. Trace `blue:3`, `blue:three`, and `blue:0` under a rule that accepts counts from 1 to 10. Build the output only from records that satisfy the contract."
				},
				{
					title: "Security Logging and Failure Visibility",
					content:
						"For a rejected record, report its line number and a stable reason such as `invalid_count`. Keep the raw line out of diagnostic output. For a CLI that rejects the whole fixture on error, use standard error for the message and a nonzero exit status. Verify that successful output remains machine-readable and the error case emits no partial success data."
				},
				{
					title: "Files, Parsers, and Secure CLI Design: Verification and Reflection",
					content: buildSupportSectionGuidance({
						courseFamily: "Rust systems security",
						moduleTitle: "Files, Parsers, and Secure CLI Design",
						section: "verification"
					})
				},
				{
					title: "RSS7 Files, Parsers, and Secure CLI Design: Core Project",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle:
							"RSS7 Files, Parsers, and Secure CLI Design",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-15-rss7-files-parsers-and-secure-cli-design-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-15-rss7-files-parsers-and-secure-cli-design-supplemental-2/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Project: Secure CLI Audit Tool",
					content:
						"Build a small CLI that parses a log or config file, validates each record, and reports trustworthy failures instead of crashing or silently accepting malformed input.",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-15-rss7-files-parsers-and-secure-cli-design-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-15-rss7-files-parsers-and-secure-cli-design-supplemental-2/solution"
				},
				{
					title: "Files, Parsers, and Secure CLI Design Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle:
							"RSS7 Files, Parsers, and Secure CLI Design",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-15-rss7-files-parsers-and-secure-cli-design-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-15-rss7-files-parsers-and-secure-cli-design-supplemental-2/solution"
				},
				{
					title: "Files, Parsers, and Secure CLI Design Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle:
							"RSS7 Files, Parsers, and Secure CLI Design",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-16-rss7-files-parsers-and-secure-cli-design-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-16-rss7-files-parsers-and-secure-cli-design-supplemental-3/solution"
				}
			]
		},
		{
			title: "RSS8 Concurrency and Race Reduction",
			curriculum: [
				{
					title: "Threads, Channels, and Shared State",
					content:
						"Give each worker ownership of its input and send completed results on a channel. For two classroom jobs with IDs 1 and 2, the main thread can collect both results and sort by ID before reporting them. Join every worker and account for a missing result or worker error. Compare which values are owned by the workers and which belong to the collector."
				},
				{
					title: "Data Races vs. Logic Races",
					content:
						"A data race involves conflicting unsynchronized access to the same memory, with at least one write. A logic race can occur even with a mutex. Two workers can each check that one job slot is available, release the lock, and later claim that same slot. Put the check and update in one critical section or route both through one owner. Trace both operation orders to see why the job count stays within its limit."
				},
				{
					title: "Choosing Channels or Shared Structures",
					content:
						"Choose a channel when one component can own results and the others can send it messages. A bounded queue limits pending work. Choose shared state when tasks need a small common value, then keep its lock held only for the related operation. Compare both designs for two readers and one counter update. State how the collector knows all work has finished."
				},
				{
					title: "Concurrency and Race Reduction: Verification and Reflection",
					content: buildSupportSectionGuidance({
						courseFamily: "Rust systems security",
						moduleTitle: "Concurrency and Race Reduction",
						section: "verification"
					})
				},
				{
					title: "RSS8 Concurrency and Race Reduction: Core Project",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle: "RSS8 Concurrency and Race Reduction",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-17-rss8-concurrency-and-race-reduction-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-17-rss8-concurrency-and-race-reduction-supplemental-2/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Project: Threads and Channels Monitor",
					content:
						"Build a small concurrent monitor that compares message passing with shared mutable state and highlights how Rust narrows unsafe race patterns.",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-17-rss8-concurrency-and-race-reduction-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-17-rss8-concurrency-and-race-reduction-supplemental-2/solution"
				},
				{
					title: "Concurrency and Race Reduction Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle: "RSS8 Concurrency and Race Reduction",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-17-rss8-concurrency-and-race-reduction-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-17-rss8-concurrency-and-race-reduction-supplemental-2/solution"
				},
				{
					title: "Concurrency and Race Reduction Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle: "RSS8 Concurrency and Race Reduction",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-18-rss8-concurrency-and-race-reduction-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-18-rss8-concurrency-and-race-reduction-supplemental-3/solution"
				}
			]
		},
		{
			title: "RSS9 Unsafe, FFI, and Trusted Boundaries",
			curriculum: [
				{
					title: "What Unsafe Actually Means",
					content:
						"An unsafe block permits specific operations whose preconditions Rust cannot verify, such as dereferencing a raw pointer. The key question is which guarantees the compiler stops checking for the unsafe operation. Ownership and type checks still apply to ordinary code in the block. Review the supplied local boundary and identify the operation requiring unsafe, the preconditions the wrapper establishes, and the guarantee provided by the caller. Prefer a safe slice operation when it expresses the same work."
				},
				{
					title: "FFI as a Real-World Boundary",
					content:
						"A foreign-function call depends on agreement about types, calling conventions, and how long data stays valid. For the supplied local fixture, draw the handoff from a borrowed Rust slice to the foreign function and back. Identify who owns the buffer, how its length is communicated, when the borrow ends, and how a failure becomes a Rust error."
				},
				{
					title: "Auditing Unsafe Blocks",
					content:
						"A `SAFETY` comment connects each required invariant to a specific earlier check or an explicit caller guarantee. Review the local classroom wrapper using three cases: an empty slice, an ordinary slice, and an input outside the documented range. Record what each test observes and which boundary assumptions still require code review."
				},
				{
					title: "Unsafe, FFI, and Trusted Boundaries: Verification and Reflection",
					content: buildSupportSectionGuidance({
						courseFamily: "Rust systems security",
						moduleTitle: "Unsafe, FFI, and Trusted Boundaries",
						section: "verification"
					})
				},
				{
					title: "RSS9 Unsafe, FFI, and Trusted Boundaries: Core Project",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle: "RSS9 Unsafe, FFI, and Trusted Boundaries",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-19-rss9-unsafe-ffi-and-trusted-boundaries-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-19-rss9-unsafe-ffi-and-trusted-boundaries-supplemental-2/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Project: Unsafe and FFI Boundary Review",
					content:
						"Wrap a tiny unsafe or FFI-facing boundary with documented invariants to narrow and audit trust assumptions.",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-19-rss9-unsafe-ffi-and-trusted-boundaries-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-19-rss9-unsafe-ffi-and-trusted-boundaries-supplemental-2/solution"
				},
				{
					title: "Unsafe, FFI, and Trusted Boundaries Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle: "RSS9 Unsafe, FFI, and Trusted Boundaries",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-19-rss9-unsafe-ffi-and-trusted-boundaries-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-19-rss9-unsafe-ffi-and-trusted-boundaries-supplemental-2/solution"
				},
				{
					title: "Unsafe, FFI, and Trusted Boundaries Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle: "RSS9 Unsafe, FFI, and Trusted Boundaries",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-20-rss9-unsafe-ffi-and-trusted-boundaries-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-20-rss9-unsafe-ffi-and-trusted-boundaries-supplemental-3/solution"
				}
			]
		},
		{
			title: "RSS10 Capstone: Harden a Legacy Tool",
			curriculum: [
				{
					title: "Port or Harden with a Clear Threat Model",
					content:
						"Start with the supplied fictional record tool. Write the expected result for one valid fixture before changing the implementation. Then list the input boundary, the largest accepted record, and what a rejection must return. Trace empty, truncated, and valid fixtures through the proposed parser, and select the smallest change that preserves valid behavior while making each failure explicit."
				},
				{
					title: "Document What Rust Improved and What It Did Not",
					content:
						"Tie each improvement to a test or a language guarantee. A checked slice can turn an out-of-range request into a typed result, while a unit test can show that the program rejects a truncated record. A wrong declared limit can still accept too much data. Record one property established by the language, one observed in a test, and one assumption that still needs review."
				},
				{
					title: "Prepare for Systems, Security, or Compiler Follow-On Work",
					content:
						"Finish with a short reproduction handoff. Record the Rust version, the fixture location, the build and test commands, the expected output for one success and one rejection, and the remaining limitation. Ask a partner to reproduce both runs with the same supplied workspace, then compare the outputs and correct any instructions that needed verbal explanation."
				},
				{
					title: "Capstone: Harden a Legacy Tool: Verification and Reflection",
					content: buildSupportSectionGuidance({
						courseFamily: "Rust systems security",
						moduleTitle: "Capstone: Harden a Legacy Tool",
						section: "verification"
					})
				},
				{
					title: "RSS10 Capstone: Harden a Legacy Tool: Core Project",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle: "RSS10 Capstone: Harden a Legacy Tool",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-21-rss10-capstone-harden-a-legacy-tool-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-21-rss10-capstone-harden-a-legacy-tool-supplemental-2/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Project: Harden a Legacy Tool",
					content:
						"Complete a larger audit-and-port capstone that documents the old bug classes, the Rust redesign, the remaining risks, and the final testing evidence.",
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-21-rss10-capstone-harden-a-legacy-tool-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-21-rss10-capstone-harden-a-legacy-tool-supplemental-2/solution"
				},
				{
					title: "Capstone: Harden a Legacy Tool Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle: "RSS10 Capstone: Harden a Legacy Tool",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-21-rss10-capstone-harden-a-legacy-tool-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-21-rss10-capstone-harden-a-legacy-tool-supplemental-2/solution"
				},
				{
					title: "Capstone: Harden a Legacy Tool Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "Rust systems",
						moduleTitle: "RSS10 Capstone: Harden a Legacy Tool",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-22-rss10-capstone-harden-a-legacy-tool-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Low-Level-Security/tree/main/RUST-22-rss10-capstone-harden-a-legacy-tool-supplemental-3/solution"
				}
			]
		}
	]
};

interface RustSystemsModuleFlow {
	stage: string;
	estimatedTime: string;
	keyBlocks: string[];
	practiceSection: string;
	answerSection: string;
	route: string;
	safeRoute: string;
	evidence: string;
	primaryReference: {
		label: string;
		url: string;
	};
	additionalReferences?: Array<{
		label: string;
		url: string;
	}>;
}

const RUST_SYSTEMS_PRACTICE_PACK =
	"/course-assets/rust-systems-security/rust-systems-security-practice-pack.md";
const RUST_SYSTEMS_VERIFICATION_GUIDE =
	"/course-assets/rust-systems-security/rust-systems-security-verification-guide.md";

const RUST_SYSTEMS_MODULE_FLOW: Record<string, RustSystemsModuleFlow> = {
	"RSS0 Tooling, Cargo, and Why Rust Exists": {
		stage: "Reproducible Rust baseline",
		estimatedTime: "2–3 sessions · 45–60 minutes each",
		keyBlocks: [
			"Rust 1.97.1",
			"Edition 2024",
			"Cargo lock",
			"format",
			"Clippy",
			"tests"
		],
		practiceSection: "toolchain-baseline-and-build-evidence-case",
		answerSection: "toolchain-baseline-and-build-evidence-key",
		route: "Create or migrate a tiny Rust 2024 workspace, record `rustc -Vv` and `cargo -V`, inspect the manifest and lock state, then run format, Clippy, tests, and the program from a clean terminal. Compare each tool's evidence with the C or C++ bug class it does and does not address.",
		safeRoute:
			"Use the supplied build transcript when Rust installation, a network-backed advisory refresh, or a new dependency is unavailable. RSS0–RSS10 use pinned Rust 2024 Cargo workspaces. Record each manifest and lock before comparing build evidence.",
		evidence:
			"The baseline records Rust 1.97.1 stable, Cargo, Rust 2024 edition for course-authored work, lock behavior, exact checks, observed output, one compiler diagnostic explained in plain language, and the security limit of every tool.",
		primaryReference: {
			label: "Rust 1.97.1 release",
			url: "https://blog.rust-lang.org/2026/07/16/Rust-1.97.1/"
		},
		additionalReferences: [
			{
				label: "Rust 2024 Edition Guide",
				url: "https://doc.rust-lang.org/edition-guide/editions/creating-a-new-project.html"
			},
			{
				label: "RustSec tooling",
				url: "https://rustsec.org/"
			}
		]
	},
	"RSS1 Ownership, Moves, and Memory Responsibility": {
		stage: "Assign resource responsibility",
		estimatedTime: "4 sessions · 45–60 minutes each",
		keyBlocks: ["owner", "move", "copy", "clone", "scope", "drop"],
		practiceSection: "ownership-resource-ledger-case",
		answerSection: "ownership-resource-ledger-key",
		route: "Trace strings, vectors, file-like handles, and composite records through construction, move, borrow, return, and drop. Predict which binding remains usable before compiling, then redesign ambiguous cleanup responsibility without cloning every value.",
		safeRoute:
			"Use inert labels and in-memory records only. No operating-system resource, real file, network handle, credential, or production object is needed; the supplied ledger provides the same ownership reasoning without code execution.",
		evidence:
			"The ownership table names the resource, current owner, transfer point, permitted borrow, final use, drop point, compiler result, and the narrow reason a clone or copy is valid when one remains.",
		primaryReference: {
			label: "Rust Book ownership chapter",
			url: "https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html"
		}
	},
	"RSS2 Borrowing, Aliasing, and Lifetimes": {
		stage: "Make aliasing and lifetime claims explicit",
		estimatedTime: "4–5 sessions · 45–60 minutes each",
		keyBlocks: [
			"shared borrow",
			"mutable borrow",
			"aliasing",
			"scope",
			"lifetime",
			"minimal clone"
		],
		practiceSection: "borrowing-aliasing-refactor-case",
		answerSection: "borrowing-aliasing-refactor-key",
		route: "Refactor a small record normalizer so read-only observation, exclusive mutation, returned references, and owned results have deliberate signatures. Draw the referent and reference scopes first, then let compiler diagnostics test the prediction.",
		safeRoute:
			"Keep the exercise in one local module over supplied strings and slices. Do not bypass the borrow checker with raw pointers, interior mutability, leaked values, or broad cloning; the supplied diagnostic trace supports a no-compiler route.",
		evidence:
			"The refactor preserves behavior, removes the conflicting borrow, explains why each reference remains valid, identifies the smallest owned boundary, and distinguishes a lifetime relationship from an annotation added merely to silence a diagnostic.",
		primaryReference: {
			label: "Rust Book references and borrowing chapter",
			url: "https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html"
		}
	},
	"RSS3 Option, Result, and Typed Error Paths": {
		stage: "Represent absence and failure in types",
		estimatedTime: "4–5 sessions · 45–60 minutes each",
		keyBlocks: [
			"Option",
			"Result",
			"error enum",
			"match",
			"question mark",
			"public error"
		],
		practiceSection: "typed-error-parser-case",
		answerSection: "typed-error-parser-key",
		route: "Convert sentinel values, unchecked indexing, panic paths, and vague strings in a label parser into `Option`, a small error enum, deliberate `match` branches, and `?` propagation. Keep internal context while returning a stable caller-facing error.",
		safeRoute:
			"Parse only the bounded supplied text fixtures. Avoid real paths, secrets, logs, protocol payloads, `unwrap`, `expect`, process termination inside library logic, or error text that repeats untrusted input.",
		evidence:
			"Tests cover valid input, absence, malformed structure, unknown kind, boundary length, trailing data, and safe display text; every variant has one caller action and no malformed case panics.",
		primaryReference: {
			label: "Rust Book recoverable errors chapter",
			url: "https://doc.rust-lang.org/book/ch09-02-recoverable-errors-with-result.html"
		}
	},
	"RSS4 Strings, Slices, Collections, and Bounds Safety": {
		stage: "Bound every collection operation",
		estimatedTime: "5 sessions · 45–60 minutes each",
		keyBlocks: [
			"bytes",
			"UTF-8",
			"slice",
			"get",
			"checked arithmetic",
			"capacity"
		],
		practiceSection: "bounds-safe-collections-case",
		answerSection: "bounds-safe-collections-key",
		route: "Process a bounded byte record and UTF-8 label without confusing byte offsets with character positions. Replace arithmetic, capacity, indexing, and slicing assumptions with explicit limits, checked operations, `get`, and typed errors.",
		safeRoute:
			"Use the supplied short byte arrays and strings with fixed input and output caps. No large allocation, arbitrary file, compressed input, recursive expansion, lossy secret-bearing error, or unsafe unchecked access belongs in the exercise.",
		evidence:
			"Boundary tests include empty, exact minimum, exact maximum, one beyond maximum, truncated header, inconsistent length, non-ASCII text, arithmetic overflow, and output-cap behavior with no panic or unbounded allocation.",
		primaryReference: {
			label: "Rust slice documentation",
			url: "https://doc.rust-lang.org/std/primitive.slice.html"
		}
	},
	"RSS5 Structs, Enums, and Safer State Models": {
		stage: "Encode valid state transitions",
		estimatedTime: "4–5 sessions · 45–60 minutes each",
		keyBlocks: [
			"struct",
			"enum",
			"constructor",
			"transition",
			"exhaustive match",
			"invariant"
		],
		practiceSection: "state-machine-enum-case",
		answerSection: "state-machine-enum-key",
		route: "Replace loosely related booleans and optional fields with an enum-backed job state. Give every transition a typed input, valid next state, explicit error, and audit event so contradictory combinations cannot be constructed through the public API.",
		safeRoute:
			"Use a fictional in-memory import job and deterministic event list. Do not add a database, thread, network call, timestamp dependency, real filename, user identity, or hidden state mutation.",
		evidence:
			"The transition table covers every state and event, rejects illegal transitions without partial mutation, keeps private fields behind constructors, and proves that the old contradictory states are unrepresentable through safe callers.",
		primaryReference: {
			label: "Rust Book enums and pattern matching chapter",
			url: "https://doc.rust-lang.org/book/ch06-00-enums.html"
		}
	},
	"RSS6 Traits, Iterators, and API Contracts": {
		stage: "Design a narrow reviewable API",
		estimatedTime: "4–5 sessions · 45–60 minutes each",
		keyBlocks: [
			"trait",
			"generic bound",
			"iterator",
			"ownership contract",
			"error contract",
			"test double"
		],
		practiceSection: "trait-api-contract-case",
		answerSection: "trait-api-contract-key",
		route: "Extract the smallest trait needed by a record-audit pipeline, choose borrowed or owned inputs deliberately, compose iterator adapters without hiding fallible work, and test the caller contract with a deterministic in-memory implementation.",
		safeRoute:
			"Keep the trait local and data-only. Avoid dynamic plugin loading, object-safe complexity without a consumer, network clients, filesystem adapters, global registries, or public API promises beyond the supplied case.",
		evidence:
			"The API review states required behavior, ownership and lifetime expectations, failure semantics, ordering, side effects, complexity assumption, extension point, and a test proving that an alternate implementation needs no privileged access.",
		primaryReference: {
			label: "Rust API Guidelines",
			url: "https://rust-lang.github.io/api-guidelines/"
		}
	},
	"RSS7 Files, Parsers, and Secure CLI Design": {
		stage: "Build a bounded local parser and CLI",
		estimatedTime: "6 sessions · 45–60 minutes each",
		keyBlocks: [
			"argument contract",
			"read limit",
			"parser",
			"path boundary",
			"exit status",
			"diagnostic"
		],
		practiceSection: "secure-cli-parser-case",
		answerSection: "secure-cli-parser-key",
		route: "Separate CLI argument handling, bounded input acquisition, pure parsing, validation, domain work, display, and exit status. Read the supplied fixture through an explicit size cap, reject malformed records without panic, and keep diagnostics useful without echoing whole inputs.",
		safeRoute:
			"Use only the supplied fixture directory or an in-memory byte source. Do not recurse, follow unreviewed links, overwrite input, execute child processes, accept a URL, parse a real secret-bearing file, or fuzz outside a fixed corpus and budget.",
		evidence:
			"The CLI tests prove help and usage behavior, missing and extra arguments, missing file, exact size cap, one-over cap, malformed record, valid output, stable exit codes, no partial output, and privacy-safe diagnostics.",
		primaryReference: {
			label: "Command Line Applications in Rust",
			url: "https://rust-cli.github.io/book/index.html"
		}
	},
	"RSS8 Concurrency and Race Reduction": {
		stage: "Preserve invariants across threads",
		estimatedTime: "5–6 sessions · 45–60 minutes each",
		keyBlocks: [
			"Send",
			"Sync",
			"channel",
			"mutex",
			"atomicity",
			"shutdown"
		],
		practiceSection: "concurrency-invariant-case",
		answerSection: "concurrency-invariant-key",
		route: "Implement a small fixed-work queue with owned messages or one narrow shared state, then reason about sendability, synchronization, compound invariants, error propagation, completion, cancellation, and clean shutdown. Distinguish memory safety from ordering and business-logic correctness.",
		safeRoute:
			"Use a fixed item count, thread count, queue size, timeout, and deterministic test seam. No sockets, daemon threads, unbounded producer, sleep-based correctness claim, shared process environment mutation, or production workload is needed.",
		evidence:
			"Tests account for every item exactly once, preserve the declared aggregate invariant, propagate worker failure, close all channels, join every thread, terminate within the budget, and document deadlock, starvation, ordering, and logic risks Rust does not erase.",
		primaryReference: {
			label: "Rust Book fearless concurrency chapter",
			url: "https://doc.rust-lang.org/book/ch16-00-concurrency.html"
		}
	},
	"RSS9 Unsafe, FFI, and Trusted Boundaries": {
		stage: "Audit the boundary where compiler guarantees stop",
		estimatedTime: "6 sessions · 45–60 minutes each",
		keyBlocks: [
			"safe baseline",
			"unsafe operation",
			"invariant",
			"safe wrapper",
			"FFI contract",
			"Miri limit"
		],
		practiceSection: "unsafe-ffi-boundary-case",
		answerSection: "unsafe-ffi-boundary-key",
		route: "Start with a safe implementation, then review one supplied unsafe or C-ABI boundary only when it serves a named need. Minimize the block, document every precondition and invariant, contain raw values behind a safe wrapper, test invalid callers, and compare ordinary tests with bounded Miri evidence.",
		safeRoute:
			"The required route is a code-and-contract review over supplied snippets; compiling C or running Miri is optional. Never load an unknown library, call an unlicensed binary, weaken host protections, expose raw pointers publicly, or accept an AI-written safety comment as proof.",
		evidence:
			"The unsafe ledger identifies each operation, compiler guarantee surrendered, safety precondition, safe-code dependency, panic or unwind concern, wrapper guarantee, negative test, Miri result or supplied trace, and limitation that remains outside Miri's model.",
		primaryReference: {
			label: "Rust Book unsafe Rust chapter",
			url: "https://doc.rust-lang.org/book/ch20-01-unsafe-rust.html"
		},
		additionalReferences: [
			{
				label: "Miri documentation",
				url: "https://github.com/rust-lang/miri/"
			}
		]
	},
	"RSS10 Capstone: Harden a Legacy Tool": {
		stage: "Legacy-tool hardening capstone",
		estimatedTime: "10–14 sessions · 45–60 minutes each",
		keyBlocks: [
			"behavior contract",
			"threat model",
			"Rust redesign",
			"regression corpus",
			"tool evidence",
			"residual risk"
		],
		practiceSection: "legacy-tool-hardening-capstone-case",
		answerSection: "legacy-tool-hardening-capstone-key",
		route: "Harden the supplied legacy record tool through vertical slices: preserve valid behavior, define trust and resource boundaries, redesign ownership and state, introduce typed errors and bounded parsing, isolate any unavoidable unsafe or FFI code, add concurrency only when justified, and prove the final behavior with a reproducible evidence packet.",
		safeRoute:
			"Use only the supplied pseudocode, byte fixtures, fictional labels, local Rust workspace, fixed corpus, and bounded optional tool runs. No external binary, production code, real vulnerability, secret, public repository issue, live service, or autonomous AI execution belongs in the capstone.",
		evidence:
			"The final packet includes Rust and edition versions, original behavior contract, threat model, old failure modes, redesign map, format and lint results, tests, lock and advisory review, bounded corpus or fuzz evidence, unsafe ledger when present, before-and-after claims, residual risks, and a five-minute reproduction.",
		primaryReference: {
			label: "RustSec Advisory Database",
			url: "https://rustsec.org/"
		},
		additionalReferences: [
			{
				label: "cargo-fuzz documentation",
				url: "https://github.com/rust-fuzz/cargo-fuzz/"
			},
			{
				label: "Miri documentation",
				url: "https://github.com/rust-lang/miri/"
			}
		]
	}
};

function rustSystemsPracticeLink(section: string) {
	return `${RUST_SYSTEMS_PRACTICE_PACK}#${section}`;
}

function rustSystemsVerificationLink(section: string) {
	return `${RUST_SYSTEMS_VERIFICATION_GUIDE}#${section}`;
}

function rustSystemsSupplementalPath(title: string) {
	if (/extension|challenge/i.test(title)) return "challenge" as const;
	if (/^project:/i.test(title)) return "core" as const;
	return "choice" as const;
}

function renderRustSystemsReferences(flow: RustSystemsModuleFlow) {
	const primary = `[${flow.primaryReference.label}](${flow.primaryReference.url})`;
	const additional = flow.additionalReferences ?? [];
	if (additional.length === 0) return primary;

	return [
		primary,
		...additional.map(item => `[${item.label}](${item.url})`)
	].join(", ");
}

function decorateRustSystemsModule(
	module: RawCourse["modules"][number]
): RawCourse["modules"][number] {
	const flow = RUST_SYSTEMS_MODULE_FLOW[module.title];
	if (!flow)
		throw new Error(`Missing Rust Systems Security flow: ${module.title}`);

	const practiceLink = rustSystemsPracticeLink(flow.practiceSection);
	const verificationLink = rustSystemsVerificationLink(flow.answerSection);
	const references = renderRustSystemsReferences(flow);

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

**Bounded practice route:** ${flow.safeRoute}

**Evidence gate:** ${flow.evidence}

**Local continuity:** Complete the [supplied Rust case](${practiceLink}) before comparing it with the [verification guide](${verificationLink}). This route requires no live target, real data, third-party binary, or unbounded tool run.

**Current references:** ${references}. Record the Rust release, edition, target platform, lock state, optional tool versions, and source-fixture edition when the result depends on them.

${item.content}`
					: item.content,
			learningPath: "core" as const,
			...(item.projectLink
				? {
						datasetLink: item.datasetLink ?? practiceLink,
						mediaLink: item.mediaLink ?? flow.primaryReference.url
					}
				: {})
		})),
		supplementalProjects: module.supplementalProjects.map(item => ({
			...item,
			learningPath: rustSystemsSupplementalPath(item.title),
			datasetLink: item.datasetLink ?? practiceLink,
			mediaLink: item.mediaLink ?? flow.primaryReference.url
		}))
	};
}

export const rustSystemsSecurityCourse: RawCourse = {
	...rustSystemsSecuritySourceCourse,
	modules: rustSystemsSecuritySourceCourse.modules.map(
		decorateRustSystemsModule
	)
};
