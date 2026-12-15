import type { Extension } from "@codemirror/state";
import { completeFromList } from "@codemirror/autocomplete";
import { StreamLanguage } from "@codemirror/language";

const common =
	"break case const continue default do else enum for if return static struct switch while";
const cKeywords = `${
	common
} char double extern float int long short signed sizeof typedef union unsigned void volatile include define printf scanf NULL`;
const vocabulary = {
	c: cKeywords,
	cpp: `${
		cKeywords
	} auto bool catch class constexpr cout cin delete false namespace new private protected public std string template throw true try using vector virtual`,
	swift: `${
		common
	} import SwiftUI let var func guard in self class private public protocol extension String Int Double Bool View Text VStack HStack Button State body some nil true false`,
	rust: `${
		common
	} as async await crate fn impl in let loop match mod move mut pub ref self trait type use Vec String Option Result Some None Ok Err println true false`,
	shell: "case do done echo elif else esac exit export fi for function if in local printf pwd read return set shift then while bash cd grep sort cat test",
	asm: "section text data global globl extern align byte word string mov movq movl lea push pop add sub mul div and or xor cmp jmp je jne call ret syscall",
	html: "html head title meta style script link body header main nav section article footer div span p a img button input label form ul ol li table class id href src alt type",
	css: "display flex grid color background background-color font-size font-family margin padding border width height align-items justify-content position gap media",
	javascript: `${
		common
	} async await catch class document export false function import let new null of this throw true try typeof undefined var window console log addEventListener querySelector`,
	sql: "SELECT DISTINCT FROM JOIN LEFT INNER ON WHERE AND OR NOT NULL ORDER BY ASC DESC GROUP HAVING LIMIT AS CREATE TABLE INSERT INTO VALUES UPDATE DELETE SET COUNT SUM AVG"
};
const languageForExtension: Record<string, keyof typeof vocabulary> = {
	c: "c",
	h: "c",
	cpp: "cpp",
	hpp: "cpp",
	cc: "cpp",
	cxx: "cpp",
	rs: "rust",
	swift: "swift",
	sh: "shell",
	bash: "shell",
	s: "asm",
	asm: "asm",
	html: "html",
	htm: "html",
	css: "css",
	js: "javascript",
	mjs: "javascript",
	ts: "javascript",
	sql: "sql"
};

export function sourceEditorLanguage(fileName: string): Extension {
	const language =
		languageForExtension[fileName.split(".").at(-1)?.toLowerCase() ?? ""];
	if (!language) return [];
	const keywords = vocabulary[language].split(" ");
	const known = new Set(keywords);
	const hash = language === "asm" || language === "shell";
	const comment = hash ? "#" : language === "sql" ? "--" : "//";
	const markup = language === "html";
	const usesBlock = !hash && language !== "sql";
	const open = markup ? "<!--" : "/*";
	const close = markup ? "-->" : "*/";
	return StreamLanguage.define({
		name: language,
		startState: () => ({ block: false }),
		token(stream, state) {
			if (state.block || (usesBlock && stream.match(open))) {
				state.block = !stream.skipTo(close[0]!);
				if (state.block) {
					stream.skipToEnd();
				} else if (stream.match(close)) {
					state.block = false;
				} else {
					stream.next();
					state.block = true;
				}
				return "comment";
			}
			if (stream.eatSpace()) return null;
			if (!markup && language !== "css" && stream.match(comment)) {
				stream.skipToEnd();
				return "comment";
			}
			if (
				stream.match(/^"(?:\\.|[^"\\])*"?/, true) ||
				stream.match(/^'(?:\\.|[^'\\])*'?/, true)
			) {
				return "string";
			}
			if (stream.match(/^(?:0x[\da-f]+|\d+(?:\.\d+)?)/i, true))
				return "number";
			if (
				stream.match(language === "css" ? /^[\w-]+/ : /^[\w$]+/, true)
			) {
				const word = stream.current();
				return known.has(language === "sql" ? word.toUpperCase() : word)
					? "keyword"
					: "variableName";
			}
			stream.next();
			return null;
		},
		languageData: {
			autocomplete: completeFromList(
				keywords.map(label => ({ label, type: "keyword" }))
			),
			commentTokens:
				markup || language === "css"
					? { block: { open, close } }
					: { line: comment }
		}
	});
}
