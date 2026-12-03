import type { RawCourse } from "./types";
import setupPreprocessReading from "../../assets/course-guides/assembly-setup-preprocess.md?raw";
import setupSymbolsReading from "../../assets/course-guides/assembly-setup-symbols.md?raw";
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
import { buildImplementationLabGuidance } from "./implementationLabGuidance";
import { buildProjectGuidance } from "./projectGuidance";

const assemblySourceCourse: RawCourse = {
	name: "Assembly",
	modules: [
		{
			title: "ASM0 Setup and Tooling",
			curriculum: [
				{
					title: "Preferred IDEs and Core Toolchain",
					content:
						"Standardize the executable course on an `x86-64 Linux` environment using the System V AMD64 ABI, GNU/Clang `.S` files with `.intel_syntax noprefix`, and a consistent C compiler, assembler, linker, debugger, `objdump`, and `CMake`/`CTest` workflow. `CLion` or `VS Code` may edit the files, but the exact target triple, ABI, syntax, build command, and disassembly syntax stay fixed so traces are comparable."
				},
				{
					title: "macOS and Windows Walkthroughs",
					content:
						"On Windows, use an x86-64 WSL2 Linux distribution. On macOS—especially Apple Silicon—use a supported x86-64 Linux VM or remote lab environment for the required path rather than mixing native ARM64 instructions, Mach-O conventions, or the Apple ABI into Linux examples. Native ARM64 comparison belongs in the optional archive after the baseline traces are stable."
				},
				{
					title: "Architecture Choice and Syntax Policy",
					content:
						"Use `x86-64 assembly` first because the debugger support, desktop relevance, and reverse-engineering value are strong for a first course. The required path writes GNU/Clang `.S` source with `.intel_syntax noprefix` and follows the System V AMD64 ABI on Linux. AT&T syntax, NASM syntax, Windows x64 conventions, Mach-O, and ARM64 are recognized as distinct variants rather than silently mixed into active code."
				},
				{
					title: "Audience, Prerequisites, and Core Outcomes",
					content:
						"Position the course after `C Systems Engineering` or equivalent low-level C work. Already be comfortable with pointers, structs, stack versus heap, compilation, and debugger basics before the course asks them to read registers, trace stack frames, and explain calling conventions at the instruction level."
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
					content:
						"Use a focused trace worksheet for setup and tooling that records the key registers, flag changes, memory addresses, and one plain-language explanation of why the control flow moved the way it did. Focus especially on toolchain identity, architecture choice, and why x86-64 is the starting point for the course so the worksheet narrates instruction flow rather than only skimming mnemonics. A complete entry records the instruction address, the value before the instruction, the value after the instruction, and the evidence that explains the next branch, call, or return.",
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
					content:
						"Use a focused trace worksheet for registers and data movement that records the key registers, flag changes, memory addresses, and one plain-language explanation of why the control flow moved the way it did. Focus especially on which register holds each live value and how width changes alter the interpretation so the worksheet narrates instruction flow rather than only skimming mnemonics. A complete entry records the instruction address, the value before the instruction, the value after the instruction, and the evidence that explains the next branch, call, or return.",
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
					content:
						"Use a focused trace worksheet for branching and loops that records the key registers, flag changes, memory addresses, and one plain-language explanation of why the control flow moved the way it did. Focus especially on loop counters, branch conditions, and which instruction actually decides whether the next iteration runs so the worksheet narrates instruction flow rather than only skimming mnemonics. A complete entry records the instruction address, the value before the instruction, the value after the instruction, and the evidence that explains the next branch, call, or return.",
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
					content:
						"Use a focused trace worksheet for the stack and function calls that records the key registers, flag changes, memory addresses, and one plain-language explanation of why the control flow moved the way it did. Focus especially on return addresses, saved registers, and why the stack pointer moves when a function prepares for another call so the worksheet narrates instruction flow rather than only skimming mnemonics. A complete entry records the instruction address, the value before the instruction, the value after the instruction, and the evidence that explains the next branch, call, or return.",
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
					content:
						"Use a focused trace worksheet for calling conventions and abi that records the key registers, flag changes, memory addresses, and one plain-language explanation of why the control flow moved the way it did. Focus especially on argument registers, preserved registers, and what must be restored before returning so the worksheet narrates instruction flow rather than only skimming mnemonics. A complete entry records the instruction address, the value before the instruction, the value after the instruction, and the evidence that explains the next branch, call, or return.",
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
					content:
						"Complex addressing is a readable formula, not a syntax trick. Decode the base register, scaled index, and displacement into a statement such as 'array base plus element index times element size plus field offset,' then verify that the resulting address matches the data being loaded or stored."
				},
				{
					title: "Arrays, Strings, and Sequential Memory Walks",
					content:
						"Use arrays and strings to reinforce that iteration in assembly is really address arithmetic and stop conditions. The key habit is explaining which address gets read next and why the loop exits when it does."
				},
				{
					title: "Struct Field Offsets and Data Layout Thinking",
					content:
						"Bring back struct offsets from C so assembly code that addresses a field becomes layout reasoning made explicit. This helps transfer earlier layout work into reverse engineering and compiler-output reading later in the course."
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
					content:
						"Use a focused trace worksheet for memory addressing and data structures that records the key registers, flag changes, memory addresses, and one plain-language explanation of why the control flow moved the way it did. Focus especially on address formulas, stop conditions, and where each byte load or store lands in memory so the worksheet narrates instruction flow rather than only skimming mnemonics. A complete entry records the instruction address, the value before the instruction, the value after the instruction, and the evidence that explains the next branch, call, or return.",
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
					content:
						"Use a focused trace worksheet for system calls and runtime interaction that records the key registers, flag changes, memory addresses, and one plain-language explanation of why the control flow moved the way it did. Focus especially on argument pointers, parse-state changes, and the exact point where invalid input stops the flow so the worksheet narrates instruction flow rather than only skimming mnemonics. A complete entry records the instruction address, the value before the instruction, the value after the instruction, and the evidence that explains the next branch, call, or return.",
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
					content:
						"Make compiler output a first-class learning tool. Repeatedly compile small C helpers to assembly so manual code shape can be compared to the compiler's choices instead of imagining the compiler as an opaque black box."
				},
				{
					title: "Map Source Lines to Instructions",
					content:
						"Align a source-level branch, loop, or local variable with its instruction-level representation. This becomes the bridge between high-level reasoning and low-level debugging when stepping instruction by instruction."
				},
				{
					title: "Optimization Changes the Shape, Not the Goal",
					content:
						"Unoptimized code favors readability and stack-heavy layouts, while optimized code may remove frames, reuse registers aggressively, or replace obvious source structure with tighter control flow. The point is to understand what changed and what semantic goal stayed the same."
				},
				{
					title: "C-to-Assembly Compare: Loop at O0 and O2",
					content:
						"Compile the same small loop with two optimization levels and compare the resulting assembly. Identify which parts got shorter, which values moved into registers, and which source-level intent remained unchanged."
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
					content:
						"Optional follow-up after the required `analysis.md` evidence: compare another compiler or a separately changed C expression. Record the target, flags, input and observed entry/return values. For each traced instruction, record the instruction address, the value before the instruction, the value after the instruction, and the evidence that explains the next branch, call, or return. Include the relevant flags and distinguish an observed change from an assumed compiler pattern. Keep the required baseline comparison and saved learner worksheet intact.",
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
					content:
						"Instruction-level debugging treats a single machine instruction as the smallest meaningful step. One compare, move, load, store, or conditional jump can change the state that the next instruction depends on, so the trace records the machine state before and after each step."
				},
				{
					title: "Watching Registers and Memory Together",
					content:
						"Use the debugger to watch the register file and selected memory ranges at the same time. The important habit is correlating the pointer values with the bytes they reference instead of treating registers and memory as separate worlds."
				},
				{
					title: "Breakpoints on Functions and Addresses",
					content:
						"Symbolic breakpoints and raw address breakpoints both matter: symbols are convenient when source context exists, while address breakpoints still work for stripped-down instruction sequences. This becomes especially useful once optimization or reverse-engineering exercises make source-line stepping unreliable."
				},
				{
					title: "Instruction-Level Debug Pass on an Existing Lab",
					content:
						"Re-open an earlier lab and debug it from the assembly side only, without immediately jumping back to the C harness. Prove they can explain the bug or behavior from the instruction stream and machine state directly."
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
					content:
						"Optional transfer after the required fault-and-repair record: inspect the decision from linked disassembly without relying on source-line stepping. Predict a different input, locate the actual instruction address, and record the value before the instruction, the value after the instruction, relevant flags and the evidence for the next branch, call, or return. Compare the result with the saved core trace and explain any display-label or address differences. Keep the original failure record, repaired source and unchanged contracts intact.",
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
					content:
						"Branches can affect performance, but this unit is about evidence rather than premature micro-optimization. Predictable straight-line code often behaves differently from branch-heavy code even when the instruction count looks similar on paper, so measurements and traces matter more than guesses."
				},
				{
					title: "Memory Locality and Access Patterns",
					content:
						"Use array walks and pointer-chasing examples to connect performance back to layout and locality. The key lesson is that where data lives in memory can matter as much as the arithmetic instructions operating on it."
				},
				{
					title: "Instruction Count versus Real Performance",
					content:
						"Distrust simplistic 'fewer instructions always wins' thinking. Some instructions are more expensive than others, memory access matters, and compiler optimizations often reshape the cost model in ways that require observation rather than assumption."
				},
				{
					title: "C-to-Assembly Compare: Loop Shape versus Loop Cost",
					content:
						"Compare two small assembly listings from alternate versions of an array routine. Decide whether visible instruction count alone tells the whole performance story, then name the missing evidence such as memory access, branching, or cache behavior."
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
					content:
						"Optional transfer after the required performance analysis: inspect the conditional-move or indexed routine on a different fixture/order. Record the actual instruction address, value before the instruction, value after the instruction, flags and evidence for the next branch, call, or return. For indexed access, also explain the index load and effective data address. Compare nonnegative and mixed-sign outcomes, and distinguish branch-order changes from access-order changes. This companion extends the core branch trace; it links to the guide for native commands.",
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
					content:
						"Stack canaries, PIE, and related hardening features appear as visible patterns around familiar function, call, and process-layout code. This is not exhaustive exploit-mitigation coverage; the useful skill is recognizing how security features show up in ordinary disassembly and runtime layout evidence."
				},
				{
					title: "How Assembly Explains Low-Level Bugs",
					content:
						"Buffer mistakes, stale pointers, and bad control-flow assumptions become easier to explain once the actual loads, stores, and branch decisions are visible. Use assembly as a clarity tool for reliability work, not only as a language to write by hand."
				},
				{
					title: "Reverse Engineering as a Reliability and Security Skill",
					content:
						"Position reverse engineering as a way to recover intent from compiled artifacts, inspect unfamiliar binaries, and validate assumptions about generated code. This makes the course useful not only for authorship, but for inspection and debugging work later in security or systems courses."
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
					content:
						"Use a focused trace worksheet for security and reliability visibility that records the key registers, flag changes, memory addresses, and one plain-language explanation of why the control flow moved the way it did. Focus especially on where the hardening or bug evidence appears around the function and what that reveals about runtime behavior so the worksheet narrates instruction flow rather than only skimming mnemonics. A complete entry records the instruction address, the value before the instruction, the value after the instruction, and the evidence that explains the next branch, call, or return.",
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
					content:
						"Offer an ARM64 comparison module once x86-64 tracing is stable. The useful lesson is not memorizing a second ISA immediately, but seeing which concepts transfer cleanly across register sets, calling conventions, and instruction encodings."
				},
				{
					title: "SIMD and Wider Data Paths",
					content:
						"Treat SIMD as a later specialization rather than a prerequisite. First be fluent in scalar register tracing and calling conventions, then move into packed-data operations once the underlying mental model is stable."
				},
				{
					title: "Reverse-Engineering Elective",
					content:
						"Extend the course into a reverse-engineering elective with more disassembly-only exercises, function identification, and pseudocode recovery. This is a natural direction for deeper low-level security, tooling, or binary-analysis work."
				},
				{
					title: "Linker, Relocation, and Symbol Deep Dives",
					content:
						"A final expansion path can go deeper into object files, relocation, static versus dynamic linking, and symbol resolution. Those topics make more sense after the core course has already made functions, calls, and build artifacts concrete."
				},
				{
					title: "ASM13 Expansion Ideas and Next Steps: Core Project",
					content: buildProjectGuidance({
						courseFamily: "assembly",
						moduleTitle: "ASM13 Expansion Ideas and Next Steps",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-11-asm13-expansion-ideas-and-next-steps/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-11-asm13-expansion-ideas-and-next-steps/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Register-Trace Worksheet: Expansion Ideas and Next Steps",
					content:
						"Use a focused trace worksheet for expansion ideas and next steps that records the key registers, flag changes, memory addresses, and one plain-language explanation of why the control flow moved the way it did. Focus especially on which next specialization fits the current strengths and why; the worksheet narrates instruction flow rather than only skimming mnemonics. A complete entry records the instruction address, the value before the instruction, the value after the instruction, and the evidence that explains the next branch, call, or return. The final note connects the chosen specialization to a concrete trace skill already demonstrated.",
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-11-asm13-expansion-ideas-and-next-steps/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-11-asm13-expansion-ideas-and-next-steps/solution"
				},
				{
					title: "Next Steps Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "assembly",
						moduleTitle: "ASM13 Expansion Ideas and Next Steps",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-27-asm13-expansion-ideas-and-next-steps-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-27-asm13-expansion-ideas-and-next-steps-supplemental-2/solution"
				},
				{
					title: "Next Steps Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "assembly",
						moduleTitle: "ASM13 Expansion Ideas and Next Steps",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-28-asm13-expansion-ideas-and-next-steps-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-28-asm13-expansion-ideas-and-next-steps-supplemental-3/solution"
				}
			]
		},
		{
			title: "Assembly Lab 15: Stack Trace Studio",
			curriculum: [
				{
					title: "Stack Trace Studio: Core Concepts",
					content: buildImplementationLabGuidance({
						courseFamily: "assembly",
						moduleTitle: "Assembly Lab 15: Stack Trace Studio",
						section: "concepts"
					})
				},
				{
					title: "Stack Trace Studio: Guided Example",
					content: buildImplementationLabGuidance({
						courseFamily: "assembly",
						moduleTitle: "Assembly Lab 15: Stack Trace Studio",
						section: "example"
					})
				},
				{
					title: "Stack Trace Studio: Core Project",
					content: buildImplementationLabGuidance({
						courseFamily: "assembly",
						moduleTitle: "Assembly Lab 15: Stack Trace Studio",
						section: "coreProject"
					}),
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-01-assembly-lab-15/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-01-assembly-lab-15/solution"
				},
				{
					title: "Stack Trace Studio: Review",
					content: buildImplementationLabGuidance({
						courseFamily: "assembly",
						moduleTitle: "Assembly Lab 15: Stack Trace Studio",
						section: "review"
					})
				}
			],
			supplementalProjects: [
				{
					title: "Stack Trace Studio: Extension Challenge",
					content: buildImplementationLabGuidance({
						courseFamily: "assembly",
						moduleTitle: "Assembly Lab 15: Stack Trace Studio",
						section: "extension"
					}),
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-01-assembly-lab-15/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-01-assembly-lab-15/solution"
				},
				{
					title: "Stack Trace Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "assembly",
						moduleTitle: "Assembly Lab 15: Stack Trace Studio",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-29-applied-studio-15-assembly-lab-15-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-29-applied-studio-15-assembly-lab-15-supplemental-2/solution"
				},
				{
					title: "Stack Trace Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "assembly",
						moduleTitle: "Assembly Lab 15: Stack Trace Studio",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-30-applied-studio-15-assembly-lab-15-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-30-applied-studio-15-assembly-lab-15-supplemental-3/solution"
				}
			]
		},
		{
			title: "Assembly Lab 16: ABI Integration Studio",
			curriculum: [
				{
					title: "ABI Integration Studio: Core Concepts",
					content: buildImplementationLabGuidance({
						courseFamily: "assembly",
						moduleTitle: "Assembly Lab 16: ABI Integration Studio",
						section: "concepts"
					})
				},
				{
					title: "ABI Integration Studio: Guided Example",
					content: buildImplementationLabGuidance({
						courseFamily: "assembly",
						moduleTitle: "Assembly Lab 16: ABI Integration Studio",
						section: "example"
					})
				},
				{
					title: "ABI Integration Studio: Core Project",
					content: buildImplementationLabGuidance({
						courseFamily: "assembly",
						moduleTitle: "Assembly Lab 16: ABI Integration Studio",
						section: "coreProject"
					}),
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-02-assembly-lab-16/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-02-assembly-lab-16/solution"
				},
				{
					title: "ABI Integration Studio: Review",
					content: buildImplementationLabGuidance({
						courseFamily: "assembly",
						moduleTitle: "Assembly Lab 16: ABI Integration Studio",
						section: "review"
					})
				}
			],
			supplementalProjects: [
				{
					title: "ABI Integration Studio: Extension Challenge",
					content: buildImplementationLabGuidance({
						courseFamily: "assembly",
						moduleTitle: "Assembly Lab 16: ABI Integration Studio",
						section: "extension"
					}),
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-02-assembly-lab-16/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-02-assembly-lab-16/solution"
				},
				{
					title: "ABI Integration Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "assembly",
						moduleTitle: "Assembly Lab 16: ABI Integration Studio",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-31-applied-studio-16-assembly-lab-16-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-31-applied-studio-16-assembly-lab-16-supplemental-2/solution"
				},
				{
					title: "ABI Integration Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "assembly",
						moduleTitle: "Assembly Lab 16: ABI Integration Studio",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-32-applied-studio-16-assembly-lab-16-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-32-applied-studio-16-assembly-lab-16-supplemental-3/solution"
				}
			]
		},
		{
			title: "Assembly Lab 17: Reverse Trace Studio",
			curriculum: [
				{
					title: "Reverse Trace Studio: Core Concepts",
					content: buildImplementationLabGuidance({
						courseFamily: "assembly",
						moduleTitle: "Assembly Lab 17: Reverse Trace Studio",
						section: "concepts"
					})
				},
				{
					title: "Reverse Trace Studio: Guided Example",
					content: buildImplementationLabGuidance({
						courseFamily: "assembly",
						moduleTitle: "Assembly Lab 17: Reverse Trace Studio",
						section: "example"
					})
				},
				{
					title: "Reverse Trace Studio: Core Project",
					content: buildImplementationLabGuidance({
						courseFamily: "assembly",
						moduleTitle: "Assembly Lab 17: Reverse Trace Studio",
						section: "coreProject"
					}),
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-03-assembly-lab-17/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-03-assembly-lab-17/solution"
				},
				{
					title: "Reverse Trace Studio: Review",
					content: buildImplementationLabGuidance({
						courseFamily: "assembly",
						moduleTitle: "Assembly Lab 17: Reverse Trace Studio",
						section: "review"
					})
				}
			],
			supplementalProjects: [
				{
					title: "Reverse Trace Studio: Extension Challenge",
					content: buildImplementationLabGuidance({
						courseFamily: "assembly",
						moduleTitle: "Assembly Lab 17: Reverse Trace Studio",
						section: "extension"
					}),
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-03-assembly-lab-17/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-03-assembly-lab-17/solution"
				},
				{
					title: "Reverse Trace Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "assembly",
						moduleTitle: "Assembly Lab 17: Reverse Trace Studio",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-33-applied-studio-17-assembly-lab-17-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-33-applied-studio-17-assembly-lab-17-supplemental-2/solution"
				},
				{
					title: "Reverse Trace Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "assembly",
						moduleTitle: "Assembly Lab 17: Reverse Trace Studio",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-34-applied-studio-17-assembly-lab-17-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Assembly/tree/main/ASM-34-applied-studio-17-assembly-lab-17-supplemental-3/solution"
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
			title: "ASM0 Project 0: Target and Trace Readiness",
			content: [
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
			title: "ASM12 Defensive Reverse-Trace Completion Contract",
			content: [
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
