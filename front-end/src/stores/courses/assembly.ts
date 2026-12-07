import type { RawCourse } from "./types";
import assemblyArchiveComparisonReading from "../../assets/course-guides/assembly-archive-architecture.md?raw";
import assemblyArchivePackedReading from "../../assets/course-guides/assembly-archive-packed-lanes.md?raw";
import assemblyArchiveRelocationReading from "../../assets/course-guides/assembly-archive-relocation.md?raw";
import setupPreprocessReading from "../../assets/course-guides/assembly-setup-preprocess.md?raw";
import setupSymbolsReading from "../../assets/course-guides/assembly-setup-symbols.md?raw";
import assemblyStudioAbiReading from "../../assets/course-guides/assembly-studio-abi-integration.md?raw";
import assemblyPracticeCallback from "../../assets/course-guides/assembly-studio-practice-callback.md?raw";
import assemblyPracticeDigitScore from "../../assets/course-guides/assembly-studio-practice-digit-score.md?raw";
import assemblyPracticeMixedWidth from "../../assets/course-guides/assembly-studio-practice-mixed-width.md?raw";
import assemblyPracticeModeDispatch from "../../assets/course-guides/assembly-studio-practice-mode-dispatch.md?raw";
import assemblyPracticeRecursiveSum from "../../assets/course-guides/assembly-studio-practice-recursive-sum.md?raw";
import assemblyPracticeStackLocals from "../../assets/course-guides/assembly-studio-practice-stack-locals.md?raw";
import assemblyStudioReverseReading from "../../assets/course-guides/assembly-studio-reverse-trace.md?raw";
import assemblyStudioStackReading from "../../assets/course-guides/assembly-studio-stack-trace.md?raw";
import {
	assemblySeventhArgumentReading,
	assemblySixArgumentReading
} from "./assemblyAbiOptionalProjectReading";
import {
	assemblyBranchCountReading,
	assemblyCallerReturnReading,
	assemblyConditionalBreakpointReading,
	assemblyRepeatScalingReading
} from "./assemblyAdvancedInvestigationReading";
import {
	assemblyArithmeticConceptReading,
	assemblyArithmeticProjectReading,
	assemblyArithmeticTraceReading
} from "./assemblyArithmeticProjectReading";
import { assemblyArrayProjectReading } from "./assemblyArrayProjectReading";
import { assemblyCalculatorProjectReading } from "./assemblyCalculatorProjectReading";
import {
	assemblyBytePromotionsReading,
	assemblyPointerAliasingReading
} from "./assemblyCompilerOptionalProjectReading";
import { assemblyCompilerProjectReading } from "./assemblyCompilerProjectReading";
import {
	assemblyDispatchReading,
	assemblyLoopReading
} from "./assemblyControlProjectReading";
import { assemblyDebugProjectReading } from "./assemblyDebugProjectReading";
import {
	assemblyHardeningProjectReading,
	assemblyHardeningTraceReading
} from "./assemblyHardeningProjectReading";
import { assemblyHelperProjectReading } from "./assemblyHelperProjectReading";
import {
	assemblyComparisonReading,
	assemblyShiftReading
} from "./assemblyLogicProjectReading";
import {
	assemblyAddressReading,
	assemblyMemoryReading
} from "./assemblyMachineProjectReading";
import {
	assemblyOverlapCopyReading,
	assemblyPointerTableReading
} from "./assemblyMemoryLayoutProjectReading";
import { assemblyOpeningProjectReading } from "./assemblyOpeningProjectReading";
import { assemblyParserProjectReading } from "./assemblyParserProjectReading";
import { assemblyPerformanceProjectReading } from "./assemblyPerformanceProjectReading";
import {
	assemblyRecordConceptReading,
	assemblyRecordProjectReading,
	assemblyRecordTraceReading
} from "./assemblyRecordProjectReading";
import {
	assemblyPartialRegisterReading,
	assemblyWideningReading
} from "./assemblyRegisterProjectReading";
import { assemblyReverseProjectReading } from "./assemblyReverseProjectReading";
import {
	assemblyCallerFrameReading,
	assemblyLifoReading
} from "./assemblyStackOptionalProjectReading";
import { assemblyStackProjectReading } from "./assemblyStackProjectReading";
import { assemblyStringProjectReading } from "./assemblyStringProjectReading";
import {
	assemblySyscallOpenatReading,
	assemblySyscallWriteReading,
	assemblySyscallWriteTraceReading
} from "./assemblySyscallProjectReading";

const registerTraceRecord =
	"Each trace row includes the instruction address, the selected register or memory value before the instruction, the value after the instruction, and any branch, call, or return that changed control flow.";

const assemblySourceCourse: RawCourse = {
	name: "Assembly",
	modules: [
		{
			title: "ASM0 Setup and Tooling",
			curriculum: [
				{
					title: "Preferred IDEs and Core Toolchain",
					preserveInstructions: true,
					content: [
						"Use the course IDE, VS Code, CLion, or a text editor to edit the same files. Build and debug the project in a Linux x86-64 terminal with a C compiler, CMake, CTest, GDB, and binutils.",
						"In that terminal, record `uname -s`, `uname -m`, `cc --version`, `cmake --version`, `gdb --version`, and `objdump --version`. Expect `Linux` and `x86_64` from the first two commands. Save those results with the opening project’s first build and trace."
					].join("\n\n")
				},
				{
					title: "macOS and Windows Walkthroughs",
					preserveInstructions: true,
					content: [
						"On Windows, run `wsl --list --verbose` in PowerShell and open an x86-64 distribution listed as version 2. Run the toolchain checks inside that Linux shell. If WSL is missing, follow the [Microsoft WSL setup guide](https://learn.microsoft.com/windows/wsl/install).",
						"On macOS, open an x86-64 Linux lab or guest. On Apple Silicon, use an emulated x86-64 guest or a remote x86-64 lab. Check `uname -s` and `uname -m` in the guest terminal before building. If they report `Darwin` or `aarch64`, switch to the course’s Linux x86-64 terminal."
					].join("\n\n")
				},
				{
					title: "Architecture Choice and Syntax Policy",
					preserveInstructions: true,
					content: [
						"The course builds Linux x86-64 ELF executables using the System V AMD64 ABI. GNU or Clang processes `.S` files before assembly. `.intel_syntax noprefix` means operands are written destination first and register names have no `%` prefix.",
						"Compare `mov eax, edi` in course source with `movl %edi, %eax` in AT&T output. Both copy the low 32-bit argument to EAX. Use `objdump -d -Mintel` on a linked course build to keep the disassembly in the same syntax as the lessons."
					].join("\n\n")
				},
				{
					title: "Audience, Prerequisites, and Core Outcomes",
					preserveInstructions: true,
					content: [
						"Start after C Systems Engineering or equivalent practice with pointers, struct layout, local storage, native compilation, and debugger breakpoints. As a readiness check, explain how a C caller passes a pointer to writable output and where that output lives until the function returns.",
						"In this course, follow the same contract at instruction level. Record the input registers, confirm the relevant memory addresses and branch decisions, and compare the returned value with the C test driver."
					].join("\n\n")
				},
				{
					title: "Core Project: Build and Trace a Linux x86-64 Function",
					id: "assembly-asm0-setup-and-tooling-curriculum-core-project-assembly",
					ideImport: true,
					content: assemblyOpeningProjectReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/117e34fb8ff90c2046da71090c37e7b45ef20624/ASM-04-asm0-setup-and-tooling/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/117e34fb8ff90c2046da71090c37e7b45ef20624/ASM-04-asm0-setup-and-tooling/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Register-Trace Worksheet: Setup and Tooling",
					preserveInstructions: true,
					content: [
						"Use the completed Build and Trace a Linux x86-64 Function attempt. Record the Linux target and the compiler and debugger versions. At the first `transform_value` call, predict the result for EDI = 0, then step until EAX holds 5. Check the saved return address at `$rsp` before stepping through `ret`.",
						"Record the input, result and observed return destination. Repeat with input 3 and explain why the result is 11. In a guided session, pause before the calculation and the return to predict the next state.",
						registerTraceRecord
					].join("\n\n"),
					projectLink:
						"https://github.com/instruction-material/Assembly/blob/117e34fb8ff90c2046da71090c37e7b45ef20624/ASM-04-asm0-setup-and-tooling/README.md"
				},
				{
					title: "Symbol Binding Transfer Investigation",
					id: "assembly-asm0-setup-and-tooling-supplemental-assembly-setup-transfer-practice",
					preserveInstructions: true,
					ideImport: true,
					content: setupSymbolsReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/c6d1886bc119fc83073bdee57a460ae8eb447d9f/ASM-01-asm0-setup-and-tooling-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/c6d1886bc119fc83073bdee57a460ae8eb447d9f/ASM-01-asm0-setup-and-tooling-supplemental-2/solution"
				},
				{
					title: "Assembly Preprocessing Extension Investigation",
					id: "assembly-asm0-setup-and-tooling-supplemental-assembly-setup-extension-practice",
					preserveInstructions: true,
					ideImport: true,
					content: setupPreprocessReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/c6d1886bc119fc83073bdee57a460ae8eb447d9f/ASM-02-asm0-setup-and-tooling-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/c6d1886bc119fc83073bdee57a460ae8eb447d9f/ASM-02-asm0-setup-and-tooling-supplemental-3/solution"
				}
			]
		},
		{
			title: "Unit 1: Machine Model and Toolchain",
			curriculum: [
				{
					title: "Machine Model and Toolchain Core Concepts",
					id: "assembly-unit-1-machine-model-and-toolchain-curriculum-machine-model-and-toolchain-core-concepts",
					preserveInstructions: true,
					content: assemblyRecordConceptReading
				},
				{
					title: "Core Project: Machine Model and Toolchain",
					id: "assembly-unit-1-machine-model-and-toolchain-curriculum-core-project-machine-model-and-toolchain",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyRecordProjectReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/2ded92a0103d3e518e08cc152a69428d748aafb7/ASM-05-unit-1-machine-model-and-toolchain/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/2ded92a0103d3e518e08cc152a69428d748aafb7/ASM-05-unit-1-machine-model-and-toolchain/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Register-Trace Worksheet: Machine Model and Toolchain",
					id: "assembly-unit-1-machine-model-and-toolchain-supplemental-register-trace-worksheet-machine-model-and-toolchain",
					preserveInstructions: true,
					learningPath: "core",
					ideImport: true,
					content: assemblyRecordTraceReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/2ded92a0103d3e518e08cc152a69428d748aafb7/ASM-05-unit-1-machine-model-and-toolchain/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/2ded92a0103d3e518e08cc152a69428d748aafb7/ASM-05-unit-1-machine-model-and-toolchain/solution"
				},
				{
					title: "Byte Order and Memory Access Width Investigation",
					id: "assembly-unit-1-machine-model-and-toolchain-supplemental-toolchain-trace-transfer-practice",
					learningPath: "choice",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyMemoryReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/6ab461632744b36324d331cd15902acff3204513/ASM-03-unit-1-machine-model-and-toolchain-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/6ab461632744b36324d331cd15902acff3204513/ASM-03-unit-1-machine-model-and-toolchain-supplemental-2/solution"
				},
				{
					title: "Effective Address Calculation Investigation",
					id: "assembly-unit-1-machine-model-and-toolchain-supplemental-toolchain-trace-extension-practice",
					learningPath: "challenge",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyAddressReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/6ab461632744b36324d331cd15902acff3204513/ASM-04-unit-1-machine-model-and-toolchain-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/6ab461632744b36324d331cd15902acff3204513/ASM-04-unit-1-machine-model-and-toolchain-supplemental-3/solution"
				}
			]
		},
		{
			title: "Unit 2: Registers and Data Movement",
			curriculum: [
				{
					title: "General-Purpose Registers and Partial Register Views",
					preserveInstructions: true,
					content: [
						"In x86-64, `rax` is the full 64-bit register. `eax` names its low 32 bits, `ax` its low 16 bits and `al` its low eight bits. Writing `al` or `ax` preserves the higher bits. A write to `eax` clears the upper half of `rax`.",
						"",
						"Reset `rax` to `0x1122334455667788` before each instruction. Predict the full register, then compare with the trace.",
						"",
						"| Instruction | RAX afterward |",
						"| --- | --- |",
						"| `mov al, 0xaa` | `0x11223344556677aa` |",
						"| `mov ax, 0xaabb` | `0x112233445566aabb` |",
						"| `mov eax, 0xaabbccdd` | `0x00000000aabbccdd` |"
					].join("\n")
				},
				{
					title: "mov, Zero Extension, and Sign Extension",
					preserveInstructions: true,
					content: [
						"`mov` copies bits. When a narrower source must become wider, choose the extension that matches its interpretation. `movzx` pads the source with zeros. `movsx` copies the source's sign bit into the added positions. Use `movsxd` to widen a signed 32-bit value to 64 bits.",
						"Start each case with `al = 0xf4`. `movzx eax, al` leaves `rax` at `0x00000000000000f4`, or 244. `movsx rax, al` leaves `rax` at `0xfffffffffffffff4`, or −12 as a signed 64-bit value.",
						"Predict the two results for `al = 0x74`. Both represent 116 because this byte's sign bit is clear."
					].join("\n\n")
				},
				{
					title: "Immediate, Register, and Memory Operands",
					preserveInstructions: true,
					content: [
						"Read Intel syntax as `mov destination, source`. In `mov ecx, 12`, the source is the immediate constant 12. In `mov edx, ecx`, it is the current value of a register. Square brackets name a memory access.",
						"With `rdi` pointing to a readable eight-byte buffer, `mov edx, DWORD PTR [rdi + 4]` loads four bytes starting at offset four. If those bytes are `01 02 03 04` in ascending address order, `edx` becomes `0x04030201` because x86-64 uses little-endian byte order.",
						"`mov DWORD PTR [rdi], edx` stores those four bytes at offsets zero through three when the buffer is writable. Predict which bytes change and which stay the same. Ordinary `mov` uses a register between a memory load and a memory store."
					].join("\n\n")
				},
				{
					title: "Project: Integer Calculator in Assembly",
					id: "assembly-unit-2-registers-and-data-movement-curriculum-project-integer-calculator-in-assembly",
					ideImport: true,
					content: assemblyCalculatorProjectReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/37756ab58d42d47a3ae1449950125f444691273f/ASM1-Integer-Calculator/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/37756ab58d42d47a3ae1449950125f444691273f/ASM1-Integer-Calculator/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Register-Trace Worksheet: Registers and Data Movement",
					preserveInstructions: true,
					content: [
						"Use the completed Integer Calculator attempt. At `asm_eval_expression`, compare the default `12 + 5` call with the explicit `'+' 4294967308 5` case from the project. In the explicit run, continue through the readiness calls until RDI holds 4294967308. Record RDI, RSI and DL at entry and RAX before return.",
						"The two expected results are 17 and 4294967313. Predict what would happen if an instruction copied only the low 32 bits of the larger input. Identify the operand width that preserves bit 32.",
						registerTraceRecord
					].join("\n\n"),
					projectLink:
						"https://github.com/instruction-material/Assembly/blob/37756ab58d42d47a3ae1449950125f444691273f/ASM1-Integer-Calculator/README.md"
				},
				{
					title: "Partial-Register Write Investigation",
					id: "assembly-unit-2-registers-and-data-movement-supplemental-register-flow-transfer-practice",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyPartialRegisterReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/3e07b75a56e27321180080ef347957d65521f22e/ASM-05-unit-2-registers-and-data-movement-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/3e07b75a56e27321180080ef347957d65521f22e/ASM-05-unit-2-registers-and-data-movement-supplemental-2/solution"
				},
				{
					title: "Signed and Unsigned Widening Investigation",
					id: "assembly-unit-2-registers-and-data-movement-supplemental-register-flow-extension-practice",
					learningPath: "challenge",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyWideningReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/3e07b75a56e27321180080ef347957d65521f22e/ASM-06-unit-2-registers-and-data-movement-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/3e07b75a56e27321180080ef347957d65521f22e/ASM-06-unit-2-registers-and-data-movement-supplemental-3/solution"
				}
			]
		},
		{
			title: "Unit 3: Arithmetic and Logic",
			curriculum: [
				{
					title: "Arithmetic and Logic Core Concepts",
					id: "assembly-unit-3-arithmetic-and-logic-curriculum-arithmetic-and-logic-core-concepts",
					preserveInstructions: true,
					content: assemblyArithmeticConceptReading
				},
				{
					title: "Core Project: Arithmetic and Logic",
					id: "assembly-unit-3-arithmetic-and-logic-curriculum-core-project-arithmetic-and-logic",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyArithmeticProjectReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/0e6243fe594793b931117133c8dc070983af1617/ASM-06-unit-3-arithmetic-and-logic/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/0e6243fe594793b931117133c8dc070983af1617/ASM-06-unit-3-arithmetic-and-logic/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Register-Trace Worksheet: Arithmetic and Logic",
					id: "assembly-unit-3-arithmetic-and-logic-supplemental-register-trace-worksheet-arithmetic-and-logic",
					preserveInstructions: true,
					learningPath: "core",
					ideImport: true,
					content: assemblyArithmeticTraceReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/0e6243fe594793b931117133c8dc070983af1617/ASM-06-unit-3-arithmetic-and-logic/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/0e6243fe594793b931117133c8dc070983af1617/ASM-06-unit-3-arithmetic-and-logic/solution"
				},
				{
					title: "Signed and Unsigned Comparison Investigation",
					id: "assembly-unit-3-arithmetic-and-logic-supplemental-flag-logic-transfer-practice",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyComparisonReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/b56c6b50ed43b6c27d1da8117fe507a32f96032d/ASM-07-unit-3-arithmetic-and-logic-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/b56c6b50ed43b6c27d1da8117fe507a32f96032d/ASM-07-unit-3-arithmetic-and-logic-supplemental-2/solution"
				},
				{
					title: "Variable Shift Count Investigation",
					id: "assembly-unit-3-arithmetic-and-logic-supplemental-flag-logic-extension-practice",
					learningPath: "challenge",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyShiftReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/b56c6b50ed43b6c27d1da8117fe507a32f96032d/ASM-08-unit-3-arithmetic-and-logic-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/b56c6b50ed43b6c27d1da8117fe507a32f96032d/ASM-08-unit-3-arithmetic-and-logic-supplemental-3/solution"
				}
			]
		},
		{
			title: "Unit 4: Branching and Loops",
			curriculum: [
				{
					title: "cmp, jmp, and Conditional Jumps",
					preserveInstructions: true,
					content: [
						"`cmp eax, 3` sets flags as if it subtracted 3 from `eax`, while leaving `eax` unchanged. `je` branches on equality. `jl` branches on signed less-than, and `jb` branches on unsigned below. `jmp` always transfers control.",
						"If EAX holds `0xffffffff`, signed comparison treats it as −1, so `jl` branches. Unsigned comparison treats the same bits as 4294967295, so `jb` falls through. Trace each branch immediately after its own `cmp`. Instructions such as `add` and `test` can change the flags between a comparison and a jump."
					].join("\n\n")
				},
				{
					title: "Loop Construction and State Tracing",
					preserveInstructions: true,
					content: [
						"In an indexed scan, let `i` mean the number of elements already examined. Start at zero and compare `i` with `count` before loading memory. For a nonnegative count, an unsigned at-or-above branch (`jae`) can exit when `i >= count`. If the function accepts a signed count, handle zero and negative counts before this scan.",
						"For `count = 2`, the comparisons at `i = 0` and `i = 1` permit a load. At `i = 2`, exit before loading. With four-byte elements the two load addresses are `base` and `base + 4`. Predict how many loads occur when `count = 0`."
					].join("\n\n")
				},
				{
					title: "Search and Accumulation Patterns",
					preserveInstructions: true,
					content: [
						"For signed values `[4, -2, 7]`, the running sum starts at zero and becomes 4, 2 and 9. An early-exit search for the first value at least 5 returns index 2. With threshold 4 it returns index 0, and with threshold 8 it returns the project’s no-match value, −1.",
						"Trace the index, loaded value and decision in separate columns. For summation, add the value and continue. For search, return as soon as the predicate holds. Test equality at the threshold as well as a value on each side."
					].join("\n\n")
				},
				{
					title: "Project: Array Sum and Search Routines",
					id: "assembly-unit-4-branching-and-loops-curriculum-project-array-sum-and-search-routines",
					ideImport: true,
					content: assemblyArrayProjectReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/4e82e4d5f02067a830f92c19e148d0822220ffe9/ASM2-Array-Sum-and-Search/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/4e82e4d5f02067a830f92c19e148d0822220ffe9/ASM2-Array-Sum-and-Search/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Register-Trace Worksheet: Branching and Loops",
					preserveInstructions: true,
					content: [
						"Use the completed Array Sum and Search Routines attempt. In `asm_find_first_ge`, trace the default search for threshold 18. Record the index, load address relative to the array base, loaded value, comparison and chosen branch for each iteration through the first match.",
						"The values 12, −4 and 7 fail before 19 matches at index 3. Repeat for threshold 20, which returns −1. Explain which branch skips a load at the end and why the later 19 cannot replace the first match.",
						registerTraceRecord
					].join("\n\n"),
					projectLink:
						"https://github.com/instruction-material/Assembly/blob/4e82e4d5f02067a830f92c19e148d0822220ffe9/ASM2-Array-Sum-and-Search/README.md"
				},
				{
					title: "Switch Dispatch and Fall-Through Investigation",
					id: "assembly-unit-4-branching-and-loops-supplemental-branch-trace-transfer-practice",
					learningPath: "choice",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyDispatchReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/610827243f0b8369cd5dd59bcfa029966dd24aac/ASM-09-unit-4-branching-and-loops-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/610827243f0b8369cd5dd59bcfa029966dd24aac/ASM-09-unit-4-branching-and-loops-supplemental-2/solution"
				},
				{
					title: "Loop Exit Boundary and Invariant Investigation",
					id: "assembly-unit-4-branching-and-loops-supplemental-branch-trace-extension-practice",
					learningPath: "challenge",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyLoopReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/610827243f0b8369cd5dd59bcfa029966dd24aac/ASM-10-unit-4-branching-and-loops-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/610827243f0b8369cd5dd59bcfa029966dd24aac/ASM-10-unit-4-branching-and-loops-supplemental-3/solution"
				}
			]
		},
		{
			title: "Unit 5: The Stack and Function Calls",
			curriculum: [
				{
					title: "call, ret, and Return Addresses",
					preserveInstructions: true,
					content: [
						"A near `call` on x86-64 subtracts eight from `rsp`, stores the address of the instruction after the call at `[rsp]`, and transfers to the callee. A plain `ret` reads that address, adds eight to `rsp`, and resumes the caller there.",
						"If `rsp` is `0x1000` before `call`, entry `rsp` is `0x0ff8`. At the callee’s `ret`, after restoring its stack, `rsp` is again `0x0ff8`. After returning it is `0x1000`. The return address belongs to the caller’s instruction stream and is separate from the function result in `rax`."
					].join("\n\n")
				},
				{
					title: "Stack Frames and Local Storage",
					preserveInstructions: true,
					content: [
						"At the start of a conventional frame, `push rbp` saves the caller’s frame pointer and `mov rbp, rsp` establishes the new one. `sub rsp, 16` reserves space below it. In this frame `[rbp]` holds the saved pointer, `[rbp + 8]` holds the return address, and `[rbp - 8]` can hold one eight-byte local.",
						"To close this frame, `mov rsp, rbp` discards the local space, then `pop rbp` restores the caller’s frame pointer before `ret`. A compiler can omit `rbp` as a frame pointer. Follow the actual offsets and register lifetimes in its output."
					].join("\n\n")
				},
				{
					title: "Saved Registers and Stack Alignment",
					preserveInstructions: true,
					content: [
						"For the ordinary System V AMD64 calls in this course, `rsp` is a multiple of 16 just before `call` and 8 modulo 16 at the callee’s entry. At entry, one push makes it aligned for a nested call. A second push changes the remainder back to 8, so account for every save and local allocation.",
						"If you use `rbx`, `rbp`, or `r12` through `r15`, return their incoming values. A caller that needs a live value in a caller-saved register must keep it somewhere safe before the call. Predict the stack remainder at both nested calls in the core project and verify it in the trace."
					].join("\n\n")
				},
				{
					title: "C-to-Assembly Compare: Stack Frame Walkthrough",
					preserveInstructions: true,
					content: [
						"In a file named `frame.c`, declare `int helper(int);` above `int frame(int x) { int saved = x; return helper(x) ^ saved; }`. The original `x` is still needed after the nested call. The XOR makes that lifetime visible in compiler output.",
						"In the Linux x86-64 lab, run `cc -S -O0 -fno-omit-frame-pointer -masm=intel frame.c -o frame-O0.s`. Repeat with `-O2` and output `frame-O2.s`. Find the call, the location that preserves `x`, the XOR, and the return in both listings. A stack slot and a saved register are two ways to preserve the same value."
					].join("\n\n")
				},
				{
					title: "Unit 5: The Stack and Function Calls: Core Project",
					id: "assembly-unit-5-the-stack-and-function-calls-curriculum-core-project-the-stack-and-function-calls",
					ideImport: true,
					content: assemblyStackProjectReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/005e375894ade846a1077e96d4880faea680aed8/ASM-07-unit-5-the-stack-and-function-calls/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/005e375894ade846a1077e96d4880faea680aed8/ASM-07-unit-5-the-stack-and-function-calls/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Register-Trace Worksheet: The Stack and Function Calls",
					preserveInstructions: true,
					content: [
						"Use the completed stack project. Break at the first instruction of `stack_leaf`, before any stack adjustment. For the first nested call, predict RDI = 3 and `rsp & 15` = 8. Record both registers, the return address at `$rsp` and the instruction reached after the leaf returns 11.",
						"Follow both calls in `stack_pair` and compare RSP at its entry with RSP just before its final return. Record where the first result survives the second call and explain how the frame restores RBX and R12.",
						registerTraceRecord
					].join("\n\n"),
					projectLink:
						"https://github.com/instruction-material/Assembly/blob/005e375894ade846a1077e96d4880faea680aed8/ASM-07-unit-5-the-stack-and-function-calls/README.md"
				},
				{
					title: "LIFO Value Order and Stack Restoration",
					id: "assembly-unit-5-the-stack-and-function-calls-supplemental-stack-frame-transfer-practice",
					learningPath: "choice",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyLifoReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/ad7243e4c7577630ec04ce50b03661924d2adfef/ASM-11-unit-5-the-stack-and-function-calls-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/ad7243e4c7577630ec04ce50b03661924d2adfef/ASM-11-unit-5-the-stack-and-function-calls-supplemental-2/solution"
				},
				{
					title: "Caller-Owned Locals Across a Nested Call",
					id: "assembly-unit-5-the-stack-and-function-calls-supplemental-stack-frame-extension-practice",
					learningPath: "challenge",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyCallerFrameReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/ad7243e4c7577630ec04ce50b03661924d2adfef/ASM-12-unit-5-the-stack-and-function-calls-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/ad7243e4c7577630ec04ce50b03661924d2adfef/ASM-12-unit-5-the-stack-and-function-calls-supplemental-3/solution"
				}
			]
		},
		{
			title: "Unit 6: Calling Conventions and ABI",
			curriculum: [
				{
					title: "Parameter Passing and Return Values",
					preserveInstructions: true,
					content: [
						"For ordinary scalar integer or pointer arguments in System V AMD64, the first six go in `rdi`, `rsi`, `rdx`, `rcx`, `r8` and `r9`, in order. For seven 64-bit integer arguments, the seventh is at `[rsp + 8]` at callee entry before any stack adjustment. `[rsp]` holds the return address. An integer result of up to 64 bits returns in the matching width of `rax`.",
						"For `clamp_to_range(48, -20, 40)` with three `int64_t` arguments, predict `rdi = 48`, `rsi = -20`, `rdx = 40` at entry and `rax = 40` on return. Floating-point values and aggregates have separate rules."
					].join("\n\n")
				},
				{
					title: "Caller-Saved versus Callee-Saved Registers",
					preserveInstructions: true,
					content: [
						"A caller can expect `rbx`, `rbp` and `r12` through `r15` to retain their values across an ordinary System V AMD64 call. The callee also restores the stack pointer for return. The callee may overwrite `rax`, `rcx`, `rdx`, `rsi`, `rdi` and `r8` through `r11`.",
						"If a running total sits in `rcx` before a helper call, store it in a stack local or a properly saved callee-saved register when it is still needed afterward. `rax` now holds the helper’s return value. Trace the running total and the return value as two separate pieces of state."
					].join("\n\n")
				},
				{
					title: "Interacting with C Cleanly",
					preserveInstructions: true,
					content: [
						"Start with the declared C signature. In the core project, `const int32_t *values` arrives as a full pointer in `rdi`, while each element occupies four bytes. The C helper takes three `int64_t` arguments. Move all 64 bits of each signed value into the right argument register when preparing that call.",
						"Build the C and assembly files together through the provided project so the linker resolves the named C symbol and the test caller uses the declared interface. At the helper entry, compare the incoming argument registers with the predicted values. At return, compare the 64-bit result in `rax` with the C driver’s result."
					].join("\n\n")
				},
				{
					title: "Project: Call a C Helper from Assembly",
					id: "assembly-unit-6-calling-conventions-and-abi-curriculum-project-call-a-c-helper-from-assembly",
					ideImport: true,
					content: assemblyHelperProjectReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/4519a6ecbdb0dc6e932932a8af50a24f2449c8ef/ASM4-Call-C-Helper-from-Assembly/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/4519a6ecbdb0dc6e932932a8af50a24f2449c8ef/ASM4-Call-C-Helper-from-Assembly/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Register-Trace Worksheet: Calling Conventions and ABI",
					preserveInstructions: true,
					content: [
						"Use the completed Call a C Helper from Assembly attempt. Break at `*clamp_to_range` so the entry is observed before the C prologue. Predict the first call’s arguments (48, −20, 40) in RDI, RSI and RDX and its return value (40) in RAX. Check that `rsp & 15` is 8 at entry.",
						"Record which instruction supplies each helper argument, the call’s return destination and how the calling routine restores the stack. Compare those observations with the five incoming arguments to `asm_scaled_clamped_sum`: the call reuses several registers with different values.",
						registerTraceRecord
					].join("\n\n"),
					projectLink:
						"https://github.com/instruction-material/Assembly/blob/4519a6ecbdb0dc6e932932a8af50a24f2449c8ef/ASM4-Call-C-Helper-from-Assembly/README.md"
				},
				{
					title: "Six Integer Argument Registers",
					id: "assembly-unit-6-calling-conventions-and-abi-supplemental-calling-convention-transfer-practice",
					learningPath: "choice",
					preserveInstructions: true,
					ideImport: true,
					content: assemblySixArgumentReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/b398a79fd3f3ed025540ac2eff178cc7dc697c4a/ASM-13-unit-6-calling-conventions-and-abi-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/b398a79fd3f3ed025540ac2eff178cc7dc697c4a/ASM-13-unit-6-calling-conventions-and-abi-supplemental-2/solution"
				},
				{
					title: "Seventh Integer Argument and Stack Location",
					id: "assembly-unit-6-calling-conventions-and-abi-supplemental-calling-convention-extension-practice",
					learningPath: "challenge",
					preserveInstructions: true,
					ideImport: true,
					content: assemblySeventhArgumentReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/b398a79fd3f3ed025540ac2eff178cc7dc697c4a/ASM-14-unit-6-calling-conventions-and-abi-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/b398a79fd3f3ed025540ac2eff178cc7dc697c4a/ASM-14-unit-6-calling-conventions-and-abi-supplemental-3/solution"
				}
			]
		},
		{
			title: "Unit 7: Memory Addressing and Data Structures",
			curriculum: [
				{
					title: "Base Plus Index Plus Scale Addressing",
					preserveInstructions: true,
					content: [
						"An x86-64 memory operand can combine a base, an index multiplied by 1, 2, 4, or 8, and a constant displacement. For `DWORD PTR [rdi + rcx*4 + 8]` with `rdi = 0x1000` and `rcx = 3`, the address is `0x1014` and a load reads four bytes. The scale changes the address; the operand size determines the number of bytes accessed.",
						"`lea rax, [rdi + rcx*4 + 8]` computes the same address and places it in `rax` without reading those four bytes. Predict the address when `rcx` increases to 4."
					].join("\n\n")
				},
				{
					title: "Arrays, Strings, and Sequential Memory Walks",
					preserveInstructions: true,
					content: [
						"For a length-delimited array, test the index against the element count before each load. For a NUL-terminated byte string, the first zero byte ends the scan. A bounded scan checks its remaining capacity before inspecting the next byte, even when it expects a terminator.",
						"Given bytes `41 42 00 43` and capacity four, inspect offsets 0, 1, and 2. Length is two, and the byte at offset 3 is outside the string. Capacity two permits reading only the first two bytes, so report that no terminator was found within the bound."
					].join("\n\n")
				},
				{
					title: "Struct Field Offsets and Data Layout Thinking",
					preserveInstructions: true,
					content: [
						"For `struct sample { char tag; int value; };` under the course’s Linux x86-64 ABI, `tag` begins at byte 0 and `value` at byte 4. The intervening bytes are padding. Confirm the offsets with C’s `offsetof` from `<stddef.h>` and confirm the array stride with `sizeof` before writing an assembly load.",
						"If the stride is eight and the array starts at `0x1000`, the `value` field of record 2 begins at `0x1014`. Changing a field type or target can change both the offset and the stride. Predict which numbers to recheck after adding a field."
					].join("\n\n")
				},
				{
					title: "Project: String Length and Copy Routines",
					id: "assembly-unit-7-memory-addressing-and-data-structures-curriculum-project-string-length-and-copy-routines",
					ideImport: true,
					content: assemblyStringProjectReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/3d66cd9cd20139f8176098475193b791edd2bcd8/ASM3-String-Length-and-Copy/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/3d66cd9cd20139f8176098475193b791edd2bcd8/ASM3-String-Length-and-Copy/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Register-Trace Worksheet: Memory Addressing and Data Structures",
					preserveInstructions: true,
					content: [
						"Use the completed String Length and Copy Routines attempt. Break at `asm_strlcpy_simple` with capacity 6 as shown in the project. Save the source and destination bases. Predict the last character write, the terminator write and the returned source length.",
						"The project fixture writes `assem` followed by NUL, and returns 8. Record the source index and destination address at the final character write and the terminator write. Show where source reads continue after the destination stops accepting characters.",
						registerTraceRecord
					].join("\n\n"),
					projectLink:
						"https://github.com/instruction-material/Assembly/blob/3d66cd9cd20139f8176098475193b791edd2bcd8/ASM3-String-Length-and-Copy/README.md"
				},
				{
					title: "Pointer Table Lookup and Record Fields",
					id: "assembly-unit-7-memory-addressing-and-data-structures-supplemental-addressing-mode-transfer-practice",
					learningPath: "choice",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyPointerTableReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/5c2f24f268db0634d11c587328a0ceb3d0aadeb0/ASM-15-unit-7-memory-addressing-and-data-structures-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/5c2f24f268db0634d11c587328a0ceb3d0aadeb0/ASM-15-unit-7-memory-addressing-and-data-structures-supplemental-2/solution"
				},
				{
					title: "Bounded Overlap Copy Direction",
					id: "assembly-unit-7-memory-addressing-and-data-structures-supplemental-addressing-mode-extension-practice",
					learningPath: "challenge",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyOverlapCopyReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/5c2f24f268db0634d11c587328a0ceb3d0aadeb0/ASM-16-unit-7-memory-addressing-and-data-structures-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/5c2f24f268db0634d11c587328a0ceb3d0aadeb0/ASM-16-unit-7-memory-addressing-and-data-structures-supplemental-3/solution"
				}
			]
		},
		{
			title: "Unit 8: System Calls and Runtime Interaction",
			curriculum: [
				{
					title: "Core Project: Linux Syscalls and Partial Writes",
					id: "assembly-unit-8-system-calls-and-runtime-interaction-curriculum-system-calls-and-runtime-interaction-core-concepts",
					aliases: [
						"assembly-unit-8-system-calls-and-runtime-interaction-curriculum-minimal-linux-syscall-examples",
						"assembly-unit-8-system-calls-and-runtime-interaction-curriculum-libc-versus-direct-syscalls",
						"assembly-unit-8-system-calls-and-runtime-interaction-curriculum-argc-argv-and-process-startup-state"
					],
					preserveInstructions: true,
					ideImport: true,
					content: assemblySyscallWriteReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/adb2b8410a45cd7be151b186d107b6170510711f/ASM-17-unit-8-system-calls-and-runtime-interaction-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/adb2b8410a45cd7be151b186d107b6170510711f/ASM-17-unit-8-system-calls-and-runtime-interaction-supplemental-2/solution"
				},
				{
					title: "Project: Tiny Command-Line Parser",
					id: "assembly-unit-8-system-calls-and-runtime-interaction-curriculum-project-tiny-command-line-parser",
					ideImport: true,
					content: assemblyParserProjectReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/b87661c22a4bc08245cac18a0d6b8d672723eec8/ASM5-Tiny-Command-Line-Parser/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/b87661c22a4bc08245cac18a0d6b8d672723eec8/ASM5-Tiny-Command-Line-Parser/solution"
				},
				{
					title: "Project: File Creation Across Two ABIs",
					id: "assembly-unit-8-system-calls-and-runtime-interaction-supplemental-system-call-extension-practice",
					preserveInstructions: true,
					ideImport: true,
					content: assemblySyscallOpenatReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/adb2b8410a45cd7be151b186d107b6170510711f/ASM-18-unit-8-system-calls-and-runtime-interaction-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/adb2b8410a45cd7be151b186d107b6170510711f/ASM-18-unit-8-system-calls-and-runtime-interaction-supplemental-3/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Register-Trace Worksheet: System Calls and Runtime Interaction",
					preserveInstructions: true,
					content: [
						"Use the Tiny Command-Line Parser attempt for this worksheet. Trace `+00042` and `42x` in `asm_parse_i64`. At entry, identify the text pointer in RDI and the output pointer in RSI. Follow the character index and magnitude through the digit loop.",
						"Before each return, record the success flag in EAX and whether the output slot changed. The first input stores 42 and returns 1. The trailing `x` makes the second input return 0 and preserve the caller’s earlier output. Identify the instruction where the two paths diverge. For each selected step, record the instruction address, the value before the instruction, and the value after the instruction. Mark whether a branch, call, or return changed control flow."
					].join("\n\n"),
					projectLink:
						"https://github.com/instruction-material/Assembly/blob/b87661c22a4bc08245cac18a0d6b8d672723eec8/ASM5-Tiny-Command-Line-Parser/README.md"
				},
				{
					title: "Write Boundary Worksheet",
					id: "assembly-unit-8-system-calls-and-runtime-interaction-supplemental-system-call-transfer-practice",
					preserveInstructions: true,
					learningPath: "core",
					ideImport: true,
					content: assemblySyscallWriteTraceReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/adb2b8410a45cd7be151b186d107b6170510711f/ASM-17-unit-8-system-calls-and-runtime-interaction-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/adb2b8410a45cd7be151b186d107b6170510711f/ASM-17-unit-8-system-calls-and-runtime-interaction-supplemental-2/solution"
				}
			]
		},
		{
			title: "Unit 9: Reading Compiler Output",
			curriculum: [
				{
					title: "Compile C to Assembly on Purpose",
					preserveInstructions: true,
					content: [
						"In the Linux x86-64 lab, save `unsigned bump(unsigned x) { return x + 1u; }` as `bump.c`. Run `cc -S -O0 -masm=intel bump.c -o bump-O0.s`. `-S` stops at the assembly listing. An executable still needs assembly and linking, plus an entry point such as a test driver.",
						"Find `bump` and mark where the input reaches the calculation and where the result is placed before `ret`. Run the same command with `-O2` and a different output filename. Record the compiler version and options with each listing."
					].join("\n\n")
				},
				{
					title: "Map Source Lines to Instructions",
					preserveInstructions: true,
					content: [
						"In a Linux build with debug information (`-g`), stop inside a function and use GDB’s `disassemble /s` to view instructions alongside source. Read the address ranges around a decision and identify the instruction that produces its condition and the instruction that consumes it.",
						"One source line can produce several instructions or no instructions of its own. Start with an input on either side of a condition. Trace both paths to their returned values even if the debugger shows the same source line for more than one step."
					].join("\n\n")
				},
				{
					title: "Optimization Changes the Shape, Not the Goal",
					preserveInstructions: true,
					content: [
						"`-O0` usually keeps a closer correspondence with source operations. An optimized build may keep a local in a register, combine operations, or remove a branch. Both builds preserve the same observable behavior for operations defined by C.",
						"For the unsigned `bump` example, input `0xffffffffu` produces zero on the course target because unsigned addition wraps. Compare the returned value across builds. The listing can explain the implementation, while the test establishes the result for that input."
					].join("\n\n")
				},
				{
					title: "C-to-Assembly Compare: Loop at O0 and O2",
					preserveInstructions: true,
					content: [
						"Save `unsigned sum3(const unsigned *p) { unsigned sum = 0; for (unsigned i = 0; i < 3; ++i) sum += p[i]; return sum; }` as `sum3.c`. The caller provides three readable values. Compile it with the preceding `-S -masm=intel` commands at `-O0` and `-O2`, using separate output files.",
						"For `[2, 4, 8]`, predict loads from offsets 0, 4, and 8 and a result of 14. Trace the counter in the first listing when it appears, then locate the three loads in the second. The compiler may unroll or combine them. Check the result before comparing the generated code."
					].join("\n\n")
				},
				{
					title: "Unit 9: Reading Compiler Output: Core Project",
					id: "assembly-unit-9-reading-compiler-output-curriculum-core-project-reading-compiler-output",
					ideImport: true,
					content: assemblyCompilerProjectReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/4fabbbe92deb893d14e2572121fc2393ae426c7b/ASM-08-unit-9-reading-compiler-output/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/4fabbbe92deb893d14e2572121fc2393ae426c7b/ASM-08-unit-9-reading-compiler-output/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Register-Trace Worksheet: Reading Compiler Output",
					content: [
						"Optional follow-up after the required `analysis.md` comparison. Rebuild the same C source using the second compiler in the linked guide. Keep the optimization level and inputs fixed. On the second `compiled_score` call, predict the result for value -9, factor 3 and bias 1. At the actual entry record RDI, RSI and RDX. Find the multiply and addition in the linked disassembly and check that RAX returns -26.",
						"Compare that trace with the original compiler at the same optimization level. Record one difference in instruction selection, argument movement or stack use, or record a matching sequence if the compilers generate one. Include both compiler versions and the addresses from each build.",
						registerTraceRecord
					].join("\n\n"),
					projectLink:
						"https://github.com/instruction-material/Assembly/blob/4fabbbe92deb893d14e2572121fc2393ae426c7b/ASM-08-unit-9-reading-compiler-output/README.md"
				},
				{
					title: "Byte Promotions and Signed Comparisons",
					id: "assembly-unit-9-reading-compiler-output-supplemental-compiler-output-transfer-practice",
					learningPath: "choice",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyBytePromotionsReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/cbdb27f1afacd70246d62a4177e932391d6b3362/ASM-19-unit-9-reading-compiler-output-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/cbdb27f1afacd70246d62a4177e932391d6b3362/ASM-19-unit-9-reading-compiler-output-supplemental-2/solution"
				},
				{
					title: "Pointer Aliasing and Reload Decisions",
					id: "assembly-unit-9-reading-compiler-output-supplemental-compiler-output-extension-practice",
					learningPath: "challenge",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyPointerAliasingReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/cbdb27f1afacd70246d62a4177e932391d6b3362/ASM-20-unit-9-reading-compiler-output-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/cbdb27f1afacd70246d62a4177e932391d6b3362/ASM-20-unit-9-reading-compiler-output-supplemental-3/solution"
				}
			]
		},
		{
			title: "Unit 10: Debugging at Instruction Level",
			curriculum: [
				{
					title: "Step Instructions, Not Just Source Lines",
					preserveInstructions: true,
					content: [
						"In GDB, `x/i $pc` shows the next instruction and `stepi` executes one machine instruction. At a `cmp`, first predict the flags, run `stepi`, then record the flags at the following instruction. Step the conditional jump and compare the next program counter with the predicted target or fall-through address.",
						"Repeat for an equal and a non-equal input. A debugger stop before a branch still has the pending branch at the program counter."
					].join("\n\n")
				},
				{
					title: "Watching Registers and Memory Together",
					preserveInstructions: true,
					content: [
						"At entry to the Unit 4 array search with input `[4, -2, 7]`, use `info registers rdi rsi edx` to read the pointer, count, and 32-bit threshold. To inspect the first three signed four-byte elements, use `x/3wd $rdi` only after confirming the count is at least three and the input storage is valid.",
						"Compare the address expression at the current load with the next element you expect. `info registers` shows the pointer value; the `x` command shows bytes interpreted at that address."
					].join("\n\n")
				},
				{
					title: "Breakpoints on Functions and Addresses",
					preserveInstructions: true,
					content: [
						"A breakpoint named `break asm_find_first_ge` targets the function by symbol and may stop after its prologue. Use `break *asm_find_first_ge` to stop at its first instruction and inspect the incoming registers.",
						"Once the process has started, use `disassemble asm_find_first_ge` to find the address displayed beside a particular branch, then set `break *ADDRESS` with that address. Obtain it from the current run since layout can change between launches."
					].join("\n\n")
				},
				{
					title: "Instruction-Level Debug Pass on an Existing Lab",
					preserveInstructions: true,
					content: [
						"Reopen the completed Unit 4 lab and use a case with `[4, -2, 7]` and threshold 5. At the search entry, record base address, count, and threshold. Predict the first comparison that succeeds before stepping.",
						"Capture the two fall-through decisions, the successful comparison, and the return index 2. Repeat with threshold 8 and explain how the loop exits with −1 before a fourth load. Use the instruction trace to explain both results.\n\n**Completion evidence:** Pair each instruction address with the comparison input, the branch result, and the updated index. Save one corrected prediction and explain what the bounds check proves before the load."
					].join("\n\n")
				},
				{
					title: "Unit 10: Debugging at Instruction Level: Core Project",
					id: "assembly-unit-10-debugging-at-instruction-level-curriculum-core-project-debugging-at-instruction-level",
					ideImport: true,
					content: assemblyDebugProjectReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/337648e72f375e30b235936f8deb5cd9ac64cfde/ASM-09-unit-10-debugging-at-instruction-level/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/337648e72f375e30b235936f8deb5cd9ac64cfde/ASM-09-unit-10-debugging-at-instruction-level/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Register-Trace Worksheet: Debugging at Instruction Level",
					content: [
						"Optional transfer after the required fault-and-repair record. Keep the repaired search and its unchanged contracts. In a separate copy of the demo, use the all-negative case `{-1, -2, -3}` from the fixed tests and set the demo's expected index to -1. Before running, predict how many elements the repaired function examines.",
						"In linked disassembly, trace the last negative value and the exit after index 3 reaches count 3. Record the address of the exit decision, the index and count before it, the next instruction, and RAX at return. Compare with the required successful search: here the return is -1 and no successful-match path is taken.",
						registerTraceRecord
					].join("\n\n"),
					projectLink:
						"https://github.com/instruction-material/Assembly/blob/337648e72f375e30b235936f8deb5cd9ac64cfde/ASM-09-unit-10-debugging-at-instruction-level/README.md"
				},
				{
					title: "Conditional Breakpoints and Reachable Decisions",
					id: "assembly-unit-10-debugging-at-instruction-level-supplemental-instruction-debugging-transfer-practice",
					learningPath: "choice",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyConditionalBreakpointReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/337648e72f375e30b235936f8deb5cd9ac64cfde/ASM-09-unit-10-debugging-at-instruction-level/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/337648e72f375e30b235936f8deb5cd9ac64cfde/ASM-09-unit-10-debugging-at-instruction-level/solution"
				},
				{
					title: "Caller State Across Two Return Paths",
					id: "assembly-unit-10-debugging-at-instruction-level-supplemental-instruction-debugging-extension-practice",
					learningPath: "challenge",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyCallerReturnReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/337648e72f375e30b235936f8deb5cd9ac64cfde/ASM-09-unit-10-debugging-at-instruction-level/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/337648e72f375e30b235936f8deb5cd9ac64cfde/ASM-09-unit-10-debugging-at-instruction-level/solution"
				}
			]
		},
		{
			title: "Unit 11: Performance and Code Shape",
			curriculum: [
				{
					title: "Branch Cost and Predictability",
					preserveInstructions: true,
					content: [
						"A processor can predict the direction of a branch. A wrong prediction may delay useful work even if the program still executes the same number of branch instructions. As a controlled comparison, use the same signed values in grouped and shuffled order and count the outcomes of the same branch.",
						"Check that the two orders keep the same number of each outcome. Measure several runs with the same binary and harness. Outcome counts describe the branch input, while elapsed time or supported hardware counters describe the observed performance."
					].join("\n\n")
				},
				{
					title: "Memory Locality and Access Patterns",
					preserveInstructions: true,
					content: [
						"Compare visiting `values[0]`, `values[1]`, and `values[2]` with visiting the same elements through `values[order[i]]`. In the indexed version each iteration reads an index before it can compute the value address. With a larger shuffled order, consecutive iterations may visit widely separated parts of the array.",
						"Use each index exactly once and check the same unsigned sum for both traversals. Keep data size and binary fixed while varying the order. Record which load belongs to the index array and which belongs to the data array."
					].join("\n\n")
				},
				{
					title: "Instruction Count versus Real Performance",
					preserveInstructions: true,
					content: [
						"Count instructions on the executed path, then consider the work those instructions perform. A load that waits for memory, a load that depends on a previous index, and arithmetic on values already in registers have different costs.",
						"Time repeated measurements with matching inputs and build options. Record run variation and a checksum so each variant’s result is checked. If the differences are smaller than ordinary run variation, report that the measurement does not distinguish them."
					].join("\n\n")
				},
				{
					title: "C-to-Assembly Compare: Loop Shape versus Loop Cost",
					preserveInstructions: true,
					content: [
						"Compare the sequential and indexed routines in the core project. For each loop, mark the loop-control instructions, the data load, and any extra index load. Write the effective address computed by the first two iterations for each routine.",
						"Compare the output totals before using any timing data. Then compare grouped and shuffled indices in the same indexed routine. The instructions can stay the same while the order of effective addresses changes."
					].join("\n\n")
				},
				{
					title: "Unit 11: Performance and Code Shape: Core Project",
					id: "assembly-unit-11-performance-and-code-shape-curriculum-core-project-performance-and-code-shape",
					ideImport: true,
					content: assemblyPerformanceProjectReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/dfe6d181f0e6e793aebf78270f7c391e3a0225aa/ASM-10-unit-11-performance-and-code-shape/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/dfe6d181f0e6e793aebf78270f7c391e3a0225aa/ASM-10-unit-11-performance-and-code-shape/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Register-Trace Worksheet: Performance and Code Shape",
					content: [
						"Optional transfer after the required benchmark. Use the existing repeated-index case with values `[-3, 0, 5]` and indices `[2, 2, 2]`. Predict the two sums, then run `printf '3 -3 0 5 2 2 2 5 15\n' | ./build-starter-debug/performance_contracts --oracle` from the project folder used in the linked guide. The branch and conditional-move routines sum the three sequential values to 5. Indexed traversal visits the final value three times and returns 15.",
						"In the indexed disassembly, record the index loaded in each iteration and the resulting data address. Explain why the same effective address appears three times. Keep this correctness trace separate from the timed permutation runs, which visit every element once.",
						registerTraceRecord
					].join("\n\n"),
					projectLink:
						"https://github.com/instruction-material/Assembly/blob/dfe6d181f0e6e793aebf78270f7c391e3a0225aa/ASM-10-unit-11-performance-and-code-shape/README.md"
				},
				{
					title: "Counted Branch Outcomes and Equal Results",
					id: "assembly-unit-11-performance-and-code-shape-supplemental-code-shape-transfer-practice",
					learningPath: "choice",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyBranchCountReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/dfe6d181f0e6e793aebf78270f7c391e3a0225aa/ASM-10-unit-11-performance-and-code-shape/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/dfe6d181f0e6e793aebf78270f7c391e3a0225aa/ASM-10-unit-11-performance-and-code-shape/solution"
				},
				{
					title: "Repeat Scaling and Benchmark Harness Cost",
					id: "assembly-unit-11-performance-and-code-shape-supplemental-code-shape-extension-practice",
					learningPath: "challenge",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyRepeatScalingReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/dfe6d181f0e6e793aebf78270f7c391e3a0225aa/ASM-10-unit-11-performance-and-code-shape/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/dfe6d181f0e6e793aebf78270f7c391e3a0225aa/ASM-10-unit-11-performance-and-code-shape/solution"
				}
			]
		},
		{
			title: "Unit 12: Security and Reliability Visibility",
			curriculum: [
				{
					title: "Stack Canaries, PIE, and Binary Hardening Signals",
					preserveInstructions: true,
					content: [
						"A compiler-instrumented stack guard saves a value on entry and checks it on return. In the course-owned hardening lab, compare the same function before and after enabling the guard. Mark the added save, comparison, and failure branch in the linked disassembly while using the ordinary passing fixture.",
						"Use `readelf -h` on the baseline and guarded PIE executables. Record the ELF type and the known build options together. Position-independent linking supports relocation. An ELF type on its own cannot show whether the operating system randomized any particular run."
					].join("\n\n")
				},
				{
					title: "How Assembly Explains Low-Level Bugs",
					preserveInstructions: true,
					content: [
						"In an array routine, the guard and the load answer separate questions. For two four-byte elements at base address B, legal element starts are B and B + 4. At index two the guard must exit before the load at B + 8. Compare the branch and the effective address on the last valid iteration and the first rejected one.",
						"Record the input count, the index at the branch, and whether the next instruction reads memory. A failing result tells you what the caller observed. The trace can show which comparison or address calculation caused it."
					].join("\n\n")
				},
				{
					title: "Reverse Engineering as a Reliability and Security Skill",
					preserveInstructions: true,
					content: [
						"Use a course-owned toy binary with a known signature and deterministic fixtures. Find its function entry and return, map the inputs to argument registers, then trace the instructions that set each result or decision. Record arithmetic width and whether each comparison is signed.",
						"For `mystery_score`, trace a small even input and a small odd input separately, then locate the final threshold comparison. Write C or pseudocode for the observed behavior and compare it with the toy routine’s output at the threshold and on both sides."
					].join("\n\n")
				},
				{
					title: "Project: Reverse-Engineer a Toy Program Back into Pseudocode",
					id: "assembly-unit-12-security-and-reliability-visibility-curriculum-project-reverse-engineer-a-toy-program-back-into-pseudocode",
					ideImport: true,
					content: assemblyReverseProjectReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/8856f11c649863d5eee9914658c11cfb801ead4b/ASM6-Reverse-Engineering-Toy-Program/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/8856f11c649863d5eee9914658c11cfb801ead4b/ASM6-Reverse-Engineering-Toy-Program/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Register-Trace Worksheet: Security and Reliability Visibility",
					preserveInstructions: true,
					content: [
						"Use the course-owned toy program in Reverse-Engineer a Toy Program Back into Pseudocode. At the first `mystery_score` readiness call, predict what happens to input −9 at the sign decision. Record the argument register, the instruction that changes the working value to 9 and the branch used for the odd case. Confirm the returned value 23.",
						"Use the instruction addresses and the before/after values to explain the path in pseudocode. Check the prediction on a second project fixture, and label any inference that the recorded trace alone leaves uncertain.",
						registerTraceRecord
					].join("\n\n"),
					projectLink:
						"https://github.com/instruction-material/Assembly/blob/8856f11c649863d5eee9914658c11cfb801ead4b/ASM6-Reverse-Engineering-Toy-Program/README.md"
				},
				{
					title: "Binary Hardening Evidence Lab",
					id: "assembly-unit-12-security-and-reliability-visibility-supplemental-reliability-visibility-transfer-practice",
					ideImport: true,
					content: assemblyHardeningProjectReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/fd561a16c6855b7816850eaf3aa6206b6fa895da/ASM-25-unit-12-security-and-reliability-visibility-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/fd561a16c6855b7816850eaf3aa6206b6fa895da/ASM-25-unit-12-security-and-reliability-visibility-supplemental-2/solution"
				},
				{
					title: "Runtime Hardening Trace Companion",
					id: "assembly-unit-12-security-and-reliability-visibility-supplemental-reliability-visibility-extension-practice",
					ideImport: true,
					content: assemblyHardeningTraceReading,
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/fd561a16c6855b7816850eaf3aa6206b6fa895da/ASM-26-unit-12-security-and-reliability-visibility-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/fd561a16c6855b7816850eaf3aa6206b6fa895da/ASM-26-unit-12-security-and-reliability-visibility-supplemental-3/solution"
				}
			]
		},
		{
			title: "ASM13 Expansion Ideas and Next Steps",
			curriculum: [
				{
					title: "ARM64 Comparison Module",
					preserveInstructions: true,
					content:
						"Use Next Steps Transfer Practice to generate x86-64 and ARM64 listings from the same freestanding C function. Map the two input registers, the XOR and addition, and the result register on each target. The exercise runs the x86-64 implementation and reads the ARM64 listing."
				},
				{
					title: "SIMD and Wider Data Paths",
					preserveInstructions: true,
					content:
						"Use Next Steps Extension Practice to add four 32-bit lanes with SSE2. Predict individual lane results, including a wrap to zero, and verify that the store changes only the four requested values. The exercise follows scalar arithmetic and the memory layout units."
				},
				{
					title: "Reverse-Engineering Elective",
					preserveInstructions: true,
					content:
						"Choose Reverse Trace Studio to reconstruct the supplied toy classifier and verify its C model. The transfer exercise follows a small mode dispatch, and the extension traces a bounded loop. Choose the task that matches the control flow you want to practice."
				},
				{
					title: "Linker, Relocation, and Symbol Deep Dives",
					preserveInstructions: true,
					content:
						"Use the archive’s relocation project to follow a named C helper from an unresolved symbol in an Assembly object to a resolved call in the linked executable. The accompanying trace worksheet records the caller and callee state for the same saved attempt."
				},
				{
					title: "ASM13 Expansion Ideas and Next Steps: Core Project",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyArchiveRelocationReading.trim(),
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/3421f982e690a3baaea9cf597d847ef8326c5f72/ASM-11-asm13-expansion-ideas-and-next-steps/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/3421f982e690a3baaea9cf597d847ef8326c5f72/ASM-11-asm13-expansion-ideas-and-next-steps/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Register-Trace Worksheet: Expansion Ideas and Next Steps",
					id: "assembly-optional-assembly-pathways-and-studio-archive-supplemental-register-trace-worksheet-expansion-ideas-and-next-steps",
					ideImport: true,
					preserveInstructions: true,
					content:
						"Use the completed relocation project in this archive. Record the helper symbol in the assembly object, its relocation entry and the resolved call in the linked executable. Trace the incoming EDI, the stack remainder immediately before the call, the helper's EAX and the final returned value for input 4. Explain which evidence came from the object file and which required a linked program. Continue the same saved relocation attempt. For each selected step, record the instruction address, the value before the instruction, and the value after the instruction. Note whether a branch, call, or return moved execution to a different address.",
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/3421f982e690a3baaea9cf597d847ef8326c5f72/ASM-11-asm13-expansion-ideas-and-next-steps/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/3421f982e690a3baaea9cf597d847ef8326c5f72/ASM-11-asm13-expansion-ideas-and-next-steps/solution"
				},
				{
					title: "Next Steps Transfer Practice",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyArchiveComparisonReading.trim(),
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/3421f982e690a3baaea9cf597d847ef8326c5f72/ASM-27-asm13-expansion-ideas-and-next-steps-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/3421f982e690a3baaea9cf597d847ef8326c5f72/ASM-27-asm13-expansion-ideas-and-next-steps-supplemental-2/solution"
				},
				{
					title: "Next Steps Extension Practice",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyArchivePackedReading.trim(),
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/3421f982e690a3baaea9cf597d847ef8326c5f72/ASM-28-asm13-expansion-ideas-and-next-steps-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/3421f982e690a3baaea9cf597d847ef8326c5f72/ASM-28-asm13-expansion-ideas-and-next-steps-supplemental-3/solution"
				}
			]
		},
		{
			title: "Assembly Lab 15: Stack Trace Studio",
			curriculum: [
				{
					title: "Stack Trace Studio: Core Concepts",
					preserveInstructions: true,
					contentKind: "reading",
					content:
						"Use distances from the parent’s entry stack pointer to compare frames across debugger runs. Track both the stack depth and the alignment remainder. A call adds one eight-byte return address before the child begins."
				},
				{
					title: "Stack Trace Studio: Guided Example",
					preserveInstructions: true,
					contentKind: "reading",
					content:
						"Start with entry RSP at 0x1008. Saving RBP subtracts 8 bytes, and reserving 16 local bytes puts RSP at 0x0ff0. That is 24 bytes below entry and aligned to 16. The nested call pushes another 8 bytes, so the child enters at 0x0fe8, 32 bytes below entry with remainder 8. Follow the return and frame restoration back to 0x1008."
				},
				{
					title: "Stack Trace Studio: Core Project",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyStudioStackReading.trim(),
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/49e3c8b868481a8ac18181d62120a119934950d5/ASM-01-assembly-lab-15/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/49e3c8b868481a8ac18181d62120a119934950d5/ASM-01-assembly-lab-15/solution"
				},
				{
					title: "Stack Trace Studio: Review",
					preserveInstructions: true,
					contentKind: "reading",
					content:
						"Compare the recorded parent entry and restored stack remainder. Explain where the original output pointer is stored and why it has to be recovered after the child overwrites RDI."
				}
			],
			supplementalProjects: [
				{
					title: "Stack Trace Studio: Extension Challenge",
					id: "assembly-optional-assembly-pathways-and-studio-archive-supplemental-extension-challenge-stack-trace-studio",
					ideImport: true,
					preserveInstructions: true,
					contentKind: "assignment",
					content:
						"Continue the same saved stack project. In `routine.S`, change the parent’s local reservation from 16 to 32 bytes. Keep the `[rbp-8]` slot, child routine, and frame restoration as they are. Predict the two new downward distances before opening `main.c`. In the `expected` array, update the second and fourth values to 40 and 48. The other four values stay the same.\n\n**Completion evidence:** Compare the two runs in a table of caller baseline, stack pointer before the nested call, child entry and restored caller state. Express each address as a distance from that run’s baseline, since absolute addresses can differ. Verify that the distance across the call accounts for its pushed return address.",
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/49e3c8b868481a8ac18181d62120a119934950d5/ASM-01-assembly-lab-15/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/49e3c8b868481a8ac18181d62120a119934950d5/ASM-01-assembly-lab-15/solution"
				},
				{
					title: "Stack Trace Transfer Practice",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyPracticeStackLocals.trim(),
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/038a1a5fb69178938368c3e57cbf3bde704b275d/ASM-29-applied-studio-15-assembly-lab-15-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/038a1a5fb69178938368c3e57cbf3bde704b275d/ASM-29-applied-studio-15-assembly-lab-15-supplemental-2/solution"
				},
				{
					title: "Stack Trace Extension Practice",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyPracticeRecursiveSum.trim(),
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/038a1a5fb69178938368c3e57cbf3bde704b275d/ASM-30-applied-studio-15-assembly-lab-15-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/038a1a5fb69178938368c3e57cbf3bde704b275d/ASM-30-applied-studio-15-assembly-lab-15-supplemental-3/solution"
				}
			]
		},
		{
			title: "Assembly Lab 16: ABI Integration Studio",
			curriculum: [
				{
					title: "ABI Integration Studio: Core Concepts",
					preserveInstructions: true,
					contentKind: "reading",
					content:
						"A function can return multiple values through a pointer supplied by its caller. Use the C declaration and confirmed layout to decide which argument register holds the pointer and which store width each field needs."
				},
				{
					title: "ABI Integration Studio: Guided Example",
					preserveInstructions: true,
					contentKind: "reading",
					content:
						"When left is −10 and right is 7, widening produces two signed 64-bit values. Write −3 at offset 0 and −17 at offset 8. Trace the register used for the pointer separately from the two temporary values."
				},
				{
					title: "ABI Integration Studio: Core Project",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyStudioAbiReading.trim(),
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/49e3c8b868481a8ac18181d62120a119934950d5/ASM-02-assembly-lab-16/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/49e3c8b868481a8ac18181d62120a119934950d5/ASM-02-assembly-lab-16/solution"
				},
				{
					title: "ABI Integration Studio: Review",
					preserveInstructions: true,
					contentKind: "reading",
					content:
						"Compare the C model and the Assembly stores at offsets 0 and 8. Explain why subtracting two signed 32-bit extremes requires a 64-bit result and why the pointer must remain full-width."
				}
			],
			supplementalProjects: [
				{
					title: "ABI Integration Studio: Extension Challenge",
					id: "assembly-optional-assembly-pathways-and-studio-archive-supplemental-extension-challenge-abi-integration-studio",
					ideImport: true,
					preserveInstructions: true,
					contentKind: "assignment",
					content:
						"Continue the same saved result-structure project. Add `(-8, -4)` and `(5, 5)` to the C driver's input table. Predict `sum` and `difference` before running. The expected field pairs are `(-12, -4)` and `(10, 0)`.\n\n**Completion evidence:** Record the predicted and observed values at offsets 0 and 8. Trace the existing mixed-sign input `(-10, 7)` and check for `(-3, -17)`. If the two values are exchanged, inspect the store offsets. If a negative input becomes a large positive value before the arithmetic, inspect how it was widened. Check each result against the C model.",
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/49e3c8b868481a8ac18181d62120a119934950d5/ASM-02-assembly-lab-16/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/49e3c8b868481a8ac18181d62120a119934950d5/ASM-02-assembly-lab-16/solution"
				},
				{
					title: "ABI Integration Transfer Practice",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyPracticeMixedWidth.trim(),
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/038a1a5fb69178938368c3e57cbf3bde704b275d/ASM-31-applied-studio-16-assembly-lab-16-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/038a1a5fb69178938368c3e57cbf3bde704b275d/ASM-31-applied-studio-16-assembly-lab-16-supplemental-2/solution"
				},
				{
					title: "ABI Integration Extension Practice",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyPracticeCallback.trim(),
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/038a1a5fb69178938368c3e57cbf3bde704b275d/ASM-32-applied-studio-16-assembly-lab-16-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/038a1a5fb69178938368c3e57cbf3bde704b275d/ASM-32-applied-studio-16-assembly-lab-16-supplemental-3/solution"
				}
			]
		},
		{
			title: "Assembly Lab 17: Reverse Trace Studio",
			curriculum: [
				{
					title: "Reverse Trace Studio: Core Concepts",
					preserveInstructions: true,
					contentKind: "reading",
					content:
						"Treat the supplied toy classifier as a small decision table. Record which input register feeds each condition and which result can reach the return. Signed and unsigned comparisons can make different decisions on the same bits."
				},
				{
					title: "Reverse Trace Studio: Guided Example",
					preserveInstructions: true,
					contentKind: "reading",
					content:
						"Trace one input with the low flag bit clear. Start at the entry instruction, identify the first condition, and record the result at the shared return. Repeat with the low flag bit set while keeping the count the same."
				},
				{
					title: "Reverse Trace Studio: Core Project",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyStudioReverseReading.trim(),
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/49e3c8b868481a8ac18181d62120a119934950d5/ASM-03-assembly-lab-17/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/49e3c8b868481a8ac18181d62120a119934950d5/ASM-03-assembly-lab-17/solution"
				},
				{
					title: "Reverse Trace Studio: Review",
					preserveInstructions: true,
					contentKind: "reading",
					content:
						"Check the reconstructed C decision table against the original toy routine and compare cases immediately below and at each boundary. Explain the category returned for the largest unsigned count."
				}
			],
			supplementalProjects: [
				{
					title: "Reverse Trace Studio: Extension Challenge",
					id: "assembly-optional-assembly-pathways-and-studio-archive-supplemental-extension-challenge-reverse-trace-studio",
					ideImport: true,
					preserveInstructions: true,
					contentKind: "assignment",
					content:
						"Continue the same saved toy classifier project. Add two flag values with the same low bit and different higher bits. Predict which categories can change and justify the result using the actual flag test.\n\n**Completion evidence:** Pair the same numeric input with both flags. Record the tested mask, the branch destination and the returned category for each. Then change only the low bit at an input that reaches the flag check, and compare with the corresponding C model result.",
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/49e3c8b868481a8ac18181d62120a119934950d5/ASM-03-assembly-lab-17/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/49e3c8b868481a8ac18181d62120a119934950d5/ASM-03-assembly-lab-17/solution"
				},
				{
					title: "Reverse Trace Transfer Practice",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyPracticeModeDispatch.trim(),
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/038a1a5fb69178938368c3e57cbf3bde704b275d/ASM-33-applied-studio-17-assembly-lab-17-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/038a1a5fb69178938368c3e57cbf3bde704b275d/ASM-33-applied-studio-17-assembly-lab-17-supplemental-2/solution"
				},
				{
					title: "Reverse Trace Extension Practice",
					preserveInstructions: true,
					ideImport: true,
					content: assemblyPracticeDigitScore.trim(),
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/038a1a5fb69178938368c3e57cbf3bde704b275d/ASM-34-applied-studio-17-assembly-lab-17-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/038a1a5fb69178938368c3e57cbf3bde704b275d/ASM-34-applied-studio-17-assembly-lab-17-supplemental-3/solution"
				}
			]
		}
	]
};

interface AssemblyModuleFlow {
	estimatedTime: string;
	flowNote: string;
	keyBlocks: string[];
}

const ASSEMBLY_PRIMARY_MODULE_COUNT = 13;

const ASSEMBLY_MODULE_FLOW: Record<string, AssemblyModuleFlow> = {
	"ASM0 Setup and Tooling": {
		estimatedTime: "2–3 sessions · 45–60 minutes each",
		keyBlocks: [
			"x86-64 Linux",
			"System V AMD64",
			"Intel-syntax .S",
			"build / disassemble",
			"debug trace"
		],
		flowNote:
			"Confirm the exact target, ABI, source syntax, and tool versions before reading or writing instructions. Build one mixed C/assembly fixture, disassemble it in Intel syntax, run its deterministic check, and capture one instruction-step trace that connects source, registers, flags, memory, and control flow."
	},
	"Unit 1: Machine Model and Toolchain": {
		estimatedTime: "3 sessions · 45–60 minutes each",
		keyBlocks: [
			"source / object / executable",
			"symbol",
			"relocation",
			"disassembly",
			"O0 / O2 comparison"
		],
		flowNote:
			"Follow one tiny function from C and `.S` source through object files, symbols, relocation, linking, and disassembly. Compare `-O0` and `-O2` only with the exact commands recorded and distinguish source structure from behavior preserved by the compiler."
	},
	"Unit 2: Registers and Data Movement": {
		estimatedTime: "3 sessions · 45–60 minutes each",
		keyBlocks: [
			"register width",
			"partial-register write",
			"sign / zero extension",
			"operand source",
			"trace table"
		],
		flowNote:
			"Trace every move with a before/after value and width. Include the x86-64 rule that a 32-bit general-purpose destination clears the upper 32 bits while 8- and 16-bit writes preserve unaffected bits, then test signed and unsigned extension at boundary values."
	},
	"Unit 3: Arithmetic and Logic": {
		estimatedTime: "3–4 sessions · 45–60 minutes each",
		keyBlocks: [
			"implicit operands",
			"flags",
			"signed / unsigned",
			"idiv precondition",
			"fault case"
		],
		flowNote:
			"Record explicit and implicit operands, result registers, and relevant flags for every arithmetic step. Test zero, sign, carry, and overflow boundaries, prepare the dividend correctly for `idiv`, and handle divisor zero and the signed minimum divided by `-1` fault case deliberately."
	},
	"Unit 4: Branching and Loops": {
		estimatedTime: "3 sessions · 45–60 minutes each",
		keyBlocks: [
			"flag producer",
			"signed branch",
			"unsigned branch",
			"loop invariant",
			"bounded memory walk"
		],
		flowNote:
			"Link each conditional jump to the exact instruction that produced its flags and label whether the comparison is signed or unsigned. Verify empty, one-element, found, not-found, first, last, and bounded-end cases while preserving a written loop invariant."
	},
	"Unit 5: The Stack and Function Calls": {
		estimatedTime: "4 sessions · 45–60 minutes each",
		keyBlocks: [
			"call / ret",
			"return address",
			"stack frame",
			"16-byte alignment",
			"unwind trace"
		],
		flowNote:
			"Draw stack state before and after `call`, prologue, local allocation, nested call, epilogue, and `ret`. Preserve required 16-byte call-site alignment for the pinned ABI and prove balanced stack restoration across normal and early-return paths."
	},
	"Unit 6: Calling Conventions and ABI": {
		estimatedTime: "4 sessions · 45–60 minutes each",
		keyBlocks: [
			"argument register",
			"return register",
			"caller-saved",
			"callee-saved",
			"C interop"
		],
		flowNote:
			"Use the System V AMD64 register table as an executable contract. Call C from assembly and assembly from C, pass boundary values, preserve every callee-saved register touched, maintain stack alignment, and compare the observed call state with the ABI prediction."
	},
	"Unit 7: Memory Addressing and Data Structures": {
		estimatedTime: "4 sessions · 45–60 minutes each",
		keyBlocks: [
			"base + index * scale",
			"element width",
			"struct offset",
			"bounded string",
			"overlap policy"
		],
		flowNote:
			"Derive effective addresses from a labeled layout before executing them. Test empty and bounded arrays/strings, exact capacity, missing terminator, and source/destination overlap policy; every memory walk carries an explicit length or trusted bound."
	},
	"Unit 8: System Calls and Runtime Interaction": {
		estimatedTime: "4–6 sessions · 45–60 minutes each",
		keyBlocks: [
			"Linux syscall ABI",
			"libc boundary",
			"return / error value",
			"argc / argv",
			"unprivileged fixture"
		],
		flowNote:
			"Keep direct calls limited to documented, unprivileged Linux syscalls in the controlled lab and compare them with libc wrappers. Validate `argc` before reading `argv`, check every return value and partial result, and test missing argument, bad path, short write, and ordinary success."
	},
	"Unit 9: Reading Compiler Output": {
		estimatedTime: "3 sessions · 45–60 minutes each",
		keyBlocks: [
			"recorded compiler flags",
			"O0 / O2",
			"source mapping",
			"semantic equivalence",
			"bounded claim"
		],
		flowNote:
			"Compile the same small C fixtures with recorded compiler/version/flags and compare `-O0` with `-O2`. Identify preserved behavior, removed source artifacts, calling-convention obligations, and one limit on what can be inferred from a single compiler build."
	},
	"Unit 10: Debugging at Instruction Level": {
		estimatedTime: "3–4 sessions · 45–60 minutes each",
		keyBlocks: [
			"instruction breakpoint",
			"register watch",
			"memory watch",
			"fault reproduction",
			"evidence correction"
		],
		flowNote:
			"Reproduce one known bug in an existing lab, stop at the first incorrect machine-state transition, and save the register/memory evidence before changing code. Rerun the same trace after the correction and show which previously false invariant now holds."
	},
	"Unit 11: Performance and Code Shape": {
		estimatedTime: "3–4 sessions · 45–60 minutes each",
		keyBlocks: [
			"correctness gate",
			"fixed fixture",
			"repeated measurement",
			"memory locality",
			"bounded conclusion"
		],
		flowNote:
			"Prove identical behavior before comparing code shape or timings. Record build mode, fixture, machine context, repeated measurements, and relevant branch or memory-access evidence; instruction count alone cannot support a universal performance claim."
	},
	"Unit 12: Security and Reliability Visibility": {
		estimatedTime: "5–6 sessions · 45–60 minutes each",
		keyBlocks: [
			"known toy binary",
			"hardening signal",
			"control-flow trace",
			"pseudocode recovery",
			"defensive boundary"
		],
		flowNote:
			"Work only with course-owned toy binaries and use reverse engineering to explain behavior, hardening signals, and reliability failures. Recover pseudocode from a bounded routine, verify it against fixtures, identify one uncertainty, and avoid exploit development or third-party targets."
	}
};

function assemblySupplementalPath(title: string) {
	return /extension|challenge/i.test(title)
		? ("challenge" as const)
		: ("choice" as const);
}

function decorateAssemblyModule(
	module: RawCourse["modules"][number]
): RawCourse["modules"][number] {
	const flow = ASSEMBLY_MODULE_FLOW[module.title];
	const curriculum = module.curriculum.map((item, index) => ({
		...item,
		content:
			index === 0
				? `**Course flow:** ${flow.flowNote}\n\n${item.content}`
				: item.content,
		learningPath: "core" as const
	}));

	if (module.title === "ASM0 Setup and Tooling") {
		curriculum.push({
			title: "Setup and Trace Readiness Checklist",
			preserveAssignment: true,
			id: "assembly-asm0-setup-and-tooling-curriculum-asm0-project-0-target-and-trace-readiness",
			contentKind: "reading",
			preserveInstructions: true,
			content: [
				"Review these checks after Build and Trace a Linux x86-64 Function, using the same build and debugger record.",
				"**Completion evidence:**",
				"- Recorded x86-64 Linux target, System V AMD64 ABI, compiler/assembler/linker/debugger versions, and Intel-syntax disassembly command.",
				"- Clean mixed C/assembly configure/build/test run from a fresh checkout.",
				"- Object-file symbol or relocation evidence plus the linked function in `objdump -Mintel` or the closest supported equivalent.",
				"- One instruction-step table with address, instruction, register/flag or memory value before and after, and the evidence for the next control-flow step."
			].join("\n"),
			learningPath: "core"
		});
	}

	if (module.title === "Unit 12: Security and Reliability Visibility") {
		curriculum.push({
			title: "Toy Program Trace Review Checklist",
			id: "assembly-unit-12-security-and-reliability-visibility-curriculum-asm12-defensive-reverse-trace-completion-contract",
			contentKind: "reading",
			preserveInstructions: true,
			content: [
				"Review these checks after Reverse-Engineer a Toy Program Back into Pseudocode, using the same toy program and fixtures.",
				"**Completion evidence:**",
				"- Course-owned toy binary, recorded build or provenance, architecture/ABI confirmation, and deterministic input fixtures.",
				"- Function boundary, arguments, return value, stack/register obligations, control-flow graph or trace, and reconstructed pseudocode.",
				"- Cases for normal input, boundary input, rejected input, and one deliberately explained uncertainty or compiler-dependent observation.",
				"- Pseudocode output matches the toy binary on all fixtures; the work does not target third-party software, bypass controls, or develop an exploit."
			].join("\n"),
			learningPath: "core"
		});
	}

	return {
		...module,
		estimatedTime: flow.estimatedTime,
		keyBlocks: flow.keyBlocks,
		curriculum,
		supplementalProjects: module.supplementalProjects.map(item => ({
			...item,
			learningPath:
				item.learningPath ?? assemblySupplementalPath(item.title)
		}))
	};
}

function buildOptionalAssemblyArchive(
	modules: RawCourse["modules"]
): RawCourse["modules"][number] {
	return {
		kind: "appendix",
		title: "Optional Assembly Pathways and Studio Archive",
		estimatedTime: "Choose individual pathways or studios as needed",
		keyBlocks: [
			"ARM64 comparison",
			"SIMD",
			"stack trace",
			"ABI integration",
			"reverse trace"
		],
		curriculum: [
			{
				title: "Assembly Pathway and Studio Archive Guide",
				content:
					"**Course flow:** ASM13 Expansion Ideas and Next Steps, Assembly Lab 15: Stack Trace Studio, Assembly Lab 16: ABI Integration Studio, and Assembly Lab 17: Reverse Trace Studio are optional pathways and transfer work after the x86-64 Linux/System V baseline is complete. Select only the comparison or studio that matches the next learning goal; completing the whole archive is not required.",
				learningPath: "core"
			}
		],
		supplementalProjects: modules.flatMap(module =>
			[...module.curriculum, ...module.supplementalProjects].map(
				item => ({
					...item,
					learningPath: assemblySupplementalPath(item.title)
				})
			)
		)
	};
}

const assemblyPrimaryModules = assemblySourceCourse.modules
	.slice(0, ASSEMBLY_PRIMARY_MODULE_COUNT)
	.map(decorateAssemblyModule);
const assemblyArchiveModules = assemblySourceCourse.modules.slice(
	ASSEMBLY_PRIMARY_MODULE_COUNT
);

export const assemblyCourse: RawCourse = {
	...assemblySourceCourse,
	modules: [
		...assemblyPrimaryModules,
		buildOptionalAssemblyArchive(assemblyArchiveModules)
	]
};
