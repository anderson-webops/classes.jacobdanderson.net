import type { PythonIdeFile, PythonIdeProject } from "./pythonIde";
import { getPythonIdeRunnableFile } from "./codeIdeFiles";
import { desktopKarelWorld } from "./javaIdeRuntime";

export function karelDesktopFiles(project: PythonIdeProject): PythonIdeFile[] {
	const program = getPythonIdeRunnableFile(project);
	if (!program) return [];
	const folder = "Karel-desktop";
	const existing = new Set(
		project.files.map(file => file.name.split("/")[0]?.toLowerCase())
	);
	let directory = folder;
	for (let suffix = 2; existing.has(directory.toLowerCase()); suffix++)
		directory = `${folder}-${suffix}`;
	const guide = (content: string) => ({
		name: `${directory}/README.txt`,
		content
	});
	if (!/\bkareltherobot\./.test(program.content)) {
		if (!/\bextends\s+(?:SuperKarel|Karel)\b/.test(program.content))
			return [];
		return [
			guide(
				"Open this outline in the CodeHS Java Karel environment that supplies its robot superclass and run() entry point. It is not a standalone Java main program.\n"
			)
		];
	}
	if (!/^[A-Za-z_]\w*\.java$/.test(program.name)) return [];
	const main = program.name.slice(0, -5);
	const world = desktopKarelWorld(project.files, program.content);
	const instructions = guide(`Run ${program.name} on a desktop

Install a JDK with javac and a graphical desktop. Use the Karel J Robot
simulator (KJRDistribution060110.zip, package kareltherobot) from Pace:
https://csis.pace.edu/~bergin/KarelJava2ed/

Extract KarelJRobot.jar into this folder (${directory}). Open a terminal
here. Keep your Java sources in the parent folder.
${
	world
		? `The desktop copy of ${world.name} contains the starting grid, walls and
beepers. Preview-only paint is omitted. The original is one folder up.`
		: "Place any world file referenced by World.readWorld here in KarelWorld format."
}

Compile:
  javac -cp KarelJRobot.jar -d . ../*.java

Run on macOS or Linux:
  java -cp ".:KarelJRobot.jar" ${main}

Run on Windows:
  java -cp ".;KarelJRobot.jar" ${main}
`);
	return world
		? [instructions, { ...world, name: `${directory}/${world.name}` }]
		: [instructions];
}
