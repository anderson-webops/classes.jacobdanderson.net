import type { PythonIdeProject } from "../src/modules/pythonIde";
import { strFromU8, unzipSync } from "fflate";
import { describe, expect, it } from "vitest";
import { karelDesktopFiles } from "../src/modules/karelDesktop";
import {
	createProjectArchive,
	projectArchiveName
} from "../src/modules/projectArchive";
import { createPythonIdeProject } from "../src/modules/pythonIde";

function project(
	overrides: Partial<Pick<PythonIdeProject, "files" | "title">> = {}
) {
	return {
		files: [{ name: "main.py", content: 'print("hello")\n' }],
		title: "My Python Project",
		...overrides
	};
}

describe("code IDE project archives", () => {
	it("exports a separate Karel J Robot world and setup without overwriting learner files", () => {
		const source = createPythonIdeProject("karel", { template: "demo" });
		source.files.push({
			name: "karel-desktop/README.txt",
			content: "student"
		});
		const original = source.files.find(
			file => file.name === "world.txt"
		)!.content;
		const files = [...source.files, ...karelDesktopFiles(source)];
		const archive = unzipSync(
			createProjectArchive({ title: "Karel", files })
		);
		const entry = (path: string) => strFromU8(archive[`Karel/${path}`]!);
		expect(entry("world.txt")).toBe(original);
		expect(entry("karel-desktop/README.txt")).toBe("student");
		const guide = entry("Karel-desktop-2/README.txt");
		expect(guide).toContain("KJRDistribution060110.zip");
		expect(guide).toContain('java -cp ".:KarelJRobot.jar" Algo');
		const desktop = entry("Karel-desktop-2/world.txt");
		expect(desktop).toContain("KarelWorld\nstreets 10\navenues 10");
		expect(desktop).toContain("beepers 6 9 1");
		expect(desktop).toContain("northsouthwalls 7 6 6");
		expect(desktop).toContain("eastwestwalls 4 5 5");
	});
	it("downloads one-file projects as a project-named ZIP", () => {
		const source = project();
		const archive = unzipSync(createProjectArchive(source));

		expect(projectArchiveName(source)).toBe("My Python Project.zip");
		expect(Object.keys(archive)).toEqual(["My Python Project/main.py"]);
		expect(strFromU8(archive["My Python Project/main.py"]!)).toBe(
			'print("hello")\n'
		);
	});

	it("keeps multi-file project paths and binary assets", () => {
		const source = project({
			files: [
				{ name: "game.py", content: "PLAYER_SPEED = 5\n" },
				{ name: "settings.json", content: '{"volume": 0.5}\n' },
				{
					name: "images/player.png",
					content: "AAEC/w==",
					encoding: "base64"
				}
			],
			title: "Arcade Game"
		});
		const archive = unzipSync(createProjectArchive(source));

		expect(Object.keys(archive).sort()).toEqual([
			"Arcade Game/game.py",
			"Arcade Game/images/player.png",
			"Arcade Game/settings.json"
		]);
		expect(archive["Arcade Game/images/player.png"]).toEqual(
			Uint8Array.of(0, 1, 2, 255)
		);
	});

	it("uses a portable project title for the archive and folder", () => {
		const source = project({ title: "  Student: Shapes / Motion?.zip  " });
		const archive = unzipSync(createProjectArchive(source));

		expect(projectArchiveName(source)).toBe("Student-Shapes-Motion.zip");
		expect(Object.keys(archive)).toEqual(["Student-Shapes-Motion/main.py"]);
		expect(projectArchiveName(project({ title: "CON" }))).toBe(
			"CON-project.zip"
		);
	});

	it("rejects missing files and unsafe archive paths", () => {
		expect(() => createProjectArchive(project({ files: [] }))).toThrow(
			"does not contain any files"
		);
		expect(() =>
			createProjectArchive(
				project({
					files: [{ name: "../secret.py", content: "" }]
				})
			)
		).toThrow("unsafe project file path");
	});
});
