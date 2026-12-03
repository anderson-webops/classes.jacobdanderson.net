import type { RawCourse } from "./types";
import { c17BitflagProjectReading } from "./c17BitflagProjectReading";
import { c17CoreProjectReading } from "./c17CoreProjectReading";
import { c17InspectorProjectReading } from "./c17InspectorProjectReading";
import { c17StudioProjectReading } from "./c17StudioProjectReading";
import { c17SystemsProjectReading } from "./c17SystemsProjectReading";
import { c17UnitProjectReading } from "./c17UnitProjectReading";
import { c17XorProjectReading } from "./c17XorProjectReading";

const cSystemsEngineeringSourceCourse: RawCourse = {
	name: "C Systems Engineering",
	modules: [
		{
			title: "CSE0 Setup and Tooling",
			curriculum: [
				{
					title: "Preferred IDEs and Core Toolchain",
					preserveInstructions: true,
					content: [
						"Edit in the site IDE, CLion, VS Code, or another text editor. For native work, record `cc --version`, `cmake --version`, and either `lldb --version` or `gdb --version`. Check these in the same terminal where the downloaded project will build.",
						"Build as C17 with `-Wall -Wextra -Wpedantic`. Run `ctest --test-dir build --output-on-failure` after building the starter. Compare its first failing boundary case with the classification rules before changing the function. Use the separate sanitizer configuration described in the project guide to check a completed build."
					].join("\n\n")
				},
				{
					title: "macOS and Windows Setup Walkthroughs",
					preserveInstructions: true,
					content: [
						"On macOS, use `xcode-select --install` if the Apple command-line tools are missing. Verify `clang`, `lldb`, and CMake separately. Build the opening project inside its extracted role directory.",
						"On Windows, run `wsl --list --verbose` in PowerShell, then open a version 2 Linux distribution. Run the compiler, CMake, and debugger version checks inside Linux. Use the [Microsoft WSL setup guide](https://learn.microsoft.com/windows/wsl/install) if the distribution is missing."
					].join("\n\n")
				},
				{
					title: "Course Positioning and Prerequisites",
					preserveInstructions: true,
					content: [
						"Start after C++ Level 2 or equivalent work with functions, arrays, pointers, and object lifetimes. For a readiness check, explain why a function that receives an array pointer also needs the element count and what storage its caller owns.",
						"This course uses C17 to trace the representation, bounds, and lifetime of that storage. The required projects build small utilities and use C tests to check the same assumptions an instructor would ask about during a walkthrough."
					].join("\n\n")
				},
				{
					title: "Core Outcomes and Daily Working Habits",
					preserveInstructions: true,
					content: [
						"Before editing, write a small input, the expected output, and the rule connecting them. For the setup classifier, use 99, 100, and 101 to check both sides of the upper boundary.",
						"Save the first attempt, run the tests, and use a failed case to explain which assumption needs changing. Keep compiler diagnostics, runtime observations, and expected results distinct in the engineering notebook."
					].join("\n\n")
				},
				{
					title: "CSE0 Setup and Tooling: Core Project",
					ideImport: true,
					content:
						"### Required project: C17 diagnostic readiness\n\n Open the learner pack after confirming the import. The site editor saves source; download and extract the ZIP for native compilation with Clang or GCC, CMake 3.20+, and LLDB or GDB. Read `reading.h`, then implement only `classify_reading` in `starter/main.c`: below 0 returns -1, 0 through 100 returns 0, above 100 returns 1. Direct comparisons avoid overflow at INT_MIN and INT_MAX. Preserve the driver, signature, and nine boundary fixtures in `tests.c`. The unfinished program builds but exits 78 and fails its contract test.\n\nFrom the extracted `starter` folder run `cmake -S . -B build -DCMAKE_BUILD_TYPE=Debug`, `cmake --build build`, `ctest --test-dir build --output-on-failure`, then `./build/cse0_starter`. Record tool versions and the five-reading trace. Add a predicted fixture, demonstrate that changing `> 100` to `>= 100` fails the boundary test, restore the correct code, and rebuild. Follow the included root `README.md` for a sanitizer build, a separate deliberate `unsafe_probe.c` diagnostic, and a debugger breakpoint. Save the attempt before opening the separate reference. Completion evidence is passing contract tests, the expected trace, the diagnostic report, and an explanation of the boundary. An instructor can pause at prediction, failure, correction, and comparison; the same sequence works independently.",
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/9c2ca21336c7667681091972a0abe9e55921f8fa/CSE-05-cse0-setup-and-tooling/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/9c2ca21336c7667681091972a0abe9e55921f8fa/CSE-05-cse0-setup-and-tooling/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Engineering Notebook: Setup and Tooling",
					content:
						"Keep a short engineering notebook for setup and tooling that records the byte view, memory view, compiler or runtime evidence, and one plain-language explanation of why the code worked or failed. Focus especially on toolchain identity, compiler/debugger verification, and the difference between editing and building to build the habit of explaining systems behavior instead of only trusting output.",
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/blob/9c2ca21336c7667681091972a0abe9e55921f8fa/CSE-05-cse0-setup-and-tooling/README.md"
				},
				{
					title: "Transfer Practice: Compare compiler results at classification boundaries",
					id: "c-systems-engineering-cse0-setup-and-tooling-supplemental-c-systems-engineering-setup-transfer-practice",
					ideImport: true,
					content:
						c17UnitProjectReading[
							"c-systems-engineering-cse0-setup-and-tooling-supplemental-c-systems-engineering-setup-transfer-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/9c2ca21336c7667681091972a0abe9e55921f8fa/CSE-05-cse0-setup-and-tooling/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/9c2ca21336c7667681091972a0abe9e55921f8fa/CSE-05-cse0-setup-and-tooling/solution"
				},
				{
					title: "Extension Practice: Make a format mismatch fail before execution",
					id: "c-systems-engineering-cse0-setup-and-tooling-supplemental-c-systems-engineering-setup-extension-practice",
					ideImport: true,
					content:
						c17UnitProjectReading[
							"c-systems-engineering-cse0-setup-and-tooling-supplemental-c-systems-engineering-setup-extension-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/9c2ca21336c7667681091972a0abe9e55921f8fa/CSE-05-cse0-setup-and-tooling/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/9c2ca21336c7667681091972a0abe9e55921f8fa/CSE-05-cse0-setup-and-tooling/solution"
				}
			]
		},
		{
			title: "Unit 1: Why C for Systems Work",
			curriculum: [
				{
					title: "Translation Units, Compilation, and Linking",
					preserveInstructions: true,
					content: [
						"A translation unit is the source seen after preprocessing a `.c` file, including the headers it includes. In the Unit 1 project, run `cc -std=c17 -E main.c -o main.i` to view the preprocessed driver, then `cc -std=c17 -c main.c -o main.o` to produce its object file.",
						"Compile `reading.c` and `labels.c` to their own objects. Predict what happens if you link `main.o` and `reading.o` without `labels.o`. The driver can compile using the declaration of `reading_label`, while the link still needs its definition."
					].join("\n\n")
				},
				{
					title: "Runtime Model Compared to Higher-Level Languages",
					preserveInstructions: true,
					content: [
						"For `int readings[3] = {10, 20, 30};`, pass `readings` and its count separately to a function such as `sum(const int *items, size_t count)`. The pointer identifies the first element, and the count bounds the traversal.",
						"At the call site, `sizeof readings / sizeof readings[0]` gives three. Inside `sum`, `sizeof items` measures the pointer itself. Trace that distinction before opening the first project that works from a buffer and length."
					].join("\n\n")
				},
				{
					title: "Headers, Source Files, and Observable Build Boundaries",
					contentKind: "reading",
					preserveInstructions: true,
					content: [
						"In the Unit 1 project, `reading.h` gives callers the prototype for `reading_label`. `labels.c` defines it, and `main.c` includes the header before calling it. Include the same header in the defining file so the compiler can check that the signature agrees.",
						"Compile the objects separately and use `nm labels.o` to locate the symbol. The linked program needs one external definition. Supplying no definition and supplying two definitions are different link failures."
					].join("\n\n")
				},
				{
					title: "Why This Course Uses Small Utilities Instead of Giant Apps",
					preserveInstructions: true,
					content:
						"The Unit 1 utility makes the processing steps easy to observe. One file classifies a number, one maps the category to a printable label, and the driver shows the result. Test the mapping for −1, 0, 1, and an unexpected category before feeding it measured readings."
				},
				{
					title: "Unit 1: Why C for Systems Work: Core Project",
					ideImport: true,
					content:
						"### Required project: translation units and linking\n\n Reuse the reading-classification contract from setup to isolate a new skill: separate declarations in `reading.h` from definitions in `reading.c` and `labels.c`, and link them with the driver in `main.c`. The classifier is provided. Complete only `reading_label` in `starter/labels.c` so categories -1, 0, 1 map to below, within, above, and every other category maps to invalid. The incomplete learner function returns NULL, so the unfinished executable exits 78 and its tests fail. Preserve all six label fixtures and four cross-file cases in `tests.c`.\n\nConfirm the learner import, save it, download and extract the ZIP, and work from `starter`: `cmake -S . -B build -DCMAKE_BUILD_TYPE=Debug`, `cmake --build build`, `ctest --test-dir build --output-on-failure`, and `./build/cse1_link_starter`. Read the included root `README.md` for preprocessing, assembly, object-symbol inspection, debugger and sanitizer commands. Predict what each build stage produces, then reproduce and explain a missing-definition link failure and a duplicate-definition link failure in temporary builds. Restore all sources and pass the complete test suite. Save the attempt before opening the separate reference. Completion requires the category-label trace, passing tests, and evidence that declarations, definitions, object files, and the final executable have distinct jobs. An instructor can guide the predictions and failure explanations without changing the independent reading path.",
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/9c2ca21336c7667681091972a0abe9e55921f8fa/CSE-06-unit-1-why-c-for-systems-work/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/9c2ca21336c7667681091972a0abe9e55921f8fa/CSE-06-unit-1-why-c-for-systems-work/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Engineering Notebook: Why C for Systems Work",
					content:
						"Keep a short engineering notebook for why C matters in systems work that records the byte view, memory view, compiler or runtime evidence, and one plain-language explanation of why the code worked or failed. Focus especially on source-to-binary boundaries, declarations vs definitions, and what the runtime model exposes to build the habit of explaining systems behavior instead of only trusting output.",
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/blob/9c2ca21336c7667681091972a0abe9e55921f8fa/CSE-06-unit-1-why-c-for-systems-work/README.md"
				},
				{
					title: "Transfer Practice: Omit a translation unit and diagnose the missing definition",
					id: "c-systems-engineering-unit-1-why-c-for-systems-work-supplemental-translation-boundary-transfer-practice",
					ideImport: true,
					content:
						c17UnitProjectReading[
							"c-systems-engineering-unit-1-why-c-for-systems-work-supplemental-translation-boundary-transfer-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/9c2ca21336c7667681091972a0abe9e55921f8fa/CSE-06-unit-1-why-c-for-systems-work/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/9c2ca21336c7667681091972a0abe9e55921f8fa/CSE-06-unit-1-why-c-for-systems-work/solution"
				},
				{
					title: "Extension Practice: Reject two owners of one exported function",
					id: "c-systems-engineering-unit-1-why-c-for-systems-work-supplemental-translation-boundary-extension-practice",
					ideImport: true,
					content:
						c17UnitProjectReading[
							"c-systems-engineering-unit-1-why-c-for-systems-work-supplemental-translation-boundary-extension-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/9c2ca21336c7667681091972a0abe9e55921f8fa/CSE-06-unit-1-why-c-for-systems-work/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/9c2ca21336c7667681091972a0abe9e55921f8fa/CSE-06-unit-1-why-c-for-systems-work/solution"
				}
			]
		},
		{
			title: "Unit 2: Binary, Hex, and Number Representation",
			curriculum: [
				{
					title: "Bits, Nibbles, Bytes, and Words",
					preserveInstructions: true,
					content: [
						"One bit is a binary digit. A nibble holds four bits, corresponding to one hexadecimal digit. The course fixtures use eight-bit bytes, so a byte written as `0xA6` has high nibble A and low nibble 6. In portable C, `CHAR_BIT` states the number of bits in a byte.",
						"Name the width when writing a value. A memory dump might display `A6`, while an inspector for a 16-bit field displays `00A6`. The leading zeroes show the field width."
					].join("\n\n")
				},
				{
					title: "Decimal, Binary, and Hex Conversions",
					preserveInstructions: true,
					content: [
						"For `0b1010 0110`, convert each group of four bits to A and 6. Hexadecimal `0xA6` is decimal `10 × 16 + 6 = 166`. The displayed `0b` form here is a notation for reading binary; portable C17 code can write `0xA6u`.",
						"Predict the four hexadecimal digits and unsigned decimal value for the sixteen-bit pattern with all low bits set and the highest bit clear. Check for `0x7FFF` and 32767."
					].join("\n\n")
				},
				{
					title: "Signed vs Unsigned Integers and Two's Complement",
					preserveInstructions: true,
					content: [
						"As an unsigned 16-bit word, `0xFFFE` is 65534. With the course’s two’s-complement interpretation, a word with bit 15 set has signed value `unsigned_value - 65536`, so the same bits represent −2.",
						"Compute the interpretation in a type that can hold both raw and signed values, such as `int32_t`. Test both sides of the boundary: `0x7FFF` is 32767, and `0x8000` is −32768. Apply the rule to the displayed bits before relying on a cast."
					].join("\n\n")
				},
				{
					title: "Project: Hex and Binary Inspector",
					id: "c-systems-engineering-unit-2-binary-hex-and-number-representation-curriculum-project-hex-and-binary-inspector",
					ideImport: true,
					content: c17InspectorProjectReading,
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/24c52499af8db18b93f5f2807b9631fbe931620c/CSE1-Hex-and-Binary-Inspector/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/24c52499af8db18b93f5f2807b9631fbe931620c/CSE1-Hex-and-Binary-Inspector/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Engineering Notebook: Binary, Hex, and Number Representation",
					content:
						"Keep a short engineering notebook for binary, hex, and number representation that records the byte view, memory view, compiler or runtime evidence, and one plain-language explanation of why the code worked or failed. Focus especially on signedness, top-bit meaning, and how grouped bits map cleanly to hex digits to build the habit of explaining systems behavior instead of only trusting output.",
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/blob/24c52499af8db18b93f5f2807b9631fbe931620c/CSE1-Hex-and-Binary-Inspector/README.md"
				},
				{
					title: "Transfer Practice: Interpret the same sixteen bits as signed values and nibbles",
					id: "c-systems-engineering-unit-2-binary-hex-and-number-representation-supplemental-representation-transfer-practice",
					ideImport: true,
					content:
						c17UnitProjectReading[
							"c-systems-engineering-unit-2-binary-hex-and-number-representation-supplemental-representation-transfer-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/24c52499af8db18b93f5f2807b9631fbe931620c/CSE1-Hex-and-Binary-Inspector/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/24c52499af8db18b93f5f2807b9631fbe931620c/CSE1-Hex-and-Binary-Inspector/solution"
				},
				{
					title: "Extension Practice: Reconstruct every signed sixteen-bit pattern independently",
					id: "c-systems-engineering-unit-2-binary-hex-and-number-representation-supplemental-representation-extension-practice",
					ideImport: true,
					content:
						c17UnitProjectReading[
							"c-systems-engineering-unit-2-binary-hex-and-number-representation-supplemental-representation-extension-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/24c52499af8db18b93f5f2807b9631fbe931620c/CSE1-Hex-and-Binary-Inspector/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/24c52499af8db18b93f5f2807b9631fbe931620c/CSE1-Hex-and-Binary-Inspector/solution"
				}
			]
		},
		{
			title: "Unit 3: Bitwise Operations",
			curriculum: [
				{
					title: "AND, OR, XOR, NOT, and Shifts",
					preserveInstructions: true,
					content: [
						"For unsigned inputs `0xAu` and `0xCu`, AND keeps shared bits and gives `0x8`, OR gives `0xE`, and XOR gives `0x6`. To demonstrate NOT over four bits, use `(~0xAu) & 0xFu`, which gives `0x5`. The mask makes the chosen field width explicit.",
						"For the unsigned value `0xAu`, shifting left one gives `0x14` before any field mask, and shifting right one gives `0x5`. Check that a shift count is smaller than the width of the promoted operand. Use unsigned values for the bit operations here."
					].join("\n\n")
				},
				{
					title: "Masking, Flag Extraction, and Bit Packing",
					preserveInstructions: true,
					content: [
						"Suppose a practice byte stores an enabled flag at bit zero and a two-bit mode at bits four and five. For `0xB5u`, read the flag with `byte & 1u` and the mode with `(byte >> 4) & 3u`, giving flag 1 and mode 3.",
						"To replace only that mode with 2, clear its positions with `byte & ~0x30u` and OR in `2u << 4`. Predict `0xA5u`. Check that the enabled flag and the other bits survived. Use the actual masks specified in the Bitflag Configuration Parser when working on that project."
					].join("\n\n")
				},
				{
					title: "XOR as a Reversible Byte-Level Transform",
					preserveInstructions: true,
					content: [
						"In each bit position, XOR with zero preserves the bit and XOR with one flips it. Applying the same flip a second time restores the original. For example, `0xA6u ^ 0x5Fu` gives `0xF9u`, and XOR with `0x5Fu` again gives `0xA6u`.",
						"Apply the transform over an explicit byte length. Include a zero byte in a test so the test catches accidental use of a string terminator. This reversible classroom encoding provides no confidentiality."
					].join("\n\n")
				},
				{
					title: "Project: Bitflag Configuration Parser",
					id: "c-systems-engineering-unit-3-bitwise-operations-curriculum-project-bitflag-configuration-parser",
					ideImport: true,
					content: c17BitflagProjectReading,
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1221f76d800f52d4f33728c7c1f85dbecd71a48b/CSE2-Bitflag-Configuration-Parser/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1221f76d800f52d4f33728c7c1f85dbecd71a48b/CSE2-Bitflag-Configuration-Parser/solution"
				},
				{
					title: "Project: XOR Encoder Decoder",
					id: "c-systems-engineering-unit-3-bitwise-operations-supplemental-project-xor-encoder-decoder",
					ideImport: true,
					content: c17XorProjectReading,
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/ecf421bd45977b9b63d79b9c2b7af20a921de0c2/CSE3-XOR-Encoder-Decoder/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/ecf421bd45977b9b63d79b9c2b7af20a921de0c2/CSE3-XOR-Encoder-Decoder/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Engineering Notebook: Bitwise Operations",
					content:
						"Keep a short engineering notebook for bitwise operations that records the byte view, memory view, compiler or runtime evidence, and one plain-language explanation of why the code worked or failed. Focus especially on mask design, packed fields, and why each operator changes the bits the way it does to build the habit of explaining systems behavior instead of only trusting output.",
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/blob/1221f76d800f52d4f33728c7c1f85dbecd71a48b/CSE2-Bitflag-Configuration-Parser/README.md"
				},
				{
					title: "Transfer Practice: Update one flag while preserving mode and reserved bits",
					id: "c-systems-engineering-unit-3-bitwise-operations-supplemental-bitmask-transfer-practice",
					ideImport: true,
					content:
						c17UnitProjectReading[
							"c-systems-engineering-unit-3-bitwise-operations-supplemental-bitmask-transfer-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1221f76d800f52d4f33728c7c1f85dbecd71a48b/CSE2-Bitflag-Configuration-Parser/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1221f76d800f52d4f33728c7c1f85dbecd71a48b/CSE2-Bitflag-Configuration-Parser/solution"
				},
				{
					title: "Extension Practice: Round-trip a binary XOR payload containing zero bytes",
					id: "c-systems-engineering-unit-3-bitwise-operations-supplemental-bitmask-extension-practice",
					ideImport: true,
					content:
						c17UnitProjectReading[
							"c-systems-engineering-unit-3-bitwise-operations-supplemental-bitmask-extension-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/ecf421bd45977b9b63d79b9c2b7af20a921de0c2/CSE3-XOR-Encoder-Decoder/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/ecf421bd45977b9b63d79b9c2b7af20a921de0c2/CSE3-XOR-Encoder-Decoder/solution"
				}
			]
		},
		{
			title: "Unit 4: Memory and Layout",
			curriculum: [
				{
					title: "Addresses and Pointer Arithmetic",
					preserveInstructions: true,
					content: [
						"For `int values[4]`, `values + 2` addresses the third element. The byte displacement from the first element is `2 * sizeof values[0]`. Subtracting `values` from `values + 2` gives two elements.",
						"`values + 4` is the one-past pointer used for an end comparison. Stop before dereferencing it. Trace an empty loop and the last legal element separately."
					].join("\n\n")
				},
				{
					title: "Stack vs Heap vs Static Storage",
					preserveInstructions: true,
					content: [
						"An ordinary local object has automatic storage duration. Its lifetime ends when execution leaves its block. An object declared `static` has storage for the whole program, and an allocation remains available until the program releases it with `free`.",
						"A function may fill caller-provided storage and return a status. Trace who allocates the object, who may read or change it, and who releases it. A pointer to the function’s ordinary local array cannot keep that array alive after return."
					].join("\n\n")
				},
				{
					title: "Alignment, Padding, Arrays, and Struct Layout",
					preserveInstructions: true,
					content: [
						"For `struct reading { char tag; int value; };`, measure `offsetof(struct reading, value)`, `_Alignof(struct reading)`, and `sizeof(struct reading)` using the course compiler. Padding can appear between members and after the last member, allowing each next record to start suitably aligned.",
						"An array uses `sizeof(struct reading)` as its stride. Locate `records[1].value` by adding that stride and the measured field offset to the base. Record the target alongside the observation because layout can vary."
					].join("\n\n")
				},
				{
					title: "Project: Memory Visualizer for Arrays and Structs",
					id: "c-systems-engineering-unit-4-memory-and-layout-curriculum-project-memory-visualizer-for-arrays-and-structs",
					ideImport: true,
					content: c17SystemsProjectReading["CSE4-Memory-Visualizer"],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE4-Memory-Visualizer/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE4-Memory-Visualizer/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Engineering Notebook: Memory and Layout",
					content:
						"Keep a short engineering notebook for memory and layout that records the byte view, memory view, compiler or runtime evidence, and one plain-language explanation of why the code worked or failed. Focus especially on storage duration, member offsets, and why alignment changes total struct size to build the habit of explaining systems behavior instead of only trusting output.",
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/blob/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE4-Memory-Visualizer/README.md"
				},
				{
					title: "Transfer Practice: Measure a reordered record on the current compiler",
					id: "c-systems-engineering-unit-4-memory-and-layout-supplemental-memory-layout-transfer-practice",
					ideImport: true,
					content:
						c17UnitProjectReading[
							"c-systems-engineering-unit-4-memory-and-layout-supplemental-memory-layout-transfer-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE4-Memory-Visualizer/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE4-Memory-Visualizer/solution"
				},
				{
					title: "Extension Practice: Reject overlapping and overflowing member descriptions",
					id: "c-systems-engineering-unit-4-memory-and-layout-supplemental-memory-layout-extension-practice",
					ideImport: true,
					content:
						c17UnitProjectReading[
							"c-systems-engineering-unit-4-memory-and-layout-supplemental-memory-layout-extension-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE4-Memory-Visualizer/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE4-Memory-Visualizer/solution"
				}
			]
		},
		{
			title: "Unit 5: Strings and Byte Buffers",
			curriculum: [
				{
					title: "C Strings vs Raw Byte Arrays",
					preserveInstructions: true,
					content: [
						"Consider the four bytes `41 00 42 43` in hexadecimal. As a C string, scanning stops at the first zero, so its length is one and its visible text is `A`. As a binary span with length four, the zero and the two following bytes are part of the data.",
						"Use string functions only when the input contains a terminator within readable memory. Use an explicit length for a byte span. Compare the printed string and the hex dump of the same four bytes in the workbench."
					].join("\n\n")
				},
				{
					title: "Length vs Capacity and Null Termination",
					preserveInstructions: true,
					content: [
						'`char label[4] = "cat"` has capacity four and string length three. The fourth byte holds the zero terminator. Overwriting that byte with a printable character removes the terminator unless another zero fits within the array.',
						"For a copy into a positive capacity C, reserve one slot for the terminator and store it immediately after the copied characters. A capacity of zero permits no writes. Predict the result for a four-character source and a four-byte destination before running the workbench."
					].join("\n\n")
				},
				{
					title: "Safe Copy Patterns and Byte Dumps",
					preserveInstructions: true,
					content: [
						"In a bounded copy of `cats` into four bytes, the destination bytes are `63 61 74 00` in the course fixtures. Record three copied bytes and one terminator. Include a zero-capacity case and an exactly fitting source in the tests.",
						"For a binary span, copy the agreed length and report whether it fits. Use `memmove` if the source and destination can overlap. Dump the number of bytes you intend to inspect so an embedded zero does not hide a later byte."
					].join("\n\n")
				},
				{
					title: "Project: Byte Buffer Workbench",
					id: "c-systems-engineering-unit-5-strings-and-byte-buffers-curriculum-project-byte-buffer-workbench",
					ideImport: true,
					content:
						c17SystemsProjectReading["CSE5-Byte-Buffer-Workbench"],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE5-Byte-Buffer-Workbench/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE5-Byte-Buffer-Workbench/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Engineering Notebook: Strings and Byte Buffers",
					preserveInstructions: true,
					content:
						"Use the Byte Buffer Workbench to record the source length, destination capacity, the bytes actually copied, and the position of the terminator for a clipped label. Then use a binary span with an embedded zero and compare its counted length with the string prefix. Keep the two output contracts separate.\n\n**Completion evidence:** For an ASCII label `catfish` and capacity four, predict three stored characters followed by `00`. Record the output bytes and the operation's truncation result. For a counted span `63 00 74`, compare the three-byte length with the one-byte string prefix. Explain why neither output determines the other without its contract.",
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/blob/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE5-Byte-Buffer-Workbench/README.md"
				},
				{
					title: "Transfer Practice: Count UTF-8 bytes when a label is truncated",
					id: "c-systems-engineering-unit-5-strings-and-byte-buffers-supplemental-byte-buffer-transfer-practice",
					ideImport: true,
					content:
						c17UnitProjectReading[
							"c-systems-engineering-unit-5-strings-and-byte-buffers-supplemental-byte-buffer-transfer-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE5-Byte-Buffer-Workbench/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE5-Byte-Buffer-Workbench/solution"
				},
				{
					title: "Extension Practice: Separate a string prefix from the complete binary span",
					id: "c-systems-engineering-unit-5-strings-and-byte-buffers-supplemental-byte-buffer-extension-practice",
					ideImport: true,
					content:
						c17UnitProjectReading[
							"c-systems-engineering-unit-5-strings-and-byte-buffers-supplemental-byte-buffer-extension-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE5-Byte-Buffer-Workbench/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE5-Byte-Buffer-Workbench/solution"
				}
			]
		},
		{
			title: "Unit 6: Files, Streams, and Parsing",
			curriculum: [
				{
					title: "FILE Pointers, Buffered I O, and Binary vs Text Modes",
					preserveInstructions: true,
					content: [
						'Open a text stream with `fopen(path, "r")` or a binary input with `fopen(path, "rb")`. Check the returned `FILE *` before reading. For six raw bytes, `fread(bytes, 1, 6, stream)` returns the number of bytes actually read.',
						"If the count is short, check `ferror(stream)` for a read error. For a fixed-size record, zero bytes at an ordinary end of file can finish the loop, while one through five bytes form a partial record. Check the result before decoding. Close the stream on every path that successfully opened it."
					].join("\n\n")
				},
				{
					title: "Reading Structured Data One Field at a Time",
					preserveInstructions: true,
					content: [
						"If a toy format writes the bytes `12 34` for a 16-bit big-endian field, the value is `0x1234`. Decode the higher byte first. The two bytes belong to the serialized format, independently of the host’s struct padding or byte order.",
						"Write down each field’s width and byte order and check the remaining record length before reading it. In the packet and log projects, use their stated layouts and confirm expected bytes against a small fixture."
					].join("\n\n")
				},
				{
					title: "Checksums, Validation, and Parse Boundaries",
					preserveInstructions: true,
					content: [
						"Check that enough bytes remain before reading a header or field. Validate the format marker and version, then verify the declared length fits the buffer. Compute a checksum over the documented byte range only after those bounds are established.",
						"A packet with a matching checksum can still have an unsupported version. Compare a complete packet, a truncated packet, and a complete packet with the wrong version. For each, identify the first check that decides the outcome."
					].join("\n\n")
				},
				{
					title: "Project: Packet Serializer Deserializer",
					id: "c-systems-engineering-unit-6-files-streams-and-parsing-curriculum-project-packet-serializer-deserializer",
					ideImport: true,
					content:
						c17SystemsProjectReading[
							"CSE6-Packet-Serializer-Deserializer"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE6-Packet-Serializer-Deserializer/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE6-Packet-Serializer-Deserializer/solution"
				},
				{
					title: "Project: Fixed Size Log File Reader",
					id: "c-systems-engineering-unit-6-files-streams-and-parsing-supplemental-project-fixed-size-log-file-reader",
					ideImport: true,
					content:
						c17SystemsProjectReading[
							"CSE8-Fixed-Size-Log-File-Reader"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE8-Fixed-Size-Log-File-Reader/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE8-Fixed-Size-Log-File-Reader/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Engineering Notebook: Files, Streams, and Parsing",
					preserveInstructions: true,
					content:
						"Use the fixed-size log reader to compare a complete final record with a partial final record. Record the bytes returned by the read, the expected record length, and the parser decision. For the packet project, record a separate example where the checksum matches but the format version is unsupported.\n\n**Completion evidence:** Keep three cases together: clean end of file after a complete record, a trailing record shorter than the format requires, and an input error if the lab can produce one. Pair each returned byte count with its stream indicators and program status. Save a separate packet fixture with valid checksum and invalid version.",
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/blob/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE6-Packet-Serializer-Deserializer/README.md"
				},
				{
					title: "Transfer Practice: Decode fixed-size log records and reject a partial record",
					id: "c-systems-engineering-unit-6-files-streams-and-parsing-supplemental-parser-transfer-practice",
					ideImport: true,
					content:
						c17UnitProjectReading[
							"c-systems-engineering-unit-6-files-streams-and-parsing-supplemental-parser-transfer-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE8-Fixed-Size-Log-File-Reader/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE8-Fixed-Size-Log-File-Reader/solution"
				},
				{
					title: "Extension Practice: Reject an unsupported packet version even with a valid checksum",
					id: "c-systems-engineering-unit-6-files-streams-and-parsing-supplemental-parser-extension-practice",
					ideImport: true,
					content:
						c17UnitProjectReading[
							"c-systems-engineering-unit-6-files-streams-and-parsing-supplemental-parser-extension-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE6-Packet-Serializer-Deserializer/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE6-Packet-Serializer-Deserializer/solution"
				}
			]
		},
		{
			title: "Unit 7: Dynamic Memory and Lifetime",
			curriculum: [
				{
					title: "malloc, calloc, realloc, and free",
					preserveInstructions: true,
					content: [
						"`malloc` reserves bytes whose initial values are unspecified. `calloc` initializes the allocated bytes to zero. Check size calculations and the returned pointer before storing elements. Pair each successful allocation with one owner that releases it when the work is done.",
						"For a checked, nonzero resize, store the result of `realloc` in a temporary pointer. On failure the original allocation remains owned. On success update the owner to the result and use that new pointer for all subsequent accesses."
					].join("\n\n")
				},
				{
					title: "Ownership and Lifetime Invariants",
					preserveInstructions: true,
					content: [
						"The ring buffer owns its backing allocation. An index or pointer used while reading one element is temporary. If a grow operation succeeds, use the new backing storage and preserve the order of the queued elements. If it fails, leave the original queue usable.",
						"Trace two state transitions in the notebook. On success record the new head, capacity, and FIFO order. On failure record the old pointer, count, and values. Explain who still owns the storage after each transition."
					].join("\n\n")
				},
				{
					title: "Leaks, Double Frees, and Invalid Access",
					preserveInstructions: true,
					content: [
						"An allocation leaks when its owner loses the pointer before release. A double free tries to release an allocation whose lifetime has already ended. A stale reference still points to an ended lifetime and cannot be used for access.",
						"Trace these cases from allocation, through the last permitted use, to cleanup. In the ring-buffer tests, use the provided allocation-failure hook to exercise the error path while preserving the queued values. Use the sanitizer results to explain the paths that were actually exercised."
					].join("\n\n")
				},
				{
					title: "Project: Dynamic Ring Buffer",
					id: "c-systems-engineering-unit-7-dynamic-memory-and-lifetime-curriculum-project-dynamic-ring-buffer",
					ideImport: true,
					content:
						c17SystemsProjectReading["CSE7-Dynamic-Ring-Buffer"],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE7-Dynamic-Ring-Buffer/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE7-Dynamic-Ring-Buffer/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Engineering Notebook: Dynamic Memory and Lifetime",
					preserveInstructions: true,
					content:
						"Start with a wrapped queue and write its logical FIFO order separately from its physical indices. Record the relocation after a successful grow. Then use the supplied failing allocation fixture and record that the original capacity, count, and queued values are still available.\n\n**Completion evidence:** Trace four slots with the head at index three and two queued values in indices three and zero. Compare the new logical sequence and capacity after the grow. In the failing run, record whether the buffer remains usable by performing another dequeue, then release the owned allocation once.",
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/blob/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE7-Dynamic-Ring-Buffer/README.md"
				},
				{
					title: "Transfer Practice: Grow a wrapped ring while preserving FIFO order",
					id: "c-systems-engineering-unit-7-dynamic-memory-and-lifetime-supplemental-lifetime-transfer-practice",
					ideImport: true,
					content:
						c17UnitProjectReading[
							"c-systems-engineering-unit-7-dynamic-memory-and-lifetime-supplemental-lifetime-transfer-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE7-Dynamic-Ring-Buffer/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE7-Dynamic-Ring-Buffer/solution"
				},
				{
					title: "Extension Practice: Inject a failed allocation without losing the queue",
					id: "c-systems-engineering-unit-7-dynamic-memory-and-lifetime-supplemental-lifetime-extension-practice",
					ideImport: true,
					content:
						c17UnitProjectReading[
							"c-systems-engineering-unit-7-dynamic-memory-and-lifetime-supplemental-lifetime-extension-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE7-Dynamic-Ring-Buffer/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE7-Dynamic-Ring-Buffer/solution"
				}
			]
		},
		{
			title: "Unit 8: Function Pointers and Dispatch",
			curriculum: [
				{
					title: "Callbacks and Function Pointer Basics",
					preserveInstructions: true,
					content: [
						"A callback is a function supplied to another routine. For example, an operation with type `int (*)(int)` accepts an integer and returns an integer. A table can hold pointers to several functions with that same signature.",
						"Trace a handler that returns its input unchanged and a handler that returns zero. For input seven, the selected callback determines whether the result is seven or zero. Compare the declared function signatures before storing the pointers."
					].join("\n\n")
				},
				{
					title: "Dispatch Tables and State Machines",
					preserveInstructions: true,
					content: [
						"Use a table to map a known command name to a handler. Validate the name and required arguments before calling it. A state machine adds another question: given the current state and new event, what state follows?",
						"For a toy reader, start in `idle`. A valid `open` command moves it to `ready`; a valid `close` moves it back. An unknown command leaves the state as it was. Trace the handler selection and the state update separately."
					].join("\n\n")
				},
				{
					title: "Event-Driven Patterns at a Beginner-Friendly Scale",
					preserveInstructions: true,
					content: [
						"Read one line as an event, split it into a command and arguments, and look up the command in the table. Invoke the matched handler once when validation succeeds. Record the handler’s result before reading the next line.",
						"For input `status`, predict the handler and output. For an unknown name, predict the rejected-input result and verify that no handler ran. Use a callback counter in the test to make that distinction observable."
					].join("\n\n")
				},
				{
					title: "Design Exercise: Command Handler Table",
					preserveInstructions: true,
					content: [
						"Sketch three rows with command name, expected argument count, and handler. Include a command with no arguments and one with an argument. For each row, record a valid input and the result expected from its handler.",
						"Test an unknown name, a missing argument, and a duplicate table name before running the corresponding dispatch project. Decide which conditions must be rejected before any handler is invoked.",
						"**Completion evidence:** Compare a table with distinct names and a second table containing a duplicate. Predict the status and invocation count for the same valid command in each. The duplicate changes the entire table’s validity, even when the request names a different row."
					].join("\n\n")
				},
				{
					title: "Unit 8: Function Pointers and Dispatch: Core Project",
					ideImport: true,
					content:
						c17CoreProjectReading[
							"CSE-07-unit-8-function-pointers-and-dispatch"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/390d99a65ce272dbd690537870811756a06bd9bf/CSE-07-unit-8-function-pointers-and-dispatch/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/390d99a65ce272dbd690537870811756a06bd9bf/CSE-07-unit-8-function-pointers-and-dispatch/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Engineering Notebook: Function Pointers and Dispatch",
					preserveInstructions: true,
					content:
						"Record one successful command and one rejected command from the dispatch pack. For each, show the parsed name, the matching row or reason for rejection, the argument check, and the handler count. Compare the supplied command table with the changed table in the transfer activity.\n\n**Completion evidence:** For a valid command, count one invocation and record the returned status and output. Reset the counter before an unknown command and verify that it remains zero. Add a duplicate table entry and record whether validation rejects the complete table before dispatch begins. Compare the output destination before and after rejection.",
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/blob/390d99a65ce272dbd690537870811756a06bd9bf/CSE-07-unit-8-function-pointers-and-dispatch/README.md"
				},
				{
					title: "Transfer Practice: Supply a new command table through callbacks",
					id: "c-systems-engineering-unit-8-function-pointers-and-dispatch-supplemental-dispatch-transfer-practice",
					ideImport: true,
					content:
						c17UnitProjectReading[
							"c-systems-engineering-unit-8-function-pointers-and-dispatch-supplemental-dispatch-transfer-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/390d99a65ce272dbd690537870811756a06bd9bf/CSE-07-unit-8-function-pointers-and-dispatch/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/390d99a65ce272dbd690537870811756a06bd9bf/CSE-07-unit-8-function-pointers-and-dispatch/solution"
				},
				{
					title: "Extension Practice: Check duplicate names and validation of the whole table",
					id: "c-systems-engineering-unit-8-function-pointers-and-dispatch-supplemental-dispatch-extension-practice",
					ideImport: true,
					content:
						c17UnitProjectReading[
							"c-systems-engineering-unit-8-function-pointers-and-dispatch-supplemental-dispatch-extension-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/390d99a65ce272dbd690537870811756a06bd9bf/CSE-07-unit-8-function-pointers-and-dispatch/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/390d99a65ce272dbd690537870811756a06bd9bf/CSE-07-unit-8-function-pointers-and-dispatch/solution"
				}
			]
		},
		{
			title: "Unit 9: Data Structures in C",
			curriculum: [
				{
					title: "Dynamic Arrays, Linked Lists, and Ring Buffers",
					preserveInstructions: true,
					content:
						"Choose a structure by tracing the operations the program repeats. A contiguous dynamic array supports direct indexing. Removing its first value usually shifts the remaining values. A singly linked list can insert after a known node by changing links, but reaching a distant node requires traversal. A ring buffer uses contiguous storage and moves its head on removal, which suits a first-in, first-out queue.\n\nWith capacity 4, head 3 and count 2, the logical first two elements occupy physical slots 3 and 0. Appending writes slot 1. Predict the next head after a removal, then draw the physical slots and write the new logical order."
				},
				{
					title: "Hash Tables at a Beginner-Friendly Level",
					preserveInstructions: true,
					content:
						"A hash table uses a hash to choose where to look, then compares actual keys to determine a match. In a four-slot teaching table, `key % 4` maps integer keys 5 and 9 to slot 1. With linear probing, 5 can occupy slot 1 and 9 can occupy slot 2. Looking up 9 must compare the key in slot 1 before moving to slot 2.\n\nTrace lookup of absent key 13 in that same table. With no deletions and an empty slot 3, the lookup stops there. Bound the probe count by capacity so lookup also terminates in a full table. A C implementation that stores string keys must document who keeps those bytes alive."
				},
				{
					title: "Data Structure Invariants Are Part of the Design",
					preserveInstructions: true,
					content:
						"An invariant is a condition that must hold after each public operation. For an initialized ring with positive capacity, `count <= capacity`, `head < capacity`, and logical item `i` is at `(head + i) % capacity` when the addition fits. The count distinguishes an empty ring from a full one, even when the next write position coincides with the head.\n\nTrace a full ring of capacity 4 with head 3 and logical values `[8, 9, 10, 11]`. If it grows to capacity 8 and resets head to zero, the copy must read slots 3, 0, 1 and 2 in that order. Check the count and all four reads after growing."
				},
				{
					title: "Project Pass: Extend the Dynamic Ring Buffer",
					id: "c-systems-engineering-unit-9-data-structures-in-c-curriculum-project-pass-extend-the-dynamic-ring-buffer",
					ideImport: true,
					content: c17SystemsProjectReading.ringContinuation,
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE7-Dynamic-Ring-Buffer/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE7-Dynamic-Ring-Buffer/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Engineering Notebook: Data Structures in C",
					preserveInstructions: true,
					content:
						"Draw physical slots and write the logical queue beside them after each append, removal and growth. Predict a sequence that wraps, then grows while wrapped. Record the expected sequence first and compare the complete observed sequence. If values are wrong, identify the first operation that breaks an invariant.\n\n**Completion evidence:** Use a simple ordered sequence on paper as a FIFO model. At each step, compare the expected front, count and order with the ring observation. On a wrapped grow, show the old physical indices in the order they were copied, then verify that subsequent removals return every value once.",
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/blob/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE7-Dynamic-Ring-Buffer/README.md"
				},
				{
					title: "Transfer Practice: Compare the ring with an independent contiguous FIFO model",
					id: "c-systems-engineering-unit-9-data-structures-in-c-supplemental-structure-invariants-transfer-practice",
					ideImport: true,
					content:
						c17UnitProjectReading[
							"c-systems-engineering-unit-9-data-structures-in-c-supplemental-structure-invariants-transfer-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE7-Dynamic-Ring-Buffer/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE7-Dynamic-Ring-Buffer/solution"
				},
				{
					title: "Extension Practice: Count growth events before claiming amortized cost",
					id: "c-systems-engineering-unit-9-data-structures-in-c-supplemental-structure-invariants-extension-practice",
					ideImport: true,
					content:
						c17UnitProjectReading[
							"c-systems-engineering-unit-9-data-structures-in-c-supplemental-structure-invariants-extension-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE7-Dynamic-Ring-Buffer/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE7-Dynamic-Ring-Buffer/solution"
				}
			]
		},
		{
			title: "Unit 10: Engineering Math in Code",
			curriculum: [
				{
					title: "Fixed Point Thinking Instead of Immediate Floats",
					preserveInstructions: true,
					content:
						"Fixed-point storage assigns a scale to an integer. In the conversion project, `2500` centi-degrees Celsius represents 25.00°C. Compute `2500 * 9 / 5 + 3200` to obtain `7700` centi-degrees Fahrenheit. The Fahrenheit offset is `3200` because it uses the same factor of 100 as the result.\n\nTry `-1` centi-degree Celsius. C integer division truncates `-9 / 5` toward zero to `-1`; adding `3200` gives `3199`. Write the scale beside each intermediate and identify the step where the fractional centi-degree disappears."
				},
				{
					title: "Overflow-Aware Arithmetic and Range Checks",
					preserveInstructions: true,
					content:
						"Choose the intermediate type before the first arithmetic operation that could exceed the input type. In the temperature conversion, `(int64_t)centi_c * 9` widens before multiplication. Casting the product after `centi_c * 9` cannot repair an overflow that occurred during multiplication.\n\nCompare the final widened result to `INT32_MIN` and `INT32_MAX` before storing it. For `INT32_MAX` centi-degrees Celsius, multiplying by 9 and dividing by 5 gives a value beyond the destination range even before adding the offset. Start the output at a known sentinel and check that the rejected conversion leaves it unchanged."
				},
				{
					title: "Unit Conversion Reliability",
					preserveInstructions: true,
					content:
						"Label the input and output units and specify the rounding rule for each calculation. The ADC conversion rounds the scaled voltage to the nearest millivolt, with an exact half rounding upward. The duration conversion rounds upward whenever the duration requires any fraction of another tick.\n\nAt 1500 Hz, 1000 microseconds corresponds to 1.5 ticks and needs 2 whole ticks. At the same frequency, 2000 microseconds needs exactly 3 ticks. Compute the quotient and remainder of `duration_us * frequency_hz` divided by 1000000. Increase the quotient only when the remainder is nonzero."
				},
				{
					title: "Numeric Error and Approximation",
					preserveInstructions: true,
					content:
						"Three operations can use the same integer division and still promise different results. Truncation discards a fractional part toward zero and changes the result by less than one output unit. Nearest rounding changes it by at most half a unit. Rounding up never yields less than the exact result and can add almost one unit.\n\nDesign tests at a whole-result boundary, at a half result and just beyond a whole result. For example, the nearest policy gives 2 for 1.5, whereas upward rounding already gives 2 for 1.1. A negative temperature case checks that truncation moves toward zero before the Fahrenheit offset is added."
				},
				{
					title: "Unit 10: Engineering Math in Code: Core Project",
					ideImport: true,
					content:
						c17CoreProjectReading[
							"CSE-08-unit-10-engineering-math-in-code"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/008e3e6c7f9a5f469820ec43824ef75d51e01dfd/CSE-08-unit-10-engineering-math-in-code/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/008e3e6c7f9a5f469820ec43824ef75d51e01dfd/CSE-08-unit-10-engineering-math-in-code/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Engineering Notebook: Engineering Math in Code",
					preserveInstructions: true,
					content:
						"Record one worked input, its exact result with units, its rounded integer result and the program output for each conversion. Include an exact boundary and a rejected value with a sentinel left in the destination. If a test fails, identify whether scaling, the intermediate type, the rounding rule or the destination range produced the first mismatch.\n\n**Completion evidence:** At 1500 Hz, 1000 microseconds is exactly 1.5 ticks and the project rounds up to 2. At the same rate, 2000 microseconds yields exactly 3. Compare these with an out-of-range conversion whose output sentinel stays fixed. Label the expected and actual values with their units.",
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/blob/008e3e6c7f9a5f469820ec43824ef75d51e01dfd/CSE-08-unit-10-engineering-math-in-code/README.md"
				},
				{
					title: "Transfer Practice: Keep three numeric rounding policies distinct",
					id: "c-systems-engineering-unit-10-engineering-math-in-code-supplemental-numeric-reliability-transfer-practice",
					ideImport: true,
					content:
						c17UnitProjectReading[
							"c-systems-engineering-unit-10-engineering-math-in-code-supplemental-numeric-reliability-transfer-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/008e3e6c7f9a5f469820ec43824ef75d51e01dfd/CSE-08-unit-10-engineering-math-in-code/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/008e3e6c7f9a5f469820ec43824ef75d51e01dfd/CSE-08-unit-10-engineering-math-in-code/solution"
				},
				{
					title: "Extension Practice: Preserve numeric outputs on rejection and overflow",
					id: "c-systems-engineering-unit-10-engineering-math-in-code-supplemental-numeric-reliability-extension-practice",
					ideImport: true,
					content:
						c17UnitProjectReading[
							"c-systems-engineering-unit-10-engineering-math-in-code-supplemental-numeric-reliability-extension-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/008e3e6c7f9a5f469820ec43824ef75d51e01dfd/CSE-08-unit-10-engineering-math-in-code/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/008e3e6c7f9a5f469820ec43824ef75d51e01dfd/CSE-08-unit-10-engineering-math-in-code/solution"
				}
			]
		},
		{
			title: "Unit 11: Systems Tooling",
			curriculum: [
				{
					title: "Compiler Flags and Warning Discipline",
					preserveInstructions: true,
					content:
						'Compile the Unit 11 exercise with C17 and `-Wall -Wextra -Wpedantic`. Read the first diagnostic with its source location. A format for a signed `int` expects a different argument type from the `uint64_t` value printed in this project. Include `<inttypes.h>` and use `"%" PRIu64` for that value, then rebuild to see whether compilation reaches linking.\n\nRecord the diagnostic and the type contract it exposes. Fix the argument or format according to that contract and rerun the same command.'
				},
				{
					title: "Debuggers, Sanitizers, and Evidence-Driven Diagnosis",
					preserveInstructions: true,
					content:
						"Use the same smallest failing input each time. In a debug build, LLDB or GDB can stop before the conversion so the operand values and the destination type are visible. The undefined-behavior sanitizer can report the signed multiplication that overflows before a later cast takes effect.\n\nChange the multiplication so it occurs in the intended wide type and run the same input again. Then compare the output to a hand-calculated value. A clean sanitizer run verifies the exercised code for the enabled checks, while the comparison verifies the conversion rule."
				},
				{
					title: "Binary Inspection with objdump and nm",
					preserveInstructions: true,
					content:
						"After the compiler accepts each source file, the linker must combine the object files into a program. In a build that reports an undefined `duration_to_ticks`, inspect the relevant objects with `nm`. A `U` entry identifies a reference; look for the matching definition in the objects passed to the link command. Some platforms prefix C symbol names with an underscore.\n\nUse `objdump` or `llvm-objdump` to inspect the resulting code or sections once the program links. Select the tool based on the question: symbol references and definitions explain a link failure, and disassembly helps inspect what the compiler emitted."
				},
				{
					title: "Tooling Pass on a Real Utility",
					preserveInstructions: true,
					content:
						"Keep the Unit 11 tool on the same input throughout three stages. First, correct the format diagnostic until source compilation succeeds. Second, include the object that defines the called conversion so linking succeeds. Third, reproduce and correct the signed-arithmetic problem under the sanitizer. Run the value fixtures after each correction that changes an executable.\n\nBefore each rebuild, predict the next observable result: a diagnostic disappears, a symbol resolves, or an output matches the expected value. Record the first observation that confirms the prediction."
				},
				{
					title: "Unit 11: Systems Tooling: Core Project",
					ideImport: true,
					content:
						c17CoreProjectReading["CSE-09-unit-11-systems-tooling"],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/aa4ccdf9398472351985c8cce3d20a719addca5a/CSE-09-unit-11-systems-tooling/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/aa4ccdf9398472351985c8cce3d20a719addca5a/CSE-09-unit-11-systems-tooling/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Engineering Notebook: Systems Tooling",
					preserveInstructions: true,
					content:
						"For one compile diagnostic, one unresolved symbol and one runtime failure, record the input or command, first useful output line and next measurement. End with an independently calculated rounding case after the sanitizer run. Label the tool that answered each question.\n\n**Completion evidence:** Start each entry with the unchanged fixture and the command from the current stage. A format diagnostic identifies a mismatch during compilation. An undefined symbol identifies an unresolved definition during linking. A sanitizer identifies a failing operation during a run. For the last retest, include the hand-calculated result and the actual program output.",
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/blob/aa4ccdf9398472351985c8cce3d20a719addca5a/CSE-09-unit-11-systems-tooling/README.md"
				},
				{
					title: "Transfer Practice: Compare Debug and Release behavior without assuming addresses",
					id: "c-systems-engineering-unit-11-systems-tooling-supplemental-tooling-evidence-transfer-practice",
					ideImport: true,
					content:
						c17UnitProjectReading[
							"c-systems-engineering-unit-11-systems-tooling-supplemental-tooling-evidence-transfer-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/aa4ccdf9398472351985c8cce3d20a719addca5a/CSE-09-unit-11-systems-tooling/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/aa4ccdf9398472351985c8cce3d20a719addca5a/CSE-09-unit-11-systems-tooling/solution"
				},
				{
					title: "Extension Practice: Detect a rounding bug that sanitizers cannot diagnose",
					id: "c-systems-engineering-unit-11-systems-tooling-supplemental-tooling-evidence-extension-practice",
					ideImport: true,
					content:
						c17UnitProjectReading[
							"c-systems-engineering-unit-11-systems-tooling-supplemental-tooling-evidence-extension-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/aa4ccdf9398472351985c8cce3d20a719addca5a/CSE-09-unit-11-systems-tooling/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/aa4ccdf9398472351985c8cce3d20a719addca5a/CSE-09-unit-11-systems-tooling/solution"
				}
			]
		},
		{
			title: "Unit 12: Capstone Engineering Utility",
			curriculum: [
				{
					title: "Scope a Robust CLI Utility",
					preserveInstructions: true,
					content:
						"The telemetry utility consumes the four named decimal fields `sample_id,temp_milli_c,voltage_mv,flags` under a defined CSV grammar. It emits normalized records with a derived Fahrenheit temperature and a status. The input is read-only and a normal run writes to a new path.\n\nTrace the row `7,21500,3300,10` through the promised behavior. It represents sample 7, 21.500°C, 3300 mV and flags 10. The Fahrenheit value is 70700 milli-degrees, the status is normal and the flag text uses two hex digits. These are separate observations for a contract test."
				},
				{
					title: "Read Input, Validate Early, Transform Deliberately",
					preserveInstructions: true,
					content:
						"Check the header and consume each entire row according to the project grammar. `7,21500,3300,10` has four fields in range. `7,21500,3300,10x` fails because the last decimal field has trailing text. `7,21500,5001,10` fails the voltage range check. Build a temporary parsed row and store it in the destination only after all four checks pass.\n\nThen use the validated fields to calculate Fahrenheit and classify the Celsius input. Status is normal at both 0 and 60000 milli-degrees Celsius, cold below 0 and hot above 60000. Test each boundary and its adjacent value before running the file workflow."
				},
				{
					title: "Write Output That Another Tool Could Trust",
					preserveInstructions: true,
					content:
						"Keep the supplied driver’s validation and file-writing stages distinct. A file with two valid rows and a malformed final row fails before the requested output file is created. Reports use a stable header and field order so callers can consume them consistently; diagnostics belong on standard error.\n\nMake a valid fixture, a header-only fixture and a malformed-final-row fixture. Check status, file existence and report contents independently. The header-only input is valid and produces a report with zero records."
				},
				{
					title: "Project: Capstone Telemetry Transform CLI",
					id: "c-systems-engineering-unit-12-capstone-engineering-utility-curriculum-project-capstone-telemetry-transform-cli",
					ideImport: true,
					content:
						c17SystemsProjectReading[
							"CSE9-Capstone-Telemetry-Transform-CLI"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE9-Capstone-Telemetry-Transform-CLI/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE9-Capstone-Telemetry-Transform-CLI/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Engineering Notebook: Capstone Engineering Utility",
					preserveInstructions: true,
					content:
						"Record what the parser accepts, expected transformed values for one valid row and what the CLI does when the last row is invalid. Compare the two boundary statuses and the actual report bytes against the project contract. Save both valid and invalid test inputs so another reader can reproduce the conclusions.\n\n**Completion evidence:** Test a row at 0 milli-Celsius and a row at 60000, and record their normal status. Keep one adjacent out-of-band row to verify the boundary. For the malformed final row, capture the nonzero exit and verify the requested output path was never created.",
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/blob/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE9-Capstone-Telemetry-Transform-CLI/README.md"
				},
				{
					title: "Transfer Practice: Transform telemetry at temperature status boundaries",
					id: "c-systems-engineering-unit-12-capstone-engineering-utility-supplemental-capstone-utility-transfer-practice",
					ideImport: true,
					content:
						c17UnitProjectReading[
							"c-systems-engineering-unit-12-capstone-engineering-utility-supplemental-capstone-utility-transfer-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE9-Capstone-Telemetry-Transform-CLI/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE9-Capstone-Telemetry-Transform-CLI/solution"
				},
				{
					title: "Extension Practice: Reject a bad final telemetry row before creating output",
					id: "c-systems-engineering-unit-12-capstone-engineering-utility-supplemental-capstone-utility-extension-practice",
					ideImport: true,
					content:
						c17UnitProjectReading[
							"c-systems-engineering-unit-12-capstone-engineering-utility-supplemental-capstone-utility-extension-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE9-Capstone-Telemetry-Transform-CLI/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/7e301cb656d73e56182bc5d9bba279c9adf78372/CSE9-Capstone-Telemetry-Transform-CLI/solution"
				}
			]
		},
		{
			title: "Systems Build 14: Byte Inspector Studio",
			curriculum: [
				{
					title: "Byte Inspector Studio: Core Concepts",
					content:
						c17StudioProjectReading[
							"CSE-01-systems-build-14/concepts"
						]
				},
				{
					title: "Byte Inspector Studio: Guided Example",
					content:
						c17StudioProjectReading[
							"CSE-01-systems-build-14/example"
						]
				},
				{
					title: "Byte Inspector Studio: Core Project",
					id: "c-systems-engineering-optional-systems-build-and-transfer-archive-supplemental-core-project-byte-inspector-studio",
					ideImport: true,
					content: c17StudioProjectReading["CSE-01-systems-build-14"],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-01-systems-build-14/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-01-systems-build-14/solution"
				},
				{
					title: "Byte Inspector Studio: Review",
					content:
						c17StudioProjectReading[
							"CSE-01-systems-build-14/review"
						]
				}
			],
			supplementalProjects: [
				{
					title: "Extension Challenge: Trace corrupted bits and the limits of a valid frame",
					id: "c-systems-engineering-optional-systems-build-and-transfer-archive-supplemental-extension-challenge-byte-inspector-studio",
					ideImport: true,
					content:
						c17StudioProjectReading[
							"c-systems-engineering-optional-systems-build-and-transfer-archive-supplemental-extension-challenge-byte-inspector-studio"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-01-systems-build-14/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-01-systems-build-14/solution"
				},
				{
					title: "Transfer Practice: Decode channel and count from a sensor frame",
					id: "c-systems-engineering-optional-systems-build-and-transfer-archive-supplemental-byte-inspector-transfer-practice",
					ideImport: true,
					content:
						c17StudioProjectReading[
							"c-systems-engineering-optional-systems-build-and-transfer-archive-supplemental-byte-inspector-transfer-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-01-systems-build-14/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-01-systems-build-14/solution"
				},
				{
					title: "Extension Practice: Calibrate the ADC and preserve failed outputs",
					id: "c-systems-engineering-optional-systems-build-and-transfer-archive-supplemental-byte-inspector-extension-practice",
					ideImport: true,
					content:
						c17StudioProjectReading[
							"c-systems-engineering-optional-systems-build-and-transfer-archive-supplemental-byte-inspector-extension-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-01-systems-build-14/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-01-systems-build-14/solution"
				}
			]
		},
		{
			title: "Systems Build 15: Memory Layout Studio",
			curriculum: [
				{
					title: "Memory Layout Studio: Core Concepts",
					content:
						c17StudioProjectReading[
							"CSE-02-systems-build-15/concepts"
						]
				},
				{
					title: "Memory Layout Studio: Guided Example",
					content:
						c17StudioProjectReading[
							"CSE-02-systems-build-15/example"
						]
				},
				{
					title: "Memory Layout Studio: Core Project",
					id: "c-systems-engineering-optional-systems-build-and-transfer-archive-supplemental-core-project-memory-layout-studio",
					ideImport: true,
					content: c17StudioProjectReading["CSE-02-systems-build-15"],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-02-systems-build-15/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-02-systems-build-15/solution"
				},
				{
					title: "Memory Layout Studio: Review",
					content:
						c17StudioProjectReading[
							"CSE-02-systems-build-15/review"
						]
				}
			],
			supplementalProjects: [
				{
					title: "Extension Challenge: Compare relative alignment with an actual base address",
					id: "c-systems-engineering-optional-systems-build-and-transfer-archive-supplemental-extension-challenge-memory-layout-studio",
					ideImport: true,
					content:
						c17StudioProjectReading[
							"c-systems-engineering-optional-systems-build-and-transfer-archive-supplemental-extension-challenge-memory-layout-studio"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-02-systems-build-15/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-02-systems-build-15/solution"
				},
				{
					title: "Transfer Practice: Reorder aligned regions and account for padding",
					id: "c-systems-engineering-optional-systems-build-and-transfer-archive-supplemental-memory-layout-studio-transfer-practice",
					ideImport: true,
					content:
						c17StudioProjectReading[
							"c-systems-engineering-optional-systems-build-and-transfer-archive-supplemental-memory-layout-studio-transfer-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-02-systems-build-15/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-02-systems-build-15/solution"
				},
				{
					title: "Extension Practice: Distinguish padding, outside bytes and arithmetic overflow",
					id: "c-systems-engineering-optional-systems-build-and-transfer-archive-supplemental-memory-layout-studio-extension-practice",
					ideImport: true,
					content:
						c17StudioProjectReading[
							"c-systems-engineering-optional-systems-build-and-transfer-archive-supplemental-memory-layout-studio-extension-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-02-systems-build-15/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-02-systems-build-15/solution"
				}
			]
		},
		{
			title: "Systems Build 16: Binary Parser Studio",
			curriculum: [
				{
					title: "Binary Parser Studio: Core Concepts",
					content:
						c17StudioProjectReading[
							"CSE-03-systems-build-16/concepts"
						]
				},
				{
					title: "Binary Parser Studio: Guided Example",
					content:
						c17StudioProjectReading[
							"CSE-03-systems-build-16/example"
						]
				},
				{
					title: "Binary Parser Studio: Core Project",
					id: "c-systems-engineering-optional-systems-build-and-transfer-archive-supplemental-core-project-binary-parser-studio",
					ideImport: true,
					content: c17StudioProjectReading["CSE-03-systems-build-16"],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-03-systems-build-16/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-03-systems-build-16/solution"
				},
				{
					title: "Binary Parser Studio: Review",
					content:
						c17StudioProjectReading[
							"CSE-03-systems-build-16/review"
						]
				}
			],
			supplementalProjects: [
				{
					title: "Extension Challenge: Test CRC-valid edits and repeated frames",
					id: "c-systems-engineering-optional-systems-build-and-transfer-archive-supplemental-extension-challenge-binary-parser-studio",
					ideImport: true,
					content:
						c17StudioProjectReading[
							"c-systems-engineering-optional-systems-build-and-transfer-archive-supplemental-extension-challenge-binary-parser-studio"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-03-systems-build-16/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-03-systems-build-16/solution"
				},
				{
					title: "Transfer Practice: Decode the same frames across every chunk boundary",
					id: "c-systems-engineering-optional-systems-build-and-transfer-archive-supplemental-binary-parser-transfer-practice",
					ideImport: true,
					content:
						c17StudioProjectReading[
							"c-systems-engineering-optional-systems-build-and-transfer-archive-supplemental-binary-parser-transfer-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-03-systems-build-16/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-03-systems-build-16/solution"
				},
				{
					title: "Extension Practice: Separate accepted frames from a rejected file report",
					id: "c-systems-engineering-optional-systems-build-and-transfer-archive-supplemental-binary-parser-extension-practice",
					ideImport: true,
					content:
						c17StudioProjectReading[
							"c-systems-engineering-optional-systems-build-and-transfer-archive-supplemental-binary-parser-extension-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-03-systems-build-16/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-03-systems-build-16/solution"
				}
			]
		},
		{
			title: "Systems Build 17: Capstone Utility Studio",
			curriculum: [
				{
					title: "Capstone Utility Studio: Core Concepts",
					content:
						c17StudioProjectReading[
							"CSE-04-systems-build-17/concepts"
						]
				},
				{
					title: "Capstone Utility Studio: Guided Example",
					content:
						c17StudioProjectReading[
							"CSE-04-systems-build-17/example"
						]
				},
				{
					title: "Capstone Utility Studio: Core Project",
					id: "c-systems-engineering-optional-systems-build-and-transfer-archive-supplemental-core-project-capstone-utility-studio",
					ideImport: true,
					content: c17StudioProjectReading["CSE-04-systems-build-17"],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-04-systems-build-17/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-04-systems-build-17/solution"
				},
				{
					title: "Capstone Utility Studio: Review",
					content:
						c17StudioProjectReading[
							"CSE-04-systems-build-17/review"
						]
				}
			],
			supplementalProjects: [
				{
					title: "Extension Challenge: Preserve a report when ordering or capacity fails",
					id: "c-systems-engineering-optional-systems-build-and-transfer-archive-supplemental-extension-challenge-capstone-utility-studio",
					ideImport: true,
					content:
						c17StudioProjectReading[
							"c-systems-engineering-optional-systems-build-and-transfer-archive-supplemental-extension-challenge-capstone-utility-studio"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-04-systems-build-17/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-04-systems-build-17/solution"
				},
				{
					title: "Transfer Practice: Change the time window and explain signed means",
					id: "c-systems-engineering-optional-systems-build-and-transfer-archive-supplemental-capstone-utility-studio-transfer-practice",
					ideImport: true,
					content:
						c17StudioProjectReading[
							"c-systems-engineering-optional-systems-build-and-transfer-archive-supplemental-capstone-utility-studio-transfer-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-04-systems-build-17/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-04-systems-build-17/solution"
				},
				{
					title: "Extension Practice: Reject malformed rows without changing a sample",
					id: "c-systems-engineering-optional-systems-build-and-transfer-archive-supplemental-capstone-utility-studio-extension-practice",
					ideImport: true,
					content:
						c17StudioProjectReading[
							"c-systems-engineering-optional-systems-build-and-transfer-archive-supplemental-capstone-utility-studio-extension-practice"
						],
					projectLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-04-systems-build-17/starter",
					solutionLink:
						"https://github.com/instruction-material/C-Systems-Engineering/tree/1dd55eee27866efca1080bc623bfdadaa43ff8db/CSE-04-systems-build-17/solution"
				}
			]
		}
	]
};

interface CSystemsModuleFlow {
	estimatedTime: string;
	flowNote: string;
	keyBlocks: string[];
}

const C_SYSTEMS_PRIMARY_MODULE_COUNT = 13;

const C_SYSTEMS_OPTIONAL_CURRICULUM = new Set([
	"Project: Hex and Binary Inspector",
	"Project: XOR Encoder Decoder",
	"Project: Fixed Size Log File Reader"
]);

const C_SYSTEMS_MODULE_FLOW: Record<string, CSystemsModuleFlow> = {
	"CSE0 Setup and Tooling": {
		estimatedTime: "2–3 sessions · 45–60 minutes each",
		keyBlocks: [
			"C17 / CMake",
			"warnings",
			"sanitizers",
			"CTest",
			"debug evidence"
		],
		flowNote:
			"Establish one clean C17 configure/build/test path before any unsafe-memory exercise. Record the exact warning and sanitizer commands, prove that a deterministic test fails on a controlled regression, and connect one debugger or diagnostic observation to a correction."
	},
	"Unit 1: Why C for Systems Work": {
		estimatedTime: "2–3 sessions · 45–60 minutes each",
		keyBlocks: [
			"translation unit",
			"declaration / definition",
			"object file",
			"link boundary",
			"clean rebuild"
		],
		flowNote:
			"Trace one source file through preprocessing, compilation, object output, and linking, then split a small utility across a header and source file. Reproduce and explain one missing-symbol and one duplicate-definition failure before completing a clean rebuild."
	},
	"Unit 2: Binary, Hex, and Number Representation": {
		estimatedTime: "2–3 sessions · 45–60 minutes each",
		keyBlocks: [
			"bit / byte",
			"hex grouping",
			"fixed-width integer",
			"two's complement",
			"representation check"
		],
		flowNote:
			"Use `stdint.h` fixed-width types and make the bit width explicit in every interpretation. Check zero, one, all-one, sign-bit, minimum, and maximum fixtures and distinguish an object representation from the mathematical value it is being used to encode."
	},
	"Unit 3: Bitwise Operations": {
		estimatedTime: "3 sessions · 45–60 minutes each",
		keyBlocks: [
			"mask",
			"shift width",
			"unsigned operation",
			"packed field",
			"round-trip check"
		],
		flowNote:
			"Design each mask from a labeled bit layout, perform shifts on appropriate unsigned fixed-width values, and reject out-of-range field values before packing. The bitflag parser is required; the XOR encoder is an optional transfer build after set, clear, toggle, extract, and round-trip cases pass."
	},
	"Unit 4: Memory and Layout": {
		estimatedTime: "3 sessions · 45–60 minutes each",
		keyBlocks: [
			"storage duration",
			"sizeof / offsetof",
			"alignment",
			"padding",
			"portable claim"
		],
		flowNote:
			"Measure layout rather than assuming it. Compare arrays and structs with `sizeof`, `offsetof`, and addresses, then label which observations are guaranteed by C and which are implementation-specific; never serialize by dumping a struct's in-memory bytes."
	},
	"Unit 5: Strings and Byte Buffers": {
		estimatedTime: "3–4 sessions · 45–60 minutes each",
		keyBlocks: [
			"length / capacity",
			"null termination",
			"binary-safe API",
			"bounds check",
			"byte dump"
		],
		flowNote:
			"Carry pointer plus explicit capacity or length at every buffer boundary. Verify empty, exact-fit, one-byte-short, embedded-zero, nonterminated, and binary-data fixtures and use `strlen` only after termination is established within the available capacity."
	},
	"Unit 6: Files, Streams, and Parsing": {
		estimatedTime: "4–5 sessions · 45–60 minutes each",
		keyBlocks: [
			"checked I/O",
			"explicit endianness",
			"record boundary",
			"checksum",
			"atomic acceptance"
		],
		flowNote:
			"Specify the byte format before implementing it and decode fields only after bounds, magic, version, length, and checksum checks succeed. Test truncation at every field boundary, extra bytes, unsupported version, checksum failure, and clean round trip; the repeated log reader is a choice after the packet parser is correct."
	},
	"Unit 7: Dynamic Memory and Lifetime": {
		estimatedTime: "4–5 sessions · 45–60 minutes each",
		keyBlocks: [
			"owner / borrower",
			"allocation failure",
			"realloc safety",
			"ring invariant",
			"sanitizer-clean teardown"
		],
		flowNote:
			"Write the owner, borrower, and cleanup rule before allocation. Preserve the original pointer when `realloc` fails, check multiplication and capacity growth for overflow, and verify empty, full, wraparound, growth, allocation-failure, repeated clear, and final teardown behavior under diagnostics."
	},
	"Unit 8: Function Pointers and Dispatch": {
		estimatedTime: "3 sessions · 45–60 minutes each",
		keyBlocks: [
			"function signature",
			"dispatch table",
			"validated index",
			"state transition",
			"unknown command"
		],
		flowNote:
			"Keep every callback signature explicit and validate command or mode values before indexing a dispatch table. Prove each handler, unknown input, null handler, invalid state transition, and deterministic output while comparing the table with a simpler `switch` for the current scale."
	},
	"Unit 9: Data Structures in C": {
		estimatedTime: "4 sessions · 45–60 minutes each",
		keyBlocks: [
			"container contract",
			"representation invariant",
			"ownership",
			"operation cost",
			"failure preservation"
		],
		flowNote:
			"Select a structure from the operations and ownership it needs rather than from familiarity. Extend the ring buffer only after documenting head/count/capacity rules, then check boundary operations, failed growth, ordering after wraparound, cleanup, and the expected cost of each public operation."
	},
	"Unit 10: Engineering Math in Code": {
		estimatedTime: "3–4 sessions · 45–60 minutes each",
		keyBlocks: [
			"fixed-point scale",
			"checked arithmetic",
			"rounding policy",
			"unit contract",
			"error bound"
		],
		flowNote:
			"Define units, scale, valid input range, rounding, and saturation or rejection behavior before arithmetic. Check for overflow before signed operations, use a justified wider intermediate where available, and test minimum, maximum, zero, negative, rounding-boundary, and invalid-range cases."
	},
	"Unit 11: Systems Tooling": {
		estimatedTime: "3 sessions · 45–60 minutes each",
		keyBlocks: [
			"warning policy",
			"debugger",
			"sanitizer",
			"nm / objdump",
			"evidence notebook"
		],
		flowNote:
			"Treat this as a consolidation and binary-forensics pass because warnings and diagnostics have been active since setup. Run an earlier utility through the debugger and sanitizer, inspect symbols or sections with the available `nm`/`objdump` equivalent, and explain which artifact confirms each source-level claim."
	},
	"Unit 12: Capstone Engineering Utility": {
		estimatedTime: "6–8 sessions · 45–60 minutes each",
		keyBlocks: [
			"input contract",
			"validated transform",
			"stable output",
			"failure rollback",
			"reproducible fixture"
		],
		flowNote:
			"Build the telemetry utility in vertical slices around a documented input and output contract. No unvalidated record mutates accepted state or replaces trusted output; complete the course with warning-clean, sanitizer-clean, reproducible normal, boundary, malformed, overflow, truncated, and I/O-failure fixtures."
	}
};

function cSystemsSupplementalPath(title: string) {
	return /extension|challenge|xor encoder|log file reader/i.test(title)
		? ("challenge" as const)
		: ("choice" as const);
}

function decorateCSystemsModule(
	module: RawCourse["modules"][number]
): RawCourse["modules"][number] {
	const flow = C_SYSTEMS_MODULE_FLOW[module.title];
	const optionalCurriculum = module.curriculum.filter(item =>
		C_SYSTEMS_OPTIONAL_CURRICULUM.has(item.title)
	);
	const curriculum = module.curriculum
		.filter(item => !C_SYSTEMS_OPTIONAL_CURRICULUM.has(item.title))
		.map((item, index) => ({
			...item,
			content:
				index === 0
					? `**Course flow:** ${flow.flowNote}\n\n${item.content}`
					: item.content,
			learningPath: "core" as const
		}));

	if (module.title === "CSE0 Setup and Tooling") {
		curriculum.push({
			title: "CSE0 Project 0: C17 Safety Toolchain Readiness",
			content: [
				"**Completion evidence:**",
				"- Compiler, debugger, and CMake versions plus a documented C17 configure/build/test path from a clean checkout.",
				"- Warning-clean output using `-Wall -Wextra -Wpedantic` or the closest supported equivalent.",
				"- AddressSanitizer/UndefinedBehaviorSanitizer or equivalent diagnostic detecting one isolated unsafe fixture, followed by a corrected clean run.",
				"- A deterministic test that exits unsuccessfully when a controlled regression is introduced."
			].join("\n"),
			learningPath: "core"
		});
	}

	if (module.title === "Unit 12: Capstone Engineering Utility") {
		curriculum.push({
			title: "CSE12 Capstone Completion Contract",
			content: [
				"**Completion evidence:**",
				"- Versioned input/output format, clean C17 build, deterministic test command, and sample fixture from a fresh checkout.",
				"- Cases for header-only input, valid rows, exact numeric boundaries, malformed decimal fields, wrong header, missing or extra columns, overlong or embedded-zero lines, overflow attempts, existing destinations, equal input/output paths, and failed output writes.",
				"- Previous trusted output remains intact after rejected input or write failure, and all temporary allocations and files are cleaned up.",
				"- Warning-clean and sanitizer-clean results plus one byte-level trace, one corrected failure, and one portability limitation."
			].join("\n"),
			learningPath: "core"
		});
	}

	return {
		...module,
		estimatedTime: flow.estimatedTime,
		keyBlocks: flow.keyBlocks,
		curriculum,
		supplementalProjects: [
			...optionalCurriculum.map(item => ({
				...item,
				learningPath: cSystemsSupplementalPath(item.title)
			})),
			...module.supplementalProjects.map(item => ({
				...item,
				learningPath: cSystemsSupplementalPath(item.title)
			}))
		]
	};
}

function buildOptionalSystemsStudioArchive(
	modules: RawCourse["modules"]
): RawCourse["modules"][number] {
	return {
		kind: "appendix",
		title: "Optional Systems Build and Transfer Archive",
		estimatedTime: "Choose individual studios as needed",
		keyBlocks: [
			"byte inspection",
			"memory layout",
			"binary parser",
			"capstone transfer",
			"evidence review"
		],
		curriculum: [
			{
				title: "Systems Studio Archive Guide",
				content:
					"**Course flow:** Systems Build 14: Byte Inspector Studio, Systems Build 15: Memory Layout Studio, Systems Build 16: Binary Parser Studio, and Systems Build 17: Capstone Utility Studio are optional transfer and extension work for units already completed in the required path. Select a studio when its matching byte, layout, parser, or utility evidence needs another pass; completing every archived studio is not required.",
				learningPath: "core"
			}
		],
		supplementalProjects: modules.flatMap(module =>
			[...module.curriculum, ...module.supplementalProjects].map(
				item => ({
					...item,
					learningPath: cSystemsSupplementalPath(item.title)
				})
			)
		)
	};
}

const cSystemsPrimaryModules = cSystemsEngineeringSourceCourse.modules
	.slice(0, C_SYSTEMS_PRIMARY_MODULE_COUNT)
	.map(decorateCSystemsModule);
const cSystemsArchiveModules = cSystemsEngineeringSourceCourse.modules.slice(
	C_SYSTEMS_PRIMARY_MODULE_COUNT
);

export const cSystemsEngineeringCourse: RawCourse = {
	...cSystemsEngineeringSourceCourse,
	modules: [
		...cSystemsPrimaryModules,
		buildOptionalSystemsStudioArchive(cSystemsArchiveModules)
	]
};
