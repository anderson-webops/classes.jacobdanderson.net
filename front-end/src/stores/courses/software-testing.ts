import type { RawCourse } from "./types";
import { javascriptTestingRoot } from "@/modules/webProjectResources";

const pythonTestingPack =
	"https://github.com/instruction-material/Python-Level-3/tree/6f009367b401893963d253ccaf1708be8a5e1f91/PT1-Study-Session-Tests";

export const softwareTestingCourse: RawCourse = {
	name: "Software Testing",
	modules: [
		{
			id: "software-testing-python-assertions-and-unit-tests",
			title: "Python Assertions and Unit Tests",
			estimatedTime: "2 sessions · 45–60 minutes each",
			keyBlocks: [
				"assert",
				"expected and actual",
				"boundary cases",
				"unittest.TestCase",
				"regression"
			],
			curriculum: [
				{
					id: "software-testing-python-contracts",
					title: "Write a Contract and Check It with Assertions",
					contentKind: "reading",
					preserveInstructions: true,
					content: [
						"A function contract describes its valid inputs, result, and response to invalid inputs. For a study schedule, accept integer durations from 1 to 180 minutes, add them, and return 0 for an empty schedule. Before running any code, predict the result for a normal list, an empty list, and a list containing 180.",
						"Use `assert` to check one prediction at a time. When a condition is false, Python raises `AssertionError`; an optional message makes the failure easier to interpret.",
						'```python\nassert session_total([25, 10]) == 35, "two sessions should total 35 minutes"\nassert session_total([]) == 0, "an empty schedule should total zero"\n```',
						"Deliberately change 35 to 34, run the example once, and compare the displayed message with the condition that failed. Restore the correct prediction. Input validation belongs in normal control flow with explicit exceptions because optimized Python can omit `assert` statements."
					].join("\n\n")
				},
				{
					id: "software-testing-python-suite",
					title: "Automate a Test Suite with unittest",
					contentKind: "reading",
					preserveInstructions: true,
					content: [
						"Put related checks in a `unittest.TestCase` class. Each method whose name starts with `test_` is a separate case. Arrange the input, call the function, and compare the result with a literal expected value. Separate cases make the failure report tell you which rule broke.",
						"```python\nimport unittest\n\nclass SessionTotalTests(unittest.TestCase):\n    def test_two_sessions(self):\n        self.assertEqual(session_total([25, 10]), 35)\n\n    def test_rejects_zero_minutes(self):\n        with self.assertRaises(ValueError):\n            session_total([0])\n```",
						"`assertEqual` displays the two values when they differ. `assertRaises` checks that the specified exception occurs during the enclosed call. Run the same suite before a fix to see the failure and afterward to verify the change.",
						"For an inclusive 1–180 range, check 0, 1, 180, and 181. Cover empty input and an ordinary multi-item schedule separately. Compute each expected result by hand so the test is independent of the implementation."
					].join("\n\n")
				},
				{
					id: "software-testing-python-study-session-project",
					title: "Repair the Study Session Calculator",
					contentKind: "assignment",
					learningPath: "core",
					preserveAssignment: true,
					ideImport: true,
					content: [
						"Run `main.py`. Expect two passing unit tests and one failure. Identify the contract rule the failing case is checking and record the exception it expects.",
						"Add separate cases for 1 and 180 minutes, for 0 minutes, and for a non-integer input. Fix the function so out-of-range integers raise `ValueError` and non-integers raise `TypeError`. Preserve the normal sum and the empty result.",
						"Run the suite, change the maximum temporarily to 179, and confirm the 180-minute case catches the regression. Restore the function and record the test counts before and after the repair."
					].join("\n\n"),
					projectLink: `${pythonTestingPack}/starter`,
					solutionLink: `${pythonTestingPack}/solution`
				}
			],
			supplementalProjects: [
				{
					id: "software-testing-python-five-minute-practice",
					title: "Test a Five-Minute Scheduling Rule",
					contentKind: "assignment",
					learningPath: "challenge",
					preserveAssignment: true,
					ideImport: true,
					content:
						"After repairing the main project, change the schedule to accept only multiples of five between 5 and 180 minutes. Before changing the function, write a case that accepts 5 and one that rejects 6. Decide whether 1 and 180 should still be accepted. Keep the empty, invalid-type, and ordinary-sum cases. Record which test failed first and verify the updated contract.",
					projectLink: `${pythonTestingPack}/starter`
				}
			]
		},
		{
			id: "software-testing-javascript",
			title: "JavaScript Unit Tests with Node",
			estimatedTime: "2 sessions · 45–60 minutes each",
			keyBlocks: [
				"node:test",
				"assert.equal",
				"assert.throws",
				"boundary cases"
			],
			curriculum: [
				{
					id: "software-testing-javascript-test-runner",
					title: "Name a Case, Make a Prediction, Run the Suite",
					contentKind: "reading",
					preserveInstructions: true,
					content: [
						"Node has a built-in test runner. Import `test` from `node:test` and strict assertions from `node:assert/strict`. Each test callback gets a descriptive name so that the report explains which behavior the suite checked.",
						[
							"```js",
							'import assert from "node:assert/strict";',
							'import test from "node:test";',
							'import { remainingCredits } from "./budget.mjs";',
							"",
							'test("using the full limit leaves zero credits", () => {',
							"    assert.equal(remainingCredits(10, 10), 0);",
							"});",
							"```"
						].join("\n"),
						"The optional HTML examples show two cases. The exported `node --test budget.test.mjs` command also verifies exception types and edge cases. Run it using Node 22 or newer."
					].join("\n\n")
				},
				{
					id: "software-testing-javascript-types-and-boundaries",
					title: "Check Inclusive Boundaries and Input Types",
					contentKind: "reading",
					content: [
						"For a limit of 10, compare 9, 10, and 11. The expected results are 1 remaining, 0 remaining, and a RangeError. Write down those three predictions before running the tests.",
						'The string `"4"` and the number `4` are different inputs. Use `assert.throws(() => remainingCredits(10, "4"), TypeError)` to check that the function rejects the string. Passing a callback lets the assertion catch the error when the function is invoked.'
					].join("\n\n")
				},
				{
					id: "software-testing-javascript-limit-project",
					title: "Repair a Credit Limit Boundary",
					contentKind: "assignment",
					learningPath: "core",
					preserveAssignment: true,
					ideImport: true,
					projectLink: `${javascriptTestingRoot}/starter`,
					solutionLink: `${javascriptTestingRoot}/solution`,
					content: [
						"Export the files from the IDE and run the Node suite. Explain the failure for usage equal to the limit.",
						"Repair the range check. Add a test for a zero limit with zero usage and rerun the full suite. Verify that usage above the limit still raises the expected error."
					].join("\n\n")
				}
			],
			supplementalProjects: [
				{
					id: "software-testing-javascript-fraction-practice",
					title: "Check That Fractional Credits Are Rejected",
					contentKind: "assignment",
					learningPath: "challenge",
					preserveAssignment: true,
					ideImport: true,
					projectLink: `${javascriptTestingRoot}/starter`,
					content:
						"After fixing the starter, add cases for fractional usage and for an integer outside JavaScript’s safe integer range. Predict the exception type for each case and confirm your prediction from the test report."
				}
			]
		}
	]
};
