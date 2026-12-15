import { syntaxTree } from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import { describe, expect, it } from "vitest";
import { sourceEditorLanguage } from "@/modules/sourceEditorLanguage";

describe("local source editing", () => {
	it.each([
		["main.js", "const"],
		["index.html", "body"],
		["styles.css", "display"],
		["main.c", "int"],
		["main.cpp", "class"],
		["main.rs", "let"],
		["MyApp.swift", "import"],
		["main.sh", "echo"],
		["main.s", "mov"],
		["lab.sql", "SELECT"]
	])("adds syntax and completion data to %s", (path, keyword) => {
		const state = EditorState.create({
			doc: `${keyword} sample`,
			extensions: [sourceEditorLanguage(path)]
		});
		expect(syntaxTree(state).toString()).toMatch(/keyword/i);
		expect(state.languageDataAt("autocomplete", 1)).toHaveLength(1);
	});
	it("leaves plain files as text", () =>
		expect(sourceEditorLanguage("notes.txt")).toEqual([]));
});
