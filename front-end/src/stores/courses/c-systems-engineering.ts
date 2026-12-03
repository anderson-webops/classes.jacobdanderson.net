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
					content:
						"C strings are one special convention built on top of bytes: a sequence terminated by `\\0`. A byte buffer is not automatically a string, and treating arbitrary bytes like text is a fast path to truncated reads or misleading output."
				},
				{
					title: "Length vs Capacity and Null Termination",
					content:
						"Separate the number of meaningful characters from the size of the allocated buffer. Explain why a destination buffer needs capacity-aware copying and where the terminator ends up after a safe copy."
				},
				{
					title: "Safe Copy Patterns and Byte Dumps",
					content:
						"Model fixed-buffer copy rules that preserve space for the terminator and then inspect the actual bytes after the copy. This makes the difference between 'I think it copied safely' and 'I can prove what is in memory' much more concrete."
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
					content:
						"Keep a short engineering notebook for strings and byte buffers that records the byte view, memory view, compiler or runtime evidence, and one plain-language explanation of why the code worked or failed. Focus especially on terminators, capacity checks, and why byte dumps tell a truer story than text output alone to build the habit of explaining systems behavior instead of only trusting output.",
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
					content:
						"`FILE *` is the basic stream handle for structured reading and writing. The important decisions are when text parsing is appropriate, when binary formats are more stable, and why checking return values matters more than assuming the file behaved as expected."
				},
				{
					title: "Reading Structured Data One Field at a Time",
					content:
						"Use small record formats to show why systems code often reads fields explicitly instead of trusting compiler-dependent struct layout on disk. This connects file parsing directly to endianness, checksums, and later protocol work."
				},
				{
					title: "Checksums, Validation, and Parse Boundaries",
					content:
						"Validation is part of parsing, not an optional afterthought. Reject bad magic values, mismatched checksums, or truncated records before treating bytes as trustworthy data."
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
					content:
						"Keep a short engineering notebook for files, streams, and parsing that records the byte view, memory view, compiler or runtime evidence, and one plain-language explanation of why the code worked or failed. Focus especially on record boundaries, validation order, and why bad input must be rejected before decoding proceeds to build the habit of explaining systems behavior instead of only trusting output.",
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
					content:
						"Heap allocation calls are explicit ownership decisions instead of generic ways to 'make more memory.' Track which call zeroes memory, which one resizes an existing region, and why every successful allocation needs a clear path to cleanup."
				},
				{
					title: "Ownership and Lifetime Invariants",
					content:
						"Frame lifetime as an invariant story: who owns the allocation, who may borrow it temporarily, and when the program considers it invalid. This prepares for reasoning about leaks, invalid frees, and stale pointers before those bugs become difficult to debug."
				},
				{
					title: "Leaks, Double Frees, and Invalid Access",
					content:
						"Use small examples to show how heap bugs usually come from broken lifetime rules rather than from the allocator itself being mysterious. Describe each failure in terms of ownership and cleanup instead of only saying the program crashed."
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
					content:
						"Keep a short engineering notebook for dynamic memory and lifetime that records the byte view, memory view, compiler or runtime evidence, and one plain-language explanation of why the code worked or failed. Focus especially on allocation ownership, resize rules, and what cleanup path makes the data structure safe to destroy to build the habit of explaining systems behavior instead of only trusting output.",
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
					content:
						"Function pointers are stored behavior: one part of the program can call another indirectly. The practical model is callbacks, handlers, and code selected by data rather than exotic syntax games."
				},
				{
					title: "Dispatch Tables and State Machines",
					content:
						"A table of handlers or a small state machine can replace long chains of conditionals once a program starts reacting to modes, commands, or parsed tokens. This keeps the lesson engineering-focused and ties directly to protocol parsing or event-driven systems."
				},
				{
					title: "Event-Driven Patterns at a Beginner-Friendly Scale",
					content:
						"Use tiny examples such as a command decoder or mode-driven output formatter to make dispatch observable. The point is to show how systems code often maps values to actions explicitly instead of hiding all behavior in one large control block."
				},
				{
					title: "Design Exercise: Command Handler Table",
					content:
						"Sketch a command table for a toy parser and explain which inputs map to which handlers. The exercise makes indirect control flow understandable before larger programs introduce more complicated dispatch."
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
					content:
						"Keep a short engineering notebook for function pointers and dispatch that records the byte view, memory view, compiler or runtime evidence, and one plain-language explanation of why the code worked or failed. Focus especially on which values select which handlers and why a dispatch table can be clearer than a giant if-else chain to build the habit of explaining systems behavior instead of only trusting output.",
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
					content:
						"Compare the main beginner-friendly C data structures by the questions they answer well: contiguous storage, cheap appends, cheap front removal, or stable node insertion. Justify the structure choice instead of treating every container as a generic list."
				},
				{
					title: "Hash Tables at a Beginner-Friendly Level",
					content:
						"Hash tables can be viewed conceptually as key-to-slot mapping with collision handling, without turning the lesson into a full algorithm course. Systems tools often need fast lookup, and C makes the storage, collision, and ownership tradeoffs visible."
				},
				{
					title: "Data Structure Invariants Are Part of the Design",
					content:
						"Name invariants such as valid count ranges, non-null storage after initialization, or head and tail relationships. This helps debug the structure by reasoning about what must stay true, not only by staring at code."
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
					content:
						"Keep a short engineering notebook for data structures in C that records the byte view, memory view, compiler or runtime evidence, and one plain-language explanation of why the code worked or failed. Focus especially on container choice, invariants, and what evidence shows the structure is preserving logical order to build the habit of explaining systems behavior instead of only trusting output.",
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
					content:
						"Represent some physical quantities in scaled integers when exact decimal storage is not available or when deterministic transforms matter. This keeps the math connected to systems constraints instead of assuming floating-point is always the default answer."
				},
				{
					title: "Overflow-Aware Arithmetic and Range Checks",
					content:
						"Think about maximum values before multiplying, shifting, or converting units. Systems code often fails not because the formula is wrong, but because the input range was never checked before the formula ran."
				},
				{
					title: "Unit Conversion Reliability",
					content:
						"Use temperature, voltage, or timing conversions to show why a conversion routine is an engineering artifact, not just a math exercise. Validate ranges, choose units deliberately, and explain the scaling used in the code."
				},
				{
					title: "Numeric Error and Approximation",
					content:
						"Some transforms are exact and some are approximations, especially when integer division or fixed-point rounding is involved. The important skill is to state the approximation clearly and bound the expected error."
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
					content:
						"Keep a short engineering notebook for engineering math in code that records the byte view, memory view, compiler or runtime evidence, and one plain-language explanation of why the code worked or failed. Focus especially on scaling choices, overflow checks, and why the chosen units make the transform safer to reason about.",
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
					content:
						"Treat compiler flags as engineering policy rather than optional noise. Use `-Wall`, `-Wextra`, and `-Wpedantic`, then treat warnings as evidence of assumptions that need to be checked before the code deserves trust."
				},
				{
					title: "Debuggers, Sanitizers, and Evidence-Driven Diagnosis",
					content:
						"`lldb` or `gdb` plus sanitizers make low-level bugs easier to understand by pointing at the exact failing access or bad lifetime event. Observation and reproduction replace guess-and-retry debugging with evidence."
				},
				{
					title: "Binary Inspection with objdump and nm",
					content:
						"`objdump` or `llvm-objdump` and `nm` inspect the built artifact itself. Systems engineering includes observing the binary, not only the source, especially when symbols, sections, or compiled layout choices need confirmation."
				},
				{
					title: "Tooling Pass on a Real Utility",
					content:
						"Use one of the earlier projects to inspect warnings, run under the debugger, and compare the file bytes or symbols against the source expectations. This keeps the tooling lesson grounded in familiar course code rather than in synthetic debugging puzzles."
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
					content:
						"Keep a short engineering notebook for systems tooling that records the byte view, memory view, compiler or runtime evidence, and one plain-language explanation of why the code worked or failed. Focus especially on which tool produced the most useful evidence for a given bug or observation and why to build the habit of explaining systems behavior instead of only trusting output.",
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
					content:
						"Frame the capstone as a careful utility that reads structured input, validates it, transforms it, and writes trustworthy output. The challenge is not adding every possible feature; it is building a small tool whose invariants and failure-mode scenarios are clearly understood."
				},
				{
					title: "Read Input, Validate Early, Transform Deliberately",
					content:
						"Validate each row or record before it enters the main transform path. This is the capstone version of the whole course philosophy: bytes and fields become trusted data only after the code has checked the boundaries and assumptions explicitly."
				},
				{
					title: "Write Output That Another Tool Could Trust",
					content:
						"Produce normalized output with stable formatting, explicit derived fields, and clear handling of invalid input. The capstone feels like a utility another engineer could actually use or extend rather than like a classroom printout."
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
					content:
						"Keep a short engineering notebook for the capstone engineering utility that records the byte view, memory view, compiler or runtime evidence, and one plain-language explanation of why the code worked or failed. Focus especially on input validation order, derived-field logic, and why the final output format is trustworthy.",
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
