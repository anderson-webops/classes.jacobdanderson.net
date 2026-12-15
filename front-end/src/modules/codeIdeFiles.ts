import type {
	PythonIdeFile,
	PythonIdeMode,
	PythonIdeProject
} from "./pythonIde";
import {
	isLinuxProjectTextPath,
	linuxFileSegmentPattern
} from "@/modules/linuxProjectFiles";
import { isRustProjectTextPath } from "@/modules/rustProjectFiles";
import { isSwiftProjectTextPath } from "@/modules/swiftProjectFiles";
import {
	isWebProjectSourcePath,
	isWebProjectTextPath
} from "@/modules/webProjectFiles";
import { codeIdeModes } from "./codeIdeModes";

export const FILE_EXTENSION_RE = /\.[\dA-Z]+$/i;
const JAVA_EXTENSION_RE = /\.java$/i;
const PYTHON_EXTENSION_RE = /\.py$/i;
const C_EXTENSION_RE = /\.c$/i;
export const CPP_EXTENSION_RE = /\.(?:cc|cpp|cxx)$/i;
export const CODE_EXTENSION_RE = /\.(?:[sch]|cc|cpp|cxx|hpp|java|py)$/i;
const SAFE_FILE_SEGMENT_RE = /^\w[\w.-]*$/;
export const JAVA_SERVICE_PROVIDER_PATH_RE =
	/^META-INF\/services\/[A-Z_a-z]\w*(?:\.[A-Z_a-z]\w*)+$/;
const NATIVE_WORKSHEET_FILE_RE =
	/^(?:starter|solution)\/(?:analysis|trace)\.md$/i;
const NESTED_DATA_FILE_RE = /\.(?:csv|tsv)$/i;
const NESTED_REPORT_FILE_RE = /^outputs\/.+\.json$/i;
const ROOT_TEXT_FILE_RE =
	/^(?:makefile|\w[\w.-]*\.(?:[sch]|cc|cpp|cxx|hpp|csv|eps|expected|in|java|json|md|out|ps|py|svg|tsv|txt|xml))$/i;
const IMAGE_FILE_RE = /^images\/\w[\w.-]*\.(?:gif|jpe?g|png|svg|webp)$/i;
const AUDIO_FILE_RE = /^(?:music|sounds)\/\w[\w.-]*\.(?:mp3|ogg|wav)$/i;
const ASSET_DIRECTORY_NAMES = new Set(["images", "music", "sounds"]);
const PYTHON_IDE_RUNTIME_RESERVED_FILE_NAMES = new Set([
	"_classes_artifacts.py",
	"_classes_keras.py",
	"_classes_pgzero.py",
	"keras.py",
	"pgzero.py",
	"pgzrun.py",
	"pygame.py",
	"pysynth.py",
	"streamlit.py",
	"tensorflow.py",
	"turtle.py",
	"zrect.py"
]);
const PYTHON_IDE_RUNTIME_RESERVED_ROOTS = new Set([
	"_classes_artifacts",
	"_classes_keras",
	"_classes_pgzero",
	"keras",
	"pgzero",
	"pgzrun",
	"pygame",
	"pysynth",
	"streamlit",
	"tensorflow",
	"turtle",
	"zrect"
]);
const TEXT_FILE_RE =
	/^makefile$|\.(?:[sch]|cc|cpp|cxx|hpp|csv|eps|expected|in|java|json|md|out|ps|py|tsv|txt|xml|svg)$/i;
export const IMAGE_EXTENSION_RE = /\.(?:gif|jpe?g|png|svg|webp)$/i;
const JAVA_MAIN_METHOD_RE =
	/\b((?:(?:public|static|final|synchronized|strictfp)\s+){1,5})void\s+main\s*\(\s*(?:String\s*\[\s*\]\s+\w+|String\s+\w+\s*\[\s*\]|String\s*\.\.\.\s+\w+)\s*\)\s*(?:throws\s+[\w.$]+(?:\s*,\s*[\w.$]+)*\s*)?\{/g;
const KAREL_RUN_METHOD_RE = /\b(?:public\s+)?void\s+run\s*\(\s*\)\s*\{/;
const KAREL_CLASS_RE = /\bclass\s+\w+\s+extends\s+(?:SuperKarel|Karel)\b/;
export function isPythonIdeRuntimeReservedPath(value: string) {
	const normalized = value.trim().replaceAll("\\", "/");
	if (!normalized) return false;
	if (PYTHON_IDE_RUNTIME_RESERVED_FILE_NAMES.has(normalized.toLowerCase()))
		return true;

	const root = normalized.split("/")[0] ?? "";
	if (PYTHON_IDE_RUNTIME_RESERVED_FILE_NAMES.has(root.toLowerCase()))
		return true;
	return (
		PYTHON_EXTENSION_RE.test(normalized) &&
		PYTHON_IDE_RUNTIME_RESERVED_ROOTS.has(root)
	);
}

export function isValidPythonFileName(
	value: string,
	mode: PythonIdeMode = "python"
) {
	const linuxPath = mode === "linux" && isLinuxProjectTextPath(value);
	const rustPath = mode === "rust" && isRustProjectTextPath(value);
	if (!value || value.length > 80) return false;
	if (value.startsWith("/") || value.includes("\\") || value.includes("//"))
		return false;

	const segments = value.split("/");
	if (
		segments.some(
			segment =>
				!segment ||
				segment === "." ||
				segment === ".." ||
				!(
					linuxPath ? linuxFileSegmentPattern : SAFE_FILE_SEGMENT_RE
				).test(segment)
		)
	) {
		return false;
	}

	if (isPythonIdeRuntimeReservedPath(value)) return false;
	if (mode === "swift") return isSwiftProjectTextPath(value);
	if (mode === "web") return isWebProjectTextPath(value);
	if (mode === "java" && JAVA_SERVICE_PROVIDER_PATH_RE.test(value))
		return true;

	if (
		CODE_EXTENSION_RE.test(value) ||
		((mode === "python" || mode === "data") &&
			(NESTED_DATA_FILE_RE.test(value) ||
				NESTED_REPORT_FILE_RE.test(value))) ||
		baseName(value) === "CMakeLists.txt" ||
		NATIVE_WORKSHEET_FILE_RE.test(value) ||
		rustPath ||
		linuxPath
	) {
		const rootDirectory = segments[0]?.toLowerCase();
		return !rootDirectory || !ASSET_DIRECTORY_NAMES.has(rootDirectory);
	}

	if (segments.length === 1) return ROOT_TEXT_FILE_RE.test(value);
	if (segments.length !== 2) return false;
	return IMAGE_FILE_RE.test(value) || AUDIO_FILE_RE.test(value);
}

export function isPythonIdePythonFile(value: string) {
	return PYTHON_EXTENSION_RE.test(value);
}

export function isPythonIdeJavaFile(value: string) {
	return JAVA_EXTENSION_RE.test(value);
}

export function isPythonIdeRunnableFile(
	value: string,
	mode: PythonIdeMode = "python"
) {
	if (mode === "swift") return /\.swift$/i.test(value);
	if (mode === "web") return isWebProjectSourcePath(value);
	if (mode === "linux") return false;
	if (mode === "rust") return /\.rs$/i.test(value);
	if (mode === "assembly") return /\.s$/i.test(value);
	if (mode === "c") return C_EXTENSION_RE.test(value);
	if (mode === "cpp") return CPP_EXTENSION_RE.test(value);
	return codeIdeModes[mode].source === "java"
		? isPythonIdeJavaFile(value)
		: isPythonIdePythonFile(value);
}

export function isPythonIdeTextFile(value: string) {
	return (
		JAVA_SERVICE_PROVIDER_PATH_RE.test(value) ||
		isSwiftProjectTextPath(value) ||
		isWebProjectTextPath(value) ||
		isRustProjectTextPath(value) ||
		isLinuxProjectTextPath(value) ||
		TEXT_FILE_RE.test(value)
	);
}

export function isPythonIdeBinaryAssetFile(
	file: Pick<PythonIdeFile, "encoding">
) {
	return file.encoding === "base64";
}

export function getPythonIdeFileMimeType(value: string) {
	const extension = value.match(FILE_EXTENSION_RE)?.[0]?.toLowerCase();
	if (extension === ".gif") return "image/gif";
	if (extension === ".jpg" || extension === ".jpeg") return "image/jpeg";
	if (extension === ".mp3") return "audio/mpeg";
	if (extension === ".ogg") return "audio/ogg";
	if (extension === ".png") return "image/png";
	if (extension === ".svg") return "image/svg+xml";
	if (extension === ".wav") return "audio/wav";
	if (extension === ".webp") return "image/webp";
	return "";
}

export function getPythonIdeAssetDataUrl(file: PythonIdeFile) {
	const mimeType = getPythonIdeFileMimeType(file.name);
	if (!mimeType) return "";
	if (file.encoding === "base64")
		return `data:${mimeType};base64,${file.content}`;
	if (mimeType === "image/svg+xml") {
		return `data:${mimeType};charset=utf-8,${encodeURIComponent(file.content)}`;
	}
	return "";
}

export function getPythonIdeFileKindLabel(value: string) {
	if (/\.swift$/i.test(value)) return "Swift";
	if (/\.rs$/i.test(value)) return "Rust";
	if (/(?:^|\/)Cargo\.(?:toml|lock)$/.test(value)) return "Cargo build file";
	if (/^makefile$/i.test(value) || baseName(value) === "CMakeLists.txt")
		return "Build file";
	const extension = value.match(FILE_EXTENSION_RE)?.[0]?.toLowerCase();
	if (extension === ".s") return "Assembly";
	if (extension === ".css") return "CSS";
	if (extension === ".ts") return "TypeScript";
	if ([".js", ".mjs", ".cjs"].includes(extension ?? "")) return "JavaScript";
	if (extension === ".sh") return "Shell";
	if (extension === ".log") return "Log";
	if (extension === ".html") return "HTML";
	if (isLinuxProjectTextPath(value)) return "Linux text";
	if (extension === ".c") return "C";
	if ([".cpp", ".cc", ".cxx"].includes(extension ?? "")) return "C++";
	if ([".h", ".hpp"].includes(extension ?? "")) return "Header";
	if (extension === ".csv") return "CSV";
	if (extension === ".tsv") return "TSV";
	if (extension === ".java") return "Java";
	if (extension === ".json") return "JSON";
	if (extension === ".md") return "Markdown";
	if ([".txt", ".in", ".out", ".expected", ".xml"].includes(extension ?? ""))
		return "Text";
	if (IMAGE_EXTENSION_RE.test(value)) return "Image";
	if (value.startsWith("music/")) return "Music";
	if (AUDIO_FILE_RE.test(value)) return "Sound";
	return "Python";
}

export function baseName(path: string) {
	return path.split("/").filter(Boolean).at(-1) ?? path;
}

export function getPythonIdeRunnableFile(
	project: Pick<PythonIdeProject, "activeFileName" | "files"> &
		Partial<Pick<PythonIdeProject, "mode">>
) {
	const mode = project.mode ?? "python";
	if (mode === "java") return getJavaIdeRunnableFile(project);
	if (mode === "karel") return getKarelIdeRunnableFile(project);

	return (
		project.files.find(
			file =>
				file.name === project.activeFileName &&
				isPythonIdeRunnableFile(file.name, mode)
		) ??
		project.files.find(file => isPythonIdeRunnableFile(file.name, mode)) ??
		null
	);
}

function getJavaIdeRunnableFile(
	project: Pick<PythonIdeProject, "activeFileName" | "files">
) {
	const javaFiles = project.files.filter(file =>
		isPythonIdeJavaFile(file.name)
	);
	const activeFile = javaFiles.find(
		file => file.name === project.activeFileName
	);
	const mainFile = javaFiles.find(file => file.name === "Main.java");

	if (activeFile && hasJavaMainMethod(activeFile)) return activeFile;
	if (mainFile && hasJavaMainMethod(mainFile)) return mainFile;
	return (
		javaFiles.find(hasJavaMainMethod) ||
		mainFile ||
		activeFile ||
		javaFiles[0] ||
		null
	);
}

function getKarelIdeRunnableFile(
	project: Pick<PythonIdeProject, "activeFileName" | "files">
) {
	const javaFiles = project.files.filter(file =>
		isPythonIdeJavaFile(file.name)
	);
	const activeFile = javaFiles.find(
		file => file.name === project.activeFileName
	);
	const myProgramFile = javaFiles.find(
		file => file.name === "MyProgram.java"
	);
	const algoFile = javaFiles.find(file => file.name === "Algo.java");

	if (activeFile && isLikelyKarelEntryFile(activeFile)) return activeFile;
	if (myProgramFile && isLikelyKarelEntryFile(myProgramFile))
		return myProgramFile;
	if (algoFile && isLikelyKarelEntryFile(algoFile)) return algoFile;
	return (
		javaFiles.find(isLikelyKarelEntryFile) ||
		myProgramFile ||
		algoFile ||
		activeFile ||
		javaFiles[0] ||
		null
	);
}

function hasJavaMainMethod(file: Pick<PythonIdeFile, "content">) {
	return hasJavaMainSignature(javaEntryPointSearchText(file));
}

function hasJavaMainSignature(source: string) {
	for (const match of source.matchAll(JAVA_MAIN_METHOD_RE)) {
		const modifiers = match[1]?.trim().split(/\s+/) ?? [];
		if (modifiers.includes("public") && modifiers.includes("static"))
			return true;
	}
	return false;
}

function isLikelyKarelEntryFile(file: Pick<PythonIdeFile, "content">) {
	const searchText = javaEntryPointSearchText(file);
	return (
		hasJavaMainSignature(searchText) ||
		(KAREL_CLASS_RE.test(searchText) &&
			KAREL_RUN_METHOD_RE.test(searchText))
	);
}

function javaEntryPointSearchText(file: Pick<PythonIdeFile, "content">) {
	if (file.content.length > 200000) return "";
	const source = file.content;
	const parts: string[] = [];
	let index = 0;
	let start = 0;
	while (index < source.length) {
		const character = source[index];
		const block = source.startsWith("/*", index);
		const line = source.startsWith("//", index);
		if (!block && !line && character !== '"' && character !== "'") {
			index += 1;
			continue;
		}
		parts.push(source.slice(start, index), " ");
		if (block) {
			const end = source.indexOf("*/", index + 2);
			index = end < 0 ? source.length : end + 2;
		} else if (line) {
			index += 2;
			while (
				index < source.length &&
				source[index] !== "\n" &&
				source[index] !== "\r"
			) {
				index += 1;
			}
		} else {
			const delimiter = source.startsWith('"""', index)
				? '"""'
				: character!;
			index += delimiter.length;
			while (index < source.length) {
				if (source[index] === "\\") {
					index += 2;
				} else if (source.startsWith(delimiter, index)) {
					index += delimiter.length;
					break;
				} else {
					index += 1;
				}
			}
		}
		start = index;
	}
	parts.push(source.slice(start));
	return parts.join("");
}
