<script setup lang="ts">
import type { EditorState as CodeEditorState } from "@codemirror/state";
import type { EditorView as CodeEditorView } from "@codemirror/view";
import type { CodeIdeAccountScope } from "@/modules/codeIdeAccountScope";
import type { IdeFailure, IdeMode, IdeStage } from "@/modules/ideDiagnostics";
import type { KarelWallSide, KarelWorldState } from "@/modules/javaIdeRuntime";
import type { PythonCodeMirrorAssetCompletionNames } from "@/modules/pythonCodeMirror";
import type {
	PythonIdeFile,
	PythonIdeMode,
	PythonIdeProject,
	PythonIdeProjectMetadata,
	PythonIdeProjectReview,
	PythonIdeProjectReviewMetadata,
	PythonIdeProjectTemplate
} from "@/modules/pythonIde";
import type { PythonIdeCourseAssetPack } from "@/modules/pythonIdeCourseAssets";
import type { PythonIdeRecoveryDraft } from "@/modules/pythonIdeRecovery";
import { faGear } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
import { storeToRefs } from "pinia";
import {
	computed,
	nextTick,
	onBeforeUnmount,
	onMounted,
	ref,
	shallowRef,
	watch
} from "vue";
import { useRoute, useRouter } from "vue-router";
import IdeDiagnosticsControls from "@/components/IdeDiagnosticsControls.vue";
import IdeEnvironmentSelect from "@/components/IdeEnvironmentSelect.vue";
import IdeStarterPicker from "@/components/IdeStarterPicker.vue";
import WorkspaceDisclosure from "@/components/WorkspaceDisclosure.vue";
import WorkspaceHeader from "@/components/WorkspaceHeader.vue";
import { assemblyBuildInstructions } from "@/modules/assemblyBuildInstructions";
import { cBuildInstructions } from "@/modules/cBuildInstructions";
import { codeIdeModes } from "@/modules/codeIdeModes";
import { cppBuildInstructions } from "@/modules/cppBuildInstructions";
import {
	createIdeDiagnostics,
	sanitizeIdeError
} from "@/modules/ideDiagnostics";
import { startJavaPreview } from "@/modules/javaIdeWorker";

import { javascriptCourseResource } from "@/modules/javascriptCourseResources";
import { javascriptSqlProject } from "@/modules/javascriptSqlResources";
import { createKarelWorldPlaybackController } from "@/modules/karelWorldPlayback";
import { linuxBuildInstructions } from "@/modules/linuxBuildInstructions";
import { localCourseRunInstructions } from "@/modules/localCourseRunInstructions";
import {
	machineLearningNativeResource,
	machineLearningNativeRunInstructions
} from "@/modules/machineLearningNativeInstructions";
import {
	addPythonIdeClassroomSections,
	createPythonIdeProject,
	createRemotePythonIdeProject,
	deleteRemotePythonIdeProject,
	fetchPythonIdeProject,
	fetchPythonIdeProjects,
	fetchSharedPythonIdeProject,
	fetchVisiblePythonIdeProjectReview,
	fetchVisiblePythonIdeProjectReviews,
	getPythonIdeAssetDataUrl,
	getPythonIdeDefaultFileContent,
	getPythonIdeModeLabel,
	getPythonIdeProjectKindLabel,
	getPythonIdeRunnableFile,
	GuestProjectConflict,
	guestProjectPrefix,
	isPythonIdeBinaryAssetFile,
	isPythonIdeBlueJProject,
	isPythonIdeJavaFile,
	isPythonIdeRunnableFile,
	isPythonIdeTextFile,
	isValidPythonFileName,
	loadLocalPythonProjectsAsync,
	loadPythonIdeStarterFilesFromGitHub,
	normalizeImportedPythonIdeFileName,
	normalizePythonFileName,
	normalizePythonIdeMode,
	pythonIdeAllowedFileExtensions,
	pythonIdeFileUploadAccept,
	pythonIdeModeForCourseId,
	pythonIdeProjectToPayload,
	resolvePythonIdeActiveFileName,
	updateRemotePythonIdeProject,
	updateRemotePythonIdeProjectShare,
	writeGuestProject
} from "@/modules/pythonIde";
import {
	loadPythonIdeCourseAssetPack,
	normalizePythonIdeAssetLookupPath
} from "@/modules/pythonIdeCourseAssets";
import {
	acknowledgePythonIdeRecoveryDraft,
	loadPythonIdeRecoveryDrafts,
	savePythonIdeRecoveryDraft
} from "@/modules/pythonIdeRecovery";
import { primePythonRuntimeConnection } from "@/modules/pythonIdeRuntimeHints";
import {
	preparePythonSandbox,
	sandboxRun,
	startPythonSandbox,
	unchangedRunFiles
} from "@/modules/pythonSandbox";
import { rustBuildInstructions } from "@/modules/rustBuildInstructions";
import { swiftBuildInstructions } from "@/modules/swiftBuildInstructions";
import { bronzePythonFileIoForKey } from "@/modules/usacoBronzeRequiredPacks";
import {
	formatPythonRuntimeError,
	usePythonArtifacts
} from "@/modules/usePythonArtifacts";
import { webBuildInstructions } from "@/modules/webBuildInstructions";
import { webCourseResource } from "@/modules/webProjectResources";
import { useAppStore } from "@/stores/app";

const props = defineProps<{ accountScope?: CodeIdeAccountScope }>();
const localAccountController = new AbortController();
const accountScope = props.accountScope ?? {
	ownerKey: null,
	signal: localAccountController.signal
};
const sandboxHost = ref<HTMLElement | null>(null);
const sandboxActive = ref(false);
const sandboxPresent = ref(false);
let standby: ReturnType<typeof preparePythonSandbox> | null = null;
let activeSandbox: ReturnType<typeof startPythonSandbox> | null = null;
let activeJavaPreview: ReturnType<typeof startJavaPreview> | null = null;

type PythonCodeEditorModules = [
	typeof import("@codemirror/view"),
	typeof import("@codemirror/state"),
	typeof import("@/modules/pythonCodeMirror")
];

interface OutputLine {
	id: number;
	kind: "stdout" | "stderr" | "system";
	text: string;
}

interface KarelWorldCell {
	avenue: number;
	beeperCount: number;
	key: string;
	paintColor: string;
	street: number;
	walls: Record<KarelWallSide, boolean>;
}

interface CodeEditorViewState {
	mainIndex: number;
	ranges: Array<{ anchor: number; head: number }>;
	scrollLeft: number;
	scrollTop: number;
}

type PythonIdeAssetFolder = "images" | "music" | "sounds";
const imageAssetExtensions = [".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp"];
const audioAssetExtensions = [".wav", ".mp3", ".ogg"];
const assetCompletionExtensionMap = {
	images: imageAssetExtensions,
	music: audioAssetExtensions,
	sounds: audioAssetExtensions
} satisfies Record<PythonIdeAssetFolder, string[]>;
const maxPythonIdeProjectFiles = 40;
const maxImportedTextFileBytes = 512 * 1024;
const maxImportedBinaryFileBytes = 2 * 1024 * 1024;
const maxImportedBlueJArchiveBytes = 4 * 1024 * 1024;
const maxOutputLines = 500;
const maxOutputTextLength = 12000;
const maxCodeEditorViewStates = 120;
const pythonIdeAutoSaveStorageKey = "classes-python-ide-autosave";
const pythonIdeCodeRecommendationsStorageKey =
	"classes-python-ide-code-recommendations";
const pythonIdeEditorLineWrapStorageKey = "classes-python-ide-editor-line-wrap";
const pythonIdeEditorViewStateStoragePrefix =
	"classes-python-ide-editor-view-state";
const pythonIdeExpandedWorkspaceStorageKey =
	"classes-python-ide-expanded-workspace";
const pythonIdeSplitPercentStorageKey = "classes-python-ide-split-percent";
const blueJProjectArchiveUploadAccept =
	".zip,application/zip,application/x-zip-compressed";
const blueJHomeUrl = "https://www.bluej.org/";
const blueJSourceUrl = "https://github.com/k-pet-group/BlueJ-Greenfoot";
const blueJClassNameRegex =
	/\b(?:public\s+)?(?:abstract\s+|final\s+)?class\s+([A-Z_$][\w$]*)/;
const blueJMainMethodRegex =
	/\bmain\s*\(\s*(?:\w+\s*\[\s*\]\s+\w+|\w+\s+\w+\s*\[\s*\]|\w+\s*\.\.\.\s+\w+)/;
const defaultCodeSplitPercent = 54;
const defaultDrawingCodeSplitPercent = 42;
const minCodeSplitPercent = 28;
const maxCodeSplitPercent = 72;
const karelPlaybackFrameDelayMs = 650;
const outputEntryTruncatedMessage =
	"\n[Output truncated to keep the browser responsive.]";
const outputHistoryTrimmedMessage =
	"Earlier output was hidden to keep the browser responsive.";
const pythonTracebackFrameRegex = /File "([^"]+)", line (\d+)/g;
const app = useAppStore();
const route = useRoute();
const router = useRouter();
const { currentUser } = storeToRefs(app);

const projects = ref<PythonIdeProject[]>([]);
const projectCatalog = ref<PythonIdeProjectMetadata[]>([]);
const visibleProjectReviews = ref<PythonIdeProjectReview[]>([]);
const visibleProjectReviewCatalog = ref<PythonIdeProjectReviewMetadata[]>([]);
const selectedProjectID = ref("");
const selectedReviewFileName = ref("");
const newFileName = ref("");
const inputText = ref("");
const outputLines = ref<OutputLine[]>([]);
const consoleExpanded = ref(false);
const { runtimeArtifacts, appendArtifact } = usePythonArtifacts(appendOutput);
const karelWorld = ref<KarelWorldState | null>(null);
const isLoading = ref(true);
const pendingRouteProject = ref<{
	kind: "course" | "share" | "standalone";
	localOnly: boolean;
	routeKey: string;
} | null>(null);
const isSaving = ref(false);
const openingProject = ref(false);
const deletingProject = ref(false);
const projectBusy = computed(
	() => openingProject.value || deletingProject.value
);
const isDownloading = ref(false);
const isSharing = ref(false);
const isRunning = ref(false);
const showProjectMenu = ref(false);
const showFileTools = ref(false);
const fileDialog = ref<HTMLDialogElement>();
const fileDecision = ref<{ name: string; replace: boolean; rename: string }>();
let finishDecision: ((value: string | null) => void) | undefined;

async function askFileDecision(name: string, replace: boolean) {
	if (finishDecision) return null;
	const extension = name.lastIndexOf(".");
	fileDecision.value = {
		name,
		replace,
		rename:
			extension > 0
				? `${name.slice(0, extension)}_copy${name.slice(extension)}`
				: `${name}_copy`
	};
	await nextTick();
	return new Promise<string | null>(resolve => {
		finishDecision = resolve;
		fileDialog.value?.showModal();
	});
}
function decideFile(value: string | null) {
	fileDialog.value?.close();
	finishDecision?.(value);
	finishDecision = undefined;
	fileDecision.value = undefined;
}
const showIdeSettings = ref(false);
const autoSaveEnabled = ref(loadPythonIdeAutoSavePreference());
const codeRecommendationsEnabled = ref(
	loadPythonIdeCodeRecommendationsPreference()
);
const editorLineWrapEnabled = ref(loadPythonIdeEditorLineWrapPreference());
const ideExpanded = ref(loadPythonIdeExpandedWorkspacePreference());
const ideSplitPercent = ref(loadPythonIdeSplitPercentPreference());
const isResizingIdeSplit = ref(false);
const deleteCandidateProjectID = ref("");
const deleteCandidateRevision = ref<number>();
const staleDeletions = new Map<string, number | undefined>();
const deleteConfirmText = ref("");
const sidebarCollapsed = ref(true);
const mobileProjectsOpen = ref(false);
const mobileView = ref<"code" | "canvas" | "console">("code");
const stopRequested = ref(false);
const saveMessage = ref("Loading workspace");
const saveProblem = ref("");
const otherTabChanged = ref(false);
let guestChannel: BroadcastChannel | undefined;
const failedDrafts = new Map<string, PythonIdeRecoveryDraft>();
const recoveryCheckpoints = new WeakMap<
	PythonIdeProject,
	Promise<PythonIdeRecoveryDraft>
>();
const routeProjectImportError = ref("");
const runMessage = ref("Ready");
const diagnosticStage = ref<IdeStage>("idle");
const diagnosticPythonVersion = ref("not-loaded");
const diagnosticFailure = ref<{
	stage: IdeStage;
	mode: IdeMode;
	failure: IdeFailure;
} | null>(null);

const shareMessage = ref("");
const storagePersistenceMessage = ref("Checking local save protection");
const storagePersistenceStatus = ref<
	"best-effort" | "checking" | "persistent" | "unsupported"
>("checking");
const codeEditorHostRef = ref<HTMLDivElement | null>(null);
const ideGridRef = ref<HTMLDivElement | null>(null);
const ideSettingsRef = ref<HTMLDivElement | null>(null);
const settingsTrigger = ref<HTMLButtonElement | null>(null);
const settingsClose = ref<HTMLButtonElement | null>(null);
const blueJArchiveInputRef = ref<HTMLInputElement | null>(null);
const canvasRef = ref<HTMLCanvasElement | null>(null);
const karelWorldRef = ref<HTMLDivElement | null>(null);
const editorCursorCount = ref(1);
const outputCounter = ref(0);
const codeEditorViewStates = new Map<string, CodeEditorViewState>();
const codeEditorStateSnapshots = new Map<string, CodeEditorState>();
const karelWorldPlaybackController = createKarelWorldPlaybackController({
	delayMs: karelPlaybackFrameDelayMs,
	showStep(step, stepNumber, stepCount) {
		karelWorld.value = step;
		runMessage.value = `Karel step ${stepNumber} of ${stepCount}`;
	}
});

let saveTimer: ReturnType<typeof window.setTimeout> | null = null;
let localSnapshotTimer: ReturnType<typeof window.setTimeout> | null = null;
let saveInFlight: Promise<void> | null = null;
let saveQueued = false;
let suppressAutoSave = false;
const pendingSaveProjectIDs = new Set<string>();
const unsyncedProjectIDs = new Set<string>();
const recoveryDraftsForLocalProjects = new Map<
	string,
	PythonIdeRecoveryDraft
>();
let activePythonIdeRunID = 0;
let expectedSelectedProjectIDMigration: { from: string; to: string } | null =
	null;
let codeEditorView: CodeEditorView | null = null;
let syncingCodeMirrorContent = false;
let useFreshCodeEditorStateOnNextReset = false;
let codeEditorModulesPromise: Promise<PythonCodeEditorModules> | null = null;
let codeEditorResetToken = 0;
let activeCodeEditorViewStateKey = "";
let projectLoadRunID = 0;
let ideSplitPointerID: number | null = null;

function loadPythonCodeEditorModules() {
	codeEditorModulesPromise ??= Promise.all([
		import("@codemirror/view"),
		import("@codemirror/state"),
		import("@/modules/pythonCodeMirror")
	]);
	return codeEditorModulesPromise;
}

function readIdePreference(key: string) {
	try {
		return window.localStorage.getItem(key);
	} catch {
		return null;
	}
}
function storeIdePreference(key: string, value: string) {
	try {
		window.localStorage.setItem(key, value);
	} catch {
		saveMessage.value = "Could not remember this setting on this device.";
	}
}
function loadPythonIdeAutoSavePreference() {
	if (typeof window === "undefined") return true;
	return readIdePreference(pythonIdeAutoSaveStorageKey) !== "off";
}

function persistPythonIdeAutoSavePreference(enabled: boolean) {
	if (typeof window === "undefined") return;
	storeIdePreference(pythonIdeAutoSaveStorageKey, enabled ? "on" : "off");
}

function loadPythonIdeCodeRecommendationsPreference() {
	if (typeof window === "undefined") return true;
	return readIdePreference(pythonIdeCodeRecommendationsStorageKey) !== "off";
}

function persistPythonIdeCodeRecommendationsPreference(enabled: boolean) {
	if (typeof window === "undefined") return;
	storeIdePreference(
		pythonIdeCodeRecommendationsStorageKey,
		enabled ? "on" : "off"
	);
}

function loadPythonIdeEditorLineWrapPreference() {
	if (typeof window === "undefined") return true;
	return readIdePreference(pythonIdeEditorLineWrapStorageKey) !== "off";
}

function persistPythonIdeEditorLineWrapPreference(enabled: boolean) {
	if (typeof window === "undefined") return;
	storeIdePreference(
		pythonIdeEditorLineWrapStorageKey,
		enabled ? "on" : "off"
	);
}

function loadPythonIdeExpandedWorkspacePreference() {
	if (typeof window === "undefined") return false;
	return readIdePreference(pythonIdeExpandedWorkspaceStorageKey) === "on";
}

function persistPythonIdeExpandedWorkspacePreference(enabled: boolean) {
	if (typeof window === "undefined") return;
	storeIdePreference(
		pythonIdeExpandedWorkspaceStorageKey,
		enabled ? "on" : "off"
	);
}

function loadPythonIdeSplitPercentPreference() {
	if (typeof window === "undefined") return null;
	const storedValue = readIdePreference(pythonIdeSplitPercentStorageKey);
	if (!storedValue?.trim()) return null;
	const value = Number(storedValue);
	if (!Number.isFinite(value)) return null;
	return clampIdeSplitPercent(value);
}

function persistPythonIdeSplitPercentPreference(value: number) {
	if (typeof window === "undefined") return;
	storeIdePreference(
		pythonIdeSplitPercentStorageKey,
		String(Math.round(value))
	);
}

function storageManagerWithPersistence() {
	if (typeof navigator === "undefined") return null;
	if (!navigator.storage?.persist || !navigator.storage.persisted)
		return null;
	return navigator.storage;
}

async function refreshPythonIdeStoragePersistenceStatus() {
	const storageManager = storageManagerWithPersistence();
	if (!storageManager) {
		storagePersistenceStatus.value = "unsupported";
		storagePersistenceMessage.value =
			"Your browser does not expose persistent local project storage.";
		return;
	}

	storagePersistenceStatus.value = "checking";
	try {
		const persisted = await storageManager.persisted();
		storagePersistenceStatus.value = persisted
			? "persistent"
			: "best-effort";
		storagePersistenceMessage.value = persisted
			? "Local project saves are protected from automatic browser cleanup."
			: "Local project saves use normal browser storage and may be cleared if the browser needs space.";
	} catch {
		storagePersistenceStatus.value = "unsupported";
		storagePersistenceMessage.value =
			"Could not check local project storage protection in this browser.";
	}
}

function codeEditorViewStateStorageKey(userID: string | null) {
	return `${pythonIdeEditorViewStateStoragePrefix}:${userID ?? "guest"}`;
}

function isCodeEditorViewState(value: unknown): value is CodeEditorViewState {
	if (!value || typeof value !== "object") return false;
	const candidate = value as Partial<CodeEditorViewState>;
	return (
		Number.isInteger(candidate.mainIndex) &&
		Number.isFinite(candidate.scrollLeft) &&
		Number.isFinite(candidate.scrollTop) &&
		Array.isArray(candidate.ranges) &&
		candidate.ranges.every(range => {
			const candidateRange = range as Partial<
				CodeEditorViewState["ranges"][number]
			>;
			return (
				Number.isInteger(candidateRange.anchor) &&
				Number.isInteger(candidateRange.head)
			);
		})
	);
}

function loadPersistedCodeEditorViewStates(userID: string | null) {
	codeEditorViewStates.clear();
	if (typeof window === "undefined") return;

	try {
		const raw = window.localStorage.getItem(
			codeEditorViewStateStorageKey(userID)
		);
		if (!raw) return;
		const parsed = JSON.parse(raw) as Array<[string, unknown]>;
		if (!Array.isArray(parsed)) return;

		for (const [key, state] of parsed) {
			if (typeof key !== "string" || !isCodeEditorViewState(state))
				continue;
			codeEditorViewStates.set(key, state);
			if (codeEditorViewStates.size >= maxCodeEditorViewStates) break;
		}
	} catch {
		codeEditorViewStates.clear();
	}
}

function persistCodeEditorViewStates(userID: string | null) {
	if (typeof window === "undefined") return;
	try {
		window.localStorage.setItem(
			codeEditorViewStateStorageKey(userID),
			JSON.stringify([...codeEditorViewStates])
		);
	} catch (error) {
		console.warn("Could not persist Code IDE editor view state.", error);
	}
}

const selectedProject = computed(() => {
	const selected = projects.value.find(
		project => project._id === selectedProjectID.value
	);
	if (selected) return selected;
	return selectedProjectID.value ? null : (projects.value[0] ?? null);
});

const javaInstructions =
	shallowRef<
		typeof import("@/modules/javaNativeBuildInstructions").javaNativeBuildInstructions
	>();
async function loadJavaInstructions() {
	javaInstructions.value ??= (
		await import("@/modules/javaNativeBuildInstructions")
	).javaNativeBuildInstructions;
	return javaInstructions.value;
}
const javaCourseProject = computed(
	() =>
		selectedProject.value?.mode === "java" &&
		Boolean(
			selectedProject.value.courseProjectKey ||
			selectedProject.value.starterUrl
		)
);
watch(
	javaCourseProject,
	needed => {
		if (needed) {
			void loadJavaInstructions().catch(() => {
				saveProblem.value =
					"Could not load Java instructions. Try again.";
			});
		}
	},
	{ immediate: true }
);
const selectedNativeJavaInstructions = computed(() =>
	javaCourseProject.value
		? javaInstructions.value?.(
				selectedProject.value?.courseProjectKey,
				selectedProject.value?.starterUrl
			)
		: null
);

const selectedPythonFileIoPack = computed(() => {
	const project = selectedProject.value;
	return project?.mode === "python"
		? bronzePythonFileIoForKey(project.courseProjectKey)
		: null;
});

const activeFile = computed(() => {
	const project = selectedProject.value;
	if (!project) return null;
	const activeFileName = resolvePythonIdeActiveFileName(
		project.files,
		project.activeFileName
	);
	return project.files.find(file => file.name === activeFileName) ?? null;
});

const activeFileContent = computed({
	get: () => activeFile.value?.content ?? "",
	set: (content: string) => {
		if (!activeFile.value || !selectedProject.value) return;
		if (isPythonIdeBinaryAssetFile(activeFile.value)) return;
		activeFile.value.content = content;
		touchSelectedProject();
		scheduleSave();
	}
});

const activeFileDataUrl = computed(() =>
	activeFile.value ? getPythonIdeAssetDataUrl(activeFile.value) : ""
);
const activeFileIsBinaryAsset = computed(() =>
	activeFile.value ? isPythonIdeBinaryAssetFile(activeFile.value) : false
);
const activeFilePreviewKind = computed(() => {
	if (!activeFileDataUrl.value) return "";
	if (activeFileDataUrl.value.startsWith("data:image/")) return "image";
	if (activeFileDataUrl.value.startsWith("data:audio/")) return "audio";
	return "";
});

const selectedVisibleReview = computed(
	() =>
		visibleProjectReviews.value.find(
			review => review.sourceProject === selectedProject.value?._id
		) ?? null
);
const visibleReviewFiles = computed(
	() => selectedVisibleReview.value?.files ?? []
);
const activeVisibleReviewFile = computed(() => {
	const review = selectedVisibleReview.value;
	if (!review) return null;
	const activeFileName =
		selectedReviewFileName.value &&
		review.files.some(file => file.name === selectedReviewFileName.value)
			? selectedReviewFileName.value
			: resolvePythonIdeActiveFileName(
					review.files,
					review.activeFileName
				);
	return review.files.find(file => file.name === activeFileName) ?? null;
});
const activeVisibleReviewFileContent = computed(() => {
	const file = activeVisibleReviewFile.value;
	if (!file) return "";
	if (isPythonIdeBinaryAssetFile(file))
		return `[Imported asset: ${file.name}]`;
	return file.content;
});

const canSyncToAccount = computed(() => !!accountScope.ownerKey);
const syncDestinationLabel = computed(() =>
	accountScope.ownerKey?.startsWith("courseCodeLearner:")
		? "course workspace"
		: "account"
);
const syncedSaveMessage = computed(
	() => `Synced to ${syncDestinationLabel.value}`
);
const storageUserID = computed(() => accountScope.ownerKey);
const sortedProjects = computed(() =>
	(canSyncToAccount.value && projectCatalog.value.length
		? [...projectCatalog.value]
		: [...projects.value]
	).sort((left, right) =>
		(right.updatedAt ?? "").localeCompare(left.updatedAt ?? "")
	)
);
const courseLabels =
	shallowRef<typeof import("@/modules/codeIdeProjectLabels")>();
watch(
	() => sortedProjects.value.some(project => project.courseProjectKey),
	async needed => {
		if (!needed || courseLabels.value) return;
		try {
			courseLabels.value = await import("@/modules/codeIdeProjectLabels");
		} catch {
			courseLabels.value = undefined;
		}
	},
	{ immediate: true }
);
function getCodeIdeProjectSubtitle(project: PythonIdeProjectMetadata) {
	return (
		courseLabels.value?.getCodeIdeProjectSubtitle(project) ??
		getPythonIdeProjectKindLabel(project)
	);
}
function getCodeIdeProjectAccessibleLabel(project: PythonIdeProjectMetadata) {
	return (
		courseLabels.value?.getCodeIdeProjectAccessibleLabel(project) ??
		`${project.title || "Untitled Project"} (${getCodeIdeProjectSubtitle(project)})`
	);
}
const runControlIsStop = computed(() => sandboxActive.value || isRunning.value);
const selectedModeLabel = computed(() =>
	selectedProject.value
		? getPythonIdeProjectKindLabel(selectedProject.value)
		: "Code"
);
const usesNativeMachineLearning = computed(
	() =>
		selectedProject.value?.mode === "data" &&
		machineLearningNativeResource(
			selectedProject.value.starterUrl ?? ""
		) !== null
);
const nativeCourseInstructions = computed(() =>
	localCourseRunInstructions(
		selectedProject.value?.courseProjectKey,
		selectedProject.value?.files
	)
);
const usesNativeSourceWorkspace = computed(
	() =>
		nativeCourseInstructions.value !== null ||
		usesNativeMachineLearning.value ||
		Boolean(selectedNativeJavaInstructions.value) ||
		(selectedProject.value &&
			codeIdeModes[selectedProject.value.mode].execution === "local")
);
const nativeInstructionLabel = computed(() =>
	selectedProject.value?.mode === "linux"
		? "Linux instructions"
		: selectedProject.value?.mode === "web" ||
			  usesNativeMachineLearning.value ||
			  nativeCourseInstructions.value !== null
			? "Run instructions"
			: "Build instructions"
);
const webProjectRequirement = computed(() => {
	const javascript = javascriptCourseResource(
		selectedProject.value?.starterUrl ?? ""
	);
	if (javascript?.project === javascriptSqlProject)
		return "Run the exported lab.sql with SQLite.";
	if (javascript) return "Runs from the exported index.html.";
	const selected = webCourseResource(selectedProject.value?.starterUrl ?? "");
	if (!selected) return "Requires a local web server.";
	if (selected.definition.project === "credit-limit-testing")
		return "Run the exported tests with Node.js 22 or newer.";
	return selected.definition.workflow === "standalone" ||
		selected.definition.workflow === "offline-typescript"
		? "Requires Node.js 24."
		: "Requires Node.js 24 and the complete source repository's lockfile.";
});
const nativeSourceLanguage = computed(() =>
	usesNativeMachineLearning.value
		? "Python"
		: selectedProject.value?.mode === "swift"
			? "SwiftUI"
			: selectedProject.value?.mode === "web"
				? "Web"
				: selectedProject.value?.mode === "rust"
					? "Rust"
					: selectedProject.value?.mode === "linux"
						? "Linux"
						: selectedProject.value?.mode === "assembly"
							? "Assembly (Linux x86-64)"
							: selectedProject.value?.mode === "c"
								? "C17"
								: "C++"
);
const mobileWorkspaceViews = computed(() =>
	usesNativeMachineLearning.value ||
	selectedProject.value?.mode === "web" ||
	selectedProject.value?.mode === "swift" ||
	selectedProject.value?.mode === "rust" ||
	selectedProject.value?.mode === "linux" ||
	selectedProject.value?.mode === "c" ||
	selectedProject.value?.mode === "assembly"
		? (["code", "console"] as const)
		: (["code", "canvas", "console"] as const)
);
watch(
	() =>
		[selectedProject.value?.mode, usesNativeMachineLearning.value] as const,
	([mode, nativeMachineLearning]) => {
		if (
			(nativeMachineLearning ||
				mode === "web" ||
				mode === "swift" ||
				mode === "rust" ||
				mode === "linux" ||
				mode === "c" ||
				mode === "assembly") &&
			mobileView.value === "canvas"
		) {
			mobileView.value = "code";
		}
	}
);
const newFileNamePlaceholder = computed(() => {
	if (selectedProject.value?.mode === "swift")
		return "ContentView.swift, Views/ProfileView.swift or notes.md";
	if (selectedProject.value?.mode === "web")
		return "index.html, main.js or styles.css";
	if (selectedProject.value?.mode === "rust")
		return "src/main.rs, src/helpers.rs or Cargo.toml";
	if (selectedProject.value?.mode === "linux")
		return "task.sh, reports/app 1.log or linux-backup.service";
	if (selectedProject.value?.mode === "assembly")
		return "routine.S, caller.c or include/transform.h";
	if (selectedProject.value?.mode === "c")
		return "main.c, src/helpers.c or include/reading.h";
	if (selectedProject.value?.mode === "cpp")
		return "main.cpp, src/helpers.cpp or include/Helper.h";
	if (selectedProject.value?.mode === "karel")
		return "MyProgram.java, helpers/Helper.java, or world.txt";
	if (selectedProject.value?.mode === "java")
		return "Main.java or src/main/java/Helper.java";
	return "helper.py, helpers/math_tools.py, or data.csv";
});
const usesDrawingCanvas = computed(
	() =>
		selectedProject.value?.mode === "turtle" ||
		selectedProject.value?.mode === "pgzero"
);
const usesGameCanvas = computed(() => selectedProject.value?.mode === "pgzero");
const usesKarelWorld = computed(() => selectedProject.value?.mode === "karel");
const usesVisualOutput = computed(
	() => usesDrawingCanvas.value || usesKarelWorld.value
);
const hasRuntimeVisuals = computed(
	() =>
		usesVisualOutput.value ||
		runtimeArtifacts.value.length > 0 ||
		(sandboxPresent.value && selectedProject.value?.mode === "data")
);
const activeIdeSplitPercent = computed(
	() =>
		ideSplitPercent.value ??
		(usesVisualOutput.value
			? defaultDrawingCodeSplitPercent
			: defaultCodeSplitPercent)
);
const ideGridStyle = computed(() => ({
	"--code-ide-code-column": `${activeIdeSplitPercent.value}%`
}));
const karelWorldStyle = computed(() => ({
	"--karel-cols": `${karelWorld.value?.cols ?? 10}`,
	"--karel-rows": `${karelWorld.value?.rows ?? 10}`
}));
const karelRobotStyle = computed(() => {
	const world = karelWorld.value;
	const robot = world?.robot;
	if (!world || !robot) return {};

	const insetRatio = 0.21;
	const sizeRatio = 0.58;
	const leftPercent = ((robot.avenue - 1 + insetRatio) / world.cols) * 100;
	const topPercent =
		((world.rows - robot.street + insetRatio) / world.rows) * 100;

	return {
		height: `${(sizeRatio / world.rows) * 100}%`,
		left: `${leftPercent}%`,
		top: `${topPercent}%`,
		width: `${(sizeRatio / world.cols) * 100}%`
	};
});
const karelRobotDirectionClass = computed(() => {
	const direction =
		karelWorld.value?.robot?.direction.toLowerCase() ?? "east";
	return `karel-robot--${direction}`;
});
function karelCellStyle(cell: KarelWorldCell) {
	if (!cell.paintColor) return undefined;
	return { "--karel-cell-color": cell.paintColor };
}
function karelCellAriaLabel(cell: KarelWorldCell) {
	const label = `Street ${cell.street}, avenue ${cell.avenue}`;
	return cell.paintColor ? `${label}, painted ${cell.paintColor}` : label;
}
const karelWorldCells = computed<KarelWorldCell[]>(() => {
	const world = karelWorld.value;
	if (!world) return [];

	const beepers = new Map(
		world.beepers.map(beeper => [
			karelCellKey(beeper.street, beeper.avenue),
			beeper.count
		])
	);
	const paints = new Map(
		(world.paints ?? []).map(paint => [
			karelCellKey(paint.street, paint.avenue),
			paint.color
		])
	);
	const wallMap = new Map<string, Set<KarelWallSide>>();
	for (const wall of world.walls) {
		const key = karelCellKey(wall.street, wall.avenue);
		const walls = wallMap.get(key) ?? new Set<KarelWallSide>();
		walls.add(wall.side);
		wallMap.set(key, walls);
	}

	const cells: KarelWorldCell[] = [];
	for (let street = world.rows; street >= 1; street -= 1) {
		for (let avenue = 1; avenue <= world.cols; avenue += 1) {
			const key = karelCellKey(street, avenue);
			const walls = wallMap.get(key) ?? new Set<KarelWallSide>();
			cells.push({
				avenue,
				beeperCount: beepers.get(key) ?? 0,
				key,
				paintColor: paints.get(key) ?? "",
				street,
				walls: {
					east: walls.has("east"),
					north: walls.has("north"),
					south: walls.has("south"),
					west: walls.has("west")
				}
			});
		}
	}
	return cells;
});
const requestedCourseId = computed(() =>
	typeof route.query.course === "string" ? route.query.course : ""
);
const returnLessonHash = computed(() => {
	const lesson = route.query.lesson;
	return typeof lesson === "string" &&
		lesson.length <= 250 &&
		/^[\w-]+$/.test(lesson)
		? `#${lesson}`
		: `#${requestedCourseId.value}`;
});
const returnLessonRoute = computed(() => {
	const course = requestedCourseId.value;
	const hash = returnLessonHash.value;
	return {
		path: "/courses",
		hash,
		// Classroom editions can share their original lesson IDs with another course.
		query:
			hash === `#${course}` || hash.startsWith(`#${course}-`)
				? undefined
				: { course }
	};
});
const requestedCourseProjectKey = computed(() =>
	typeof route.query.projectKey === "string" ? route.query.projectKey : ""
);
const requestedClassroomSource = computed(() =>
	typeof route.query.classroomSource === "string"
		? route.query.classroomSource
		: ""
);
const requestedStarterUrl = computed(() => {
	if (typeof route.query.starterUrl === "string")
		return route.query.starterUrl;

	const classroomSource = requestedClassroomSource.value;
	if (
		!classroomSource ||
		classroomSource.includes("..") ||
		!/^[\w./-]+$/.test(classroomSource)
	) {
		return "";
	}
	return `https://github.com/instruction-material/${classroomSource}`;
});
const requestedStarterTitle = computed(() =>
	typeof route.query.starterTitle === "string" ? route.query.starterTitle : ""
);
const requestedStarterLabel = computed(() =>
	typeof route.query.starterLabel === "string" ? route.query.starterLabel : ""
);
const requestedClassroomProject = computed(() => route.query.classroom === "1");
const requestedCourseStarter = computed(() => route.query.starter === "course");
const requestedShareID = computed(() =>
	typeof route.query.share === "string" ? route.query.share.trim() : ""
);
const requestedTemplate = computed<PythonIdeProjectTemplate>(() => {
	const rawTemplate =
		typeof route.query.template === "string" ? route.query.template : "";
	const rawMode =
		typeof route.query.mode === "string" ? route.query.mode : "";
	if (rawTemplate === "bluej" || rawMode === "bluej") return "bluej";
	if (rawTemplate === "circle-art") return "circle-art";
	if (rawTemplate === "classroom-project") return "classroom-project";
	if (rawTemplate === "course" && requestedCourseStarter.value)
		return "course";
	if (rawTemplate === "demo") return "demo";
	if (rawTemplate === "event-reference") return "event-reference";
	if (rawTemplate === "melody-reference") return "melody-reference";
	if (
		rawTemplate === "karel-robot-walkthrough-reference" ||
		rawTemplate === "karel-parameterized-robot-moves-reference"
	) {
		return rawTemplate;
	}
	if (rawTemplate === "record-reference") return "record-reference";
	if (rawTemplate === "firework-festival") return "firework-festival";
	if (rawTemplate === "flower-garden") return "flower-garden";
	if (rawTemplate === "maze-explorer") return "maze-explorer";
	if (rawTemplate === "neon-trail") return "neon-trail";
	if (rawTemplate === "outline") return "outline";
	if (rawTemplate === "picasso") return "picasso";
	if (rawTemplate === "spiral-galaxy") return "spiral-galaxy";
	if (rawTemplate === "turtle-race") return "turtle-race";
	if (rawTemplate === "triangle-motion") return "triangle-motion";
	return "blank";
});
const requestedStarterMode = computed(() => {
	const rawMode =
		typeof route.query.mode === "string" ? route.query.mode : "";
	const courseMode = pythonIdeModeForCourseId(requestedCourseId.value);
	return normalizePythonIdeMode(rawMode, courseMode ?? "turtle");
});
const selectedProjectShareLink = computed(() => {
	const shareID =
		selectedProject.value?.shared && selectedProject.value.shareID
			? selectedProject.value.shareID
			: "";
	return shareID ? codeIdeShareUrl(shareID) : "";
});
const selectedProjectCanExportToBlueJ = computed(() =>
	selectedProject.value ? selectedProject.value.mode === "java" : false
);
const selectedProjectCanShowBlueJIntegration = computed(() =>
	selectedProject.value
		? selectedProject.value.mode === "java" ||
			selectedProject.value.mode === "karel"
		: false
);
const selectedProjectIsBlueJ = computed(() =>
	selectedProject.value
		? isPythonIdeBlueJProject(selectedProject.value)
		: false
);
const selectedProjectBlueJDescription = computed(() => {
	if (selectedProjectIsBlueJ.value) {
		return "This project is BlueJ-ready: download a ZIP with package.bluej for desktop object-bench work, then import the ZIP back here after class.";
	}
	if (selectedProjectCanExportToBlueJ.value) {
		return "Export this Java project as a BlueJ-ready ZIP with package.bluej, source files, and README notes.";
	}
	return "Practice Karel in the browser, or open a BlueJ desktop starter for object-bench inspection.";
});
const selectedBlueJClassTargets = computed(() => {
	const project = selectedProject.value;
	if (!project) return [];

	return project.files
		.filter(file => isPythonIdeJavaFile(file.name))
		.map(file => {
			const fallbackName =
				file.name
					.split("/")
					.filter(Boolean)
					.at(-1)
					?.replace(/\.java$/i, "") || file.name;
			return {
				fileName: file.name,
				hasMainMethod: blueJMainMethodRegex.test(file.content),
				name:
					file.content.match(blueJClassNameRegex)?.[1] ?? fallbackName
			};
		})
		.slice(0, 8);
});

function codeIdeShareUrl(shareID: string) {
	const sharePath = `/ide?share=${encodeURIComponent(shareID)}`;
	if (typeof window === "undefined") return sharePath;
	return new URL(sharePath, window.location.origin).toString();
}

function karelCellKey(street: number, avenue: number) {
	return `${street}:${avenue}`;
}

function clearKarelWorldPlayback() {
	karelWorldPlaybackController.clear();
}

function playKarelWorldSteps(
	steps: KarelWorldState[] | undefined,
	shouldContinue: () => boolean
) {
	return karelWorldPlaybackController.play(steps, shouldContinue);
}

function isJavaIdeMode(mode: PythonIdeMode): mode is "java" | "karel" {
	return mode === "java" || mode === "karel";
}

function diagnosticMode(): IdeMode {
	return selectedProjectIsBlueJ.value
		? "bluej"
		: (selectedProject.value?.mode ?? "python");
}
function recordIdeFailure(error: unknown) {
	const stage =
		diagnosticStage.value === "completed"
			? "executing"
			: diagnosticStage.value;
	const mode = diagnosticMode();
	diagnosticFailure.value = {
		stage,
		mode,
		failure: sanitizeIdeError(error, stage, mode)
	};
}
function captureIdeDiagnostics() {
	const last = diagnosticFailure.value;
	return createIdeDiagnostics(
		last?.mode ?? diagnosticMode(),
		last?.stage ?? diagnosticStage.value,
		last?.failure ?? null,
		diagnosticPythonVersion.value
	);
}

function appendOutput(kind: OutputLine["kind"], text: string) {
	if (!text) return;
	if (kind === "stderr") recordIdeFailure(text);
	const outputText =
		text.length > maxOutputTextLength
			? `${text.slice(0, maxOutputTextLength)}${outputEntryTruncatedMessage}`
			: text;

	outputLines.value.push({
		id: outputCounter.value++,
		kind,
		text: outputText
	});
	if (outputLines.value.length <= maxOutputLines) return;

	const visibleOutput = outputLines.value.filter(
		line => line.text !== outputHistoryTrimmedMessage
	);
	outputLines.value = [
		{
			id: outputCounter.value++,
			kind: "system",
			text: outputHistoryTrimmedMessage
		},
		...visibleOutput.slice(-(maxOutputLines - 1))
	];
}

function runtimeWavDownloadName(title: string) {
	const name = title.replace(/^PySynth:\s*/i, "").replace(/[^\w.-]/g, "_");
	return /\.wav$/i.test(name) ? name : `${name || "python-audio"}.wav`;
}

const runLabel = computed(() => {
	const project = selectedProject.value;
	if (!project) return "Run";
	if (usesNativeSourceWorkspace.value) return nativeInstructionLabel.value;
	if (isJavaIdeMode(project.mode)) return "Preview Java";
	const file = getPythonIdeRunnableFile(project);
	return file ? `Run ${file.name}` : "Run";
});
const canRunMain = computed(() => {
	const project = selectedProject.value;
	return (
		project &&
		!usesNativeSourceWorkspace.value &&
		!isJavaIdeMode(project.mode) &&
		getPythonIdeRunnableFile(project)?.name !== "main.py" &&
		project.files.some(file => file.name === "main.py")
	);
});
const sourceZipLabel = computed(() =>
	selectedProjectCanExportToBlueJ.value
		? "Source ZIP"
		: "Download project ZIP"
);
interface ProjectLocation {
	file: string;
	line: number;
}
const runtimeIssue = ref<{
	message: string;
	locations: ProjectLocation[];
	callbackTrace?: string;
	retry: boolean;
}>();
let editorReady = Promise.resolve();
function showRunFailure(message: string, retry = false, callback = false) {
	const names = new Set(selectedProject.value?.files.map(file => file.name));
	const locations: ProjectLocation[] = [];
	for (const match of message.matchAll(pythonTracebackFrameRegex)) {
		const file = (match[1] ?? "").replace(
			/^\/home\/pyodide\/classes_project\//,
			""
		);
		const line = Number(match[2]);
		if (names.has(file) && Number.isSafeInteger(line) && line > 0)
			locations.push({ file, line });
	}
	runtimeIssue.value = {
		message: pythonRuntimeDiagnosticMessage(message),
		locations: locations.slice(-2).reverse(),
		callbackTrace: callback ? message : undefined,
		retry
	};
	runMessage.value = callback ? "Turtle callback failed" : "Run failed";
	if (!callback && window.matchMedia?.("(max-width: 900px)").matches)
		selectMobileView("console");
	const primary = runtimeIssue.value.locations[0];
	if (primary && primary.file === activeFile.value?.name)
		void markPythonRuntimeErrorInEditor(primary);
}
async function goToRunIssue(location: ProjectLocation) {
	if (!selectedProject.value?.files.some(file => file.name === location.file))
		return;
	selectMobileView("code");
	selectFile(location.file);
	await nextTick();
	await editorReady;
	await markPythonRuntimeErrorInEditor(location, true);
}
function pythonRuntimeDiagnosticMessage(message: string) {
	const lines = message
		.split("\n")
		.map(line => line.trim())
		.filter(Boolean);
	return lines.at(-1) ?? "Python run failed.";
}

async function markPythonRuntimeErrorInEditor(
	location: ProjectLocation,
	focus = false
) {
	const [, , codeMirrorModule] = await loadPythonCodeEditorModules();
	const issue = runtimeIssue.value;
	if (
		!codeEditorView ||
		activeFile.value?.name !== location.file ||
		!issue?.locations.includes(location)
	) {
		return;
	}

	const diagnostic = codeMirrorModule.pythonRuntimeDiagnosticForLine(
		codeEditorView.state,
		location.line,
		issue.message
	);
	if (!diagnostic) return;

	codeEditorView.dispatch({
		selection: { anchor: diagnostic.from, head: diagnostic.to },
		scrollIntoView: true,
		effects: codeMirrorModule.pythonRuntimeDiagnosticEffect.of(diagnostic)
	});
	if (focus) codeEditorView.focus();
}

function clearPythonRuntimeDiagnosticInEditor() {
	if (!codeEditorView || !codeEditorModulesPromise) return;

	void codeEditorModulesPromise.then(([, , codeMirrorModule]) => {
		codeEditorView?.dispatch({
			effects: codeMirrorModule.pythonRuntimeDiagnosticEffect.of(null)
		});
	});
}

function mergeRuntimeProjectFiles(
	project: PythonIdeProject,
	files: PythonIdeFile[]
) {
	const currentProject = projects.value.find(
		candidate => candidate._id === project._id
	);
	if (!currentProject || selectedProject.value?._id !== currentProject._id)
		return;

	let changedCount = 0;
	let addedCount = 0;

	for (const file of files) {
		if (
			!isValidPythonFileName(file.name) ||
			!isPythonIdeTextFile(file.name) ||
			isPythonIdeBinaryAssetFile(file)
		) {
			continue;
		}

		const nextFile: PythonIdeFile = {
			name: file.name,
			content: file.content,
			encoding: "text"
		};
		const existingIndex = currentProject.files.findIndex(
			candidate => candidate.name === file.name
		);

		if (existingIndex >= 0) {
			const existingFile = currentProject.files[existingIndex];
			if (
				existingFile?.content === nextFile.content &&
				(existingFile.encoding ?? "text") === nextFile.encoding
			) {
				continue;
			}
			currentProject.files.splice(existingIndex, 1, nextFile);
		} else {
			currentProject.files.push(nextFile);
			addedCount += 1;
		}
		changedCount += 1;
	}

	if (!changedCount) return;
	touchProject(currentProject);
	if (autoSaveEnabled.value) {
		void saveSelectedProject({ force: true });
	} else {
		scheduleSave();
	}
	appendOutput(
		"system",
		`Updated ${changedCount} project file${changedCount === 1 ? "" : "s"}${addedCount ? `, including ${addedCount} new file${addedCount === 1 ? "" : "s"}` : ""}.`
	);
}

function touchProject(project: PythonIdeProject) {
	recoveryCheckpoints.delete(project);
	project.updatedAt = new Date().toISOString();
	if (canSyncToAccount.value) upsertProjectCatalog(project);
}

function touchSelectedProject() {
	if (!selectedProject.value) return;
	touchProject(selectedProject.value);
}

function requestedCourseProject() {
	if (!requestedCourseProjectKey.value) return null;
	return {
		courseID: requestedCourseId.value || undefined,
		courseProjectKey: requestedCourseProjectKey.value,
		courseProjectTitle: requestedStarterTitle.value || undefined,
		starterLabel: requestedStarterLabel.value || undefined,
		starterUrl: requestedStarterUrl.value || undefined
	};
}

type PythonIdeProjectListItem = PythonIdeProject | PythonIdeProjectMetadata;

function projectForRoute(projectList: PythonIdeProjectListItem[]) {
	const request = requestedCourseProject();
	if (!request) return null;
	return (
		projectList.find(
			project => project.courseProjectKey === request.courseProjectKey
		) ?? null
	);
}

function requestedStandaloneProjectKey() {
	if (requestedShareID.value || requestedCourseProjectKey.value) return "";
	const template = requestedTemplate.value;
	if (template === "bluej") return "ide-template:bluej";
	if (
		template === "circle-art" ||
		template === "classroom-project" ||
		template === "demo" ||
		template === "firework-festival" ||
		template === "flower-garden" ||
		template === "maze-explorer" ||
		template === "neon-trail" ||
		template === "outline" ||
		template === "picasso" ||
		template === "spiral-galaxy" ||
		template === "turtle-race" ||
		template === "triangle-motion"
	) {
		return `ide-template:${requestedStarterMode.value}:${template}`;
	}
	return "";
}

function standaloneProjectForRoute(projectList: PythonIdeProjectListItem[]) {
	const key = requestedStandaloneProjectKey();
	if (!key) return null;
	return (
		projectList.find(project => project.courseProjectKey === key) ?? null
	);
}

function standaloneProjectStarterLabel(template: PythonIdeProjectTemplate) {
	if (template === "bluej") return "BlueJ starter";
	if (
		template === "circle-art" ||
		template === "classroom-project" ||
		template === "firework-festival" ||
		template === "flower-garden" ||
		template === "maze-explorer" ||
		template === "neon-trail" ||
		template === "picasso" ||
		template === "spiral-galaxy" ||
		template === "turtle-race" ||
		template === "triangle-motion"
	) {
		return "Guided Turtle project";
	}
	if (template === "demo") return "Demo project";
	if (template === "outline") return "Template project";
	return undefined;
}

function applyStandaloneRouteMetadata(project: PythonIdeProject) {
	const key = requestedStandaloneProjectKey();
	if (!key) return project;

	project.courseProjectKey = key;
	project.courseProjectTitle = project.title;
	project.starterLabel = standaloneProjectStarterLabel(
		requestedTemplate.value
	);
	return project;
}

async function createRequestedCourseProject() {
	const request = requestedCourseProject();
	if (!request) return null;

	let starterFiles: PythonIdeFile[] | undefined;
	if (request.starterUrl) {
		const loadedFiles = await loadPythonIdeStarterFilesFromGitHub(
			request.starterUrl,
			requestedStarterMode.value
		);
		starterFiles = requestedClassroomProject.value
			? addPythonIdeClassroomSections(loadedFiles)
			: loadedFiles;
	}

	return createPythonIdeProject(requestedStarterMode.value, {
		...request,
		files: starterFiles,
		template:
			starterFiles || requestedCourseStarter.value
				? "course"
				: requestedTemplate.value,
		title: request.courseProjectTitle
	});
}

async function importSharedProjectFromRouteIfNeeded(
	localOnly = false,
	loadRunID?: number,
	confirmed = false
) {
	const shareID = requestedShareID.value;
	if (!shareID || !projectLoadIsCurrent(loadRunID)) return false;

	try {
		const availableProjects =
			canSyncToAccount.value && !localOnly
				? projectCatalog.value
				: projects.value;
		const existingProject = availableProjects.find(
			project => project.sharedSourceID === shareID
		);
		if (existingProject) {
			selectedProjectID.value = existingProject._id;
			if (canSyncToAccount.value && !localOnly) {
				await loadRemoteProjectDetail(existingProject._id, loadRunID);
			}
			return true;
		}
		if (!confirmed) {
			queueRouteProjectImport("share", localOnly, loadRunID);
			return false;
		}

		const sharedProject = await fetchSharedPythonIdeProject(shareID);
		if (!projectLoadIsCurrent(loadRunID)) return false;

		const files = sharedProject.files.map(file => ({
			name: file.name,
			content: file.content,
			encoding: file.encoding
		}));
		const project = createPythonIdeProject(sharedProject.mode, {
			files,
			sharedSourceID: shareID,
			starterLabel: "Shared project",
			starterUrl: codeIdeShareUrl(shareID),
			template: "blank",
			title: `Copy of ${sharedProject.title || "Shared Project"}`
		});
		project.activeFileName = resolvePythonIdeActiveFileName(
			project.files,
			sharedProject.activeFileName
		);

		await saveNewProject(project, localOnly, loadRunID);
		if (!projectLoadIsCurrent(loadRunID)) return false;
		appendOutput("system", "Imported a copy of the shared project.");
		saveMessage.value = canSyncToAccount.value
			? "Imported shared project copy"
			: "Imported shared project locally";
		return true;
	} catch (error) {
		if (!projectLoadIsCurrent(loadRunID)) return false;
		const message =
			error instanceof Error
				? error.message
				: "Could not open the shared project.";
		appendOutput("stderr", message);
		saveMessage.value = "Shared project unavailable";
		return false;
	}
}

async function openRouteProjectIfNeeded(
	localOnly = false,
	loadRunID?: number,
	confirmed = false
) {
	if (requestedShareID.value) {
		return importSharedProjectFromRouteIfNeeded(
			localOnly,
			loadRunID,
			confirmed
		);
	}

	const openedCourseProject = await openRequestedCourseProjectIfNeeded(
		localOnly,
		loadRunID,
		confirmed
	);
	if (openedCourseProject) return true;

	return openRequestedStandaloneProjectIfNeeded(
		localOnly,
		loadRunID,
		confirmed
	);
}

function projectLoadIsCurrent(loadRunID?: number) {
	return (
		!accountScope.signal.aborted &&
		(loadRunID === undefined || loadRunID === projectLoadRunID)
	);
}

function currentRouteImportKey() {
	return JSON.stringify([
		route.path,
		requestedCourseId.value,
		requestedCourseProjectKey.value,
		requestedClassroomSource.value,
		requestedClassroomProject.value,
		requestedCourseStarter.value,
		requestedStarterUrl.value,
		requestedStarterTitle.value,
		requestedStarterLabel.value,
		requestedShareID.value,
		requestedTemplate.value,
		requestedStarterMode.value
	]);
}

function queueRouteProjectImport(
	kind: "course" | "share" | "standalone",
	localOnly: boolean,
	loadRunID?: number
) {
	if (!projectLoadIsCurrent(loadRunID)) return;
	routeProjectImportError.value = "";
	pendingRouteProject.value = {
		kind,
		localOnly,
		routeKey: currentRouteImportKey()
	};
}

async function confirmRouteProjectImport() {
	const pending = pendingRouteProject.value;
	if (
		!pending ||
		pending.routeKey !== currentRouteImportKey() ||
		isLoading.value
	) {
		return;
	}

	const loadRunID = projectLoadRunID;
	routeProjectImportError.value = "";
	isLoading.value = true;
	try {
		const previousProjectID = selectedProject.value?._id;
		if (!autoSaveEnabled.value && pendingSaveProjectIDs.size) {
			saveProblem.value =
				"Save your edits before importing another project.";
			return;
		}
		if (pendingSaveProjectIDs.size || saveInFlight) {
			if (saveTimer) window.clearTimeout(saveTimer);
			saveTimer = null;
			cancelLocalProjectSnapshot();
			if (pending.localOnly && canSyncToAccount.value)
				await persistLocalProjects();
			else await savePendingProjects({ force: true });
		}
		if (previousProjectID && unsyncedProjectIDs.has(previousProjectID)) {
			appendOutput(
				"stderr",
				"Save this project before importing another one."
			);
			return;
		}
		if (
			!projectLoadIsCurrent(loadRunID) ||
			pending.routeKey !== currentRouteImportKey()
		) {
			return;
		}

		pendingRouteProject.value = null;
		suppressAutoSave = true;
		const opened = await openRouteProjectIfNeeded(
			pending.localOnly,
			loadRunID,
			true
		);
		if (
			!opened &&
			projectLoadIsCurrent(loadRunID) &&
			pending.routeKey === currentRouteImportKey()
		) {
			pendingRouteProject.value = pending;
		}
	} catch (error) {
		if (
			projectLoadIsCurrent(loadRunID) &&
			pending.routeKey === currentRouteImportKey()
		) {
			pendingRouteProject.value = pending;
			routeProjectImportError.value =
				error instanceof Error
					? error.message
					: "Could not import project.";
			appendOutput(
				"stderr",
				error instanceof Error
					? error.message
					: "Could not import project."
			);
			saveMessage.value = "Could not import project";
		}
	} finally {
		if (
			projectLoadIsCurrent(loadRunID) &&
			pending.routeKey === currentRouteImportKey()
		) {
			await nextTick();
			suppressAutoSave = false;
			isLoading.value = false;
		}
	}
}

async function declineRouteProjectImport() {
	routeProjectImportError.value = "";
	pendingRouteProject.value = null;
	await router.replace({ path: "/ide" });
}

async function saveNewProject(
	project: PythonIdeProject,
	localOnly = false,
	loadRunID?: number
) {
	if (!projectLoadIsCurrent(loadRunID)) return;

	if (canSyncToAccount.value && !localOnly) {
		const remoteProject = await createRemotePythonIdeProject(
			pythonIdeProjectToPayload(project),
			accountScope
		);
		if (!projectLoadIsCurrent(loadRunID)) return;
		projects.value.unshift(remoteProject);
		upsertProjectCatalog(remoteProject);
		selectedProjectID.value = remoteProject._id;
		if (!projectLoadIsCurrent(loadRunID)) return;
		saveMessage.value = syncedSaveMessage.value;
		return;
	}

	if (!projectLoadIsCurrent(loadRunID)) return;
	projects.value.unshift(project);
	selectedProjectID.value = project._id;
	await persistLocalProjects();
}

async function openRequestedCourseProjectIfNeeded(
	localOnly = false,
	loadRunID?: number,
	confirmed = false
) {
	if (!projectLoadIsCurrent(loadRunID)) return false;
	if (!requestedCourseProject()) return false;

	const availableProjects =
		canSyncToAccount.value && !localOnly
			? projectCatalog.value
			: projects.value;
	const existingProject = projectForRoute(availableProjects);
	if (existingProject) {
		selectedProjectID.value = existingProject._id;
		if (canSyncToAccount.value && !localOnly) {
			await loadRemoteProjectDetail(existingProject._id, loadRunID);
		}
		return true;
	}
	if (!confirmed) {
		queueRouteProjectImport("course", localOnly, loadRunID);
		return false;
	}

	const requestedProject = await createRequestedCourseProject();
	if (!projectLoadIsCurrent(loadRunID)) return false;
	if (!requestedProject) return false;

	await saveNewProject(requestedProject, localOnly, loadRunID);
	return projectLoadIsCurrent(loadRunID);
}

async function openRequestedStandaloneProjectIfNeeded(
	localOnly = false,
	loadRunID?: number,
	confirmed = false
) {
	if (!projectLoadIsCurrent(loadRunID)) return false;

	const key = requestedStandaloneProjectKey();
	if (!key) return false;

	const availableProjects =
		canSyncToAccount.value && !localOnly
			? projectCatalog.value
			: projects.value;
	const existingProject = standaloneProjectForRoute(availableProjects);
	if (existingProject) {
		selectedProjectID.value = existingProject._id;
		if (canSyncToAccount.value && !localOnly) {
			await loadRemoteProjectDetail(existingProject._id, loadRunID);
		}
		return true;
	}
	if (!confirmed) {
		queueRouteProjectImport("standalone", localOnly, loadRunID);
		return false;
	}

	const project = applyStandaloneRouteMetadata(
		createPythonIdeProject(requestedStarterMode.value, {
			courseProjectKey: key,
			template: requestedTemplate.value
		})
	);
	await saveNewProject(project, localOnly, loadRunID);
	return projectLoadIsCurrent(loadRunID);
}

async function createInitialProject() {
	return createPythonIdeProject(requestedStarterMode.value, {
		template: "blank"
	});
}

function setProjects(nextProjects: PythonIdeProject[]) {
	projects.value = nextProjects.map(project => ({
		...project,
		activeFileName: resolvePythonIdeActiveFileName(
			project.files,
			preferredFile(project)
		)
	}));
	for (const project of projects.value) upsertProjectCatalog(project);
	const availableProjects = canSyncToAccount.value
		? projectCatalog.value
		: projects.value;
	selectedProjectID.value =
		projectForRoute(availableProjects)?._id ??
		standaloneProjectForRoute(availableProjects)?._id ??
		availableProjects[0]?._id ??
		"";
}

function projectMetadata(project: PythonIdeProject): PythonIdeProjectMetadata {
	const { files: _files, ...metadata } = project;
	return metadata;
}

function upsertProjectCatalog(
	project: PythonIdeProject | PythonIdeProjectMetadata
) {
	const metadata = "files" in project ? projectMetadata(project) : project;
	const existingIndex = projectCatalog.value.findIndex(
		candidate => candidate._id === metadata._id
	);
	if (existingIndex >= 0) {
		projectCatalog.value.splice(existingIndex, 1, metadata);
		return;
	}
	projectCatalog.value.unshift(metadata);
}

function setProjectCatalog(nextProjects: PythonIdeProjectMetadata[]) {
	projectCatalog.value = [...nextProjects];
}

function locallyPersistableProjects() {
	// `projects` contains full local records plus at most the currently opened
	// remote detail. Remote metadata lives separately in `projectCatalog`.
	return projects.value;
}

function pendingRecoveryProjects() {
	return locallyPersistableProjects().filter(
		project =>
			project._id.startsWith("local-") ||
			pendingSaveProjectIDs.has(project._id) ||
			unsyncedProjectIDs.has(project._id)
	);
}

async function persistLocalProjects(
	options: { message?: string; quiet?: boolean } = {}
) {
	if (accountScope.signal.aborted) return;
	try {
		if (canSyncToAccount.value && storageUserID.value) {
			await Promise.all(
				pendingRecoveryProjects().map(project =>
					savePythonIdeRecoveryDraft(project, storageUserID.value!)
				)
			);
		} else if (selectedProject.value) {
			await persistGuest(selectedProject.value);
			unsyncedProjectIDs.delete(selectedProject.value._id);
			saveProblem.value = "";
		}
		if (!options.quiet) {
			saveMessage.value =
				options.message ??
				(canSyncToAccount.value
					? "Saved locally after sync issue"
					: "Saved locally");
		}
	} catch (error) {
		saveMessage.value =
			error instanceof Error
				? error.message
				: "Could not save local project copy.";
		if (selectedProject.value)
			unsyncedProjectIDs.add(selectedProject.value._id);
		saveProblem.value = saveMessage.value;
	}
}

function recoveryCheckpoint(project: PythonIdeProject, owner: string) {
	const pending = recoveryCheckpoints.get(project);
	if (pending) return pending;
	const checkpoint = savePythonIdeRecoveryDraft(project, owner);
	recoveryCheckpoints.set(project, checkpoint);
	void checkpoint.catch(() => {
		if (recoveryCheckpoints.get(project) === checkpoint)
			recoveryCheckpoints.delete(project);
	});
	return checkpoint;
}

async function persistLocalProjectSnapshot() {
	const owner = storageUserID.value;
	if (!owner || accountScope.signal.aborted) return;
	await Promise.all(
		pendingRecoveryProjects().map(project =>
			recoveryCheckpoint(project, owner)
		)
	);
}

function saveLocalProjectSnapshot() {
	void persistLocalProjectSnapshot().catch(() => {
		saveProblem.value =
			"Local recovery unavailable. Check your save before leaving.";
	});
}

function cancelLocalProjectSnapshot() {
	if (localSnapshotTimer) {
		window.clearTimeout(localSnapshotTimer);
		localSnapshotTimer = null;
	}
}

function scheduleLocalProjectSnapshot() {
	if (!canSyncToAccount.value) return;
	cancelLocalProjectSnapshot();
	localSnapshotTimer = window.setTimeout(() => {
		localSnapshotTimer = null;
		saveLocalProjectSnapshot();
	}, 250);
}

function recoveredProjectCopies(drafts: PythonIdeRecoveryDraft[]) {
	recoveryDraftsForLocalProjects.clear();
	return drafts.map(draft => {
		const localID = `local-recovery-${crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`;
		recoveryDraftsForLocalProjects.set(localID, draft);
		return {
			...draft.project,
			_id: localID,
			title: `${draft.project.title || "Untitled Project"} (Recovered copy)`,
			files: draft.project.files.map(file => ({ ...file })),
			shared: false,
			shareID: undefined,
			shareCreatedAt: undefined
		};
	});
}

let remoteProjectDetailLoadRun = 0;
let remoteProjectDetailAbortController: AbortController | null = null;

function visibleReviewLoadIsCurrent(
	projectID: string,
	loadRunID?: number,
	signal?: AbortSignal
) {
	return (
		!signal?.aborted &&
		projectLoadIsCurrent(loadRunID) &&
		selectedProjectID.value === projectID
	);
}

async function loadVisibleReviewForProject(
	projectID: string,
	loadRunID?: number,
	signal?: AbortSignal
) {
	const metadata = visibleProjectReviewCatalog.value.find(
		review => review.sourceProject === projectID
	);
	if (!metadata || !currentUser.value?._id) {
		if (visibleReviewLoadIsCurrent(projectID, loadRunID, signal)) {
			visibleProjectReviews.value = [];
		}
		return;
	}

	let review: PythonIdeProjectReview;
	try {
		review = await fetchVisiblePythonIdeProjectReview(
			metadata._id,
			signal,
			accountScope
		);
	} catch {
		if (!visibleReviewLoadIsCurrent(projectID, loadRunID, signal)) return;
		visibleProjectReviews.value = [];
		return;
	}
	if (!visibleReviewLoadIsCurrent(projectID, loadRunID, signal)) return;
	visibleProjectReviews.value = [review];
}

async function loadRemoteProjectDetail(projectID: string, loadRunID?: number) {
	if (!canSyncToAccount.value || projectID.startsWith("local-")) return;
	remoteProjectDetailAbortController?.abort();
	const abortController = new AbortController();
	remoteProjectDetailAbortController = abortController;
	const detailLoadRun = ++remoteProjectDetailLoadRun;
	try {
		const existing = projects.value.find(
			project => project._id === projectID
		);
		if (existing) {
			projects.value = [
				...projects.value.filter(candidate =>
					candidate._id.startsWith("local-")
				),
				...(existing._id.startsWith("local-") ? [] : [existing])
			];
			await loadVisibleReviewForProject(
				projectID,
				loadRunID,
				abortController.signal
			);
			return;
		}

		const project = await fetchPythonIdeProject(
			projectID,
			abortController.signal,
			accountScope
		);
		if (
			detailLoadRun !== remoteProjectDetailLoadRun ||
			!projectLoadIsCurrent(loadRunID) ||
			selectedProjectID.value !== projectID
		) {
			return;
		}

		projects.value = [
			...projects.value.filter(candidate =>
				candidate._id.startsWith("local-")
			),
			{ ...project, activeFileName: preferredFile(project) }
		];
		upsertProjectCatalog(project);
		await loadVisibleReviewForProject(
			projectID,
			loadRunID,
			abortController.signal
		);
	} catch (error) {
		if (!abortController.signal.aborted) throw error;
	} finally {
		if (remoteProjectDetailAbortController === abortController) {
			remoteProjectDetailAbortController = null;
		}
	}
}

async function readyToSwitch() {
	if (pendingSaveProjectIDs.size && !autoSaveEnabled.value) {
		saveProblem.value = "Save your edits before switching projects.";
		return false;
	}
	if (pendingSaveProjectIDs.size || saveInFlight) {
		cancelSaveTimers();
		if (pendingSaveProjectIDs.size)
			await savePendingProjects({ force: true });
		else await saveInFlight;
	}
	return (
		!accountScope.signal.aborted &&
		!unsyncedProjectIDs.size &&
		!pendingSaveProjectIDs.size
	);
}

function cancelSaveTimers() {
	if (saveTimer) window.clearTimeout(saveTimer);
	saveTimer = null;
	cancelLocalProjectSnapshot();
}

function guardUnsaved(event: BeforeUnloadEvent) {
	if (
		!pendingSaveProjectIDs.size &&
		!unsyncedProjectIDs.size &&
		!saveInFlight
	) {
		return;
	}
	event.preventDefault();
	event.returnValue = "";
}

async function persistGuest(project: PythonIdeProject, remove = false) {
	await writeGuestProject(project, remove);
	guestChannel?.postMessage("changed");
}
function observeGuestChanges(event: StorageEvent) {
	if (!canSyncToAccount.value && event.key?.startsWith(guestProjectPrefix))
		otherTabChanged.value = true;
}

async function saveConflictCopy() {
	const original = selectedProject.value;
	if (!original || isSaving.value) return;
	cancelSaveTimers();
	const originalID = original._id;
	const draft = failedDrafts.get(originalID);
	const copy = {
		...original,
		_id: `local-${crypto.randomUUID()}`,
		title: `${original.title.slice(0, 105)} (Copy)`,
		revision: undefined,
		shared: false,
		shareID: undefined,
		shareCreatedAt: undefined
	};
	pendingSaveProjectIDs.delete(originalID);
	unsyncedProjectIDs.delete(originalID);
	failedDrafts.delete(originalID);
	if (draft) recoveryDraftsForLocalProjects.set(copy._id, draft);
	projects.value = [
		copy,
		...projects.value.filter(item => item._id !== originalID)
	];
	selectedProjectID.value = copy._id;
	await saveSelectedProject({ force: true });
	if (!canSyncToAccount.value && !unsyncedProjectIDs.has(copy._id)) {
		const saved = await loadLocalPythonProjectsAsync();
		const latest = saved.find(project => project._id === originalID);
		if (
			latest &&
			!accountScope.signal.aborted &&
			!projects.value.some(project => project._id === originalID)
		) {
			projects.value.push(latest);
		}
	}
}

async function selectCatalogProject(projectID: string) {
	if (projectID === selectedProjectID.value && selectedProject.value) {
		return;
	}

	if (!(await readyToSwitch())) return;
	selectedProjectID.value = projectID;
	try {
		await loadRemoteProjectDetail(projectID);
	} catch (error) {
		appendOutput(
			"stderr",
			error instanceof Error
				? error.message
				: "Could not load this project."
		);
	}
}

async function loadProjects() {
	const loadRunID = ++projectLoadRunID;
	pendingRouteProject.value = null;
	isLoading.value = true;
	suppressAutoSave = true;
	loadPersistedCodeEditorViewStates(storageUserID.value);
	try {
		if (canSyncToAccount.value) {
			const remoteProjects = await fetchPythonIdeProjects(accountScope);
			if (!projectLoadIsCurrent(loadRunID)) return;
			setProjectCatalog(remoteProjects);
			projects.value = [];
			selectedProjectID.value = "";
			visibleProjectReviews.value = [];
			visibleProjectReviewCatalog.value = currentUser.value?._id
				? await fetchVisiblePythonIdeProjectReviews(accountScope).catch(
						() => []
					)
				: [];
			const recoveryDrafts = await loadPythonIdeRecoveryDrafts(
				storageUserID.value!
			);
			if (!projectLoadIsCurrent(loadRunID)) return;
			if (recoveryDrafts.length) {
				const copies = recoveredProjectCopies(recoveryDrafts);
				setProjects(copies);
				await openRouteProjectIfNeeded(false, loadRunID);
				if (!projectLoadIsCurrent(loadRunID)) return;
				if (
					!requestedCourseProject() &&
					!requestedStandaloneProjectKey()
				) {
					selectedProjectID.value =
						copies[0]?._id ?? selectedProjectID.value;
				}
				if (!selectedProjectID.value.startsWith("local-")) {
					await loadRemoteProjectDetail(
						selectedProjectID.value,
						loadRunID
					);
				}
				saveMessage.value = "Recovered local copies; Save to sync";
				return;
			}

			if (remoteProjects.length) {
				const openedRouteProject = await openRouteProjectIfNeeded(
					false,
					loadRunID
				);
				if (!projectLoadIsCurrent(loadRunID)) return;
				if (!openedRouteProject) {
					selectedProjectID.value =
						projectCatalog.value[0]?._id ?? "";
					if (selectedProjectID.value) {
						await loadRemoteProjectDetail(
							selectedProjectID.value,
							loadRunID
						);
					}
				}
				saveMessage.value = syncedSaveMessage.value;
				return;
			}

			const openedRouteProject = await openRouteProjectIfNeeded(
				false,
				loadRunID
			);
			if (!projectLoadIsCurrent(loadRunID)) return;
			if (openedRouteProject) return;
			if (pendingRouteProject.value) return;

			const initialProject = await createInitialProject();
			if (!projectLoadIsCurrent(loadRunID)) return;
			const remoteProject = await createRemotePythonIdeProject(
				pythonIdeProjectToPayload(initialProject),
				accountScope
			);
			if (!projectLoadIsCurrent(loadRunID)) return;
			setProjects([remoteProject]);
			saveMessage.value = syncedSaveMessage.value;
			return;
		}

		visibleProjectReviews.value = [];
		visibleProjectReviewCatalog.value = [];
		projectCatalog.value = [];
		const localProjects = await loadLocalPythonProjectsAsync(
			storageUserID.value
		);
		if (!projectLoadIsCurrent(loadRunID)) return;
		if (localProjects.length) {
			setProjects(localProjects);
			await openRouteProjectIfNeeded(false, loadRunID);
			if (!projectLoadIsCurrent(loadRunID)) return;
			saveMessage.value = "Saved locally";
			return;
		}

		setProjects([]);
		const openedRouteProject = await openRouteProjectIfNeeded(
			false,
			loadRunID
		);
		if (!projectLoadIsCurrent(loadRunID)) return;
		if (openedRouteProject) return;
		if (pendingRouteProject.value) return;

		const initialProject = await createInitialProject();
		if (!projectLoadIsCurrent(loadRunID)) return;
		await saveNewProject(initialProject, false, loadRunID);
	} catch (error) {
		const localProjects =
			canSyncToAccount.value && storageUserID.value
				? recoveredProjectCopies(
						await loadPythonIdeRecoveryDrafts(storageUserID.value)
					)
				: await loadLocalPythonProjectsAsync(storageUserID.value);
		if (!projectLoadIsCurrent(loadRunID)) return;
		if (localProjects.length) {
			setProjects(localProjects);
			await openRouteProjectIfNeeded(true, loadRunID);
		} else {
			setProjects([]);
			const openedRouteProject = await openRouteProjectIfNeeded(
				true,
				loadRunID
			);
			if (!projectLoadIsCurrent(loadRunID)) return;
			if (!openedRouteProject && !pendingRouteProject.value) {
				const initialProject = await createInitialProject();
				if (!projectLoadIsCurrent(loadRunID)) return;
				await saveNewProject(initialProject, true, loadRunID);
			}
		}
		if (!projectLoadIsCurrent(loadRunID)) return;
		saveMessage.value =
			error instanceof Error ? error.message : "Using local workspace";
		visibleProjectReviews.value = [];
		visibleProjectReviewCatalog.value = [];
		projectCatalog.value = [];
	} finally {
		if (projectLoadIsCurrent(loadRunID)) {
			await nextTick();
			suppressAutoSave = false;
			isLoading.value = false;
		}
	}
}

interface SaveProjectOptions {
	force?: boolean;
}

async function saveProjectOnce(
	projectID: string,
	options: SaveProjectOptions = {}
) {
	const index = projects.value.findIndex(
		candidate => candidate._id === projectID
	);
	const project = index >= 0 ? projects.value[index] : null;
	if (!project || (suppressAutoSave && !options.force)) return true;

	const startedProjectID = project._id;
	const payload = {
		...pythonIdeProjectToPayload(project),
		files: project.files.map(file => ({ ...file }))
	};
	const owner = storageUserID.value;
	const recoveredDraft = recoveryDraftsForLocalProjects.get(startedProjectID);

	try {
		if (!canSyncToAccount.value) {
			await persistGuest(project);
			unsyncedProjectIDs.delete(startedProjectID);
			saveProblem.value = "";
			saveMessage.value = "Saved locally";
			return true;
		}

		if (!owner) return false;
		failedDrafts.delete(startedProjectID);
		const checkpoint = recoveryCheckpoint(project, owner);
		recoveryCheckpoints.delete(project);
		const savedDraft = await checkpoint;
		failedDrafts.set(startedProjectID, savedDraft);
		if (
			!startedProjectID.startsWith("local-") &&
			project.revision === undefined
		) {
			throw new Error(
				"Project revision is unavailable; keep the local copy and reload before saving."
			);
		}
		const savedProject = startedProjectID.startsWith("local-")
			? await createRemotePythonIdeProject(payload, accountScope)
			: await updateRemotePythonIdeProject(
					startedProjectID,
					{ ...payload, expectedRevision: project.revision },
					accountScope
				);
		if (accountScope.signal.aborted) return false;
		failedDrafts.delete(startedProjectID);
		saveProblem.value = "";
		const currentIndex = projects.value.findIndex(
			candidate => candidate._id === startedProjectID
		);
		const currentProject =
			currentIndex >= 0 ? projects.value[currentIndex] : null;
		if (!currentProject) {
			const acknowledged = await acknowledgePythonIdeRecoveryDraft(
				savedDraft,
				owner
			);
			let originalAcknowledged = true;
			if (recoveredDraft) {
				originalAcknowledged = await acknowledgePythonIdeRecoveryDraft(
					recoveredDraft,
					owner
				);
			}
			return acknowledged && originalAcknowledged;
		}

		const projectChangedDuringSave =
			JSON.stringify({
				...pythonIdeProjectToPayload(currentProject),
				activeFileName: payload.activeFileName
			}) !== JSON.stringify(payload);

		if (projectChangedDuringSave) {
			if (startedProjectID.startsWith("local-")) {
				migrateCodeEditorViewStates(startedProjectID, savedProject._id);
				currentProject._id = savedProject._id;
				currentProject.createdAt =
					currentProject.createdAt ?? savedProject.createdAt;
				if (selectedProjectID.value === startedProjectID) {
					expectedSelectedProjectIDMigration = {
						from: startedProjectID,
						to: savedProject._id
					};
					selectedProjectID.value = savedProject._id;
				}
				projectCatalog.value = projectCatalog.value.filter(
					candidate => candidate._id !== startedProjectID
				);
			}
			currentProject.revision = savedProject.revision;
			upsertProjectCatalog(currentProject);
			unsyncedProjectIDs.delete(startedProjectID);
			unsyncedProjectIDs.add(currentProject._id);
			pendingSaveProjectIDs.add(currentProject._id);
			recoveryCheckpoints.delete(currentProject);
			await recoveryCheckpoint(currentProject, owner);
			const acknowledged = await acknowledgePythonIdeRecoveryDraft(
				savedDraft,
				owner
			);
			let originalAcknowledged = true;
			if (recoveredDraft) {
				originalAcknowledged = await acknowledgePythonIdeRecoveryDraft(
					recoveredDraft,
					owner
				);
				if (originalAcknowledged)
					recoveryDraftsForLocalProjects.delete(startedProjectID);
			}
			return acknowledged && originalAcknowledged;
		}

		if (currentIndex >= 0) {
			if (startedProjectID.startsWith("local-")) {
				migrateCodeEditorViewStates(startedProjectID, savedProject._id);
				projectCatalog.value = projectCatalog.value.filter(
					candidate => candidate._id !== startedProjectID
				);
			}
			Object.assign(currentProject, savedProject, {
				activeFileName: resolvePythonIdeActiveFileName(
					savedProject.files,
					currentProject.activeFileName
				)
			});
			upsertProjectCatalog(savedProject);
			if (selectedProjectID.value === startedProjectID) {
				expectedSelectedProjectIDMigration = {
					from: startedProjectID,
					to: savedProject._id
				};
				selectedProjectID.value = savedProject._id;
			}
		}
		unsyncedProjectIDs.delete(startedProjectID);
		unsyncedProjectIDs.delete(savedProject._id);
		const acknowledged = await acknowledgePythonIdeRecoveryDraft(
			savedDraft,
			owner
		);
		let originalAcknowledged = true;
		if (recoveredDraft) {
			originalAcknowledged = await acknowledgePythonIdeRecoveryDraft(
				recoveredDraft,
				owner
			);
			if (originalAcknowledged)
				recoveryDraftsForLocalProjects.delete(startedProjectID);
		}
		if (!acknowledged || !originalAcknowledged)
			saveMessage.value = "Synced; local recovery copy retained";
		return acknowledged && originalAcknowledged;
	} catch (error) {
		if (accountScope.signal.aborted) return false;
		unsyncedProjectIDs.add(startedProjectID);
		if (!owner) {
			saveProblem.value =
				error instanceof GuestProjectConflict
					? error.message
					: "Could not save locally. Download a ZIP before leaving.";
			return false;
		}
		const conflict =
			(error as { response?: { status?: number } })?.response?.status ===
			409;
		const message = conflict
			? "Save conflict. Save as a copy to keep both versions."
			: "Saved locally after sync issue";
		saveProblem.value = message;
		saveMessage.value = message;
		if (!failedDrafts.has(startedProjectID)) {
			saveProblem.value =
				"Could not save locally. Download a ZIP before leaving.";
		}
		return false;
	}
}

async function savePendingProjects(options: SaveProjectOptions = {}) {
	if (suppressAutoSave && !options.force) return;
	if (saveInFlight) {
		saveQueued = true;
		return saveInFlight;
	}

	isSaving.value = true;
	saveInFlight = (async () => {
		let remoteSyncFailed = false;
		do {
			saveQueued = false;
			const projectIDs = [...pendingSaveProjectIDs];
			pendingSaveProjectIDs.clear();

			for (const projectID of projectIDs) {
				const saved = await saveProjectOnce(projectID, options);
				if (!saved) remoteSyncFailed = true;
			}
		} while (
			saveQueued ||
			(autoSaveEnabled.value && pendingSaveProjectIDs.size)
		);

		if (
			canSyncToAccount.value &&
			!remoteSyncFailed &&
			!pendingSaveProjectIDs.size &&
			!unsyncedProjectIDs.size
		) {
			saveMessage.value = syncedSaveMessage.value;
		}
	})();

	try {
		await saveInFlight;
	} finally {
		saveInFlight = null;
		isSaving.value = false;
	}
}

async function saveSelectedProject(options: SaveProjectOptions = {}) {
	const projectID = selectedProject.value?._id;
	cancelSaveTimers();
	if (projectID) pendingSaveProjectIDs.add(projectID);
	return savePendingProjects(options);
}

function scheduleSave() {
	if (suppressAutoSave) return;
	const projectID = selectedProject.value?._id;
	if (!projectID) return;
	pendingSaveProjectIDs.add(projectID);

	if (!autoSaveEnabled.value) {
		if (saveTimer) window.clearTimeout(saveTimer);
		saveTimer = null;
		cancelLocalProjectSnapshot();
		saveMessage.value = "Unsaved changes · Autosave off";
		return;
	}

	scheduleLocalProjectSnapshot();
	saveMessage.value = canSyncToAccount.value
		? `Autosaving to ${syncDestinationLabel.value}`
		: "Autosaving locally";
	if (saveTimer) window.clearTimeout(saveTimer);
	saveTimer = window.setTimeout(
		() => {
			saveTimer = null;
			void savePendingProjects();
		},
		canSyncToAccount.value ? 700 : 250
	);
}

function flushPendingProjectSave() {
	if (
		suppressAutoSave ||
		!autoSaveEnabled.value ||
		!pendingSaveProjectIDs.size
	) {
		return;
	}
	cancelLocalProjectSnapshot();
	if (saveTimer) {
		window.clearTimeout(saveTimer);
		saveTimer = null;
	}
	void savePendingProjects();
}

function flushPendingProjectSaveOnVisibilityChange() {
	if (document.visibilityState !== "hidden") return;
	releaseStandby();
	flushPendingProjectSave();
}

function updateAutoSavePreference(event: Event) {
	const enabled = (event.target as HTMLInputElement).checked;
	autoSaveEnabled.value = enabled;
	persistPythonIdeAutoSavePreference(enabled);
	if (!enabled) {
		if (saveTimer) window.clearTimeout(saveTimer);
		saveTimer = null;
		cancelLocalProjectSnapshot();
		saveMessage.value = pendingSaveProjectIDs.size
			? "Unsaved changes · Autosave off"
			: "Autosave off";
		return;
	}

	saveMessage.value = "Autosave on";
	flushPendingProjectSave();
}

function updateCodeRecommendationsPreference(event: Event) {
	const enabled = (event.target as HTMLInputElement).checked;
	codeRecommendationsEnabled.value = enabled;
	persistPythonIdeCodeRecommendationsPreference(enabled);
	useFreshCodeEditorStateOnNextReset = true;
	editorReady = nextTick(resetCodeEditor);
}

function updateEditorLineWrapPreference(event: Event) {
	const enabled = (event.target as HTMLInputElement).checked;
	editorLineWrapEnabled.value = enabled;
	persistPythonIdeEditorLineWrapPreference(enabled);
	useFreshCodeEditorStateOnNextReset = true;
	editorReady = nextTick(resetCodeEditor);
}

function updateExpandedIdePreference(event: Event) {
	const enabled = (event.target as HTMLInputElement).checked;
	ideExpanded.value = enabled;
	persistPythonIdeExpandedWorkspacePreference(enabled);
	void nextTick(refreshResizableIdeLayout);
}

async function toggleIdeSettings() {
	showIdeSettings.value = !showIdeSettings.value;
	await nextTick();
	const target = showIdeSettings.value ? settingsClose : settingsTrigger;
	target.value?.focus();
}

function handleSettingsEscape(event: KeyboardEvent) {
	if (event.target instanceof Element && event.target.closest("dialog"))
		return;
	if (!event.defaultPrevented) void toggleIdeSettings();
}

function handleIdeSettingsOutsidePointerDown(event: PointerEvent) {
	if (!showIdeSettings.value) return;

	const target = event.target;
	if (target instanceof Node && ideSettingsRef.value?.contains(target)) {
		return;
	}

	showIdeSettings.value = false;
}

function clampIdeSplitPercent(value: number) {
	return Math.min(maxCodeSplitPercent, Math.max(minCodeSplitPercent, value));
}

function refreshResizableIdeLayout() {
	codeEditorView?.requestMeasure();
}

function setIdeSplitPercent(value: number) {
	ideSplitPercent.value = clampIdeSplitPercent(value);
	persistPythonIdeSplitPercentPreference(ideSplitPercent.value);
	void nextTick(refreshResizableIdeLayout);
}

function updateIdeSplitFromClientX(clientX: number) {
	const grid = ideGridRef.value;
	if (!grid) return;
	const rect = grid.getBoundingClientRect();
	if (!rect.width) return;
	setIdeSplitPercent(((clientX - rect.left) / rect.width) * 100);
}

function startIdeSplitResize(event: PointerEvent) {
	if (!ideGridRef.value) return;
	event.preventDefault();
	ideSplitPointerID = event.pointerId;
	isResizingIdeSplit.value = true;
	(event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
	updateIdeSplitFromClientX(event.clientX);
	window.addEventListener("pointermove", handleIdeSplitPointerMove);
	window.addEventListener("pointerup", stopIdeSplitResize);
	window.addEventListener("pointercancel", stopIdeSplitResize);
}

function handleIdeSplitPointerMove(event: PointerEvent) {
	if (
		!isResizingIdeSplit.value ||
		(ideSplitPointerID !== null && event.pointerId !== ideSplitPointerID)
	) {
		return;
	}
	updateIdeSplitFromClientX(event.clientX);
}

function stopIdeSplitResize() {
	if (!isResizingIdeSplit.value) return;
	isResizingIdeSplit.value = false;
	ideSplitPointerID = null;
	window.removeEventListener("pointermove", handleIdeSplitPointerMove);
	window.removeEventListener("pointerup", stopIdeSplitResize);
	window.removeEventListener("pointercancel", stopIdeSplitResize);
	void nextTick(refreshResizableIdeLayout);
}

function handleIdeSplitKeydown(event: KeyboardEvent) {
	const wideStep = event.shiftKey ? 8 : 3;
	if (event.key === "ArrowLeft") {
		event.preventDefault();
		setIdeSplitPercent(activeIdeSplitPercent.value - wideStep);
	}
	if (event.key === "ArrowRight") {
		event.preventDefault();
		setIdeSplitPercent(activeIdeSplitPercent.value + wideStep);
	}
	if (event.key === "Home") {
		event.preventDefault();
		setIdeSplitPercent(minCodeSplitPercent);
	}
	if (event.key === "End") {
		event.preventDefault();
		setIdeSplitPercent(maxCodeSplitPercent);
	}
}

async function updateProjectSharePreference(event: Event) {
	const input = event.target as HTMLInputElement;
	const shared = input.checked;

	if (!selectedProject.value) return;
	if (!canSyncToAccount.value) {
		input.checked = false;
		shareMessage.value = "Sign in to share projects.";
		appendOutput("system", shareMessage.value);
		return;
	}

	isSharing.value = true;
	shareMessage.value = shared ? "Creating share link" : "Turning sharing off";
	try {
		await saveSelectedProject({ force: true });
		const project = selectedProject.value;
		if (
			!project ||
			project._id.startsWith("local-") ||
			unsyncedProjectIDs.has(project._id)
		) {
			throw new Error(
				`Save the project to your ${syncDestinationLabel.value} before sharing.`
			);
		}

		const updatedProject = await updateRemotePythonIdeProjectShare(
			project._id,
			shared,
			accountScope
		);
		const projectIndex = projects.value.findIndex(
			candidate => candidate._id === project._id
		);
		if (projectIndex >= 0) {
			projects.value.splice(projectIndex, 1, updatedProject);
			upsertProjectCatalog(updatedProject);
			selectedProjectID.value = updatedProject._id;
		}
		shareMessage.value = shared
			? "Share link ready"
			: "Project sharing off";
	} catch (error) {
		input.checked = !shared;
		shareMessage.value =
			error instanceof Error
				? error.message
				: "Could not update project sharing.";
		appendOutput("stderr", shareMessage.value);
	} finally {
		isSharing.value = false;
	}
}

async function copySelectedProjectShareLink() {
	const shareLink = selectedProjectShareLink.value;
	if (!shareLink) return;

	try {
		await navigator.clipboard.writeText(shareLink);
		shareMessage.value = "Share link copied";
	} catch {
		shareMessage.value = "Copy failed; select the link manually.";
	}
}

function selectProjectShareLink(event: FocusEvent) {
	if (event.target instanceof HTMLInputElement) event.target.select();
}

async function openNewProject(starter: PythonIdeProject) {
	if (projectBusy.value || isLoading.value) return false;
	openingProject.value = true;
	try {
		if (!(await readyToSwitch())) return false;
		stopActiveRuntimeSurfaces();
		try {
			await saveNewProject(starter);
		} catch (error) {
			if (accountScope.signal.aborted) return false;
			projects.value.unshift(starter);
			upsertProjectCatalog(starter);
			selectedProjectID.value = starter._id;
			await persistLocalProjects();
			appendOutput(
				"system",
				error instanceof Error
					? error.message
					: "Project created locally."
			);
		}
		return !accountScope.signal.aborted;
	} finally {
		await nextTick();
		openingProject.value = false;
	}
}

async function createProject(
	mode: PythonIdeMode,
	template: PythonIdeProjectTemplate = "blank"
) {
	await openNewProject(createPythonIdeProject(mode, { template }));
}

async function createProjectFromMenu(
	mode: PythonIdeMode,
	template: PythonIdeProjectTemplate = "blank"
) {
	showProjectMenu.value = false;
	await createProject(mode, template);
}

function openBlueJArchiveImporterFromMenu() {
	showProjectMenu.value = false;
	openBlueJArchiveImporter();
}

function bytesToArrayBuffer(bytes: Uint8Array) {
	const copy = new Uint8Array(bytes.byteLength);
	copy.set(bytes);
	return copy.buffer;
}

function downloadZipArchive(archiveBytes: Uint8Array, archiveName: string) {
	const archiveUrl = URL.createObjectURL(
		new Blob([bytesToArrayBuffer(archiveBytes)], {
			type: "application/zip"
		})
	);
	const link = document.createElement("a");
	link.href = archiveUrl;
	link.download = archiveName;
	link.rel = "noopener";
	document.body.append(link);
	link.click();
	link.remove();
	window.setTimeout(() => URL.revokeObjectURL(archiveUrl), 1000);
}

async function downloadSelectedProject() {
	const project = selectedProject.value;
	if (!project || isDownloading.value) return;

	isDownloading.value = true;
	try {
		const { createProjectArchive, projectArchiveName } =
			await import("@/modules/projectArchive");
		const extras =
			project.mode === "karel"
				? (await import("@/modules/karelDesktop")).karelDesktopFiles(
						project
					)
				: [];
		const files = [...project.files, ...extras];
		const archiveBytes = createProjectArchive({
			title: project.title,
			files
		});
		const archiveName = projectArchiveName(project);
		downloadZipArchive(archiveBytes, archiveName);
		appendOutput(
			"system",
			`Downloaded ${archiveName} with ${files.length} file${files.length === 1 ? "" : "s"}.`
		);
	} catch (error) {
		appendOutput(
			"stderr",
			error instanceof Error
				? error.message
				: "Could not download the project."
		);
	} finally {
		isDownloading.value = false;
	}
}

async function downloadSelectedProjectForBlueJ() {
	const project = selectedProject.value;
	if (!project) return;
	if (project.mode !== "java") {
		appendOutput("system", "BlueJ export is available for Java projects.");
		return;
	}

	diagnosticStage.value = "exporting";
	diagnosticFailure.value = null;
	try {
		const { blueJProjectArchiveName, createBlueJProjectArchive } =
			await import("@/modules/blueJProjectExport");
		const archiveBytes = createBlueJProjectArchive(project);
		downloadZipArchive(archiveBytes, blueJProjectArchiveName(project));
		appendOutput(
			"system",
			"Downloaded a BlueJ project ZIP for this Java project."
		);
	} catch (error) {
		appendOutput(
			"stderr",
			error instanceof Error
				? error.message
				: "Could not download the BlueJ project."
		);
	}
}

function openBlueJArchiveImporter() {
	blueJArchiveInputRef.value?.click();
}

async function importBlueJProjectArchiveFromInput(event: Event) {
	const input = event.target as HTMLInputElement;
	const file = input.files?.[0];
	input.value = "";
	if (!file) return;
	diagnosticStage.value = "importing";
	diagnosticFailure.value = null;

	if (!/\.zip$/i.test(file.name)) {
		appendOutput("stderr", "Choose a BlueJ project ZIP file.");
		return;
	}
	if (file.size > maxImportedBlueJArchiveBytes) {
		appendOutput(
			"stderr",
			`BlueJ ZIP is larger than ${formatFileSize(maxImportedBlueJArchiveBytes)}.`
		);
		return;
	}

	try {
		const { blueJProjectTitleFromArchiveName, importBlueJProjectArchive } =
			await import("@/modules/blueJProjectExport");
		const result = importBlueJProjectArchive(
			new Uint8Array(await file.arrayBuffer()),
			{
				maxArchiveBytes: maxImportedBlueJArchiveBytes,
				maxFiles: maxPythonIdeProjectFiles,
				maxTextFileBytes: maxImportedTextFileBytes
			}
		);
		if (
			!result.files.some(projectFile =>
				isPythonIdeJavaFile(projectFile.name)
			)
		) {
			throw new Error(
				"No safe Java source files were found in that BlueJ ZIP."
			);
		}

		const importedProject = createPythonIdeProject("java", {
			courseProjectTitle: "Imported BlueJ Project",
			files: result.files,
			starterLabel: result.hasBlueJPackage
				? "Imported BlueJ ZIP"
				: "Imported Java ZIP",
			title: blueJProjectTitleFromArchiveName(file.name)
		});

		if (!(await openNewProject(importedProject))) return;

		appendOutput(
			"system",
			`Imported ${result.files.length} file${result.files.length === 1 ? "" : "s"} from ${result.hasBlueJPackage ? "a BlueJ project ZIP" : "a Java ZIP"}.`
		);
		if (result.skippedFiles.length) {
			appendOutput(
				"stderr",
				`Skipped unsupported BlueJ archive file${result.skippedFiles.length === 1 ? "" : "s"}: ${result.skippedFiles.join(", ")}.`
			);
		}
	} catch (error) {
		appendOutput(
			"stderr",
			error instanceof Error
				? error.message
				: "Could not import the BlueJ project ZIP."
		);
	}
}

function projectLabel(project: PythonIdeProjectListItem) {
	return project.title || "Untitled Project";
}

function requestProjectDelete(project: PythonIdeProjectListItem) {
	if (sortedProjects.value.length <= 1) {
		appendOutput("system", "Keep at least one project in the workspace.");
		return;
	}
	if (
		staleDeletions.has(project._id) &&
		staleDeletions.get(project._id) === project.revision
	) {
		saveProblem.value = `Reload and review the new version of “${projectLabel(project)}” before deleting.`;
		return;
	}
	deleteCandidateProjectID.value = project._id;
	deleteCandidateRevision.value = project.revision;
	deleteConfirmText.value = "";
}

function cancelProjectDelete() {
	deleteCandidateProjectID.value = "";
	deleteCandidateRevision.value = undefined;
	deleteConfirmText.value = "";
}

async function confirmProjectDelete(project: PythonIdeProjectListItem) {
	if (
		projectBusy.value ||
		deleteCandidateProjectID.value !== project._id ||
		deleteConfirmText.value.trim().toLowerCase() !== "confirm"
	) {
		return;
	}
	deletingProject.value = true;
	try {
		await deleteProject(project);
	} finally {
		cancelProjectDelete();
		deletingProject.value = false;
	}
}

async function deleteProject(project: PythonIdeProjectListItem) {
	if (sortedProjects.value.length <= 1) {
		appendOutput("system", "Keep at least one project in the workspace.");
		return;
	}

	try {
		const deletingSelectedProject = selectedProjectID.value === project._id;
		if (
			(deletingSelectedProject || saveInFlight) &&
			!(await readyToSwitch())
		) {
			return;
		}
		const isRemoteProject =
			canSyncToAccount.value && !project._id.startsWith("local-");
		if (canSyncToAccount.value && !isRemoteProject && storageUserID.value) {
			const drafts = await loadPythonIdeRecoveryDrafts(
				storageUserID.value
			);
			const localDrafts = drafts.filter(
				draft => draft.project._id === project._id
			);
			const recoveredDraft = recoveryDraftsForLocalProjects.get(
				project._id
			);
			if (recoveredDraft) localDrafts.push(recoveredDraft);
			for (const draft of localDrafts) {
				if (
					!(await acknowledgePythonIdeRecoveryDraft(
						draft,
						storageUserID.value
					))
				) {
					throw new Error(
						"Could not remove the local recovery copy; browser storage is unavailable."
					);
				}
			}
			recoveryDraftsForLocalProjects.delete(project._id);
		}
		if (!canSyncToAccount.value) {
			const guest = projects.value.find(
				candidate => candidate._id === project._id
			);
			if (guest) await persistGuest(guest, true);
		}
		if (isRemoteProject) {
			const revision = deleteCandidateRevision.value;
			if (revision === undefined || revision !== project.revision) {
				saveProblem.value =
					"Review the latest project before deleting.";
				return;
			}
			await deleteRemotePythonIdeProject(
				project._id,
				revision,
				accountScope
			);
		}
		projects.value = projects.value.filter(
			candidate => candidate._id !== project._id
		);
		projectCatalog.value = projectCatalog.value.filter(
			candidate => candidate._id !== project._id
		);
		deleteCodeEditorStateForProject(project._id);
		if (deletingSelectedProject) {
			selectedProjectID.value = sortedProjects.value[0]?._id ?? "";
			if (
				canSyncToAccount.value &&
				selectedProjectID.value &&
				!selectedProjectID.value.startsWith("local-")
			) {
				await loadRemoteProjectDetail(selectedProjectID.value);
			}
		}
		if (isRemoteProject || !canSyncToAccount.value) {
			saveMessage.value = isRemoteProject
				? syncedSaveMessage.value
				: "Saved locally";
		} else {
			await persistLocalProjects();
		}
	} catch (error) {
		const response = (
			error as {
				response?: {
					status?: number;
					data?: { currentRevision?: number };
				};
			}
		)?.response;
		if (response?.status === 409) {
			staleDeletions.set(project._id, deleteCandidateRevision.value);
			const current = response.data?.currentRevision;
			const change =
				typeof current === "number"
					? `changed from revision ${deleteCandidateRevision.value} to ${current}`
					: "changed since you opened it";
			saveProblem.value = `“${projectLabel(project)}” ${change}. Reload and review it before deleting.`;
		} else {
			saveProblem.value = "Could not delete this project.";
		}
	}
}

function updateProjectTitle(event: Event) {
	if (!selectedProject.value) return;
	const input = event.target as HTMLInputElement;
	selectedProject.value.title = input.value;
	touchSelectedProject();
	scheduleSave();
}

function codeEditorViewStateKey() {
	const projectID = selectedProject.value?._id;
	const fileName = activeFile.value?.name;
	return projectID && fileName ? `${projectID}:${fileName}` : "";
}

function saveCodeEditorViewState() {
	if (!codeEditorView || !activeCodeEditorViewStateKey) return;

	const { selection } = codeEditorView.state;
	codeEditorStateSnapshots.set(
		activeCodeEditorViewStateKey,
		codeEditorView.state
	);
	codeEditorViewStates.set(activeCodeEditorViewStateKey, {
		mainIndex: selection.mainIndex,
		ranges: selection.ranges.map(range => ({
			anchor: range.anchor,
			head: range.head
		})),
		scrollLeft: codeEditorView.scrollDOM.scrollLeft,
		scrollTop: codeEditorView.scrollDOM.scrollTop
	});

	if (codeEditorViewStates.size > maxCodeEditorViewStates) {
		const oldestKey = codeEditorViewStates.keys().next().value;
		if (oldestKey) {
			codeEditorViewStates.delete(oldestKey);
			codeEditorStateSnapshots.delete(oldestKey);
		}
	}
	persistCodeEditorViewStates(storageUserID.value);
}

function deleteCodeEditorStateForFile(projectID: string, fileName: string) {
	const key = `${projectID}:${fileName}`;
	codeEditorViewStates.delete(key);
	codeEditorStateSnapshots.delete(key);
	if (activeCodeEditorViewStateKey === key) activeCodeEditorViewStateKey = "";
	persistCodeEditorViewStates(storageUserID.value);
}

function deleteCodeEditorStateForProject(projectID: string) {
	for (const key of [
		...codeEditorViewStates.keys(),
		...codeEditorStateSnapshots.keys()
	]) {
		if (!key.startsWith(`${projectID}:`)) continue;
		codeEditorViewStates.delete(key);
		codeEditorStateSnapshots.delete(key);
		if (activeCodeEditorViewStateKey === key)
			activeCodeEditorViewStateKey = "";
	}
	persistCodeEditorViewStates(storageUserID.value);
}

function migrateCodeEditorViewStates(
	fromProjectID: string,
	toProjectID: string
) {
	if (!fromProjectID || !toProjectID || fromProjectID === toProjectID) return;

	for (const [key, state] of [...codeEditorViewStates]) {
		if (!key.startsWith(`${fromProjectID}:`)) continue;
		const nextKey = `${toProjectID}:${key.slice(fromProjectID.length + 1)}`;
		codeEditorViewStates.set(nextKey, state);
		codeEditorViewStates.delete(key);
		if (activeCodeEditorViewStateKey === key)
			activeCodeEditorViewStateKey = nextKey;
	}
	for (const [key, state] of [...codeEditorStateSnapshots]) {
		if (!key.startsWith(`${fromProjectID}:`)) continue;
		const nextKey = `${toProjectID}:${key.slice(fromProjectID.length + 1)}`;
		codeEditorStateSnapshots.set(nextKey, state);
		codeEditorStateSnapshots.delete(key);
		if (activeCodeEditorViewStateKey === key)
			activeCodeEditorViewStateKey = nextKey;
	}
	persistCodeEditorViewStates(storageUserID.value);
}

function clampCodeEditorPosition(position: number, docLength: number) {
	return Math.max(0, Math.min(docLength, position));
}

function restoreCodeEditorScroll(view: CodeEditorView, viewStateKey: string) {
	const state = codeEditorViewStates.get(viewStateKey);
	if (!state) return;

	requestAnimationFrame(() => {
		if (
			codeEditorView !== view ||
			activeCodeEditorViewStateKey !== viewStateKey
		) {
			return;
		}
		view.scrollDOM.scrollLeft = state.scrollLeft;
		view.scrollDOM.scrollTop = state.scrollTop;
	});
}

function restoreCodeEditorViewState(
	view: CodeEditorView,
	editorSelection: typeof import("@codemirror/state").EditorSelection,
	viewStateKey: string
) {
	const state = codeEditorViewStates.get(viewStateKey);
	if (!state) return;

	const docLength = view.state.doc.length;
	const ranges = state.ranges.length
		? state.ranges.map(range => {
				const anchor = clampCodeEditorPosition(range.anchor, docLength);
				const head = clampCodeEditorPosition(range.head, docLength);
				return anchor === head
					? editorSelection.cursor(anchor)
					: editorSelection.range(anchor, head);
			})
		: [editorSelection.cursor(0)];

	view.dispatch({
		selection: editorSelection.create(
			ranges,
			Math.min(state.mainIndex, ranges.length - 1)
		),
		scrollIntoView: true
	});

	restoreCodeEditorScroll(view, viewStateKey);
}

async function resetCodeEditor() {
	const resetToken = ++codeEditorResetToken;
	saveCodeEditorViewState();
	codeEditorView?.destroy();
	codeEditorView = null;
	activeCodeEditorViewStateKey = "";
	editorCursorCount.value = 1;

	const host = codeEditorHostRef.value;
	if (!host || activeFileIsBinaryAsset.value) return;

	host.textContent = "";
	const [
		{ EditorView },
		{ EditorSelection },
		{ createPythonCodeMirrorExtensions }
	] = await loadPythonCodeEditorModules();
	if (resetToken !== codeEditorResetToken) return;
	if (host !== codeEditorHostRef.value || activeFileIsBinaryAsset.value)
		return;

	const viewStateKey = codeEditorViewStateKey();
	const savedState = viewStateKey
		? codeEditorStateSnapshots.get(viewStateKey)
		: null;
	const restoredState =
		!useFreshCodeEditorStateOnNextReset &&
		savedState?.doc.toString() ===
			activeFileContent.value.replace(/\r\n?/g, "\n")
			? savedState
			: null;
	useFreshCodeEditorStateOnNextReset = false;
	const extensions = createPythonCodeMirrorExtensions({
		assetCompletions: loadPythonCodeMirrorAssetCompletions,
		fileName: activeFile.value?.name ?? "",
		lineWrappingEnabled: editorLineWrapEnabled.value,
		mode: selectedProject.value?.mode ?? "python",
		onChange(content) {
			if (content === activeFileContent.value.replace(/\r\n?/g, "\n"))
				return;
			syncingCodeMirrorContent = true;
			activeFileContent.value = content;
			void nextTick(() => {
				syncingCodeMirrorContent = false;
			});
		},
		onCursorCountChange(count) {
			editorCursorCount.value = count;
		},
		onRun: activateRunControl,
		onSave: () => {
			void saveSelectedProject({ force: true });
		},
		recommendationsEnabled: codeRecommendationsEnabled.value
	});
	const mode = selectedProject.value?.mode;
	if (!restoredState && mode && codeIdeModes[mode].execution === "local") {
		const { sourceEditorLanguage } =
			await import("@/modules/sourceEditorLanguage");
		if (
			resetToken !== codeEditorResetToken ||
			host !== codeEditorHostRef.value
		) {
			return;
		}
		extensions.push(sourceEditorLanguage(activeFile.value?.name ?? ""));
	}
	codeEditorView = restoredState
		? new EditorView({
				state: restoredState,
				parent: host
			})
		: new EditorView({
				doc: activeFileContent.value,
				extensions,
				parent: host
			});
	activeCodeEditorViewStateKey = viewStateKey;
	if (viewStateKey) {
		if (restoredState) {
			restoreCodeEditorScroll(codeEditorView, viewStateKey);
		} else {
			restoreCodeEditorViewState(
				codeEditorView,
				EditorSelection,
				viewStateKey
			);
		}
	}
}

function syncCodeEditorContent(content: string) {
	if (syncingCodeMirrorContent || !codeEditorView) return;
	if (codeEditorView.state.doc.toString() === content.replace(/\r\n?/g, "\n"))
		return;

	codeEditorView.dispatch({
		changes: {
			from: 0,
			to: codeEditorView.state.doc.length,
			insert: content
		}
	});
}

function filePreferenceKey(projectID: string) {
	return `${codeEditorViewStateStorageKey(storageUserID.value)}:file:${projectID}`;
}

function preferredFile(project: PythonIdeProject) {
	let preferred = project.activeFileName;
	try {
		const name = window.sessionStorage.getItem(
			filePreferenceKey(project._id)
		);
		if (name && project.files.some(file => file.name === name))
			preferred = name;
	} catch {
		return project.activeFileName;
	}
	return preferred;
}

function selectFile(fileName: string) {
	if (
		!selectedProject.value ||
		selectedProject.value.activeFileName === fileName
	) {
		return;
	}
	selectedProject.value.activeFileName = fileName;
	editorCursorCount.value = 1;
	try {
		window.sessionStorage.setItem(
			filePreferenceKey(selectedProject.value._id),
			fileName
		);
	} catch {}
}

function addFile() {
	if (!selectedProject.value) return;
	const fileName = normalizePythonFileName(
		newFileName.value,
		selectedProject.value.mode === "swift"
			? ".swift"
			: selectedProject.value.mode === "web"
				? ".html"
				: selectedProject.value.mode === "rust"
					? ".rs"
					: selectedProject.value.mode === "linux"
						? ".sh"
						: selectedProject.value.mode === "assembly"
							? ".S"
							: selectedProject.value.mode === "c"
								? ".c"
								: selectedProject.value.mode === "cpp"
									? ".cpp"
									: isJavaIdeMode(selectedProject.value.mode)
										? ".java"
										: ".py",
		selectedProject.value.mode
	);
	if (!isValidPythonFileName(fileName, selectedProject.value.mode)) {
		appendOutput(
			"stderr",
			`Use a safe path supported by the selected workspace. Supported file extensions include ${pythonIdeAllowedFileExtensions.join(", ")}.`
		);
		return;
	}
	if (selectedProject.value.files.some(file => file.name === fileName)) {
		appendOutput("stderr", `${fileName} already exists in this project.`);
		return;
	}

	selectedProject.value.files.push({
		name: fileName,
		content: getPythonIdeDefaultFileContent(
			fileName,
			selectedProject.value.mode
		)
	});
	selectFile(fileName);
	newFileName.value = "";
	touchSelectedProject();
	scheduleSave();
}

function readFileAsDataUrl(file: File) {
	return new Promise<string>((resolve, reject) => {
		const reader = new FileReader();
		reader.addEventListener("load", () => {
			resolve(typeof reader.result === "string" ? reader.result : "");
		});
		reader.addEventListener(
			"error",
			() => reject(new Error(`Could not import ${file.name}.`)),
			{ once: true }
		);
		reader.readAsDataURL(file);
	});
}

async function readImportedProjectFile(file: File, fileName: string) {
	if (isPythonIdeTextFile(fileName)) {
		return {
			content: await file.text(),
			encoding: "text" as const
		};
	}

	const dataUrl = await readFileAsDataUrl(file);
	return {
		content: dataUrl.includes(",")
			? (dataUrl.split(",")[1] ?? "")
			: dataUrl,
		encoding: "base64" as const
	};
}

function importedProjectFileSizeLimit(fileName: string) {
	return isPythonIdeTextFile(fileName)
		? maxImportedTextFileBytes
		: maxImportedBinaryFileBytes;
}

function formatFileSize(bytes: number) {
	if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
	return `${Math.ceil(bytes / 1024)} KB`;
}

async function importProjectFiles(event: Event) {
	const project = selectedProject.value;
	const input = event.target as HTMLInputElement;
	const files = [...(input.files ?? [])];
	if (!project || !files.length) return;

	const skippedFiles: string[] = [];
	let importedCount = 0;

	for (const file of files) {
		let fileName = normalizeImportedPythonIdeFileName(
			file.name,
			selectedProject.value.mode
		);
		if (!isValidPythonFileName(fileName, selectedProject.value.mode)) {
			skippedFiles.push(file.name);
			continue;
		}
		let existingIndex = project.files.findIndex(
			candidate => candidate.name === fileName
		);
		const sizeLimit = importedProjectFileSizeLimit(fileName);
		if (file.size > sizeLimit) {
			skippedFiles.push(
				`${file.name} (larger than ${formatFileSize(sizeLimit)})`
			);
			continue;
		}
		if (
			existingIndex < 0 &&
			project.files.length >= maxPythonIdeProjectFiles
		) {
			skippedFiles.push(
				`${file.name} (project already has ${maxPythonIdeProjectFiles} files)`
			);
			continue;
		}

		let imported: Awaited<ReturnType<typeof readImportedProjectFile>>;
		try {
			imported = await readImportedProjectFile(file, fileName);
			if (selectedProject.value !== project) break;
		} catch (error) {
			skippedFiles.push(
				error instanceof Error ? error.message : file.name
			);
			continue;
		}
		existingIndex = project.files.findIndex(
			candidate => candidate.name === fileName
		);
		if (existingIndex >= 0) {
			const choice = await askFileDecision(fileName, true);
			if (selectedProject.value !== project) break;
			if (!choice) continue;
			existingIndex = project.files.findIndex(
				candidate => candidate.name === fileName
			);
			if (choice !== fileName) {
				if (
					!isValidPythonFileName(choice, project.mode) ||
					project.files.some(item => item.name === choice) ||
					project.files.length >= maxPythonIdeProjectFiles
				) {
					skippedFiles.push(choice);
					continue;
				}
				fileName = choice;
				existingIndex = -1;
			} else {
				deleteCodeEditorStateForFile(project._id, fileName);
			}
		}
		const nextFile: PythonIdeFile = {
			name: fileName,
			content: imported.content,
			encoding: imported.encoding
		};

		if (existingIndex >= 0) {
			project.files.splice(existingIndex, 1, nextFile);
		} else {
			project.files.push(nextFile);
		}

		selectFile(fileName);
		importedCount += 1;
	}

	if (selectedProject.value !== project) return;
	if (importedCount) {
		touchSelectedProject();
		scheduleSave();
		appendOutput(
			"system",
			`Imported ${importedCount} project file${importedCount === 1 ? "" : "s"}.`
		);
	}
	if (skippedFiles.length) {
		appendOutput(
			"stderr",
			`Skipped unsupported file${skippedFiles.length === 1 ? "" : "s"}: ${skippedFiles.join(", ")}.`
		);
	}

	input.value = "";
}

async function deleteFile(file: PythonIdeFile) {
	const project = selectedProject.value;
	if (!project) return;
	const runnableFileCount = project.files.filter(candidate =>
		isPythonIdeRunnableFile(candidate.name, project.mode)
	).length;
	if (
		isPythonIdeRunnableFile(file.name, project.mode) &&
		runnableFileCount <= 1
	) {
		appendOutput(
			"system",
			`Keep at least one ${getPythonIdeModeLabel(project.mode)} source file in the project.`
		);
		return;
	}

	if (
		!(await askFileDecision(file.name, false)) ||
		selectedProject.value?._id !== project._id
	) {
		return;
	}
	project.files = project.files.filter(
		candidate => candidate.name !== file.name
	);
	deleteCodeEditorStateForFile(project._id, file.name);
	if (project.activeFileName === file.name) {
		selectFile(resolvePythonIdeActiveFileName(project.files));
	}
	touchSelectedProject();
	scheduleSave();
}

function canDeleteFile(file: PythonIdeFile) {
	const project = selectedProject.value;
	if (!project) return false;
	if (project.files.length <= 1) return false;
	const runnableFileCount = project.files.filter(candidate =>
		isPythonIdeRunnableFile(candidate.name, project.mode)
	).length;
	return !(
		isPythonIdeRunnableFile(file.name, project.mode) &&
		runnableFileCount <= 1
	);
}

function clearOutput() {
	runtimeIssue.value = undefined;
	if (activeSandbox) stopActiveRuntimeSurfaces();
	sandboxPresent.value = false;
	clearKarelWorldPlayback();
	outputLines.value = [];
	runtimeArtifacts.value = [];
	karelWorld.value = null;
}
let gameCourseAssetPack: PythonIdeCourseAssetPack | null = null;
async function loadPythonCodeMirrorAssetCompletions() {
	if (selectedProject.value?.mode === "pgzero") {
		gameCourseAssetPack ??= await loadPythonIdeCourseAssetPack().catch(
			() => null
		);
	}
	return pythonCodeMirrorAssetCompletions();
}

function pythonAssetCompletionName(path: string, folder: PythonIdeAssetFolder) {
	const normalizedPath = normalizePythonIdeAssetLookupPath(path);
	if (!normalizedPath.startsWith(`${folder}/`)) return "";

	const fileName = normalizedPath
		.slice(folder.length + 1)
		.split("/")
		.at(-1);
	if (!fileName) return "";

	const extension = assetCompletionExtensionMap[folder].find(candidate =>
		fileName.endsWith(candidate)
	);
	return extension ? fileName.slice(0, -extension.length) : "";
}

function pythonCodeMirrorAssetCompletions(): PythonCodeMirrorAssetCompletionNames {
	const completions: PythonCodeMirrorAssetCompletionNames = {};
	for (const folder of ["images", "music", "sounds"] as const) {
		const names = new Set<string>();
		for (const file of selectedProject.value?.files ?? []) {
			const name = pythonAssetCompletionName(file.name, folder);
			if (name) names.add(name);
		}
		for (const assetName of gameCourseAssetPack?.assets.keys() ?? []) {
			const name = pythonAssetCompletionName(assetName, folder);
			if (name) names.add(name);
		}
		if (names.size) completions[folder] = [...names].sort();
	}

	return completions;
}

function nextPythonIdeRunID() {
	activePythonIdeRunID += 1;
	return activePythonIdeRunID;
}

function invalidatePythonIdeRuns() {
	activePythonIdeRunID += 1;
}

function isPythonIdeRunCurrent(runID: number, projectID: string) {
	return (
		runID === activePythonIdeRunID && selectedProjectID.value === projectID
	);
}

function shouldStopPythonIdeRun(runID: number, projectID: string) {
	return stopRequested.value || !isPythonIdeRunCurrent(runID, projectID);
}

let lastRunMain = false;
async function runCurrentProject(runMain = false) {
	lastRunMain = runMain;
	activeJavaPreview?.stop();
	activeJavaPreview = null;
	activeSandbox?.destroy();
	activeSandbox = null;
	diagnosticFailure.value = null;
	diagnosticStage.value = "preparing";
	const runID = nextPythonIdeRunID();
	stopRequested.value = false;
	const project = selectedProject.value;
	if (!project) return;
	const snapshot = {
		...project,
		activeFileName: runMain ? "main.py" : project.activeFileName,
		files: project.files.map(file => ({ ...file }))
	};
	const runInput = inputText.value;
	if (autoSaveEnabled.value && pendingSaveProjectIDs.has(project._id)) {
		cancelSaveTimers();
		if (canSyncToAccount.value) {
			try {
				await recoveryCheckpoint(project, storageUserID.value!);
			} catch {
				saveProblem.value =
					"Local recovery unavailable. Check your save before leaving.";
			}
			if (shouldStopPythonIdeRun(runID, project._id)) return;
			void savePendingProjects();
		} else {
			await savePendingProjects();
		}
	}
	if (shouldStopPythonIdeRun(runID, project._id)) return;

	clearOutput();
	if (nativeCourseInstructions.value) {
		for (const line of nativeCourseInstructions.value)
			appendOutput("system", line);
		runMessage.value = "Local run instructions";
		diagnosticStage.value = "completed";
		return;
	}
	const nativeMachineLearning =
		project.mode === "data"
			? machineLearningNativeRunInstructions(
					project.files,
					project.starterUrl ?? ""
				)
			: null;
	if (nativeMachineLearning) {
		for (const line of nativeMachineLearning) appendOutput("system", line);
		runMessage.value = "Local Python run instructions";
		diagnosticStage.value = "completed";
		return;
	}
	if (project.mode === "swift") {
		for (const line of swiftBuildInstructions(project.files))
			appendOutput("system", line);
		runMessage.value = "Xcode build instructions";
		diagnosticStage.value = "completed";
		return;
	}
	if (project.mode === "web") {
		for (const line of webBuildInstructions(project.starterUrl))
			appendOutput("system", line);
		runMessage.value = "Local web instructions";
		diagnosticStage.value = "completed";
		return;
	}
	if (project.mode === "rust") {
		for (const line of rustBuildInstructions(
			project.files,
			project.starterUrl
		))
			appendOutput("system", line);
		runMessage.value = "Native build instructions";
		diagnosticStage.value = "completed";
		return;
	}
	let nativeJava = selectedNativeJavaInstructions.value;
	if (javaCourseProject.value && !javaInstructions.value) {
		try {
			const instructions = await loadJavaInstructions();
			if (shouldStopPythonIdeRun(runID, project._id)) return;
			nativeJava = instructions(
				project.courseProjectKey,
				project.starterUrl
			);
		} catch {
			if (!shouldStopPythonIdeRun(runID, project._id)) {
				appendOutput(
					"stderr",
					"Could not load Java instructions. Try again."
				);
			}
			return;
		}
	}
	if (nativeJava) {
		for (const line of nativeJava) appendOutput("system", line);
		runMessage.value = "Native build instructions";
		diagnosticStage.value = "completed";
		return;
	}
	if (project.mode === "linux") {
		for (const line of linuxBuildInstructions(
			project.files,
			project.starterUrl
		))
			appendOutput("system", line);
		runMessage.value = "Linux execution instructions";
		diagnosticStage.value = "completed";
		return;
	}
	if (project.mode === "assembly") {
		for (const line of assemblyBuildInstructions(
			project.files,
			project.starterUrl
		))
			appendOutput("system", line);
		runMessage.value = "Native build instructions";
		diagnosticStage.value = "completed";
		return;
	}
	if (project.mode === "c") {
		for (const line of cBuildInstructions(
			project.files,
			project.starterUrl
		))
			appendOutput("system", line);
		runMessage.value = "Native build instructions";
		diagnosticStage.value = "completed";
		return;
	}
	if (project.mode === "cpp") {
		for (const line of cppBuildInstructions(
			project.files,
			project.courseProjectKey
		))
			appendOutput("system", line);
		runMessage.value = "Native build instructions";
		diagnosticStage.value = "completed";
		return;
	}
	const runnableFile = isJavaIdeMode(project.mode)
		? snapshot.files.find(file =>
				isPythonIdeRunnableFile(file.name, project.mode)
			)
		: getPythonIdeRunnableFile(snapshot);
	if (!runnableFile) {
		const fileType = isJavaIdeMode(project.mode) ? "Java" : "Python";
		runMessage.value = `No ${fileType} file`;
		appendOutput(
			"stderr",
			`Add a ${isJavaIdeMode(project.mode) ? ".java" : ".py"} file before running this project.`
		);
		return;
	}

	isRunning.value = true;
	runMessage.value = isJavaIdeMode(project.mode)
		? "Starting Java"
		: "Starting Python";
	if (!isJavaIdeMode(project.mode))
		appendOutput("system", `Running ${runnableFile.name}`);
	clearPythonRuntimeDiagnosticInEditor();

	try {
		if (isJavaIdeMode(project.mode)) {
			diagnosticStage.value = "executing";
			const preview = startJavaPreview({
				activeFileName: snapshot.activeFileName,
				files: snapshot.files,
				inputText: runInput,
				mode: project.mode
			});
			activeJavaPreview = preview;
			const result = await preview.done;
			if (activeJavaPreview === preview) activeJavaPreview = null;
			if (shouldStopPythonIdeRun(runID, project._id)) return;
			if (result.runnableFileName)
				appendOutput("system", `Running ${result.runnableFileName}`);
			for (const line of result.stdout) appendOutput("stdout", line);
			for (const line of result.stderr) appendOutput("stderr", line);
			if (project.mode === "karel" && result.karelWorldSteps?.length) {
				runMessage.value = "Animating Karel world";
				diagnosticStage.value = "rendering";
				const completedPlayback = await playKarelWorldSteps(
					result.karelWorldSteps,
					() => !shouldStopPythonIdeRun(runID, project._id)
				);
				if (
					!completedPlayback &&
					shouldStopPythonIdeRun(runID, project._id)
				) {
					return;
				}
				if (!completedPlayback) {
					karelWorld.value = result.karelWorld ?? null;
				}
			} else {
				karelWorld.value = result.karelWorld ?? null;
			}
			if (shouldStopPythonIdeRun(runID, project._id)) return;
			diagnosticStage.value = "completed";
			runMessage.value = result.stderr.length
				? "Run finished with issues"
				: project.mode === "karel"
					? "Karel world ready"
					: "Run complete";
			return;
		}

		{
			if (!sandboxHost.value)
				throw new Error("Python output surface is unavailable.");
			const account = storageUserID.value;
			const files = snapshot.files.map(file => ({
				name: file.name,
				content: file.content,
				encoding: file.encoding ?? "text"
			}));
			const request = sandboxRun({
				mode: project.mode,
				activeFileName: runnableFile.name,
				files,
				inputText: runInput
			});
			if (!request)
				throw new Error("Project exceeds the isolated runtime limits.");
			activeSandbox = startPythonSandbox(
				sandboxHost.value,
				request,
				{
					isCurrent: () =>
						account === storageUserID.value &&
						!shouldStopPythonIdeRun(runID, project._id),
					onOutput: appendOutput,
					onCallbackError: message => {
						if (runtimeIssue.value?.callbackTrace === message)
							return;
						showRunFailure(message, false, true);
						recordIdeFailure(new Error(message));
					},
					onError: (message, startupFailed) => {
						if (
							account !== storageUserID.value ||
							shouldStopPythonIdeRun(runID, project._id)
						) {
							return;
						}
						sandboxPresent.value = false;
						appendOutput("stderr", message);
						showRunFailure(message, startupFailed);
						recordIdeFailure(new Error(message));
					},
					onAudio: (title, data) =>
						appendArtifact({ title, data, mimeType: "audio/wav" }),
					onStage: stage => {
						diagnosticStage.value = stage;
						if (!runtimeIssue.value) {
							const status: Partial<
								Record<typeof stage, string>
							> = {
								"loading-runtime": "Loading Python…",
								"loading-packages": "Loading libraries…",
								"loading-assets": "Loading files…",
								preparing: "Preparing project…",
								executing: `Running ${runnableFile.name}`,
								rendering: "Rendering output…"
							};
							runMessage.value =
								status[stage] ?? runMessage.value;
						}
					},
					onPythonVersion: version => {
						diagnosticPythonVersion.value = version;
					},
					onActivity: active => {
						sandboxActive.value = active;
					},
					onFiles: nextFiles => {
						const current = projects.value.find(
							candidate => candidate._id === project._id
						);
						if (current && unchangedRunFiles(current, files)) {
							mergeRuntimeProjectFiles(current, nextFiles);
						} else {
							appendOutput(
								"system",
								"Runtime file changes were not saved because you edited the project during this run."
							);
						}
					}
				},
				standby
			);
			standby = null;
			sandboxPresent.value = true;
			await nextTick();
			if (shouldStopPythonIdeRun(runID, project._id) || !activeSandbox)
				return;
			focusVisualOutputForRun();
			await activeSandbox.done;
			if (shouldStopPythonIdeRun(runID, project._id)) return;
			if (project.mode === "python") {
				activeSandbox.destroy();
				activeSandbox = null;
				sandboxPresent.value = false;
			}
			if (runtimeIssue.value) return;
			diagnosticStage.value = "completed";
			runMessage.value =
				project.mode === "data"
					? "Analysis ready"
					: project.mode === "pgzero"
						? "Game running"
						: project.mode === "turtle"
							? "Drawing ready"
							: "Run complete";
		}
	} catch (error) {
		if (shouldStopPythonIdeRun(runID, project._id)) return;
		sandboxPresent.value = false;
		if (runtimeIssue.value) return;
		const formattedError = formatPythonRuntimeError(error);
		appendOutput("stderr", formattedError);
		recordIdeFailure(error);
		showRunFailure(formattedError);
	} finally {
		if (isPythonIdeRunCurrent(runID, project._id)) {
			isRunning.value = false;
			stopRequested.value = false;
		}
	}
}

function stopCurrentProject() {
	if (!runControlIsStop.value) return;
	const hadRunInFlight = isRunning.value;
	stopRequested.value = true;
	stopActiveRuntimeSurfaces();
	runMessage.value = "Stopped";
	diagnosticStage.value = "stopped";
	appendOutput(
		"system",
		hadRunInFlight
			? selectedProject.value?.mode === "python"
				? "Stop requested. Plain Python worker is being terminated."
				: "Stop requested. The current run will halt at the next runtime checkpoint."
			: "Stopped active canvas handlers."
	);
	if (!hadRunInFlight) {
		stopRequested.value = false;
	}
}

function releaseStandby() {
	standby?.destroy();
	standby = null;
}

function stopActiveRuntimeSurfaces() {
	invalidatePythonIdeRuns();
	releaseStandby();
	activeJavaPreview?.stop();
	activeJavaPreview = null;
	activeSandbox?.destroy();
	activeSandbox = null;
	sandboxActive.value = false;
	sandboxPresent.value = false;
	isRunning.value = false;
	clearKarelWorldPlayback();
}

function selectMobileView(view: "code" | "canvas" | "console") {
	mobileView.value = view;
	if (view === "canvas") consoleExpanded.value = false;
}

function toggleConsoleExpansion() {
	consoleExpanded.value = !consoleExpanded.value;
	if (consoleExpanded.value) mobileView.value = "console";
}

function focusVisualOutputForRun() {
	const projectMode = selectedProject.value?.mode;
	if (
		(runtimeIssue.value && !runtimeIssue.value.callbackTrace) ||
		!usesVisualOutput.value
	) {
		return;
	}
	const visualOutput =
		projectMode === "karel"
			? karelWorldRef.value
			: (sandboxHost.value?.querySelector("iframe") ?? canvasRef.value);
	if (
		projectMode !== "turtle" &&
		projectMode !== "pgzero" &&
		projectMode !== "karel"
	) {
		return;
	}

	if (window.matchMedia?.("(max-width: 900px)").matches)
		selectMobileView("canvas");
	if (
		!document.activeElement?.closest(
			'input,textarea,[contenteditable="true"]'
		)
	) {
		visualOutput?.focus({ preventScroll: true });
		activeSandbox?.focusCanvas?.();
	}
}

function focusKarelWorldOutput(event: PointerEvent) {
	const output = event.currentTarget;
	if (!(output instanceof HTMLElement)) return;
	output.focus({ preventScroll: true });
}

function selectAllConsoleOutput(event: KeyboardEvent) {
	if (
		!(event.metaKey || event.ctrlKey) ||
		event.altKey ||
		event.shiftKey ||
		event.key.toLowerCase() !== "a"
	) {
		return;
	}
	const output = event.currentTarget;
	const selection = window.getSelection();
	if (!(output instanceof HTMLElement) || !selection) return;
	event.preventDefault();
	event.stopPropagation();
	const range = document.createRange();
	range.selectNodeContents(output);
	selection.removeAllRanges();
	selection.addRange(range);
}

function activateRunControl(runMain = false) {
	if (runControlIsStop.value) {
		stopCurrentProject();
		return;
	}
	focusVisualOutputForRun();
	if (window.matchMedia?.("(max-width: 900px)").matches)
		selectMobileView(usesVisualOutput.value ? "canvas" : "console");
	const running = runCurrentProject(runMain);
	const currentRun = activePythonIdeRunID;
	void running.finally(() => {
		if (
			currentRun === activePythonIdeRunID &&
			mobileView.value === "canvas" &&
			!runtimeIssue.value
		) {
			focusVisualOutputForRun();
		}
	});
}

watch(mobileView, () => {
	void nextTick(refreshResizableIdeLayout);
});

watch(currentRouteImportKey, async () => {
	if (await readyToSwitch()) await loadProjects();
});

watch(selectedProjectID, (projectID, previousProjectID) => {
	const expectedMigration = expectedSelectedProjectIDMigration;
	expectedSelectedProjectIDMigration = null;
	if (
		expectedMigration &&
		previousProjectID === expectedMigration.from &&
		projectID === expectedMigration.to
	) {
		return;
	}

	const hadRunInFlight = isRunning.value;
	stopRequested.value = true;
	stopActiveRuntimeSurfaces();
	inputText.value = "";
	clearOutput();
	clearPythonRuntimeDiagnosticInEditor();
	runMessage.value = "Ready";
	diagnosticFailure.value = null;
	diagnosticStage.value = "idle";
	if (!hadRunInFlight) {
		stopRequested.value = false;
	}
});

watch(
	selectedVisibleReview,
	review => {
		selectedReviewFileName.value = review
			? resolvePythonIdeActiveFileName(
					review.files,
					review.activeFileName
				)
			: "";
	},
	{ immediate: true }
);

watch(
	() =>
		`${selectedProjectID.value}:${activeFile.value?.name ?? ""}:${activeFileIsBinaryAsset.value}`,
	() => {
		editorReady = nextTick(resetCodeEditor);
	},
	{ flush: "post" }
);

watch(activeFileContent, content => {
	syncCodeEditorContent(content);
});

watch(isLoading, loading => {
	if (!loading) editorReady = nextTick(resetCodeEditor);
});

watch(
	[
		selectedProjectID,
		() => selectedProject.value?.mode,
		storageUserID,
		sandboxHost,
		isLoading,
		diagnosticStage
	],
	([_project, mode, _owner, host, loading, stage], _previous, cleanup) => {
		if (
			!host ||
			loading ||
			!mode ||
			!["python", "data", "turtle", "pgzero"].includes(mode) ||
			!["idle", "completed"].includes(stage)
		) {
			return;
		}
		primePythonRuntimeConnection();
		const device = navigator as Navigator & {
			deviceMemory?: number;
			connection?: { saveData?: boolean; effectiveType?: string };
		};
		if (
			mode !== "python" ||
			stage !== "completed" ||
			!window.requestIdleCallback ||
			device.hardwareConcurrency < 4 ||
			(device.deviceMemory ?? 8) < 4 ||
			device.connection?.saveData ||
			/2g|3g/.test(device.connection?.effectiveType ?? "")
		) {
			return;
		}
		const pending = window.requestIdleCallback(() => {
			if (
				document.visibilityState === "visible" &&
				host.isConnected &&
				!isRunning.value
			) {
				standby = preparePythonSandbox(host);
			}
		});
		cleanup(() => {
			window.cancelIdleCallback(pending);
			if (diagnosticStage.value !== "preparing") releaseStandby();
		});
	}
);
let removeLeaveGuard: (() => void) | undefined;
onMounted(() => {
	void refreshPythonIdeStoragePersistenceStatus();
	void loadProjects();
	removeLeaveGuard = router?.beforeEach?.(async (to, from) => {
		if (
			to.path === from.path &&
			(to.query.mode === "scratch" || from.query.mode === "scratch")
		) {
			return true;
		}
		if (await readyToSwitch()) return true;
		return false;
	});
	window.addEventListener("beforeunload", guardUnsaved);
	window.addEventListener("storage", observeGuestChanges);
	if (
		!canSyncToAccount.value &&
		typeof window.BroadcastChannel === "function"
	) {
		guestChannel = new window.BroadcastChannel(
			"classes-ide-project-changes"
		);
		guestChannel.onmessage = () => {
			otherTabChanged.value = true;
		};
	}
	window.addEventListener("pagehide", flushPendingProjectSave);
	document.addEventListener(
		"visibilitychange",
		flushPendingProjectSaveOnVisibilityChange
	);

	document.addEventListener(
		"pointerdown",
		handleIdeSettingsOutsidePointerDown
	);
});

onBeforeUnmount(() => {
	finishDecision?.(null);
	localAccountController.abort();
	projectLoadRunID += 1;
	remoteProjectDetailAbortController?.abort();
	flushPendingProjectSave();
	cancelLocalProjectSnapshot();
	if (saveTimer) window.clearTimeout(saveTimer);
	saveTimer = null;
	saveCodeEditorViewState();
	codeEditorView?.destroy();
	stopIdeSplitResize();
	removeLeaveGuard?.();
	window.removeEventListener("beforeunload", guardUnsaved);
	guestChannel?.close();
	guestChannel = undefined;
	window.removeEventListener("storage", observeGuestChanges);
	window.removeEventListener("pagehide", flushPendingProjectSave);
	document.removeEventListener(
		"visibilitychange",
		flushPendingProjectSaveOnVisibilityChange
	);
	document.removeEventListener(
		"pointerdown",
		handleIdeSettingsOutsidePointerDown
	);
	stopRequested.value = true;
	stopActiveRuntimeSurfaces();
});
defineExpose({ stop: stopCurrentProject });
</script>

<template>
	<section
		class="code-ide-page page-shell page-shell--wide"
		:class="{ 'code-ide-page--expanded': ideExpanded }"
	>
		<input
			ref="blueJArchiveInputRef"
			:accept="blueJProjectArchiveUploadAccept"
			aria-label="Import a BlueJ project ZIP"
			class="sr-only"
			type="file"
			@change="importBlueJProjectArchiveFromInput"
		/>
		<WorkspaceHeader title="Code workspace">
			<template #title>
				<IdeEnvironmentSelect />
			</template>
			<button
				type="button"
				class="site-button site-button--secondary compact-button projects-toggle"
				:aria-expanded="!sidebarCollapsed"
				@click="sidebarCollapsed = !sidebarCollapsed"
			>
				Projects
			</button>
			<button
				type="button"
				class="site-button site-button--secondary compact-button"
				data-testid="ide-new-project"
				:disabled="projectBusy || isLoading"
				aria-haspopup="dialog"
				:aria-expanded="showProjectMenu"
				@click="showProjectMenu = true"
			>
				New project
			</button>
			<span role="status" data-testid="ide-save-status">{{
				openingProject
					? "Opening project…"
					: deletingProject
						? "Deleting project…"
						: saveProblem || saveMessage
			}}</span>
			<button
				v-if="saveProblem && unsyncedProjectIDs.has(selectedProjectID)"
				class="site-button site-button--secondary compact-button"
				:disabled="isSaving"
				@click="saveConflictCopy"
			>
				Save as copy
			</button>
			<span v-if="otherTabChanged" role="status"
				>Projects changed in another tab. Reload after saving.</span
			>
			<strong
				class="run-status"
				role="status"
				data-testid="ide-run-status"
				>{{ runMessage }}</strong
			>
			<RouterLink v-if="requestedCourseId" :to="returnLessonRoute">
				Return to lesson
			</RouterLink>
		</WorkspaceHeader>
		<dialog
			ref="fileDialog"
			class="ide-file-dialog"
			aria-labelledby="ide-file-question"
			@cancel.prevent="decideFile(null)"
		>
			<form
				v-if="fileDecision"
				@submit.prevent="
					fileDecision.replace &&
					fileDecision.rename.trim() !== fileDecision.name &&
					decideFile(fileDecision.rename.trim())
				"
			>
				<h2 id="ide-file-question">
					{{
						fileDecision.replace
							? `${fileDecision.name} already exists`
							: `Delete ${fileDecision.name}?`
					}}
				</h2>
				<label v-if="fileDecision.replace"
					>Import as
					<input v-model="fileDecision.rename" required />
				</label>
				<div>
					<button
						class="site-button site-button--secondary"
						type="button"
						@click="decideFile(null)"
					>
						{{ fileDecision.replace ? "Skip" : "Cancel" }}
					</button>
					<button
						class="site-button site-button--secondary"
						type="button"
						@click="decideFile(fileDecision.name)"
					>
						{{ fileDecision.replace ? "Replace" : "Delete" }}
					</button>
					<button
						v-if="fileDecision.replace"
						class="site-button site-button--primary"
						:disabled="
							!isValidPythonFileName(
								fileDecision.rename.trim(),
								selectedProject?.mode
							) ||
							selectedProject?.files.some(
								item =>
									item.name === fileDecision?.rename.trim()
							) ||
							(selectedProject?.files.length ?? 0) >=
								maxPythonIdeProjectFiles
						"
						type="submit"
					>
						Rename
					</button>
				</div>
			</form>
		</dialog>
		<IdeStarterPicker
			:open="showProjectMenu"
			:preferred-language="selectedProject?.mode"
			@close="showProjectMenu = false"
			@choose="createProjectFromMenu($event.mode, $event.template)"
			@import="openBlueJArchiveImporterFromMenu"
		/>

		<div v-if="isLoading" class="code-ide-loading site-surface">
			Loading code workspace...
		</div>
		<section
			v-if="pendingRouteProject && !isLoading"
			aria-label="Linked project import"
			class="code-ide-route-import site-surface"
			data-testid="ide-route-import-prompt"
		>
			<h2>Import this linked project?</h2>
			<p>
				This link requests a new project. Confirm its source before
				saving it to your workspace. Inspect the files before running
				them. Imported code will not run automatically.
			</p>
			<p
				v-if="
					pendingRouteProject.kind === 'course' && requestedStarterUrl
				"
			>
				Source: <code>{{ requestedStarterUrl }}</code>
			</p>
			<p v-else-if="pendingRouteProject.kind === 'share'">
				Source: shared project link
			</p>
			<p
				v-if="javascriptCourseResource(requestedStarterUrl)"
				data-testid="ide-course-source-version"
			>
				Course copy:
				{{ javascriptCourseResource(requestedStarterUrl)?.title }} v{{
					javascriptCourseResource(requestedStarterUrl)?.version
				}}.
			</p>
			<p
				v-if="routeProjectImportError"
				role="alert"
				data-testid="ide-route-import-error"
			>
				{{ routeProjectImportError }} The import did not finish. Retry
				the import or choose Not now.
			</p>
			<div class="code-ide-route-import-actions">
				<button
					class="site-button"
					data-testid="ide-route-import-confirm"
					type="button"
					:disabled="isLoading"
					@click="confirmRouteProjectImport"
				>
					Import project
				</button>
				<button
					class="site-button site-button--secondary"
					type="button"
					@click="declineRouteProjectImport"
				>
					Not now
				</button>
			</div>
		</section>

		<div
			v-if="
				!isLoading &&
				(!pendingRouteProject ||
					projects.length ||
					projectCatalog.length)
			"
			class="code-ide-workspace"
			:inert="projectBusy || undefined"
			:aria-busy="projectBusy"
			:class="{
				'is-sidebar-collapsed': sidebarCollapsed,
				'mobile-projects-open': mobileProjectsOpen
			}"
		>
			<button
				v-if="sidebarCollapsed"
				:aria-expanded="!sidebarCollapsed"
				aria-label="Expand project sidebar"
				aria-controls="code-ide-sidebar"
				class="sidebar-collapse-toggle sidebar-collapse-toggle--rail"
				title="Expand project sidebar"
				type="button"
				@click="sidebarCollapsed = !sidebarCollapsed"
			>
				<span class="sidebar-collapse-icon" aria-hidden="true" />
			</button>
			<aside
				v-else
				id="code-ide-sidebar"
				class="code-ide-sidebar"
				:class="{ 'mobile-projects-open': mobileProjectsOpen }"
				aria-label="Code projects and files"
			>
				<div class="sidebar-block">
					<div class="sidebar-heading">
						<span>Projects</span>
						<div class="sidebar-actions">
							<button
								:aria-expanded="!sidebarCollapsed"
								aria-label="Collapse project sidebar"
								aria-controls="code-ide-sidebar"
								class="sidebar-collapse-toggle sidebar-collapse-toggle--inline"
								title="Collapse project sidebar"
								type="button"
								@click="
									sidebarCollapsed = true;
									mobileProjectsOpen = false;
								"
							>
								<span
									class="sidebar-collapse-icon"
									aria-hidden="true"
								/>
							</button>
						</div>
					</div>

					<div class="project-list">
						<div
							v-for="project in sortedProjects"
							:key="project._id"
							class="project-row"
							:class="{
								'is-confirming':
									project._id === deleteCandidateProjectID
							}"
						>
							<div class="project-row-main">
								<button
									:aria-label="
										getCodeIdeProjectAccessibleLabel(
											project
										)
									"
									class="project-button"
									:class="{
										'is-active':
											project._id === selectedProjectID
									}"
									type="button"
									@click="selectCatalogProject(project._id)"
								>
									<span>{{ projectLabel(project) }}</span>
									<small>{{
										getCodeIdeProjectSubtitle(project)
									}}</small>
								</button>
								<button
									:aria-label="`Delete project ${getCodeIdeProjectAccessibleLabel(project)}`"
									class="file-delete project-delete-trigger"
									:class="{
										'is-disabled':
											sortedProjects.length <= 1
									}"
									:disabled="sortedProjects.length <= 1"
									:title="
										sortedProjects.length <= 1
											? 'Keep at least one project'
											: `Delete project ${getCodeIdeProjectAccessibleLabel(project)}`
									"
									type="button"
									@click="requestProjectDelete(project)"
								>
									x
								</button>
							</div>
							<div
								v-if="project._id === deleteCandidateProjectID"
								class="project-delete-confirm"
							>
								<strong>
									Delete "{{
										getCodeIdeProjectAccessibleLabel(
											project
										)
									}}"?
								</strong>
								<p>Type confirm to permanently delete it.</p>
								<input
									v-model="deleteConfirmText"
									:aria-label="`Type confirm to delete project ${getCodeIdeProjectAccessibleLabel(project)}`"
									placeholder="confirm"
									type="text"
									@keyup.enter="confirmProjectDelete(project)"
								/>
								<div class="project-delete-actions">
									<button
										:aria-label="`Cancel deletion of ${getCodeIdeProjectAccessibleLabel(project)}`"
										class="site-button site-button--secondary compact-button"
										type="button"
										@click="cancelProjectDelete"
									>
										Cancel
									</button>
									<button
										:aria-label="`Confirm delete project ${getCodeIdeProjectAccessibleLabel(project)}`"
										class="site-button project-delete-final compact-button"
										:disabled="
											deleteConfirmText
												.trim()
												.toLowerCase() !== 'confirm'
										"
										type="button"
										@click="confirmProjectDelete(project)"
									>
										Delete
									</button>
								</div>
							</div>
						</div>
					</div>
				</div>

				<div v-if="selectedProject" class="sidebar-block">
					<div class="sidebar-heading">
						<span>Files</span>
					</div>
					<div class="file-list">
						<div
							v-for="file in selectedProject.files"
							:key="file.name"
							class="file-row"
						>
							<button
								class="file-button"
								:class="{
									'is-active':
										file.name ===
										selectedProject.activeFileName
								}"
								type="button"
								@click="selectFile(file.name)"
							>
								<span>{{ file.name }}</span>
							</button>
							<button
								:aria-label="`Delete file ${file.name}`"
								class="file-delete"
								:class="{ 'is-disabled': !canDeleteFile(file) }"
								:disabled="!canDeleteFile(file)"
								:title="`Delete ${file.name}`"
								type="button"
								@click="deleteFile(file)"
							>
								x
							</button>
						</div>
					</div>
					<div class="file-tools-footer">
						<button
							:aria-expanded="showFileTools"
							aria-controls="code-ide-file-tools-panel"
							aria-label="Add or import project files"
							class="file-tool-toggle"
							title="Add or import project files"
							type="button"
							@click="showFileTools = !showFileTools"
						>
							<span
								class="file-tool-toggle-icon"
								aria-hidden="true"
							/>
						</button>
					</div>
					<div
						v-if="showFileTools"
						id="code-ide-file-tools-panel"
						class="file-tools-panel"
					>
						<div class="new-file-row">
							<input
								v-model="newFileName"
								aria-label="New project file name"
								:placeholder="newFileNamePlaceholder"
								type="text"
								@keyup.enter="addFile"
							/>
							<button
								class="site-button site-button--secondary compact-button"
								type="button"
								@click="addFile"
							>
								Add
							</button>
						</div>
						<label class="file-import-row">
							<span>Import files</span>
							<input
								:accept="pythonIdeFileUploadAccept"
								multiple
								type="file"
								@change="importProjectFiles"
							/>
						</label>
						<div
							v-if="selectedProjectCanExportToBlueJ"
							class="file-export-row"
						>
							<button
								class="site-button site-button--secondary compact-button"
								type="button"
								@click="downloadSelectedProjectForBlueJ"
							>
								Download BlueJ ZIP
							</button>
							<a
								:href="blueJHomeUrl"
								target="_blank"
								rel="noopener noreferrer"
							>
								BlueJ
							</a>
							<a
								:href="blueJSourceUrl"
								target="_blank"
								rel="noopener noreferrer"
							>
								Source
							</a>
						</div>
					</div>
				</div>
			</aside>

			<div v-if="selectedProject" class="code-ide-main">
				<div
					class="mobile-workspace-navigation"
					aria-label="Workspace views"
				>
					<button
						type="button"
						:aria-expanded="mobileProjectsOpen"
						aria-controls="code-ide-sidebar"
						@click="
							mobileProjectsOpen = !mobileProjectsOpen;
							sidebarCollapsed = false;
						"
					>
						Projects / files
					</button>
				</div>
				<div class="editor-toolbar">
					<div class="project-context">
						<span
							:title="
								selectedProject.courseProjectTitle ||
								selectedProject.title
							"
						>
							{{
								selectedProject.courseProjectTitle ||
								selectedProject.title
							}}
						</span>
						<select
							aria-label="Active project file"
							:value="selectedProject.activeFileName"
							@change="
								selectFile(
									($event.target as HTMLSelectElement).value
								)
							"
						>
							<option
								v-for="file in selectedProject.files"
								:key="file.name"
								:value="file.name"
							>
								{{ file.name }}
							</option>
						</select>
					</div>
					<div
						class="editor-actions"
						:class="{
							'editor-actions--cpp': usesNativeSourceWorkspace
						}"
					>
						<div ref="ideSettingsRef" class="ide-settings">
							<button
								ref="settingsTrigger"
								:aria-expanded="showIdeSettings"
								aria-haspopup="dialog"
								aria-controls="code-ide-settings-panel"
								aria-label="IDE settings"
								class="ide-settings-trigger"
								title="IDE settings"
								type="button"
								@click="toggleIdeSettings"
							>
								<FontAwesomeIcon
									:icon="faGear"
									class="ide-settings-icon"
									aria-hidden="true"
								/>
							</button>
							<div
								v-if="showIdeSettings"
								id="code-ide-settings-panel"
								class="ide-settings-panel"
								role="dialog"
								aria-label="IDE settings"
								@keydown.esc="handleSettingsEscape"
							>
								<div class="ide-settings-heading">
									<strong>IDE settings</strong>
									<button
										ref="settingsClose"
										type="button"
										class="ide-setting-action"
										aria-label="Close IDE settings"
										@click="toggleIdeSettings"
									>
										Close
									</button>
								</div>
								<label class="ide-project-rename">
									<span>Project name</span>
									<input
										id="code-ide-project-title"
										:value="selectedProject.title"
										maxlength="160"
										type="text"
										@input="updateProjectTitle"
									/>
								</label>
								<label class="ide-setting-toggle">
									<input
										:checked="autoSaveEnabled"
										type="checkbox"
										@change="updateAutoSavePreference"
									/>
									<span class="ide-setting-copy">
										<span class="ide-setting-title">
											Autosave
										</span>
										<small class="ide-setting-description">
											Save locally and sync when possible.
										</small>
									</span>
								</label>
								<label class="ide-setting-toggle">
									<input
										:checked="codeRecommendationsEnabled"
										type="checkbox"
										@change="
											updateCodeRecommendationsPreference
										"
									/>
									<span class="ide-setting-copy">
										<span class="ide-setting-title">
											Suggestions
										</span>
										<small class="ide-setting-description">
											Show code suggestions while typing.
										</small>
									</span>
								</label>
								<label class="ide-setting-toggle">
									<input
										:checked="editorLineWrapEnabled"
										type="checkbox"
										@change="updateEditorLineWrapPreference"
									/>
									<span class="ide-setting-copy">
										<span class="ide-setting-title">
											Line wrap
										</span>
										<small class="ide-setting-description">
											Wrap long lines in the editor.
										</small>
									</span>
								</label>
								<label class="ide-setting-toggle">
									<input
										:checked="ideExpanded"
										type="checkbox"
										@change="updateExpandedIdePreference"
									/>
									<span class="ide-setting-copy">
										<span class="ide-setting-title">
											Expanded layout
										</span>
										<small class="ide-setting-description">
											Use more space for editor and
											output.
										</small>
									</span>
								</label>
								<div class="ide-setting-share">
									<label class="ide-setting-toggle">
										<input
											:checked="
												selectedProject.shared ?? false
											"
											:disabled="
												isSharing || !canSyncToAccount
											"
											type="checkbox"
											@change="
												updateProjectSharePreference
											"
										/>
										<span class="ide-setting-copy">
											<span class="ide-setting-title">
												Share
											</span>
											<small
												class="ide-setting-description"
											>
												Let others open an editable
												copy.
											</small>
										</span>
									</label>
									<div
										v-if="selectedProjectShareLink"
										class="ide-share-link-row"
									>
										<input
											:value="selectedProjectShareLink"
											aria-label="Shared project link"
											readonly
											type="text"
											@focus="selectProjectShareLink"
										/>
										<button
											class="ide-setting-action"
											type="button"
											@click="
												copySelectedProjectShareLink
											"
										>
											Copy
										</button>
									</div>
									<small
										v-if="!canSyncToAccount"
										class="ide-setting-note"
									>
										Sign in to share projects.
									</small>
									<small
										v-else-if="shareMessage"
										class="ide-setting-note"
									>
										{{ shareMessage }}
									</small>
								</div>
								<WorkspaceDisclosure
									class="ide-diagnostics-settings"
								>
									<template #label> Diagnostics </template>
									<IdeDiagnosticsControls
										:capture="captureIdeDiagnostics"
									/>
								</WorkspaceDisclosure>
								<button
									:aria-label="sourceZipLabel"
									class="ide-setting-action"
									:disabled="isDownloading"
									type="button"
									@click="downloadSelectedProject"
								>
									{{
										isDownloading
											? "Preparing…"
											: sourceZipLabel
									}}
								</button>
								<button
									v-if="selectedProjectCanExportToBlueJ"
									class="ide-setting-action"
									:disabled="isDownloading"
									type="button"
									@click="downloadSelectedProjectForBlueJ"
								>
									BlueJ ZIP
								</button>
							</div>
						</div>
						<button
							class="site-button site-button--secondary"
							:disabled="isSaving"
							type="button"
							@click="saveSelectedProject({ force: true })"
						>
							{{ isSaving ? "Saving" : "Save" }}
						</button>
						<button
							v-if="canRunMain && !runControlIsStop"
							type="button"
							class="site-button site-button--secondary compact-button"
							:disabled="isLoading"
							@click="activateRunControl(true)"
						>
							Run main.py
						</button>
						<button
							class="site-button site-button--primary run-control"
							:class="{
								'run-control--stop': runControlIsStop,
								'run-control--build': usesNativeSourceWorkspace
							}"
							:disabled="!runControlIsStop && isLoading"
							:title="runControlIsStop ? undefined : runLabel"
							type="button"
							@click="activateRunControl()"
						>
							<span>{{
								runControlIsStop ? "Stop" : runLabel
							}}</span>
						</button>
					</div>
				</div>

				<section
					v-if="usesNativeSourceWorkspace"
					class="site-surface cpp-build-panel"
					:aria-label="`${nativeSourceLanguage} ${selectedProject?.mode === 'linux' || selectedProject?.mode === 'web' || usesNativeMachineLearning ? 'execution' : 'build'} workflow`"
				>
					<p v-if="nativeCourseInstructions">
						Edit and save the project here. Export the ZIP to run
						the exercises locally.
					</p>
					<p v-else-if="usesNativeMachineLearning">
						Requires local Python 3.14 and the libraries in
						requirements.txt.
					</p>
					<p v-else-if="selectedProject?.mode === 'linux'">
						Edit and save Linux scripts, configuration and
						observations here. Download and extract the ZIP, then
						follow its README in an owned Linux lab or WSL terminal.
						Use Linux instructions for the selected lab’s execution
						and verification steps.
					</p>
					<p v-else-if="selectedProject?.mode === 'web'">
						{{ webProjectRequirement }}
					</p>
					<p v-else-if="selectedProject?.mode === 'swift'">
						Requires macOS and Xcode with an installed iOS simulator
						runtime.
					</p>
					<p v-else-if="selectedProject?.mode === 'rust'">
						Requires a native Rust toolchain.
					</p>
					<p v-else>
						Edit and save the {{ nativeSourceLanguage }} project
						here. Download the ZIP and extract it before compiling
						with a native {{ nativeSourceLanguage }} compiler. The
						browser provides source editing and build instructions.
					</p>
				</section>

				<WorkspaceDisclosure
					v-if="selectedProjectCanShowBlueJIntegration"
					class="bluej-integration-panel"
					aria-label="BlueJ integration"
				>
					<template #label> BlueJ desktop integration </template>
					<div>
						<p class="bluej-integration-eyebrow">BlueJ</p>
						<h2>BlueJ Desktop Integration</h2>
						<p>{{ selectedProjectBlueJDescription }}</p>
					</div>
					<div
						v-if="selectedBlueJClassTargets.length"
						class="bluej-class-map"
						aria-label="BlueJ class diagram preview"
					>
						<span class="bluej-class-map-label">
							Class diagram preview
						</span>
						<div class="bluej-class-targets">
							<div
								v-for="target in selectedBlueJClassTargets"
								:key="target.fileName"
								class="bluej-class-target"
							>
								<strong>{{ target.name }}</strong>
								<small>{{
									target.hasMainMethod
										? "Runs main"
										: "Object bench class"
								}}</small>
							</div>
						</div>
					</div>
					<div class="bluej-integration-actions">
						<button
							class="site-button site-button--secondary compact-button"
							type="button"
							@click="createProject('java', 'bluej')"
						>
							New BlueJ project
						</button>
						<button
							class="site-button site-button--secondary compact-button"
							type="button"
							@click="openBlueJArchiveImporter"
						>
							Import BlueJ ZIP
						</button>
						<button
							v-if="selectedProjectCanExportToBlueJ"
							class="site-button site-button--secondary compact-button"
							type="button"
							@click="downloadSelectedProjectForBlueJ"
						>
							Download BlueJ ZIP
						</button>
						<small v-else class="bluej-integration-note">
							Standard Java project required for ZIP export.
						</small>
						<a
							class="bluej-integration-link"
							:href="blueJHomeUrl"
							target="_blank"
							rel="noopener noreferrer"
						>
							BlueJ
						</a>
						<a
							class="bluej-integration-link"
							:href="blueJSourceUrl"
							target="_blank"
							rel="noopener noreferrer"
						>
							BlueJ source
						</a>
					</div>
				</WorkspaceDisclosure>

				<section
					v-if="selectedVisibleReview"
					class="visible-review-panel"
					aria-label="Visible tutor review copy"
				>
					<div class="visible-review-header">
						<div>
							<p class="visible-review-eyebrow">
								Staff review copy
							</p>
							<h2>{{ selectedVisibleReview.title }}</h2>
							<p v-if="selectedVisibleReview.note">
								{{ selectedVisibleReview.note }}
							</p>
						</div>
						<label v-if="visibleReviewFiles.length">
							<span>Review file</span>
							<select v-model="selectedReviewFileName">
								<option
									v-for="file in visibleReviewFiles"
									:key="file.name"
									:value="file.name"
								>
									{{ file.name }}
								</option>
							</select>
						</label>
					</div>
					<pre
						v-if="activeVisibleReviewFile"
						class="visible-review-code"
					><code>{{ activeVisibleReviewFileContent }}</code></pre>
				</section>

				<div
					class="mobile-view-picker"
					aria-label="Code and output views"
				>
					<button
						v-for="view in mobileWorkspaceViews"
						:key="view"
						:data-view="view"
						type="button"
						:aria-pressed="mobileView === view"
						:disabled="view === 'canvas' && !hasRuntimeVisuals"
						@click="selectMobileView(view)"
					>
						{{
							view === "code"
								? "Code"
								: view === "canvas"
									? "Canvas"
									: selectedProject?.mode === "web" ||
										  selectedProject?.mode === "swift" ||
										  selectedProject?.mode === "rust" ||
										  selectedProject?.mode === "c" ||
										  selectedProject?.mode ===
												"assembly" ||
										  selectedProject?.mode === "linux"
										? "Instructions"
										: "Console"
						}}
					</button>
				</div>
				<div
					ref="ideGridRef"
					class="ide-grid"
					:class="{
						'ide-grid--drawing': usesVisualOutput,
						'is-resizing': isResizingIdeSplit,
						[`mobile-view-${mobileView}`]: true
					}"
					:style="ideGridStyle"
				>
					<section class="code-panel" aria-label="Code editor">
						<div class="panel-header">
							<span
								class="editor-file-name"
								:title="activeFile?.name ?? 'main.py'"
								>{{ activeFile?.name ?? "main.py" }}</span
							>
							<div class="editor-assist">
								<small v-if="editorCursorCount > 1">
									{{ editorCursorCount }} cursors
								</small>
								<WorkspaceDisclosure
									class="editor-shortcuts"
									popover
								>
									<template #label> Shortcuts </template>
									<ul>
										<li>Cmd/Ctrl+F opens search.</li>
										<li>
											Cmd/Ctrl+Enter or F5 runs or stops
											the project.
										</li>
										<li>Cmd/Ctrl+S saves the project.</li>
										<li>
											Cmd/Ctrl+/ toggles comments for the
											line or selection.
										</li>
										<li>
											Ctrl+Space opens completions; Enter
											accepts the highlighted option.
										</li>
										<li>
											Course snippets include main_guard,
											turtle_screen, ontimer_loop,
											onkey_handler, draw, update, actor,
											data_setup, scatter_plot, and
											decision_tree.
										</li>
										<li>
											Cmd/Ctrl+Alt+Up/Down adds cursors
											above or below.
										</li>
										<li>Tab indents; Shift+Tab dedents.</li>
										<li>
											Alt/Option+Up/Down moves lines; add
											Shift to copy them.
										</li>
										<li>
											Shift+Cmd/Ctrl+\ jumps to the
											matching bracket.
										</li>
										<li>
											Alt/Option-drag creates a
											rectangular selection.
										</li>
										<li>
											Quotes and brackets wrap highlighted
											text.
										</li>
									</ul>
								</WorkspaceDisclosure>
							</div>
						</div>
						<div
							v-if="activeFileIsBinaryAsset"
							class="asset-file-preview"
						>
							<img
								v-if="activeFilePreviewKind === 'image'"
								:alt="activeFile?.name"
								:src="activeFileDataUrl"
							/>
							<audio
								v-else-if="activeFilePreviewKind === 'audio'"
								controls
								:src="activeFileDataUrl"
								:title="activeFile?.name"
							/>
							<p>
								{{ activeFile?.name }} is stored as an imported
								asset for this project.
							</p>
						</div>
						<div v-else class="code-editor-shell">
							<div
								ref="codeEditorHostRef"
								class="code-editor-host"
							/>
						</div>
					</section>

					<button
						class="ide-splitter"
						type="button"
						role="separator"
						aria-label="Resize code and output panels"
						aria-orientation="vertical"
						:aria-valuemin="minCodeSplitPercent"
						:aria-valuemax="maxCodeSplitPercent"
						:aria-valuenow="Math.round(activeIdeSplitPercent)"
						title="Drag to resize code and output panels"
						@keydown="handleIdeSplitKeydown"
						@pointerdown="startIdeSplitResize"
					/>

					<section
						class="result-panel"
						:class="{
							'result-panel--visual':
								!consoleExpanded && hasRuntimeVisuals,
							'result-panel--console-expanded': consoleExpanded
						}"
						aria-label="Code output"
					>
						<div class="panel-header">
							<span>{{
								usesNativeSourceWorkspace
									? nativeInstructionLabel
									: consoleExpanded
										? "Console"
										: usesKarelWorld
											? "Karel world"
											: usesDrawingCanvas
												? `${selectedModeLabel} canvas`
												: "Runtime"
							}}</span>
							<div class="result-panel-actions">
								<button
									type="button"
									class="panel-link"
									:disabled="isDownloading"
									@click="downloadSelectedProject"
								>
									{{ sourceZipLabel }}
								</button>
								<button
									v-if="selectedProjectCanExportToBlueJ"
									type="button"
									class="panel-link"
									:disabled="isDownloading"
									@click="downloadSelectedProjectForBlueJ"
								>
									BlueJ ZIP
								</button>
								<button
									v-if="sandboxPresent && usesDrawingCanvas"
									type="button"
									class="panel-link"
									@click="focusVisualOutputForRun"
								>
									{{
										usesGameCanvas
											? "Focus game"
											: "Focus canvas"
									}}
								</button>
								<button
									class="panel-link console-expand-toggle"
									type="button"
									:aria-expanded="consoleExpanded"
									aria-controls="ide-console-output"
									@click="toggleConsoleExpansion"
								>
									{{
										consoleExpanded
											? "Restore view"
											: "Expand console"
									}}
								</button>
								<button
									class="panel-link"
									type="button"
									@click="clearOutput"
								>
									Clear output
								</button>
							</div>
							<div
								v-if="runtimeIssue"
								class="run-issue"
								role="alert"
							>
								<strong>{{ runtimeIssue.message }}</strong>
								<button
									v-for="(
										location, index
									) in runtimeIssue.locations"
									:key="index"
									class="panel-link"
									type="button"
									@click="goToRunIssue(location)"
								>
									{{ index ? "Called from " : ""
									}}{{ location.file }} · line
									{{ location.line }}
								</button>
								<button
									v-if="runtimeIssue.retry"
									type="button"
									class="panel-link"
									:disabled="isRunning"
									@click="runCurrentProject(lastRunMain)"
								>
									Retry
								</button>
							</div>
						</div>

						<div
							v-show="hasRuntimeVisuals"
							class="result-visuals"
							:class="{
								'result-visuals--audio':
									selectedProject?.mode === 'python' &&
									runtimeArtifacts.some(
										artifact => artifact.audioUrl
									)
							}"
						>
							<div
								v-show="
									sandboxPresent &&
									selectedProject?.mode !== 'python'
								"
								ref="sandboxHost"
								class="python-sandbox-host"
								aria-label="Isolated Python output host"
							/>
							<div
								v-show="usesKarelWorld"
								ref="karelWorldRef"
								class="karel-shell"
								aria-label="Karel world"
								tabindex="0"
								@pointerdown="focusKarelWorldOutput"
							>
								<div
									v-if="karelWorld"
									class="karel-world"
									:style="karelWorldStyle"
								>
									<div
										v-for="cell in karelWorldCells"
										:key="cell.key"
										class="karel-cell"
										:class="{
											'has-paint': Boolean(
												cell.paintColor
											),
											'has-wall-east': cell.walls.east,
											'has-wall-north': cell.walls.north,
											'has-wall-south': cell.walls.south,
											'has-wall-west': cell.walls.west
										}"
										:style="karelCellStyle(cell)"
										:aria-label="karelCellAriaLabel(cell)"
									>
										<span
											v-if="cell.beeperCount"
											class="karel-beeper"
											aria-label="Beeper"
										>
											{{ cell.beeperCount }}
										</span>
									</div>
									<span
										v-if="karelWorld.robot"
										class="karel-robot"
										:class="karelRobotDirectionClass"
										:style="karelRobotStyle"
										aria-label="Karel robot"
									/>
								</div>
								<div v-else class="karel-empty">
									Run Karel code to render the world.
								</div>
							</div>

							<div
								v-if="usesDrawingCanvas && !sandboxPresent"
								class="canvas-shell"
								:class="{
									'canvas-shell--game': usesGameCanvas
								}"
							>
								<div
									class="canvas-frame"
									:class="{
										'canvas-frame--game': usesGameCanvas
									}"
								>
									<canvas
										ref="canvasRef"
										:aria-label="`${selectedModeLabel} canvas`"
										class="turtle-canvas"
										:class="{
											'turtle-canvas--game':
												usesGameCanvas
										}"
										tabindex="0"
									/>
								</div>
							</div>

							<div
								v-if="runtimeArtifacts.length"
								class="artifact-list"
								aria-label="Rendered Python charts and reports"
							>
								<figure
									v-for="artifact in runtimeArtifacts"
									:key="artifact.id"
									class="artifact-card"
								>
									<figcaption>
										<span>{{ artifact.title }}</span>
										<small>{{ artifact.mimeType }}</small>
									</figcaption>
									<img
										v-if="artifact.dataUrl"
										:alt="artifact.title"
										:src="artifact.dataUrl"
									/>
									<audio
										v-else-if="artifact.audioUrl"
										controls
										:src="artifact.audioUrl"
										:title="artifact.title"
									/>
									<iframe
										v-else-if="artifact.srcdoc"
										referrerpolicy="no-referrer"
										sandbox="allow-scripts"
										:srcdoc="artifact.srcdoc"
										:title="artifact.title"
									/>
									<pre v-else>{{ artifact.text }}</pre>
									<a
										v-if="
											artifact.audioUrl &&
											artifact.mimeType === 'audio/wav'
										"
										:href="artifact.audioUrl"
										:download="
											runtimeWavDownloadName(
												artifact.title
											)
										"
										>Download WAV</a
									>
								</figure>
							</div>
						</div>

						<div
							class="input-output-grid"
							:class="{
								'input-output-grid--source':
									usesNativeSourceWorkspace ||
									Boolean(selectedNativeJavaInstructions) ||
									Boolean(selectedPythonFileIoPack)
							}"
						>
							<label
								v-if="
									!usesNativeSourceWorkspace &&
									!selectedNativeJavaInstructions &&
									!selectedPythonFileIoPack
								"
								class="stdin-panel"
							>
								<span>Input</span>
								<small v-if="selectedProject?.mode === 'turtle'"
									>Use :cancel to cancel a prompt.</small
								>
								<textarea
									v-model="inputText"
									:placeholder="
										selectedProject &&
										isJavaIdeMode(selectedProject.mode)
											? 'One Scanner value per line'
											: selectedProject?.mode === 'turtle'
												? 'One prompt answer per line'
												: 'One input per line'
									"
								/>
							</label>

							<p
								v-if="selectedPythonFileIoPack"
								class="file-io-guidance"
							>
								Edit
								<strong>{{
									selectedPythonFileIoPack.input
								}}</strong>, select <strong>main.py</strong>,
								and choose Run. Open
								<strong>{{
									selectedPythonFileIoPack.output
								}}</strong>
								after a successful run. On a phone, choose Code
								to inspect a file or Console to read a failure.
								An unfinished learner preserves an earlier
								answer; check completion before using an output.
							</p>

							<div
								id="ide-console-output"
								class="output-panel"
								role="log"
								aria-label="Console output"
								aria-live="polite"
								tabindex="0"
								@keydown="selectAllConsoleOutput"
							>
								<WorkspaceDisclosure
									v-if="runtimeIssue?.callbackTrace"
									label="Traceback"
								>
									<pre class="output-line">{{
										runtimeIssue.callbackTrace
									}}</pre>
								</WorkspaceDisclosure>
								<div
									v-if="
										!outputLines.length &&
										selectedProject?.mode !== 'web'
									"
									class="empty-output"
								>
									{{
										usesNativeSourceWorkspace
											? usesNativeMachineLearning
												? "Run instructions provide the local Python commands."
												: selectedProject?.mode ===
													  "linux"
													? "Select Linux instructions for this lab's execution and verification steps."
													: "Select Build instructions for this project's native compiler command."
											: selectedNativeJavaInstructions
												? "Select Run for this project's native Java build and input/output instructions."
												: "Output will appear here after a run."
									}}
								</div>
								<pre
									v-for="line in outputLines"
									:key="line.id"
									:class="`output-line output-line--${line.kind}`"
									>{{ line.text }}</pre>
							</div>
						</div>
					</section>
				</div>
			</div>
		</div>
	</section>
</template>

<style scoped>
.ide-file-dialog {
	background: var(--color-paper);
	color: var(--color-ink);
	border: 1px solid var(--color-border);
	border-radius: 0.75rem;
	padding: 1.4rem;
	max-width: min(30rem, 94vw);
	overflow-wrap: anywhere;
}
.ide-file-dialog::backdrop {
	background: rgb(0 0 0 / 55%);
}
.ide-file-dialog form,
.ide-file-dialog label {
	display: grid;
	gap: 0.8rem;
}
.ide-file-dialog h2 {
	font-size: 1.15rem;
	margin: 0;
}
.ide-file-dialog form div {
	display: flex;
	gap: 0.6rem;
	flex-wrap: wrap;
	justify-content: end;
}
.workspace-storage-note {
	margin: 0;
	font-size: 0.85rem;
	color: var(--color-ink-soft);
}
.code-ide-workspace[inert] {
	opacity: 0.65;
	cursor: progress;
}
@media (max-width: 900px) {
	.code-ide-workspace {
		display: flex !important;
		flex-direction: column;
	}
	.code-ide-main {
		order: -1;
		width: 100%;
	}
	.code-ide-sidebar {
		width: 100%;
		max-height: 24rem;
		overflow: auto;
	}
}

.code-ide-page {
	width: min(1680px, calc(100% - clamp(2rem, 4vw, 4rem)));
	padding: 0.75rem 0 1rem;
	gap: 0.75rem;
	--code-ide-toolbar-control-size: 2.75rem;
	--code-ide-toolbar-button-width: 5rem;
	--code-ide-toolbar-control-radius: 8px;
	--python-panel-heading: #0f766e;
	--python-code-bg: #f8fafc;
	--python-code-ink: #1e293b;
	--python-code-muted: #64748b;
	--python-code-selection: rgba(37, 99, 235, 0.18);
	--python-code-selection-ink: var(--python-code-ink);
	--python-code-caret: #0f172a;
	--python-output-bg: #f8fafc;
	--python-output-ink: #334155;
	--python-output-muted: #64748b;
	--python-output-stderr: #b91c1c;
	--python-output-system: #047857;
	--python-focus-ring: rgba(16, 185, 129, 0.34);
	--python-focus-glow: rgba(16, 185, 129, 0.16);
	--syntax-keyword: #6327c4;
	--syntax-builtin: #1d4ed8;
	--syntax-function: #804605;
	--syntax-property: #1d4ed8;
	--syntax-string: #166534;
	--syntax-comment: #475569;
	--syntax-number: #b91c1c;
	--syntax-operator: #0e627b;
	--syntax-bracket: #334155;
	--syntax-bracket-pair-1: #065f46;
	--syntax-bracket-pair-2: #6327c4;
	--syntax-bracket-pair-3: #864000;
	--syntax-bracket-pair-4: #b91c1c;
	--syntax-bracket-pair-5: #1d4ed8;
	--syntax-bracket-pair-6: #0e627b;
}

.code-ide-page {
	letter-spacing: 0;
}

.code-ide-page--expanded {
	width: min(100% - 0.75rem, 100vw);
	gap: 0.75rem;
}

.code-ide-page--expanded .code-ide-hero {
	display: none;
}

.code-ide-page--expanded .code-ide-workspace {
	min-height: calc(100vh - 1.5rem);
}

.code-ide-page--expanded .code-ide-main {
	padding: 0.75rem;
}

.code-ide-page :is(section, p, label, input, textarea, select, button) {
	margin: 0;
	letter-spacing: 0;
}

.code-ide-hero {
	display: grid;
	grid-template-columns: minmax(0, 1fr) auto;
	gap: 1.25rem;
	align-items: end;
	padding: clamp(1.25rem, 2vw, 2rem);
	border: 1px solid var(--color-border);
	border-radius: var(--radius-lg);
	background: linear-gradient(
		135deg,
		rgba(255, 255, 255, 0.96),
		rgba(236, 253, 245, 0.86)
	);
	box-shadow: var(--shadow-soft);
}

.file-io-guidance {
	grid-column: 1 / -1;
	margin: 0;
	font-size: 0.875rem;
	line-height: 1.6;
	color: var(--color-ink-soft);
}

.code-ide-eyebrow,
.sidebar-heading,
.panel-header,
.editor-toolbar > span,
.stdin-panel span {
	font-size: 0.75rem;
	font-weight: 800;
	letter-spacing: 0.14em;
	text-transform: uppercase;
	color: var(--python-panel-heading);
}

.code-ide-hero h1 {
	margin-top: 0.35rem;
	font-size: clamp(2.4rem, 4vw, 4.5rem);
	color: var(--color-ink-strong);
}

.code-ide-hero p:not(.code-ide-eyebrow) {
	max-width: 58rem;
	margin-top: 0.75rem;
	color: var(--color-ink-soft);
	font-size: 1rem;
	line-height: 1.7;
}

.code-ide-status {
	min-width: 14rem;
	display: grid;
	gap: 0.75rem;
	padding: 1rem;
	border: 1px solid var(--color-border);
	border-radius: 18px;
	background: rgba(255, 255, 255, 0.82);
	color: var(--color-ink-soft);
}

.code-ide-status > div {
	display: grid;
	gap: 0.35rem;
}

.code-ide-status strong {
	color: var(--color-ink-strong);
	font-size: 1.1rem;
}

html.dark .code-ide-hero {
	background: linear-gradient(
		135deg,
		rgba(8, 32, 43, 0.98),
		rgba(17, 65, 62, 0.88)
	);
}

html.dark .code-ide-hero h1 {
	color: #f8fbff;
}

html.dark .code-ide-hero p:not(.code-ide-eyebrow) {
	color: #c8dce6;
}

html.dark .code-ide-status {
	background: rgba(8, 17, 31, 0.8);
	color: #c8dce6;
}

html.dark .code-ide-status strong {
	color: #f8fbff;
}

html.dark .ide-settings-trigger,
html.dark .ide-settings-panel {
	color: #f8fbff;
}

html.dark .ide-settings-trigger {
	background: rgba(8, 17, 31, 0.94);
}

html.dark .ide-settings-panel {
	background: #08111f;
}

html.dark .ide-setting-title {
	color: #f8fbff;
}

html.dark .ide-setting-toggle small {
	color: #c8dce6;
}

html.dark .ide-share-link-row input {
	background: rgba(15, 23, 42, 0.76);
	color: #f8fbff;
}

html.dark .ide-setting-action {
	border-color: rgba(94, 234, 212, 0.42);
	background: rgba(20, 184, 166, 0.16);
	color: #7dd3fc;
}

html.dark .ide-setting-storage small {
	color: #c8dce6;
}

html.dark .code-ide-page {
	--python-panel-heading: #5eead4;
	--python-code-bg: #07111f;
	--python-code-ink: #d7fbe8;
	--python-code-muted: #94a3b8;
	--python-code-selection: rgba(59, 130, 246, 0.4);
	--python-code-selection-ink: #f8fbff;
	--python-code-caret: #f8fbff;
	--python-output-bg: #07111f;
	--python-output-ink: #e2e8f0;
	--python-output-muted: #94a3b8;
	--python-output-stderr: #fecaca;
	--python-output-system: #a7f3d0;
	--python-focus-ring: rgba(45, 212, 191, 0.54);
	--python-focus-glow: rgba(45, 212, 191, 0.18);
	--syntax-keyword: #c084fc;
	--syntax-builtin: #60a5fa;
	--syntax-function: #fde68a;
	--syntax-property: #93c5fd;
	--syntax-string: #86efac;
	--syntax-comment: #94a3b8;
	--syntax-number: #fca5a5;
	--syntax-operator: #67e8f9;
	--syntax-bracket: #e2e8f0;
	--syntax-bracket-pair-1: hsl(137.5 95% 74%);
	--syntax-bracket-pair-2: hsl(275 95% 74%);
	--syntax-bracket-pair-3: hsl(52.5 95% 74%);
	--syntax-bracket-pair-4: hsl(190 95% 74%);
	--syntax-bracket-pair-5: hsl(327.5 95% 74%);
	--syntax-bracket-pair-6: hsl(105 95% 74%);
}

html.dark .karel-shell {
	background: #0f172a;
}

html.dark .karel-empty {
	color: #c8dce6;
}

.code-ide-loading,
.code-ide-workspace {
	min-width: 0;
	min-height: 42rem;
}

.code-ide-loading {
	display: grid;
	place-items: center;
	color: var(--color-ink-soft);
}

.code-ide-route-import {
	display: grid;
	gap: 0.75rem;
	padding: 1rem;
	border: 1px solid var(--color-border);
	border-radius: var(--radius-lg);
}

.code-ide-route-import code {
	color: var(--color-ink);
	overflow-wrap: anywhere;
}

.code-ide-route-import-actions {
	display: flex;
	flex-wrap: wrap;
	gap: 0.75rem;
}

.code-ide-workspace {
	display: grid;
	grid-template-columns: minmax(18rem, 24rem) minmax(0, 1fr);
	gap: 1rem;
	align-items: stretch;
}

.code-ide-workspace.is-sidebar-collapsed {
	grid-template-columns: auto minmax(0, 1fr);
}

.code-ide-sidebar,
.code-ide-main,
.code-panel,
.result-panel {
	border: 1px solid var(--color-border);
	border-radius: var(--radius-lg);
	background: var(--color-surface-strong);
	box-shadow: var(--shadow-soft);
}

.code-ide-sidebar {
	display: flex;
	flex-direction: column;
	gap: 1rem;
	padding: 1rem;
}

.sidebar-collapse-toggle {
	display: grid;
	place-items: center;
	align-self: start;
	border: 1px solid var(--color-border);
	border-radius: 8px;
	background: rgba(255, 255, 255, 0.78);
	color: var(--color-ink-muted);
}

.sidebar-collapse-toggle--inline {
	width: 2.1rem;
	height: 2.1rem;
}

.sidebar-collapse-toggle--rail {
	width: 2.45rem;
	height: 2.45rem;
	margin-inline-start: clamp(0.35rem, 0.8vw, 0.75rem);
	margin-block-start: 0.15rem;
}

.sidebar-collapse-icon {
	position: relative;
	width: 1.15rem;
	height: 1rem;
	border: 2px solid currentColor;
	border-radius: 4px;
}

.sidebar-collapse-icon::before {
	position: absolute;
	top: 2px;
	bottom: 2px;
	left: 0.22rem;
	width: 2px;
	border-radius: 999px;
	background: currentColor;
	content: "";
}

.code-ide-workspace.is-sidebar-collapsed .sidebar-collapse-icon::before {
	right: 0.22rem;
	left: auto;
}

.sidebar-block {
	display: grid;
	gap: 0.8rem;
}

.sidebar-heading,
.panel-header {
	display: flex;
	justify-content: space-between;
	gap: 1rem;
	align-items: center;
}

.sidebar-actions {
	display: flex;
	gap: 0.4rem;
}

.project-create {
	position: relative;
}

.icon-action {
	width: 2.1rem;
	height: 2.1rem;
	border: 1px solid var(--color-border);
	border-radius: 10px;
	background: rgba(255, 255, 255, 0.72);
	color: var(--color-ink);
	font-size: 0.72rem;
	font-weight: 800;
}

.icon-action--add {
	display: grid;
	place-items: center;
	border-radius: 999px;
	font-size: 1.4rem;
	line-height: 1;
}

.project-create-menu {
	position: absolute;
	z-index: 20;
	top: calc(100% + 0.45rem);
	right: 0;
	width: 15.5rem;
	display: grid;
	gap: 0.35rem;
	padding: 0.6rem;
	border: 1px solid var(--color-border);
	border-radius: 12px;
	background: var(--color-surface-strong);
	box-shadow: var(--shadow-soft);
}

.project-create-menu span {
	padding: 0.25rem 0.45rem;
	color: #0f766e;
	font-size: 0.68rem;
	font-weight: 900;
	letter-spacing: 0.12em;
	text-transform: uppercase;
}

.project-create-menu button {
	width: 100%;
	padding: 0.55rem 0.65rem;
	border: 0;
	border-radius: 8px;
	background: rgba(248, 250, 252, 0.9);
	color: var(--color-ink);
	font-weight: 800;
	text-align: left;
}

.project-create-menu button:hover,
.project-create-menu button:focus-visible {
	background: rgba(204, 251, 241, 0.5);
}

.project-list,
.file-list {
	display: grid;
	gap: 0.55rem;
}

.project-row {
	display: grid;
	gap: 0.45rem;
}

.project-row-main {
	display: grid;
	grid-template-columns: minmax(0, 1fr) auto;
	gap: 0.45rem;
	align-items: stretch;
}

.project-button,
.file-button {
	width: 100%;
	display: grid;
	gap: 0.2rem;
	padding: 0.75rem;
	border: 1px solid var(--color-border);
	border-radius: 12px;
	background: rgba(248, 250, 252, 0.74);
	color: var(--color-ink);
	text-align: left;
}

.project-button.is-active,
.file-button.is-active {
	border-color: rgba(15, 118, 110, 0.36);
	background: rgba(204, 251, 241, 0.34);
}

.project-delete-confirm {
	display: grid;
	gap: 0.55rem;
	padding: 0.75rem;
	border: 1px solid rgba(185, 28, 28, 0.32);
	border-radius: 12px;
	background: rgba(254, 242, 242, 0.94);
	color: #7f1d1d;
}

.project-delete-confirm strong {
	color: #7f1d1d;
}

.project-delete-confirm p {
	color: #991b1b;
	font-size: 0.82rem;
	line-height: 1.4;
}

.project-delete-actions {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 0.5rem;
}

.project-delete-final {
	border: 1px solid rgba(185, 28, 28, 0.58);
	background: #b91c1c;
	color: #ffffff;
}

.project-delete-final:disabled {
	cursor: not-allowed;
	opacity: 0.44;
}

html.dark .project-create-menu {
	border-color: rgba(94, 234, 212, 0.22);
	background: #0f1b2a;
}

html.dark .project-create-menu span {
	color: #5eead4;
}

html.dark .project-create-menu button {
	background: #172638;
	color: #f8fafc;
}

html.dark .project-create-menu button:hover,
html.dark .project-create-menu button:focus-visible {
	background: #164e4b;
}

html.dark .bluej-integration-panel {
	border-color: rgba(94, 234, 212, 0.24);
	background: rgba(15, 23, 42, 0.52);
}

html.dark .bluej-integration-panel h2 {
	color: #f8fafc;
}

html.dark .bluej-integration-panel p:not(.bluej-integration-eyebrow) {
	color: #cbd5e1;
}

html.dark .bluej-integration-note {
	color: #94a3b8;
}

html.dark .bluej-integration-eyebrow,
html.dark .bluej-integration-link {
	color: #5eead4;
}

html.dark .bluej-class-map-label {
	color: #5eead4;
}

html.dark .bluej-class-target {
	border-color: rgba(94, 234, 212, 0.32);
	background: rgba(8, 17, 31, 0.74);
}

html.dark .bluej-class-target strong {
	color: #f8fafc;
}

html.dark .bluej-class-target small {
	color: #c8dce6;
}

html.dark .bluej-integration-link {
	border-color: rgba(94, 234, 212, 0.2);
	background: rgba(15, 23, 42, 0.28);
}

html.dark .bluej-integration-link:hover,
html.dark .bluej-integration-link:focus-visible {
	border-color: rgba(94, 234, 212, 0.45);
	background: rgba(20, 78, 75, 0.52);
}

html.dark .icon-action,
html.dark .file-tool-toggle,
html.dark .sidebar-collapse-toggle {
	border-color: var(--color-field-border);
	background: var(--color-surface-strong);
	color: var(--color-ink);
}

html.dark .project-button,
html.dark .file-button {
	border-color: rgba(148, 163, 184, 0.18);
	background: #172638;
	color: #f8fafc;
}

html.dark .project-button.is-active,
html.dark .file-button.is-active {
	border-color: rgba(94, 234, 212, 0.5);
	background: #164e4b;
}

html.dark .project-button small {
	color: #b8c7d9;
}

html.dark .file-button small {
	color: #5eead4;
}

html.dark .project-delete-confirm {
	border-color: rgba(248, 113, 113, 0.36);
	background: #1e151d;
	color: #fecaca;
}

html.dark .project-delete-confirm strong {
	color: #fee2e2;
}

html.dark .project-delete-confirm p {
	color: #fca5a5;
}

html.dark .file-delete {
	border-color: rgba(248, 113, 113, 0.24);
	background: #2f1f27;
	color: #fca5a5;
}

html.dark .file-tool-toggle-icon::before {
	background: var(--color-surface-strong);
}

.project-button span,
.file-button span {
	overflow-wrap: anywhere;
	font-weight: 800;
}

.project-button small {
	color: var(--color-ink-muted);
	font-size: 0.78rem;
}

.file-button small {
	color: #0f766e;
	font-size: 0.68rem;
	font-weight: 900;
	letter-spacing: 0.08em;
	text-transform: uppercase;
}

.file-row {
	display: grid;
	grid-template-columns: minmax(0, 1fr) auto;
	gap: 0.4rem;
	align-items: center;
}

.file-delete {
	position: relative;
	width: 2.7rem;
	height: 100%;
	min-height: 2.8rem;
	overflow: hidden;
	border: 1px solid rgba(185, 28, 28, 0.28);
	border-radius: 8px;
	background: rgba(254, 242, 242, 0.86);
	color: #991b1b;
}

.file-delete.is-disabled,
.file-delete:disabled {
	cursor: not-allowed;
	border-color: rgba(148, 163, 184, 0.28);
	background: rgba(248, 250, 252, 0.42);
	color: rgba(100, 116, 139, 0.64);
}

.file-delete.is-disabled::after,
.file-delete:disabled::after {
	position: absolute;
	top: 50%;
	left: 50%;
	width: 135%;
	height: 2px;
	border-radius: 999px;
	background: rgba(100, 116, 139, 0.46);
	content: "";
	transform: translate(-50%, -50%) rotate(-45deg);
}

html.dark .file-delete.is-disabled,
html.dark .file-delete:disabled {
	border-color: rgba(148, 163, 184, 0.22);
	background: rgba(15, 23, 42, 0.36);
	color: rgba(148, 163, 184, 0.58);
}

html.dark .file-delete.is-disabled::after,
html.dark .file-delete:disabled::after {
	background: rgba(203, 213, 225, 0.42);
}

.new-file-row {
	display: grid;
	grid-template-columns: minmax(0, 1fr) auto;
	gap: 0.5rem;
}

.file-tools-footer {
	display: flex;
	justify-content: flex-start;
}

.file-tool-toggle {
	width: 2.45rem;
	height: 2.45rem;
	display: grid;
	place-items: center;
	border: 1px solid var(--color-border);
	border-radius: 10px;
	background: rgba(255, 255, 255, 0.78);
	color: #0f766e;
}

.file-tool-toggle-icon {
	position: relative;
	width: 1rem;
	height: 1.2rem;
	border: 2px solid currentColor;
	border-radius: 3px;
}

.file-tool-toggle-icon::before {
	position: absolute;
	top: -2px;
	right: -2px;
	width: 0.36rem;
	height: 0.36rem;
	border-bottom: 2px solid currentColor;
	border-left: 2px solid currentColor;
	background: rgba(255, 255, 255, 0.78);
	content: "";
}

.file-tool-toggle-icon::after {
	position: absolute;
	right: -0.55rem;
	bottom: -0.55rem;
	width: 0.9rem;
	height: 0.9rem;
	border-radius: 999px;
	background: #0f766e;
	color: #ffffff;
	content: "+";
	font-size: 0.75rem;
	font-weight: 900;
	line-height: 0.9rem;
	text-align: center;
}

.file-tools-panel {
	display: grid;
	gap: 0.65rem;
}

.file-import-row {
	display: grid;
	gap: 0.45rem;
	padding: 0.75rem;
	border: 1px dashed var(--color-field-border);
	border-radius: 12px;
	color: var(--color-ink);
	font-weight: 800;
}

.file-import-row input {
	width: 100%;
	color: var(--color-ink-soft);
	font-size: 0.84rem;
	font-weight: 600;
}

.file-export-row {
	display: flex;
	flex-wrap: wrap;
	gap: 0.45rem;
	align-items: center;
	padding-top: 0.45rem;
	border-top: 1px solid var(--color-border);
}

.file-export-row a {
	color: var(--color-link);
	font-size: 0.78rem;
	font-weight: 800;
	text-decoration: none;
}

.file-export-row a:hover,
.file-export-row a:focus-visible {
	text-decoration: underline;
}

.new-file-row input,
.project-delete-confirm input,
.project-title-input,
.stdin-panel textarea {
	width: 100%;
	border: 1px solid var(--color-border);
	border-radius: 12px;
	background: rgba(255, 255, 255, 0.84);
	color: var(--color-ink);
}

.new-file-row input,
.project-delete-confirm input,
.project-title-input {
	min-height: 2.8rem;
	padding: 0.55rem 0.75rem;
}

.compact-button {
	min-height: 2.8rem;
	padding: 0.55rem 0.75rem;
	border-radius: 12px;
}

.run-status {
	font-size: 0.875rem;
	overflow-wrap: anywhere;
}
@media (max-width: 900px) {
	.projects-toggle {
		display: none;
	}
}
.run-issue {
	flex: 1 0 100%;
	min-width: 0;
	max-height: 8rem;
	overflow: auto;
	display: grid;
	gap: 0.25rem;
	justify-items: start;
	overflow-wrap: anywhere;
	margin-bottom: 0.5rem;
}
.editor-actions > .site-button.run-control:not(.run-control--build) {
	width: auto;
	min-width: var(--code-ide-toolbar-button-width);
	max-width: min(18rem, 100%);
}
.run-control > span {
	min-width: 0;
	overflow: hidden;
	white-space: nowrap;
	text-overflow: ellipsis;
}
.run-control {
	width: var(--code-ide-toolbar-button-width);
	justify-content: center;
	text-align: center;
}

.run-control--stop {
	border-color: rgba(185, 28, 28, 0.68);
	background: #b91c1c;
	color: #ffffff;
}

.run-control--stop:hover,
.run-control--stop:focus-visible {
	background: #991b1b;
}

.code-ide-main {
	min-width: 0;
	display: grid;
	grid-template-columns: minmax(0, 1fr);
	align-content: start;
	gap: 1rem;
	padding: 1rem;
}

.editor-toolbar {
	display: grid;
	grid-template-columns: minmax(15rem, 1fr) auto;
	gap: 0.75rem;
	align-items: end;
}

.cpp-build-panel {
	padding: 0.75rem 1rem;
}

.cpp-build-panel p {
	margin: 0;
}

.stdin-panel {
	display: grid;
	gap: 0.35rem;
}

.project-title-field {
	min-width: 0;
	display: grid;
	gap: 0.5rem;
}

.project-title-label {
	min-width: 0;
	color: #0f766e;
	font-size: 0.75rem;
	font-weight: 800;
	letter-spacing: 0.14em;
	text-transform: uppercase;
	line-height: 1;
}

.project-title-input {
	min-width: 0;
}

.editor-actions {
	position: relative;
	grid-column: 2;
	align-self: end;
	display: flex;
	gap: 0.65rem;
	align-items: stretch;
	justify-content: flex-end;
	height: var(--code-ide-toolbar-control-size);
}

.project-title-input,
.editor-actions > .site-button,
.ide-settings-trigger {
	box-sizing: border-box;
	height: var(--code-ide-toolbar-control-size);
	min-height: var(--code-ide-toolbar-control-size);
	border-radius: var(--code-ide-toolbar-control-radius);
}

.editor-actions > .site-button {
	width: var(--code-ide-toolbar-button-width);
	padding: 0 1.2rem;
	line-height: 1;
}

.editor-actions--cpp {
	flex-wrap: wrap;
	height: auto;
}

.editor-actions > .run-control--build {
	width: auto;
	min-width: max-content;
	white-space: nowrap;
}

.bluej-integration-panel {
	display: grid;
	grid-template-columns: 1fr;
	gap: 1rem;
	align-items: stretch;
	padding: 0.85rem 1rem;
	border: 1px solid rgba(20, 184, 166, 0.28);
	border-radius: 14px;
	background: rgba(240, 253, 250, 0.68);
}

.bluej-integration-panel h2,
.bluej-integration-panel p {
	margin: 0;
}

.bluej-integration-panel h2 {
	margin-top: 0.12rem;
	color: var(--color-ink-strong);
	font-size: 1rem;
	letter-spacing: 0;
	line-height: 1.25;
}

.bluej-integration-panel p:not(.bluej-integration-eyebrow) {
	margin-top: 0.28rem;
	color: var(--color-ink);
	font-size: 0.86rem;
	line-height: 1.45;
}

.bluej-class-map {
	display: grid;
	gap: 0.55rem;
	min-width: min(100%, 20rem);
}

.bluej-class-map-label {
	color: #0f766e;
	font-size: 0.68rem;
	font-weight: 900;
	letter-spacing: 0.12em;
	text-transform: uppercase;
}

.bluej-class-targets {
	display: flex;
	flex-wrap: wrap;
	gap: 0.5rem;
}

.bluej-class-target {
	min-width: 7.25rem;
	display: grid;
	gap: 0.15rem;
	place-items: center;
	padding: 0.65rem 0.75rem;
	border: 1px solid rgba(15, 118, 110, 0.22);
	border-radius: 10px;
	background: rgba(236, 253, 245, 0.74);
	text-align: center;
}

.bluej-class-target strong,
.bluej-class-target small {
	display: block;
}

.bluej-class-target strong {
	color: var(--color-ink-strong);
	font-size: 0.88rem;
}

.bluej-class-target small {
	color: var(--color-ink-soft);
	font-size: 0.72rem;
	font-weight: 700;
}

.bluej-integration-eyebrow {
	color: #0f766e;
	font-size: 0.72rem;
	font-weight: 900;
	letter-spacing: 0.1em;
	text-transform: uppercase;
}

.bluej-integration-actions {
	display: flex;
	flex-wrap: wrap;
	gap: 0.5rem;
	align-items: center;
	justify-content: flex-start;
}

.bluej-integration-note {
	max-width: 12rem;
	color: var(--color-ink-muted);
	font-size: 0.8rem;
	font-weight: 700;
	line-height: 1.35;
	text-align: right;
}

.bluej-integration-link {
	min-height: 2.8rem;
	display: inline-flex;
	align-items: center;
	padding: 0.55rem 0.75rem;
	border: 1px solid rgba(15, 118, 110, 0.22);
	border-radius: 12px;
	color: #0f766e;
	font-weight: 800;
	text-decoration: none;
}

.bluej-integration-link:hover,
.bluej-integration-link:focus-visible {
	border-color: rgba(15, 118, 110, 0.42);
	background: rgba(204, 251, 241, 0.45);
	text-decoration: none;
}

.visible-review-panel {
	display: grid;
	gap: 0.9rem;
	padding: 1rem;
	border: 1px solid var(--color-border);
	border-radius: 18px;
	background: var(--color-surface);
}

.visible-review-header {
	display: grid;
	grid-template-columns: minmax(0, 1fr) minmax(11rem, 16rem);
	gap: 1rem;
	align-items: end;
}

.visible-review-header h2,
.visible-review-header p {
	margin: 0;
}

.visible-review-header h2 {
	margin-top: 0.15rem;
	color: var(--color-ink-strong);
	font-size: 1.1rem;
	letter-spacing: 0;
}

.visible-review-header p:not(.visible-review-eyebrow) {
	margin-top: 0.45rem;
	color: var(--color-ink);
	line-height: 1.55;
}

.visible-review-eyebrow {
	color: var(--color-accent);
	font-size: 0.74rem;
	font-weight: 900;
	letter-spacing: 0.12em;
	text-transform: uppercase;
}

.visible-review-header label {
	display: grid;
	gap: 0.35rem;
	color: var(--color-ink-strong);
	font-size: 0.82rem;
	font-weight: 800;
}

.visible-review-header select {
	width: 100%;
	padding: 0.62rem 0.72rem;
	border-radius: 12px;
	font: inherit;
}

.visible-review-code {
	max-height: 20rem;
	margin: 0;
	padding: 0.9rem;
	overflow: auto;
	border-radius: 14px;
	background: #0f172a;
	color: #e2e8f0;
	font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
	font-size: 0.82rem;
	line-height: 1.55;
	white-space: pre;
	tab-size: 4;
}

.ide-settings {
	position: relative;
	display: flex;
	align-items: stretch;
	height: 100%;
}

.ide-settings-trigger {
	width: var(--code-ide-toolbar-control-size);
	height: var(--code-ide-toolbar-control-size);
	flex: 0 0 var(--code-ide-toolbar-control-size);
	padding: 0;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	border: 1px solid var(--color-border);
	background: rgba(255, 255, 255, 0.84);
	color: #0f766e;
	font-weight: 900;
	line-height: 1;
}

.ide-settings-icon {
	width: 1.35rem;
	height: 1.35rem;
	display: block;
	color: currentColor;
}

.ide-settings-panel {
	position: absolute;
	z-index: 18;
	top: calc(100% + 0.6rem);
	right: 0;
	width: min(26rem, calc(100vw - 2rem));
	max-height: min(36rem, calc(100vh - 8rem));
	display: grid;
	gap: 0.45rem;
	overflow: auto;
	overscroll-behavior: contain;
	padding: 0.8rem;
	border: 1px solid var(--color-border);
	border-radius: 12px;
	background: #fff;
	box-shadow: var(--shadow-soft);
	font-family: var(--font-sans);
	font-size: 0.84rem;
	line-height: 1.42;
	font-variant: normal;
	font-weight: 400;
	text-align: left;
	text-transform: none;
	letter-spacing: normal;
	overflow-wrap: normal;
	word-break: normal;
}

.ide-settings-panel,
.ide-settings-panel :where(*) {
	color: inherit;
	font-family: var(--font-sans);
	font-variant: normal;
	letter-spacing: normal !important;
	text-transform: none !important;
	overflow-wrap: normal;
	word-break: normal;
}

.ide-settings-panel :is(label, span, small, button),
.ide-settings-panel .ide-setting-copy,
.ide-settings-panel .ide-setting-title,
.ide-settings-panel .ide-setting-description {
	font-variant: normal;
	letter-spacing: normal !important;
	text-transform: none !important;
}

.ide-setting-toggle {
	display: grid;
	grid-template-columns: 1rem minmax(0, 1fr);
	column-gap: 0.65rem;
	row-gap: 0.16rem;
	align-items: start;
	padding: 0.62rem 0.7rem;
	border-radius: 8px;
	color: var(--color-ink);
	cursor: pointer;
	font-size: 0.84rem;
	font-weight: 400;
	line-height: 1.42;
	text-align: left;
	text-transform: none;
	letter-spacing: normal;
}

.ide-setting-toggle + .ide-setting-toggle {
	margin-top: 0.15rem;
	border-top: 1px solid var(--color-border);
}

.ide-setting-share {
	display: grid;
	gap: 0.45rem;
	margin-top: 0.15rem;
	padding-top: 0.25rem;
	border-top: 1px solid var(--color-border);
}

.ide-share-link-row {
	display: grid;
	grid-template-columns: minmax(0, 1fr) auto;
	gap: 0.5rem;
	align-items: center;
}

.ide-share-link-row input {
	min-width: 0;
	min-height: 2.35rem;
	padding: 0.45rem 0.6rem;
	border: 1px solid var(--color-border);
	border-radius: 10px;
	background: rgba(255, 255, 255, 0.8);
	color: var(--color-ink);
	font-size: 0.78rem;
}

.ide-setting-note {
	color: var(--color-muted);
	font-size: 0.72rem;
	font-weight: 500;
	line-height: 1.38;
}

.ide-setting-storage {
	display: grid;
	gap: 0.42rem;
	margin-top: 0.15rem;
	padding: 0.52rem 0.7rem 0;
	border-top: 1px solid var(--color-border);
}

.ide-settings-heading {
	position: sticky;
	top: -0.8rem;
	z-index: 1;
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding-block: 0.3rem;
	border-bottom: 1px solid var(--color-border);
	background: inherit;
}

.ide-setting-action {
	justify-self: start;
	padding: 0.48rem 0.72rem;
	border: 1px solid rgba(15, 118, 110, 0.35);
	border-radius: 999px;
	background: rgba(15, 118, 110, 0.1);
	color: #0f766e;
	font-size: 0.78rem;
	font-weight: 600;
	letter-spacing: normal;
}

.ide-setting-action:disabled {
	cursor: wait;
	opacity: 0.65;
}

.ide-setting-toggle input[type="checkbox"] {
	width: 1rem;
	height: 1rem;
	margin: 0;
	margin-top: 0.07rem;
	accent-color: #0f766e;
	transform: none;
}

.ide-setting-copy {
	min-width: 0;
	display: grid;
	gap: 0.18rem;
}

.ide-settings-panel .ide-setting-title {
	display: block;
	color: var(--color-ink-strong);
	font-size: 0.86rem;
	font-weight: 550;
	letter-spacing: normal !important;
	line-height: 1.28;
	font-variant: normal;
	text-transform: none !important;
}

.ide-settings-panel .ide-setting-description {
	display: block;
	color: var(--color-ink-soft);
	font-size: 0.76rem;
	font-weight: 400;
	letter-spacing: normal !important;
	line-height: 1.36;
	font-variant: normal;
	text-transform: none !important;
}

.ide-setting-storage small {
	color: var(--color-ink-soft);
	font-size: 0.74rem;
	line-height: 1.4;
}

.ide-grid {
	--code-ide-splitter-width: 0.55rem;
	min-width: 0;
	min-height: 38rem;
	height: clamp(38rem, 76vh, 54rem);
	display: grid;
	grid-template-columns:
		minmax(18rem, var(--code-ide-code-column, 54%))
		var(--code-ide-splitter-width) minmax(24rem, 1fr);
	column-gap: 0.3rem;
}

.ide-grid--drawing {
	height: clamp(40rem, 78vh, 56rem);
	grid-template-columns:
		minmax(16rem, var(--code-ide-code-column, 42%))
		var(--code-ide-splitter-width) minmax(28rem, 1fr);
}

.code-ide-page--expanded .ide-grid,
.code-ide-page--expanded .ide-grid--drawing {
	height: clamp(42rem, calc(100vh - 7.5rem), 72rem);
}

.ide-grid.is-resizing {
	cursor: col-resize;
	user-select: none;
}

.code-panel,
.result-panel {
	min-height: 0;
	min-width: 0;
	display: grid;
	grid-template-rows: auto minmax(0, 1fr);
	overflow: hidden;
}

.code-panel {
	overflow: hidden;
}

.ide-splitter {
	width: var(--code-ide-splitter-width);
	min-width: var(--code-ide-splitter-width);
	display: inline-flex;
	align-items: center;
	justify-content: center;
	align-self: stretch;
	padding: 0;
	border: 0;
	background: transparent;
	cursor: col-resize;
	touch-action: none;
}

.ide-splitter::before {
	width: 2px;
	height: 100%;
	border-radius: 999px;
	background: rgba(15, 118, 110, 0.46);
	content: "";
	pointer-events: none;
}

.ide-splitter:hover,
.ide-splitter:focus-visible,
.ide-grid.is-resizing .ide-splitter {
	background: transparent;
	box-shadow: none;
	outline: 0;
}

html.dark .ide-splitter::before {
	background: rgba(94, 234, 212, 0.52);
}

.panel-header {
	padding: 0.9rem 1rem;
	border-bottom: 1px solid var(--color-border);
}

.code-panel > .panel-header {
	min-width: 0;
}

.editor-file-name {
	min-width: 0;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.editor-assist {
	display: flex;
	flex-shrink: 0;
	flex-wrap: wrap;
	justify-content: flex-end;
	gap: 0.55rem;
	align-items: center;
}

.panel-header small {
	color: var(--color-ink-muted);
	font-size: 0.8rem;
	font-weight: 700;
	letter-spacing: 0;
	text-transform: none;
}

.editor-shortcuts {
	position: relative;
	text-transform: none;
}

.editor-shortcuts :deep(.workspace-disclosure__trigger) {
	list-style: none;
	cursor: pointer;
	border: 1px solid var(--color-border);
	border-radius: 999px;
	background: rgba(255, 255, 255, 0.72);
	color: var(--color-ink-soft);
	padding: 0.3rem 0.65rem;
	font-size: 0.76rem;
	font-weight: 800;
	letter-spacing: 0;
}

.editor-shortcuts.is-open :deep(.workspace-disclosure__trigger) {
	border-color: var(--python-focus-ring);
	box-shadow: 0 0 0 3px var(--python-focus-glow);
	color: var(--color-ink);
}

.editor-shortcuts ul {
	width: min(17.5rem, 78vw);
	max-height: min(24rem, 44vh);
	display: grid;
	gap: 0.35rem;
	margin: 0;
	overflow: auto;
	padding: 0;
	color: var(--color-ink-soft);
	font-size: 0.82rem;
	font-weight: 700;
	letter-spacing: 0;
	line-height: 1.45;
	overscroll-behavior: contain;
	text-transform: none;
}

.editor-shortcuts li {
	margin-left: 1rem;
}

html.dark .editor-shortcuts :deep(.workspace-disclosure__trigger) {
	border-color: rgba(148, 163, 184, 0.32);
	background: rgba(15, 23, 42, 0.7);
	color: #c8dce6;
}

html.dark .editor-shortcuts.is-open :deep(.workspace-disclosure__trigger) {
	border-color: rgba(94, 234, 212, 0.56);
	color: #f8fbff;
}

html.dark .editor-shortcuts ul {
	border-color: rgba(94, 234, 212, 0.22);
	background: #0f1b2a;
	color: #c8dce6;
}

.panel-link {
	color: var(--color-accent);
	font-size: 0.84rem;
	font-weight: 800;
}

.code-editor-shell {
	position: relative;
	height: 100%;
	min-height: 0;
	overflow: hidden;
	border: 1px solid transparent;
	background: var(--python-code-bg);
	transition:
		border-color 150ms ease,
		box-shadow 150ms ease;
}

.code-editor-shell:focus-within,
.canvas-shell:focus-within,
.karel-shell:focus-visible,
.stdin-panel:focus-within,
.project-title-input:focus-visible {
	border-color: var(--python-focus-ring);
	box-shadow:
		0 0 0 3px var(--python-focus-glow),
		inset 0 0 0 1px rgba(16, 185, 129, 0.12);
}

.code-editor-host {
	width: 100%;
	height: 100%;
	min-height: 0;
}

.code-editor-host :deep(.cm-editor) {
	border: 0;
	background: var(--python-code-bg);
	color: var(--python-code-ink);
}

.asset-file-preview {
	min-height: 100%;
	display: grid;
	place-items: center;
	gap: 1rem;
	padding: 1.25rem;
	background: var(--python-code-bg);
	color: var(--python-code-ink);
	text-align: center;
}

.asset-file-preview img {
	max-width: min(100%, 34rem);
	max-height: 28rem;
	object-fit: contain;
}

.asset-file-preview audio {
	width: min(100%, 34rem);
}

.asset-file-preview p {
	color: var(--python-code-muted);
	font-size: 0.9rem;
	font-weight: 700;
}

.result-panel {
	grid-template-rows: auto minmax(0, 1fr);
}

.result-panel--visual {
	grid-template-rows: auto minmax(0, 1fr) minmax(15rem, 40%);
}

.result-visuals {
	container-type: size;
	min-height: 0;
	min-width: 0;
	overflow: auto;
	overscroll-behavior: contain;
}

.python-sandbox-host {
	height: 100%;
	min-height: 0;
}

.result-panel--console-expanded .result-visuals,
.result-panel--console-expanded .stdin-panel {
	display: none;
}

.result-panel--console-expanded .input-output-grid {
	grid-template-rows: minmax(0, 1fr);
}

.result-panel .panel-header,
.result-panel-actions {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: 0.5rem 1rem;
}

.canvas-shell {
	height: 100%;
	min-height: 0;
	display: grid;
	place-items: center;
	padding: 1rem;
	border: 1px solid transparent;
	border-bottom-color: var(--color-border);
	background:
		linear-gradient(rgba(15, 23, 42, 0.04) 1px, transparent 1px),
		linear-gradient(90deg, rgba(15, 23, 42, 0.04) 1px, transparent 1px),
		#f8fafc;
	background-size: 24px 24px;
	transition:
		border-color 150ms ease,
		box-shadow 150ms ease;
}

.canvas-shell--game {
	padding: 1.25rem;
}

.canvas-frame {
	width: min(
		100%,
		var(--python-turtle-max-width, 48rem),
		calc((100cqh - 2rem - 2px) * var(--python-turtle-aspect, 640 / 480))
	);
}

.canvas-frame--game {
	width: min(
		100%,
		var(--python-game-max-width, 54rem),
		calc((100cqh - 2.5rem - 2px) * var(--python-game-aspect, 640 / 400))
	);
	aspect-ratio: var(--python-game-aspect, 640 / 400);
}

.turtle-canvas {
	display: block;
	width: min(100%, var(--python-turtle-max-width, 48rem));
	height: auto;
	aspect-ratio: var(--python-turtle-aspect, 640 / 480);
	border: 1px solid var(--color-border);
	border-radius: 14px;
	background: #fff;
	outline: none;
}

.turtle-canvas--game {
	width: 100%;
	height: 100%;
	border-radius: 0;
}

.karel-shell {
	display: grid;
	place-items: center;
	height: 100%;
	min-height: 0;
	padding: 1rem;
	border: 1px solid transparent;
	border-bottom: 1px solid var(--color-border);
	background: #f8fafc;
	outline: none;
	transition:
		border-color 150ms ease,
		box-shadow 150ms ease;
}

.karel-world {
	position: relative;
	display: grid;
	grid-template-columns: repeat(var(--karel-cols), minmax(0, 1fr));
	width: min(
		100%,
		34rem,
		calc((100cqh - 2rem - 2px) * var(--karel-cols) / var(--karel-rows))
	);
	aspect-ratio: var(--karel-cols) / var(--karel-rows);
	border: 3px solid #111827;
	background: #fff;
	box-shadow: 0 18px 34px rgba(15, 23, 42, 0.14);
}

.karel-cell {
	position: relative;
	min-width: 0;
	min-height: 0;
	border-right: 1px solid #ef4444;
	border-bottom: 1px solid #ef4444;
}

.karel-cell.has-paint {
	background: var(--karel-cell-color);
}

.karel-cell.has-wall-east {
	border-right: 4px solid #111827;
}

.karel-cell.has-wall-north {
	border-top: 4px solid #111827;
}

.karel-cell.has-wall-south {
	border-bottom: 4px solid #111827;
}

.karel-cell.has-wall-west {
	border-left: 4px solid #111827;
}

.karel-robot {
	position: absolute;
	z-index: 3;
	border: 2px solid #1d4ed8;
	border-radius: 5px;
	background: #fde047;
	box-shadow: 0 2px 0 #111827;
	transition:
		left 240ms ease,
		top 240ms ease,
		transform 180ms ease;
	will-change: left, top, transform;
}

.karel-robot::after {
	position: absolute;
	top: 50%;
	right: -0.42rem;
	width: 0;
	height: 0;
	border-top: 0.35rem solid transparent;
	border-bottom: 0.35rem solid transparent;
	border-left: 0.55rem solid #111827;
	content: "";
	transform: translateY(-50%);
}

.karel-robot--north {
	transform: rotate(-90deg);
}

.karel-robot--south {
	transform: rotate(90deg);
}

.karel-robot--west {
	transform: rotate(180deg);
}

.karel-beeper {
	position: absolute;
	z-index: 2;
	top: 50%;
	left: 50%;
	display: grid;
	width: 1.25rem;
	height: 1.25rem;
	place-items: center;
	border-radius: 999px;
	background: #111827;
	color: #fff;
	font-size: 0.68rem;
	font-weight: 800;
	transform: translate(-50%, -50%);
}

.karel-empty {
	display: grid;
	width: min(100%, 34rem);
	height: 100%;
	min-height: 0;
	place-items: center;
	border: 1px dashed var(--color-border);
	border-radius: 14px;
	color: #64748b;
	font-family:
		"SFMono-Regular", "Cascadia Code", "Liberation Mono", monospace;
	font-size: 0.9rem;
}

.artifact-list {
	display: grid;
	gap: 1rem;
	max-height: 34rem;
	overflow: auto;
	padding: 1rem;
	border-bottom: 1px solid var(--color-border);
	background: #f8fafc;
}

.artifact-card {
	display: grid;
	gap: 0.75rem;
	margin: 0;
	padding: 0.85rem;
	border: 1px solid var(--color-border);
	border-radius: 14px;
	background: #fff;
	box-shadow: 0 10px 24px rgba(15, 23, 42, 0.07);
}

.artifact-card figcaption {
	display: flex;
	justify-content: space-between;
	gap: 1rem;
	color: #0f172a;
	font-weight: 800;
}

.artifact-card figcaption small {
	color: #64748b;
	font-size: 0.74rem;
	font-weight: 700;
}

.artifact-card > a {
	color: #174ea6;
	font-weight: 600;
	text-decoration: underline;
	text-underline-offset: 0.15em;
}

.artifact-card img,
.artifact-card audio,
.artifact-card iframe {
	width: 100%;
	border-radius: 10px;
}

.artifact-card img,
.artifact-card iframe {
	min-height: 18rem;
	border: 0;
	background: #fff;
}

.artifact-card img {
	min-height: 0;
	object-fit: contain;
}

.artifact-card pre {
	max-height: 22rem;
	margin: 0;
	overflow: auto;
	white-space: pre-wrap;
}

.input-output-grid {
	min-height: 0;
	min-width: 0;
	display: grid;
	grid-template-rows: auto minmax(0, 1fr);
}

.input-output-grid--source {
	grid-template-rows: minmax(0, 1fr);
}

.stdin-panel {
	padding: 1rem;
	border: 1px solid transparent;
	border-bottom-color: var(--color-border);
	transition:
		border-color 150ms ease,
		box-shadow 150ms ease;
}

.stdin-panel textarea {
	min-height: 5rem;
	max-height: 8rem;
	padding: 0.75rem;
	resize: vertical;
}

.output-panel {
	min-height: 0;
	min-width: 0;
	overflow: auto;
	overscroll-behavior: contain;
	scrollbar-gutter: stable;
	padding: 1rem;
	background: var(--python-output-bg);
	color: var(--python-output-ink);
}

.output-panel:focus-visible {
	outline: 2px solid var(--python-focus-ring);
	outline-offset: -2px;
}

.empty-output {
	color: var(--python-output-muted);
	font-family:
		"SFMono-Regular", "Cascadia Code", "Liberation Mono", monospace;
	font-size: 0.9rem;
}

.output-line {
	margin: 0 0 0.45rem;
	overflow: visible;
	overflow-wrap: anywhere;
	white-space: pre-wrap;
	font-family:
		"SFMono-Regular", "Cascadia Code", "Liberation Mono", monospace;
	font-size: 0.9rem;
	line-height: 1.5;
}

.output-line--stderr {
	color: var(--python-output-stderr);
}

.output-line--system {
	color: var(--python-output-system);
}

@media (max-width: 1180px) {
	.code-ide-workspace,
	.ide-grid {
		grid-template-columns: minmax(0, 1fr);
	}

	.ide-grid,
	.ide-grid--drawing {
		height: auto;
	}

	.ide-splitter {
		display: none;
	}

	.code-panel {
		height: clamp(32rem, 68vh, 44rem);
	}

	.result-panel {
		height: clamp(30rem, 68vh, 42rem);
	}

	.code-ide-workspace.is-sidebar-collapsed {
		grid-template-columns: auto minmax(0, 1fr);
	}

	.code-ide-sidebar {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		align-items: start;
	}
}

@media (max-width: 820px) {
	.code-ide-page {
		width: min(100% - 1.25rem, 1680px);
	}

	.code-ide-hero,
	.editor-toolbar,
	.code-ide-sidebar {
		grid-template-columns: 1fr;
	}

	.editor-toolbar {
		grid-template-rows: auto;
		align-items: stretch;
	}

	.bluej-integration-panel {
		grid-template-columns: 1fr;
		align-items: stretch;
	}

	.bluej-integration-actions {
		justify-content: flex-start;
	}

	.project-title-field,
	.editor-actions {
		grid-column: 1;
		grid-row: auto;
	}

	.editor-actions {
		align-self: stretch;
		justify-content: stretch;
	}

	.editor-actions > .site-button {
		flex: 1 1 0;
	}

	.code-ide-status {
		min-width: 0;
	}

	.ide-settings {
		position: static;
	}

	.ide-settings-panel {
		position: fixed;
		inset: 5rem 1rem auto auto;
		max-height: calc(100dvh - 6rem);
		width: min(26rem, calc(100vw - 2rem));
		z-index: 40;
	}

	.turtle-canvas:not(.turtle-canvas--game) {
		width: 100%;
	}
}

@media (max-width: 480px) {
	.ide-settings {
		flex-shrink: 0;
		height: var(--code-ide-toolbar-control-size);
	}

	.ide-settings-trigger,
	.editor-actions > .site-button {
		width: 100%;
	}

	.ide-settings-trigger {
		flex: 1 1 auto;
	}
}
.mobile-workspace-navigation,
.mobile-view-picker {
	display: none;
}
.bluej-integration-panel :deep(.workspace-disclosure__trigger) {
	cursor: pointer;
	font-weight: 600;
}
.bluej-integration-panel:not(.is-open) {
	display: block;
	padding: 0.6rem 0.75rem;
}
@media (max-width: 900px) {
	.mobile-workspace-navigation,
	.mobile-view-picker {
		display: flex;
		gap: 0.5rem;
		flex-wrap: wrap;
	}
	.mobile-workspace-navigation button,
	.mobile-view-picker button {
		min-height: 2.75rem;
		padding: 0.35rem 0.6rem;
		border: 1px solid var(--color-border);
		border-radius: 0.5rem;
		background: var(--color-surface-strong);
		color: var(--color-ink);
	}
	.mobile-view-picker button[aria-pressed="true"] {
		border-color: var(--color-accent);
		box-shadow: inset 0 0 0 1px var(--color-accent);
	}
	.code-ide-sidebar:not(.mobile-projects-open),
	.sidebar-collapse-toggle--rail {
		display: none;
	}
	.code-ide-sidebar.mobile-projects-open {
		order: -2;
	}
	.ide-grid.mobile-view-code .result-panel,
	.ide-grid.mobile-view-canvas .code-panel,
	.ide-grid.mobile-view-console .code-panel {
		display: none;
	}
	.ide-grid.mobile-view-console .result-visuals:not(.result-visuals--audio) {
		display: none;
	}
	.ide-grid.mobile-view-canvas .input-output-grid {
		display: none;
	}
	.ide-grid.mobile-view-canvas .result-panel,
	.ide-grid.mobile-view-console .result-panel {
		grid-template-rows: auto minmax(0, 1fr);
	}
	.ide-grid.mobile-view-console
		.result-panel--visual:has(.result-visuals--audio) {
		grid-template-rows: auto minmax(0, 40%) minmax(0, 1fr);
	}
	.ide-grid {
		min-height: 50vh;
	}
	.code-ide-page {
		gap: 0.5rem;
		padding-block: 0.5rem;
	}
	.code-ide-main {
		padding: 0.75rem;
		gap: 0.65rem;
	}
	.code-ide-page .workspace-heading {
		padding: 0;
	}
}
@media (max-width: 480px) {
	.editor-actions {
		gap: 0.4rem;
	}
	.editor-actions--cpp {
		grid-template-columns: 2.75rem minmax(0, 1.4fr) minmax(0, 1fr);
	}
	.editor-actions--cpp > .run-control--build {
		grid-column: 1 / -1;
		width: 100%;
	}
	.editor-actions > .site-button {
		padding-inline: 0.35rem;
		font-size: 0.85rem;
	}
	.code-ide-page {
		--code-ide-toolbar-control-size: 2.75rem;
		--code-ide-toolbar-control-radius: 10px;
	}
}

.code-ide-page {
	width: min(1680px, calc(100% - 2rem));
}
.code-ide-main {
	padding: 0.65rem;
	gap: 0.5rem;
	border-radius: 10px;
}
.code-ide-sidebar {
	padding: 0.65rem;
	border-radius: 10px;
}
.editor-toolbar {
	gap: 0.5rem;
}
.project-title-label {
	font-size: 0.8rem;
	text-transform: none;
	letter-spacing: 0;
	font-weight: 600;
}
.panel-header {
	padding: 0.5rem 0.65rem;
	font-size: 0.8rem;
	letter-spacing: 0;
	text-transform: none;
}
.code-panel,
.result-panel {
	border-radius: 8px;
}

.code-ide-page {
	--code-ide-toolbar-control-size: 2.75rem;
	--code-ide-toolbar-button-width: auto;
}
.code-ide-page .code-ide-workspace {
	grid-template-columns: 13rem minmax(0, 1fr);
	gap: 0.5rem;
}
.code-ide-page .code-ide-workspace.is-sidebar-collapsed {
	grid-template-columns: 2rem minmax(0, 1fr);
}
.code-ide-page .code-ide-sidebar {
	padding: 0.5rem;
	border-radius: 6px;
	gap: 1rem;
	box-shadow: none;
}
.code-ide-page .sidebar-heading {
	font-size: 0.75rem;
	letter-spacing: 0;
	text-transform: none;
	font-weight: 600;
}
.code-ide-page .project-button,
.code-ide-page .file-button {
	padding: 0.4rem 0.5rem;
	min-height: 2.25rem;
	border: 0;
	border-radius: 4px;
	background: transparent;
	font-size: 0.9rem;
	font-weight: 400;
	text-align: left;
}
.code-ide-page .project-button span,
.code-ide-page .file-button span {
	font-size: inherit;
	font-weight: inherit;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.code-ide-page .project-button.is-active,
.code-ide-page .file-button.is-active {
	background: var(--color-accent-soft);
	color: var(--color-ink);
}
.code-ide-page .project-row-main,
.code-ide-page .file-row {
	grid-template-columns: minmax(0, 1fr) 1.75rem;
	gap: 0.2rem;
}
.code-ide-page .file-delete {
	width: 1.75rem;
	min-height: 2.25rem;
	padding: 0;
	border: 0;
	border-radius: 4px;
	font-size: 1rem;
	background: transparent;
}
.code-ide-page .file-delete.is-disabled::after {
	display: none;
}
.code-ide-page .code-ide-sidebar .sidebar-collapse-toggle {
	border: 0;
	background: transparent;
	color: var(--color-ink-soft);
}
.code-ide-page .sidebar-collapse-toggle--rail {
	width: 2rem;
	margin: 0;
}
.code-ide-page .file-tool-toggle {
	width: 2rem;
	height: 2rem;
	min-height: 2rem;
	padding: 0.3rem;
	border: 0;
	background: transparent;
}
.code-ide-page .editor-toolbar {
	align-items: center;
	padding: 0;
}
.project-context {
	min-width: 0;
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 0.4rem 0.75rem;
	font-size: 0.85rem;
	color: var(--color-ink-soft);
}
.project-context > span {
	min-width: 0;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	max-width: min(22rem, 100%);
}
.project-context select {
	min-width: 0;
	max-width: 100%;
	font: inherit;
	padding: 0.3rem 0.5rem;
	border: 1px solid var(--color-border);
	border-radius: 4px;
	background: var(--color-surface);
	color: var(--color-ink);
}
.code-ide-page .editor-actions {
	align-self: center;
	height: auto;
	display: flex;
	align-items: center;
}
.code-ide-page .editor-actions > .site-button {
	width: auto;
	padding: 0 0.8rem;
	height: 2.75rem;
	min-height: 2.75rem;
}
.code-ide-page .editor-actions .ide-settings-trigger {
	width: 2.75rem;
	height: 2.75rem;
	min-height: 2.75rem;
	border: 0;
	background: transparent;
}
.code-ide-page .ide-settings-icon {
	width: 1.25rem;
	height: 1.25rem;
}
.ide-project-rename {
	display: grid;
	gap: 0.3rem;
	font-size: 0.9rem;
	padding-bottom: 0.75rem;
}
.ide-project-rename input {
	width: 100%;
	min-width: 0;
	padding: 0.4rem 0.5rem;
	font: inherit;
	border: 1px solid var(--color-border);
	border-radius: 4px;
	background: var(--color-surface);
	color: var(--color-ink);
}
.ide-diagnostics-settings {
	margin-block: 0.5rem;
}
@media (max-width: 760px) {
	.code-ide-page .code-ide-workspace,
	.code-ide-page .code-ide-workspace.is-sidebar-collapsed {
		grid-template-columns: minmax(0, 1fr);
	}
	.code-ide-page .sidebar-collapse-toggle--rail {
		display: none;
	}
	.code-ide-page .code-ide-sidebar.mobile-projects-open {
		max-height: 45vh;
		overflow-y: auto;
	}
	.code-ide-page .editor-toolbar {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
	}
	.code-ide-page .editor-actions {
		min-width: 0;
		max-width: 100%;
	}
	.code-ide-page
		.editor-actions
		> .site-button.run-control:not(.run-control--build) {
		flex: 1 1 auto;
		min-width: 0;
	}
	.project-context {
		flex: 1 1 12rem;
	}
	.project-context > span {
		white-space: normal;
		overflow-wrap: anywhere;
	}
}
</style>
