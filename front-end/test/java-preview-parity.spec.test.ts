import { describe, expect, it } from "vitest";
import { runJavaIdeProject } from "@/modules/javaIdeRuntime";

const samples = [
	{
		name: "copies",
		source: 'String word = "cat";\nString copy = new String(word);\nString alias = copy;\nSystem.out.println(word == copy);\nSystem.out.println(copy == alias);\nSystem.out.println(copy.equals(word));\nSystem.out.println(word.trim() == word);',
		expected: ["false", "true", "true", "true"],
		error: ""
	},
	{
		name: "concat",
		source: 'String part = "a";\nString joined = part + "b";\nString folded = "a" + "b";\nSystem.out.println(joined == "ab");\nSystem.out.println(folded == "ab");\nSystem.out.println("null".equals(null));',
		expected: ["false", "true", "false"],
		error: ""
	},
	{
		name: "magnitude",
		source: "System.out.println(10000000.0);\nSystem.out.println(0.0001);\nSystem.out.println(-0.0);",
		expected: ["1.0E7", "1.0E-4", "-0.0"],
		error: ""
	},
	{
		name: "basics",
		source: "int result = 0;\nfor (int index = 0; index < 4; index++) { result += index; }\nSystem.out.println(result);\nSystem.out.println(-5 / 2);\nSystem.out.println(5.0 / 2);",
		expected: ["6", "-2", "2.5"],
		error: ""
	},
	{
		name: "overflow",
		source: "int number = 2147483647;\nSystem.out.println(number + 1);\nSystem.out.println(50000 * 50000);",
		expected: ["-2147483648", "-1794967296"],
		error: ""
	},
	{
		name: "equality",
		source: 'String word = "apple";\nString prefix = word.substring(0, 3);\nSystem.out.println(prefix == "app");\nSystem.out.println(prefix.equals("app"));',
		expected: ["false", "true"],
		error: ""
	},
	{
		name: "comparisons",
		source: 'System.out.println("apple".compareTo("zoo"));\nSystem.out.println("alphabet".substring(1, 4));',
		expected: ["-25", "lph"],
		error: ""
	},
	{
		name: "casts",
		source: "double fraction = 5 / 2;\nSystem.out.println(fraction);\nSystem.out.println(10 / 4 * 2);\nSystem.out.println(0.1 + 0.2);\nSystem.out.println(Math.round(-2.5));",
		expected: ["2.0", "4", "0.30000000000000004", "-2"],
		error: ""
	},
	{
		name: "shortcircuit",
		source: 'int number = 0;\nif (number != 0 && 10 / number > 2) {\n    System.out.println("larger");\n} else {\n    System.out.println("safe");\n}',
		expected: ["safe"],
		error: ""
	},
	{
		name: "chars",
		source: "char letter = 'a';\nSystem.out.println(letter + 1);\nSystem.out.println('a' + 'b');\nSystem.out.println((char) (letter + 1));",
		expected: ["98", "195", "b"],
		error: ""
	},
	{
		name: "scanner",
		source: 'Scanner input = new Scanner(System.in);\nint age = input.nextInt();\nString remainder = input.nextLine();\nString name = input.nextLine();\nSystem.out.println(age);\nSystem.out.println("[" + remainder + "]");\nSystem.out.println(name);',
		expected: ["12", "[]", "Ada"],
		error: ""
	},
	{
		name: "badIndex",
		source: 'String word = "cat";\nSystem.out.println(word.charAt(4));',
		expected: [],
		error: "StringIndexOutOfBoundsException"
	},
	{
		name: "doubleZero",
		source: "double zero = 0.0;\nSystem.out.println(1.0 / zero);\nSystem.out.println(0.0 / zero);",
		expected: ["Infinity", "NaN"],
		error: ""
	}
];
function preview(body: string, inputText = "12\nAda\n") {
	return runJavaIdeProject({
		activeFileName: "Main.java",
		mode: "java",
		inputText,
		files: [
			{
				name: "Main.java",
				content: `import java.util.Scanner;
public class Main {
public static void main(String[] args) {
${body}
}
}`
			}
		]
	});
}
describe("preview Java compared with OpenJDK 25", () => {
	it.each([
		["nextInt", "abc"],
		["nextInt", "2147483648"],
		["nextDouble", "hello"],
		["nextBoolean", "not-boolean"],
		["nextLine", ""],
		["nextInt", ""]
	])("stops on a failed %s read of %s", (method, input) => {
		const result = preview(
			`Scanner scanner = new Scanner(System.in);
			System.out.println(scanner.nextLine());
			System.out.println(scanner.${method}());
			System.out.println("unreachable");`,
			`14\n${input}`
		);
		expect(result.stdout).toEqual(["14"]);
		expect(result.stderr.join(" ")).toContain(
			input ? "InputMismatchException" : "NoSuchElementException"
		);
	});
	it("allows char widening, explicit casts and final array element changes", () => {
		const result = preview(
			"final int[] numbers = {0}; int letter = 'A'; numbers[0] = letter + (int) 2.7; System.out.println(numbers[0]);"
		);
		expect(result.stderr).toEqual([]);
		expect(result.stdout).toEqual(["67"]);
	});
	it.each(samples)("$name", ({ source, expected, error }) => {
		const result = preview(source);
		expect(result.stdout).toEqual(expected);
		if (error) expect(result.stderr.join(" ")).toContain(error);
		else expect(result.stderr).toEqual([]);
	});
	it.each([
		["int count = 2.7;", "Incompatible types"],
		["int count = 2.0;", "Incompatible types"],
		['int count = "7";', "Incompatible types"],
		['int count = 0; count = "7";', "Incompatible types"],
		["final int count = 2; count = 3;", "final variable"],
		["final int count = 2; count++;", "final variable"],
		["final int count = 2; count += 1;", "final variable"],
		[
			"int[] values = {3,4}; System.out.println(values[2]);",
			"ArrayIndexOutOfBoundsException"
		],
		[
			"int[] values = {3,4}; values[-1] = 1;",
			"ArrayIndexOutOfBoundsException"
		],
		[
			"String text = null; System.out.println(text.length());",
			"NullPointerException"
		],
		[
			"int[] values = null; System.out.println(values[0]);",
			"NullPointerException"
		],
		["System.out.println(4/0);", "ArithmeticException"],
		[
			'System.out.println("ABC".substring(2, 1));',
			"StringIndexOutOfBoundsException"
		],
		["long wide = 2; System.out.println(wide);", "desktop JDK"]
	])("reports %s", (body, reason) => {
		const result = preview(body);
		expect(result.stdout).toEqual([]);
		expect(result.stderr.join(" ")).toContain(reason);
	});
});
