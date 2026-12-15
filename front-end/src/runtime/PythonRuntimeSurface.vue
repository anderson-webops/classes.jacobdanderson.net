<script setup lang="ts">
import type { IdeStage } from "@/modules/ideDiagnostics";
import type { PythonIdeProject } from "@/modules/pythonIde";
import type { PythonIdeCourseAssetPack } from "@/modules/pythonIdeCourseAssets";
import type { GameBridge, TurtleBridge } from "@/modules/pythonIdeRuntime";
import {
	computed,
	nextTick,
	onBeforeUnmount,
	onMounted,
	reactive,
	ref,
	watch
} from "vue";
import { getPythonIdeAssetDataUrl } from "@/modules/codeIdeFiles";
import { createGameAudioBudget } from "@/modules/gameAudioBudget";
import { safeRuntimeVersion } from "@/modules/ideDiagnostics";
import {
	findPythonIdeCourseAsset,
	findPythonIdeProjectAssetFile,
	getPythonIdeCourseAssetObjectUrl,
	loadPythonIdeCourseAssetPack,
	pythonIdeAssetCandidateNames
} from "@/modules/pythonIdeCourseAssets";
import {
	drawPythonIdeGameText,
	preparePythonIdeGameCanvas,
	preparePythonIdeGameFont,
	pythonIdeGamePointerPosition,
	waitForPythonIdeGameImage
} from "@/modules/pythonIdeGameGraphics";
import { sandboxRun } from "@/modules/pythonSandbox";
import {
	assertTurtleStepAvailable,
	createTurtleAnimationBudget,
	reserveTurtleAnimationStep
} from "@/modules/turtleAnimationBudget";
import {
	createTurtleTimerRegistry,
	releaseTurtleTimerCallback
} from "@/modules/turtleTimerRegistry";
import {
	formatPythonRuntimeError,
	usePythonArtifacts
} from "@/modules/usePythonArtifacts";

const emit = defineEmits<{
	runtimeMessage: [message: Record<string, unknown>];
}>();
type PythonRuntimeModule = typeof import("@/modules/pythonIdeRuntime");
interface TurtleState {
	x: number;
	y: number;
	heading: number;
	penDown: boolean;
	penColor: string;
	fillColor: string;
	lineWidth: number;
	background: string;
	shape: TurtleShapeName;
	speed: number;
	stretchLength: number;
	stretchWidth: number;
	outlineWidth: number;
	shearFactor: number;
	shapeTransform: [number, number, number, number];
	tilt: number;
	visible: boolean;
}

interface TurtleFillState {
	active: boolean;
	color: string;
	points: { x: number; y: number }[];
}

interface TurtlePose {
	x: number;
	y: number;
	heading: number;
	penColor: string;
	fillColor: string;
	shape: TurtleShapeName;
	speed: number;
	stretchLength: number;
	stretchWidth: number;
	outlineWidth: number;
	shearFactor: number;
	shapeTransform: [number, number, number, number];
	tilt: number;
	visible: boolean;
}

interface TurtleShapeComponent {
	fill: string;
	outline: string;
	points: Array<[number, number]>;
}

type TurtleShapeDefinition =
	| { kind: "compound"; components: TurtleShapeComponent[] }
	| { kind: "image"; name: string }
	| { kind: "polygon"; points: Array<[number, number]> };

type CanvasCoordinateMapper = (
	x: number,
	y: number
) => { x: number; y: number };

type TurtleRenderCommand =
	| {
			color: string;
			from: { x: number; y: number };
			kind: "line";
			to: { x: number; y: number };
			width: number;
	  }
	| {
			color: string;
			kind: "circle";
			radius: number;
			width: number;
			x: number;
			y: number;
	  }
	| {
			color: string;
			fillColor: string;
			kind: "fill";
			points: { x: number; y: number }[];
			width: number;
	  }
	| {
			color: string;
			kind: "dot";
			size: number;
			x: number;
			y: number;
	  }
	| {
			kind: "stamp";
			pose: TurtlePose;
			stampID: number;
	  }
	| {
			align: CanvasTextAlign;
			color: string;
			font: string;
			kind: "text";
			text: string;
			x: number;
			y: number;
	  };

interface TurtleAnimationStep {
	command?: TurtleRenderCommand;
	durationMs: number;
	fromPose: TurtlePose;
	turtleID: string;
	toPose: TurtlePose;
}

interface TurtleCompletedCommand {
	command: TurtleRenderCommand;
	turtleID: string;
}

// The last explicitly published scene is independent of pending Turtle state.
// Keep vectors so resizing or expanding the console cannot reveal pending work
// or lose a frame while the canvas is hidden.
interface TurtleManualFrame {
	commands: TurtleCompletedCommand[];
	poses: Map<string, TurtlePose>;
	background: string;
	backgroundImage: CachedGameImage | null;
	worldCoordinates: [number, number, number, number] | null;
	shapes: Map<string, TurtleShapeDefinition>;
}

interface GameCanvasState {
	width: number;
	height: number;
	background: string;
	backgroundGradient: string | null;
}

interface GameInputEvent {
	type:
		| "keydown"
		| "keyup"
		| "mousedown"
		| "mouseup"
		| "mousemove"
		| "musicended";
	key?: string;
	mod?: number;
	unicode?: string;
	x?: number;
	y?: number;
	button?: "left" | "middle" | "right" | "wheel_down" | "wheel_up";
	buttons?: ("left" | "middle" | "right")[];
	relX?: number;
	relY?: number;
}

interface CachedGameImage {
	element: HTMLImageElement;
	failed: boolean;
	loaded: boolean;
	src: string;
}

interface ResolvedGameAsset {
	height?: number;
	key: string;
	src: string;
	width?: number;
}

interface GameToneHandle {
	cleanup: () => void;
	gain: GainNode;
	oscillator: OscillatorNode;
}

type PythonIdeAssetFolder = "images" | "music" | "sounds";
type BuiltinTurtleShapeName =
	| "arrow"
	| "blank"
	| "circle"
	| "classic"
	| "fancy"
	| "square"
	| "triangle"
	| "turtle";
type TurtleShapeName = string;

const imageAssetExtensions = [".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp"];
const audioAssetExtensions = [".wav", ".mp3", ".ogg"];
const defaultTurtleID = "default";
const defaultTurtleShape: TurtleShapeName = "classic";
const supportedTurtleShapes = new Set<BuiltinTurtleShapeName>([
	"arrow",
	"blank",
	"circle",
	"classic",
	"fancy",
	"square",
	"triangle",
	"turtle"
]);
const turtleOriginalShapePolygons = {
	arrow: [
		[-10, 0],
		[10, 0],
		[0, 10]
	],
	circle: [
		[10, 0],
		[9.51, 3.09],
		[8.09, 5.88],
		[5.88, 8.09],
		[3.09, 9.51],
		[0, 10],
		[-3.09, 9.51],
		[-5.88, 8.09],
		[-8.09, 5.88],
		[-9.51, 3.09],
		[-10, 0],
		[-9.51, -3.09],
		[-8.09, -5.88],
		[-5.88, -8.09],
		[-3.09, -9.51],
		[0, -10],
		[3.09, -9.51],
		[5.88, -8.09],
		[8.09, -5.88],
		[9.51, -3.09]
	],
	classic: [
		[0, 0],
		[-5, -9],
		[0, -7],
		[5, -9]
	],
	square: [
		[10, -10],
		[10, 10],
		[-10, 10],
		[-10, -10]
	],
	triangle: [
		[10, -5.77],
		[0, 11.55],
		[-10, -5.77]
	],
	turtle: [
		[0, 16],
		[-2, 14],
		[-1, 10],
		[-4, 7],
		[-7, 9],
		[-9, 8],
		[-6, 5],
		[-7, 1],
		[-5, -3],
		[-8, -6],
		[-6, -8],
		[-4, -5],
		[0, -7],
		[4, -5],
		[6, -8],
		[8, -6],
		[5, -3],
		[7, 1],
		[6, 5],
		[9, 8],
		[7, 9],
		[4, 7],
		[1, 10],
		[2, 14]
	]
} satisfies Record<
	Exclude<BuiltinTurtleShapeName, "blank" | "fancy">,
	Array<[number, number]>
>;
const turtleAnimationInitialFrameCreditMs = 16;
const turtleInstantStepMaxDurationMs = 16;
const turtleTurnStepDurationMs = turtleInstantStepMaxDurationMs;
const turtleInstantStepMaxDistance = 2;
const turtleDefaultSpeed = 3;
const turtleDistanceDurationMsPerPixelAtDefaultSpeed = 5;
const turtleInstantFrameDistanceBudget = 12;
const turtleInstantFrameStepBudget = 24;
const turtleBacklogFastForwardStepThreshold = 18;
const turtleBacklogFrameDistanceBudget = 420;
const turtleBacklogFrameStepBudget = 140;
const turtleMarkerHaloLineWidth = 4;
const turtleMarkerStrokeLineWidth = 1.2;
const keyboardKeyWhitespaceRegex = /\s+/g;
const browserKeyboardLetterCodeRegex = /^Key([A-Z])$/;
const browserKeyboardDigitCodeRegex = /^Digit(\d)$/;
const browserKeyboardNumpadDigitCodeRegex = /^Numpad(\d)$/;
const browserKeyboardFunctionCodeRegex = /^F([1-9]|1[0-5])$/;
const browserKeyboardCodeMap: Record<string, string> = {
	AltLeft: "lalt",
	AltRight: "ralt",
	ArrowDown: "down",
	ArrowLeft: "left",
	ArrowRight: "right",
	ArrowUp: "up",
	Backquote: "backquote",
	Backslash: "backslash",
	Backspace: "backspace",
	BracketLeft: "leftbracket",
	BracketRight: "rightbracket",
	CapsLock: "capslock",
	Comma: "comma",
	ContextMenu: "menu",
	ControlLeft: "lctrl",
	ControlRight: "rctrl",
	Delete: "delete",
	End: "end",
	Enter: "return",
	Equal: "equals",
	Escape: "escape",
	Home: "home",
	Insert: "insert",
	MetaLeft: "lmeta",
	MetaRight: "rmeta",
	Minus: "minus",
	NumLock: "numlock",
	NumpadAdd: "kp_plus",
	NumpadDecimal: "kp_period",
	NumpadDivide: "kp_divide",
	NumpadEnter: "kp_enter",
	NumpadMultiply: "kp_multiply",
	NumpadSubtract: "kp_minus",
	PageDown: "pagedown",
	PageUp: "pageup",
	Pause: "pause",
	Period: "period",
	Quote: "quote",
	Semicolon: "semicolon",
	ShiftLeft: "lshift",
	ShiftRight: "rshift",
	Slash: "slash",
	Space: "space",
	Tab: "tab"
};
const keyboardKeyAliasMap: Record<string, string> = {
	" ": "space",
	arrowdown: "down",
	arrowleft: "left",
	arrowright: "right",
	arrowup: "up",
	control: "ctrl",
	ctl: "ctrl",
	ctrlleft: "lctrl",
	ctrlright: "rctrl",
	down: "down",
	enter: "return",
	esc: "escape",
	escape: "escape",
	left: "left",
	option: "alt",
	page_down: "pagedown",
	page_up: "pageup",
	pgdn: "pagedown",
	pgup: "pageup",
	return: "return",
	right: "right",
	space: "space",
	spacebar: "space",
	up: "up"
};
for (let digit = 0; digit <= 9; digit += 1) {
	keyboardKeyAliasMap[`digit${digit}`] = String(digit);
	keyboardKeyAliasMap[`k_${digit}`] = String(digit);
	keyboardKeyAliasMap[`kp${digit}`] = `kp${digit}`;
	keyboardKeyAliasMap[`numpad${digit}`] = `kp${digit}`;
}

const projects = ref<PythonIdeProject[]>([]);
const selectedProjectID = ref("");
const inputText = ref("");
const isRunning = ref(false);
const isGameLoopActive = ref(false);
const activeTurtleTimerCount = ref(0);
const activeTurtleTimerCallbackCount = ref(0);
const activeTurtleEventHandlerCount = ref(0);
const stopRequested = ref(false);
const runMessage = ref("Ready");
const diagnosticStage = ref<IdeStage>("idle");
const diagnosticPythonVersion = ref("not-loaded");
const canvasRef = ref<HTMLCanvasElement | null>(null);
const turtleCanvasWidth = ref(640);
const turtleCanvasHeight = ref(480);
const turtleKeyPressHandlers = new Map<string, () => void>();
const turtleKeyReleaseHandlers = new Map<string, () => void>();
const turtleClickHandlers = new Map<string, (x: number, y: number) => void>();
const turtleReleaseHandlers = new Map<string, (x: number, y: number) => void>();
const turtleDragHandlers = new Map<string, (x: number, y: number) => void>();
const turtleObjectClickHandlers = new Map<
	string,
	(x: number, y: number) => void
>();
const turtleObjectReleaseHandlers = new Map<
	string,
	(x: number, y: number) => void
>();
const turtleObjectDragHandlers = new Map<
	string,
	(x: number, y: number) => void
>();
const turtleTimerRegistry = createTurtleTimerRegistry({
	schedule: (callback, delayMs) => window.setTimeout(callback, delayMs),
	cancel: handle => window.clearTimeout(handle),
	onPendingChange: count => {
		activeTurtleTimerCount.value = count;
	},
	onReleaseFailure: () => {
		console.warn("Could not release a Turtle timer callback.");
	}
});
const gameKeysDown = new Set<string>();
const gameEvents: GameInputEvent[] = [];
const gameImageCache = new Map<string, CachedGameImage>();
const requestedGameImageKeys = new Set<string>();
const activeGameMouseButtons = new Set<number>();
const gameSoundAudio = new Map<string, Set<HTMLAudioElement>>();
const gameSoundVolumes = new Map<string, number>();
const gameSoundCleanup = new WeakMap<HTMLAudioElement, () => void>();
const gameAudioBudget = createGameAudioBudget();
const intentionallyStoppedGameAudio = new WeakSet<HTMLAudioElement>();
const gameToneAudio = new Map<number, GameToneHandle>();
let resizeObserver: ResizeObserver | null = null;
let gameAnimationFrame: number | null = null;
let gameOnDemandTickFrame: number | null = null;
let turtleAnimationFrame: number | null = null;
let activeTurtleAnimationStep: TurtleAnimationStep | null = null;
let turtleAnimationStepStartedAt = 0;
let turtleAnimationPromise: Promise<void> | null = null;
let resolveTurtleAnimation: (() => void) | null = null;
let gameLoopRequested = false;
let gameLoopContinuous = false;
let gameTickInFlight = false;
let gameTickQueued = false;
let gameTickCallback: (() => Promise<void>) | null = null;
let gameContinuousFrameRunner: (() => void) | null = null;
let activeTurtleBridgeRunID = 0;
let turtleTimerGeneration = 0;
let activeTurtleID = defaultTurtleID;
let activeGameBridgeRunID = 0;
let activeGameLoopID = 0;
let activeTurtleDragButton: string | null = null;
let lastGamePointerPoint: { x: number; y: number } | null = null;
let gameMusicAudio: HTMLAudioElement | null = null;
let gameMusicVolume = 1;
let gameToneAudioContext: AudioContext | null = null;
let gameToneCounter = 0;
let gameAudioPlaybackBlockedNoticeShown = false;
let gameAudioLimitNoticeShown = false;
let gameCourseAssetPack: PythonIdeCourseAssetPack | null = null;
let gameCourseAssetPackLoadFailed = false;
let gameCourseAssetPackSilentLoadFailed = false;
let turtleStampCounter = 0;
let turtleCompletedCommands: TurtleCompletedCommand[] = [];
let turtleQueuedSteps: TurtleAnimationStep[] = [];
let turtleAnimationBudget = createTurtleAnimationBudget();
let turtleTimerPoseBudget: typeof turtleAnimationBudget | null = null;
let turtleManualFrame: TurtleManualFrame | null = null;
let turtleVisiblePoses = new Map<string, TurtlePose>();
let turtleWorldCoordinates: [number, number, number, number] | null = null;
let turtleBackgroundImage: CachedGameImage | null = null;
const turtleRegisteredShapes = new Map<string, TurtleShapeDefinition>();
let pythonRuntimeModulePromise: Promise<PythonRuntimeModule> | null = null;
function loadPythonRuntimeModule() {
	pythonRuntimeModulePromise ??= import("@/modules/pythonIdeRuntime");
	return pythonRuntimeModulePromise;
}

function releaseLoadedPythonRuntimeCallbacks(
	options: { reportErrors?: boolean } = {}
) {
	if (!pythonRuntimeModulePromise) return;
	void pythonRuntimeModulePromise
		.then(module => module.releasePythonIdeRuntimeCallbacks())
		.catch(error => {
			if (!options.reportErrors) return;
			appendOutput(
				"stderr",
				error instanceof Error
					? error.message
					: "Could not release Python runtime callbacks."
			);
		});
}

function stopLoadedPythonRuntimeRun() {
	if (!pythonRuntimeModulePromise) return;
	void pythonRuntimeModulePromise
		.then(module => module.stopPythonIdeRuntimeRun())
		.catch(error => {
			appendOutput(
				"stderr",
				error instanceof Error
					? error.message
					: "Could not stop Python runtime."
			);
		});
}

function createDefaultTurtleState(background = "#ffffff"): TurtleState {
	return {
		x: 0,
		y: 0,
		heading: 0,
		penDown: true,
		penColor: "#000000",
		fillColor: "#000000",
		lineWidth: 1,
		background,
		shape: defaultTurtleShape,
		speed: 3,
		stretchLength: 1,
		stretchWidth: 1,
		outlineWidth: 1,
		shearFactor: 0,
		shapeTransform: [1, 0, 0, 1],
		tilt: 0,
		visible: true
	};
}

let turtleState = createDefaultTurtleState();
let turtleStates = new Map<string, TurtleState>([
	[defaultTurtleID, turtleState]
]);
let turtleTracerEnabled = true;
let turtleScreenDelayMs = 10;

const turtleFillState: TurtleFillState = {
	active: false,
	color: turtleState.fillColor,
	points: []
};

const gameState = reactive<GameCanvasState>({
	width: 640,
	height: 400,
	background: "#111827",
	backgroundGradient: null
});

const selectedProject = computed(() => {
	const selected = projects.value.find(
		project => project._id === selectedProjectID.value
	);
	if (selected) return selected;
	return selectedProjectID.value ? null : (projects.value[0] ?? null);
});

const runControlIsStop = computed(
	() =>
		isRunning.value ||
		isGameLoopActive.value ||
		activeTurtleTimerCount.value > 0 ||
		activeTurtleTimerCallbackCount.value > 0 ||
		activeTurtleEventHandlerCount.value > 0
);
const usesDrawingCanvas = computed(
	() =>
		selectedProject.value?.mode === "turtle" ||
		selectedProject.value?.mode === "pgzero"
);
const usesGameCanvas = computed(() => selectedProject.value?.mode === "pgzero");
const drawingCanvasStyle = computed(() => {
	if (!usesGameCanvas.value) {
		return {
			"--python-turtle-aspect": `${turtleCanvasWidth.value} / ${turtleCanvasHeight.value}`,
			"--python-turtle-max-width": `${Math.min(80, Math.max(20, (turtleCanvasWidth.value / turtleCanvasHeight.value) * 36))}rem`
		};
	}
	const aspect = gameState.width / gameState.height;
	return {
		"--python-game-aspect": `${gameState.width} / ${gameState.height}`,
		"--python-game-max-width": `${Math.min(68, Math.max(18, aspect * 34))}rem`
	};
});
function appendOutput(kind: "system" | "stderr" | "stdout", text: string) {
	if (text) {
		emit("runtimeMessage", {
			type: "output",
			kind,
			text: text.slice(0, 16_000)
		});
	}
}
const { appendArtifact, runtimeArtifacts } = usePythonArtifacts(
	appendOutput,
	(title, data) => emit("runtimeMessage", { type: "audio", title, data })
);
function refreshActiveTurtleEventHandlerCount() {
	activeTurtleEventHandlerCount.value =
		turtleKeyPressHandlers.size +
		turtleKeyReleaseHandlers.size +
		turtleClickHandlers.size +
		turtleReleaseHandlers.size +
		turtleDragHandlers.size +
		turtleObjectClickHandlers.size +
		turtleObjectReleaseHandlers.size +
		turtleObjectDragHandlers.size;
}

function createCanvasCoordinateMapper(
	rect: DOMRect,
	worldCoordinates = turtleWorldCoordinates
): CanvasCoordinateMapper {
	if (worldCoordinates) {
		const [left, bottom, right, top] = worldCoordinates;
		const width = right - left;
		const height = top - bottom;
		return (x: number, y: number) => ({
			x: ((x - left) / width) * rect.width,
			y: rect.height - ((y - bottom) / height) * rect.height
		});
	}

	return (x: number, y: number) => ({
		x: rect.width / 2 + x,
		y: rect.height / 2 - y
	});
}

function getCanvasContext() {
	const canvas = canvasRef.value;
	if (!canvas) return null;
	return canvas.getContext("2d");
}

function syncCanvasBitmapSize(
	canvas: HTMLCanvasElement,
	rect: DOMRect,
	dpr: number
) {
	const nextWidth = Math.max(1, Math.floor(rect.width * dpr));
	const nextHeight = Math.max(1, Math.floor(rect.height * dpr));
	if (canvas.width !== nextWidth) canvas.width = nextWidth;
	if (canvas.height !== nextHeight) canvas.height = nextHeight;
}

function resizeCanvasForDisplay() {
	const canvas = canvasRef.value;
	const context = getCanvasContext();
	if (!canvas || !context) return null;

	const rect = canvas.getBoundingClientRect();
	if (rect.width <= 0 || rect.height <= 0) return null;
	const dpr = window.devicePixelRatio || 1;
	syncCanvasBitmapSize(canvas, rect, dpr);
	context.setTransform(dpr, 0, 0, dpr, 0, 0);

	return { context, rect };
}

function currentTurtlePose(): TurtlePose {
	return {
		x: turtleState.x,
		y: turtleState.y,
		heading: turtleState.heading,
		penColor: turtleState.penColor,
		fillColor: turtleState.fillColor,
		shape: turtleState.shape,
		speed: turtleState.speed,
		stretchLength: turtleState.stretchLength,
		stretchWidth: turtleState.stretchWidth,
		outlineWidth: turtleState.outlineWidth,
		shearFactor: turtleState.shearFactor,
		shapeTransform: [...turtleState.shapeTransform],
		tilt: turtleState.tilt,
		visible: turtleState.visible
	};
}

function activateTurtleState(id: string) {
	activeTurtleID = id || defaultTurtleID;
	if (
		activeTurtleID !== defaultTurtleID &&
		turtleStates.size === 1 &&
		turtleStates.has(defaultTurtleID) &&
		turtleCompletedCommands.length === 0 &&
		turtleQueuedSteps.length === 0
	) {
		turtleStates.delete(defaultTurtleID);
		turtleVisiblePoses.delete(defaultTurtleID);
	}

	const existingState = turtleStates.get(activeTurtleID);
	if (existingState) {
		turtleState = existingState;
		return;
	}

	turtleState = createDefaultTurtleState(turtleState.background);
	turtleStates.set(activeTurtleID, turtleState);
	turtleVisiblePoses.set(activeTurtleID, currentTurtlePose());
}

function visibleTurtlePose(turtleID = activeTurtleID) {
	return turtleVisiblePoses.get(turtleID) ?? currentTurtlePose();
}

function setTurtleVisiblePose(pose: TurtlePose, turtleID = activeTurtleID) {
	turtleVisiblePoses.set(turtleID, { ...pose });
}

function turtlePoseChanged(fromPose: TurtlePose, toPose: TurtlePose) {
	return (
		fromPose.x !== toPose.x ||
		fromPose.y !== toPose.y ||
		fromPose.heading !== toPose.heading ||
		fromPose.penColor !== toPose.penColor ||
		fromPose.fillColor !== toPose.fillColor ||
		fromPose.shape !== toPose.shape ||
		fromPose.stretchLength !== toPose.stretchLength ||
		fromPose.stretchWidth !== toPose.stretchWidth ||
		fromPose.outlineWidth !== toPose.outlineWidth ||
		fromPose.shearFactor !== toPose.shearFactor ||
		fromPose.shapeTransform.some(
			(value, index) => value !== toPose.shapeTransform[index]
		) ||
		fromPose.tilt !== toPose.tilt ||
		fromPose.visible !== toPose.visible
	);
}

function lerp(start: number, end: number, progress: number) {
	return start + (end - start) * progress;
}

function interpolateTurtlePose(
	fromPose: TurtlePose,
	toPose: TurtlePose,
	progress: number
): TurtlePose {
	return {
		x: lerp(fromPose.x, toPose.x, progress),
		y: lerp(fromPose.y, toPose.y, progress),
		heading: lerp(fromPose.heading, toPose.heading, progress),
		penColor: progress < 1 ? fromPose.penColor : toPose.penColor,
		fillColor: progress < 1 ? fromPose.fillColor : toPose.fillColor,
		shape: progress < 1 ? fromPose.shape : toPose.shape,
		speed: progress < 1 ? fromPose.speed : toPose.speed,
		stretchLength: lerp(
			fromPose.stretchLength,
			toPose.stretchLength,
			progress
		),
		stretchWidth: lerp(
			fromPose.stretchWidth,
			toPose.stretchWidth,
			progress
		),
		outlineWidth: lerp(
			fromPose.outlineWidth,
			toPose.outlineWidth,
			progress
		),
		shearFactor: lerp(fromPose.shearFactor, toPose.shearFactor, progress),
		shapeTransform: fromPose.shapeTransform.map((value, index) =>
			lerp(value, toPose.shapeTransform[index] ?? value, progress)
		) as [number, number, number, number],
		tilt: lerp(fromPose.tilt, toPose.tilt, progress),
		visible: progress < 1 ? fromPose.visible : toPose.visible
	};
}

function turtleMovementDuration(fromPose: TurtlePose, toPose: TurtlePose) {
	if (!turtleTracerEnabled || fromPose.speed === 0) return 0;

	const speedScale = turtleAnimationSpeedScale(fromPose.speed);
	const delayScale = Math.max(0, turtleScreenDelayMs) / 10;
	if (delayScale === 0) return 0;
	const distance = Math.hypot(toPose.x - fromPose.x, toPose.y - fromPose.y);
	const headingDelta = Math.abs(toPose.heading - fromPose.heading);
	if (distance > 0) {
		return Math.min(
			900,
			Math.max(
				1,
				distance *
					turtleDistanceDurationMsPerPixelAtDefaultSpeed *
					speedScale *
					delayScale
			)
		);
	}
	if (headingDelta > 0)
		return Math.max(1, turtleTurnStepDurationMs * speedScale * delayScale);
	return turtleInstantStepMaxDurationMs;
}

function turtleAnimationSpeedScale(speed: number) {
	const normalizedSpeed = Number.isFinite(speed)
		? Math.max(1, Math.min(10, speed))
		: turtleDefaultSpeed;
	return turtleDefaultSpeed / normalizedSpeed;
}

function normalizeTurtleShape(shape: string): TurtleShapeName {
	return supportedTurtleShapes.has(shape as BuiltinTurtleShapeName) ||
		turtleRegisteredShapes.has(shape)
		? shape
		: defaultTurtleShape;
}

function drawTurtleMarker(
	context: CanvasRenderingContext2D,
	pose: TurtlePose,
	toCanvas: CanvasCoordinateMapper,
	shapes = turtleRegisteredShapes
) {
	if (!pose.visible) return;

	const point = toCanvas(pose.x, pose.y);
	const customShape = shapes.get(pose.shape);
	if (customShape?.kind === "image") {
		const asset = resolveGameAsset(
			"images",
			customShape.name,
			imageAssetExtensions
		);
		const image = asset ? getGameImageEntry(asset) : null;
		if (image?.loaded && !image.failed) {
			const width = image.element.naturalWidth * pose.stretchLength;
			const height = image.element.naturalHeight * pose.stretchWidth;
			context.drawImage(
				image.element,
				point.x - width / 2,
				point.y - height / 2,
				width,
				height
			);
		} else if (image && !image.failed) {
			image.element.addEventListener("load", () => renderTurtleScene(), {
				once: true
			});
		}
		return;
	}

	const radians = (pose.heading * Math.PI) / 180;

	context.save();
	context.translate(point.x, point.y);
	context.rotate(-radians);
	context.rotate((-pose.tilt * Math.PI) / 180);
	const [t11, t12, t21, t22] = pose.shapeTransform;
	context.transform(t22, t12, t21, t11, 0, 0);
	context.transform(1, 0, pose.shearFactor, 1, 0, 0);
	context.scale(pose.stretchLength, pose.stretchWidth);
	context.lineCap = "round";
	context.lineJoin = "round";
	context.lineWidth = Math.max(0.5, pose.outlineWidth);
	context.strokeStyle = pose.penColor;
	context.fillStyle = pose.fillColor;

	if (customShape) {
		drawCustomTurtleShape(context, customShape, pose);
		context.restore();
		return;
	}

	switch (pose.shape) {
		case "arrow":
			drawArrowTurtleShape(context);
			break;
		case "blank":
			break;
		case "circle":
			drawCircleTurtleShape(context);
			break;
		case "fancy":
			drawFancyTurtleShape(context);
			break;
		case "square":
			drawSquareTurtleShape(context);
			break;
		case "triangle":
			drawTriangleTurtleShape(context);
			break;
		case "turtle":
			drawOriginalTurtleShape(context);
			break;
		case "classic":
		default:
			drawClassicTurtleShape(context);
			break;
	}

	context.restore();
}

function drawCustomTurtleShape(
	context: CanvasRenderingContext2D,
	shape: Exclude<TurtleShapeDefinition, { kind: "image" }>,
	pose: TurtlePose
) {
	const components: TurtleShapeComponent[] =
		shape.kind === "polygon"
			? [
					{
						fill: pose.fillColor,
						outline: pose.penColor,
						points: shape.points
					}
				]
			: shape.components;

	for (const component of components) {
		const [firstPoint, ...remainingPoints] = component.points;
		if (!firstPoint) continue;
		context.beginPath();
		context.moveTo(firstPoint[1], firstPoint[0]);
		for (const [x, y] of remainingPoints) context.lineTo(y, x);
		context.closePath();
		context.fillStyle = component.fill;
		context.strokeStyle = component.outline;
		context.fill();
		context.stroke();
	}
}

function drawClassicTurtleShape(context: CanvasRenderingContext2D) {
	drawOriginalTurtlePolygonShape(
		context,
		turtleOriginalShapePolygons.classic
	);
}

function drawArrowTurtleShape(context: CanvasRenderingContext2D) {
	drawOriginalTurtlePolygonShape(context, turtleOriginalShapePolygons.arrow);
}

function drawTriangleTurtleShape(context: CanvasRenderingContext2D) {
	drawOriginalTurtlePolygonShape(
		context,
		turtleOriginalShapePolygons.triangle
	);
}

function drawSquareTurtleShape(context: CanvasRenderingContext2D) {
	drawOriginalTurtlePolygonShape(context, turtleOriginalShapePolygons.square);
}

function drawCircleTurtleShape(context: CanvasRenderingContext2D) {
	drawOriginalTurtlePolygonShape(context, turtleOriginalShapePolygons.circle);
}

function drawOriginalTurtleShape(context: CanvasRenderingContext2D) {
	drawOriginalTurtlePolygonShape(context, turtleOriginalShapePolygons.turtle);
}

function drawOriginalTurtlePolygonShape(
	context: CanvasRenderingContext2D,
	points: Array<[number, number]>
) {
	const [firstPoint, ...remainingPoints] = points;
	if (!firstPoint) return;
	const markerColor = context.fillStyle;
	context.beginPath();
	context.moveTo(firstPoint[1], firstPoint[0]);
	for (const [x, y] of remainingPoints) context.lineTo(y, x);
	context.closePath();
	context.strokeStyle =
		turtleManualFrame?.background ?? turtleState.background;
	context.lineWidth = turtleMarkerHaloLineWidth;
	context.stroke();
	context.fillStyle = markerColor;
	context.fill();
	context.strokeStyle = markerColor;
	context.lineWidth = turtleMarkerStrokeLineWidth;
	context.stroke();
}

function drawFancyTurtleShape(context: CanvasRenderingContext2D) {
	context.lineWidth = 1.35;
	context.strokeStyle = "#14532d";
	context.fillStyle = "#86efac";
	for (const [x, y, radiusX, radiusY, rotation] of [
		[7.5, -9, 4.5, 2.5, -0.55],
		[7.5, 9, 4.5, 2.5, 0.55],
		[-8.5, -8.5, 4.2, 2.4, 0.55],
		[-8.5, 8.5, 4.2, 2.4, -0.55]
	] as const) {
		context.beginPath();
		context.ellipse(x, y, radiusX, radiusY, rotation, 0, Math.PI * 2);
		context.fill();
		context.stroke();
	}

	context.beginPath();
	context.ellipse(12.5, 0, 5.6, 4.6, 0, 0, Math.PI * 2);
	context.fill();
	context.stroke();

	context.beginPath();
	context.ellipse(-13.4, 0, 4.8, 3.4, 0, 0, Math.PI * 2);
	context.fill();
	context.stroke();

	context.fillStyle = "#22c55e";
	context.beginPath();
	context.ellipse(0, 0, 12, 9.25, 0, 0, Math.PI * 2);
	context.fill();
	context.stroke();

	context.strokeStyle = "rgba(20, 83, 45, 0.55)";
	context.lineWidth = 0.9;
	context.beginPath();
	context.moveTo(-7.2, -5.3);
	context.quadraticCurveTo(0, -8.2, 7.2, -5.3);
	context.moveTo(-8.3, 0);
	context.lineTo(8.3, 0);
	context.moveTo(-7.2, 5.3);
	context.quadraticCurveTo(0, 8.2, 7.2, 5.3);
	context.stroke();

	context.fillStyle = "#052e16";
	context.beginPath();
	context.arc(14.5, -1.6, 0.85, 0, Math.PI * 2);
	context.arc(14.5, 1.6, 0.85, 0, Math.PI * 2);
	context.fill();
}

function renderTurtleCommand(
	context: CanvasRenderingContext2D,
	command: TurtleRenderCommand,
	toCanvas: CanvasCoordinateMapper,
	progress = 1,
	activeLineEnd?: { x: number; y: number },
	shapes = turtleRegisteredShapes
) {
	if (command.kind === "line") {
		const start = toCanvas(command.from.x, command.from.y);
		const partialEnd = activeLineEnd ?? {
			x: lerp(command.from.x, command.to.x, progress),
			y: lerp(command.from.y, command.to.y, progress)
		};
		const end = toCanvas(partialEnd.x, partialEnd.y);
		context.strokeStyle = command.color;
		context.lineWidth = command.width;
		context.lineCap = "butt";
		context.lineJoin = "round";
		context.beginPath();
		context.moveTo(start.x, start.y);
		context.lineTo(end.x, end.y);
		context.stroke();
		return;
	}

	if (progress < 1) return;

	if (command.kind === "circle") {
		const center = toCanvas(command.x, command.y + command.radius);
		context.strokeStyle = command.color;
		context.lineWidth = command.width;
		context.beginPath();
		context.arc(
			center.x,
			center.y,
			Math.abs(command.radius),
			0,
			Math.PI * 2
		);
		context.stroke();
		return;
	}

	if (command.kind === "dot") {
		const point = toCanvas(command.x, command.y);
		context.fillStyle = command.color;
		context.beginPath();
		context.arc(
			point.x,
			point.y,
			Math.max(1, command.size) / 2,
			0,
			Math.PI * 2
		);
		context.fill();
		return;
	}

	if (command.kind === "fill") {
		const [firstPoint, ...remainingPoints] = command.points;
		if (!firstPoint) return;
		const firstCanvasPoint = toCanvas(firstPoint.x, firstPoint.y);
		context.fillStyle = command.fillColor;
		context.beginPath();
		context.moveTo(firstCanvasPoint.x, firstCanvasPoint.y);
		for (const point of remainingPoints) {
			const canvasPoint = toCanvas(point.x, point.y);
			context.lineTo(canvasPoint.x, canvasPoint.y);
		}
		context.closePath();
		context.fill();
		context.strokeStyle = command.color;
		context.lineWidth = command.width;
		context.lineCap = "round";
		context.lineJoin = "round";
		context.stroke();
		return;
	}

	if (command.kind === "stamp") {
		drawTurtleMarker(context, command.pose, toCanvas, shapes);
		return;
	}

	const point = toCanvas(command.x, command.y);
	context.fillStyle = command.color;
	context.font = command.font;
	context.textAlign = command.align;
	context.fillText(command.text, point.x, point.y);
}

function captureTurtleManualFrame() {
	turtleManualFrame = {
		commands: [...turtleCompletedCommands],
		poses: new Map(turtleVisiblePoses),
		background: turtleState.background,
		backgroundImage: turtleBackgroundImage,
		worldCoordinates: turtleWorldCoordinates,
		shapes: new Map(turtleRegisteredShapes)
	};
}

function renderTurtleScene(
	markerPose = visibleTurtlePose(),
	activeCommand?: { command: TurtleRenderCommand; progress: number },
	activeMarkerTurtleID = activeTurtleID
) {
	const canvasContext = resizeCanvasForDisplay();
	if (!canvasContext) return;

	const { context, rect } = canvasContext;
	const frame = !turtleTracerEnabled ? turtleManualFrame : null;
	const toCanvas = createCanvasCoordinateMapper(
		rect,
		frame ? frame.worldCoordinates : turtleWorldCoordinates
	);
	const backgroundImage = frame
		? frame.backgroundImage
		: turtleBackgroundImage;
	const shapes = frame?.shapes ?? turtleRegisteredShapes;
	context.fillStyle = frame?.background ?? turtleState.background;
	context.fillRect(0, 0, rect.width, rect.height);
	if (backgroundImage?.loaded && !backgroundImage.failed) {
		context.drawImage(
			backgroundImage.element,
			0,
			0,
			rect.width,
			rect.height
		);
	}
	for (const { command } of frame?.commands ?? turtleCompletedCommands)
		renderTurtleCommand(context, command, toCanvas, 1, undefined, shapes);
	if (frame) {
		for (const pose of frame.poses.values())
			drawTurtleMarker(context, pose, toCanvas, shapes);
		return;
	}
	if (activeCommand) {
		renderTurtleCommand(
			context,
			activeCommand.command,
			toCanvas,
			activeCommand.progress,
			activeCommand.command.kind === "line"
				? { x: markerPose.x, y: markerPose.y }
				: undefined
		);
	}

	for (const [turtleID, pose] of turtleVisiblePoses) {
		if (turtleID !== activeMarkerTurtleID)
			drawTurtleMarker(context, pose, toCanvas);
	}

	drawTurtleMarker(context, markerPose, toCanvas);
}

function turtleAnimationBacklogStepCount(turtleID: string) {
	return (
		(activeTurtleAnimationStep?.turtleID === turtleID ? 1 : 0) +
		turtleQueuedSteps.filter(step => step.turtleID === turtleID).length
	);
}

function shouldFastForwardTurtleBacklog(step: TurtleAnimationStep) {
	return (
		!isVisibleTurtleTrailStep(step) &&
		turtleAnimationBacklogStepCount(step.turtleID) >=
			turtleBacklogFastForwardStepThreshold
	);
}

function resolveActiveTurtleAnimation() {
	resolveTurtleAnimation?.();
	resolveTurtleAnimation = null;
	turtleAnimationPromise = null;
}

function cancelTurtleAnimation() {
	if (turtleAnimationFrame !== null) {
		cancelAnimationFrame(turtleAnimationFrame);
		turtleAnimationFrame = null;
	}
	activeTurtleAnimationStep = null;
	turtleAnimationStepStartedAt = 0;
	turtleQueuedSteps = [];
	resolveActiveTurtleAnimation();
}

function flushTurtleAnimation() {
	if (turtleAnimationFrame !== null) {
		cancelAnimationFrame(turtleAnimationFrame);
		turtleAnimationFrame = null;
	}
	const pendingSteps = [
		...(activeTurtleAnimationStep ? [activeTurtleAnimationStep] : []),
		...turtleQueuedSteps
	];
	activeTurtleAnimationStep = null;
	turtleAnimationStepStartedAt = 0;
	turtleQueuedSteps = [];
	for (const step of pendingSteps) completeTurtleAnimationStep(step);
	if (!turtleTracerEnabled) captureTurtleManualFrame();
	renderTurtleScene();
	resolveActiveTurtleAnimation();
}

function runTurtleAnimationFrame(timestamp: number) {
	if (!activeTurtleAnimationStep) {
		activeTurtleAnimationStep = turtleQueuedSteps.shift() ?? null;
		turtleAnimationStepStartedAt =
			timestamp -
			Math.min(
				turtleAnimationInitialFrameCreditMs,
				activeTurtleAnimationStep?.durationMs ?? 0
			);
	}

	const step = activeTurtleAnimationStep;
	if (!step) {
		turtleAnimationFrame = null;
		renderTurtleScene();
		resolveActiveTurtleAnimation();
		return;
	}

	if (shouldFastForwardTurtleBacklog(step)) {
		flushBackloggedTurtleAnimationSteps(timestamp);
		return;
	}

	if (isInstantTurtleAnimationStep(step)) {
		flushInstantTurtleAnimationSteps(timestamp);
		return;
	}

	const elapsed = timestamp - turtleAnimationStepStartedAt;
	const progress = Math.min(1, elapsed / Math.max(1, step.durationMs));
	const markerPose = interpolateTurtlePose(
		step.fromPose,
		step.toPose,
		progress
	);
	setTurtleVisiblePose(markerPose, step.turtleID);
	renderTurtleScene(
		markerPose,
		step.command ? { command: step.command, progress } : undefined,
		step.turtleID
	);

	if (progress >= 1) {
		if (step.command) {
			turtleCompletedCommands.push({
				command: step.command,
				turtleID: step.turtleID
			});
		}
		activeTurtleAnimationStep = null;
	}

	turtleAnimationFrame = requestAnimationFrame(runTurtleAnimationFrame);
}

function isInstantTurtleAnimationStep(step: TurtleAnimationStep) {
	if (step.durationMs <= 0) return true;

	return (
		!isVisibleTurtleTrailStep(step) &&
		step.durationMs <= turtleInstantStepMaxDurationMs &&
		turtleAnimationStepDistance(step) <= turtleInstantStepMaxDistance
	);
}

function isVisibleTurtleTrailStep(step: TurtleAnimationStep) {
	return (
		step.command?.kind === "line" &&
		step.fromPose.visible &&
		step.toPose.visible
	);
}

function turtleAnimationStepDistance(step: TurtleAnimationStep) {
	return Math.hypot(
		step.toPose.x - step.fromPose.x,
		step.toPose.y - step.fromPose.y
	);
}

function completeTurtleAnimationStep(step: TurtleAnimationStep) {
	if (step.command) {
		turtleCompletedCommands.push({
			command: step.command,
			turtleID: step.turtleID
		});
	}
	setTurtleVisiblePose(step.toPose, step.turtleID);
}

function flushInstantTurtleAnimationSteps(timestamp: number) {
	let consumedDistance = 0;
	let consumedSteps = 0;
	const synchronizedTurtleID =
		activeTurtleAnimationStep?.turtleID ?? activeTurtleID;
	let markerPose = visibleTurtlePose(synchronizedTurtleID);

	while (
		activeTurtleAnimationStep &&
		isInstantTurtleAnimationStep(activeTurtleAnimationStep) &&
		activeTurtleAnimationStep.turtleID === synchronizedTurtleID &&
		consumedSteps < turtleInstantFrameStepBudget &&
		(consumedDistance < turtleInstantFrameDistanceBudget ||
			consumedSteps === 0)
	) {
		const step = activeTurtleAnimationStep;
		markerPose = step.toPose;
		completeTurtleAnimationStep(step);
		consumedDistance += turtleAnimationStepDistance(step);
		consumedSteps += 1;
		activeTurtleAnimationStep = turtleQueuedSteps.shift() ?? null;
		turtleAnimationStepStartedAt = timestamp;
	}

	renderTurtleScene(markerPose, undefined, synchronizedTurtleID);
	if (!activeTurtleAnimationStep && turtleQueuedSteps.length === 0) {
		turtleAnimationFrame = null;
		resolveActiveTurtleAnimation();
		return;
	}

	turtleAnimationFrame = requestAnimationFrame(runTurtleAnimationFrame);
}

function flushBackloggedTurtleAnimationSteps(timestamp: number) {
	let consumedDistance = 0;
	let consumedSteps = 0;
	const synchronizedTurtleID =
		activeTurtleAnimationStep?.turtleID ?? activeTurtleID;
	let markerPose = visibleTurtlePose(synchronizedTurtleID);

	while (
		activeTurtleAnimationStep &&
		activeTurtleAnimationStep.turtleID === synchronizedTurtleID &&
		shouldFastForwardTurtleBacklog(activeTurtleAnimationStep) &&
		consumedSteps < turtleBacklogFrameStepBudget &&
		(consumedDistance < turtleBacklogFrameDistanceBudget ||
			consumedSteps === 0)
	) {
		const step = activeTurtleAnimationStep;
		markerPose = step.toPose;
		completeTurtleAnimationStep(step);
		consumedDistance += turtleAnimationStepDistance(step);
		consumedSteps += 1;
		activeTurtleAnimationStep = turtleQueuedSteps.shift() ?? null;
		turtleAnimationStepStartedAt = timestamp;
	}

	renderTurtleScene(markerPose, undefined, synchronizedTurtleID);
	if (!activeTurtleAnimationStep && turtleQueuedSteps.length === 0) {
		turtleAnimationFrame = null;
		resolveActiveTurtleAnimation();
		return;
	}

	turtleAnimationFrame = requestAnimationFrame(runTurtleAnimationFrame);
}

function scheduleTurtleAnimation() {
	if (!turtleTracerEnabled) return Promise.resolve();
	if (!turtleAnimationPromise) {
		turtleAnimationPromise = new Promise<void>(resolve => {
			resolveTurtleAnimation = resolve;
		});
	}
	if (turtleAnimationFrame === null)
		turtleAnimationFrame = requestAnimationFrame(runTurtleAnimationFrame);
	return turtleAnimationPromise;
}

function queueTurtleStep(
	step: Omit<TurtleAnimationStep, "turtleID"> & { turtleID?: string }
) {
	// Manual timer frames replace pose state. Draw commands and fill points
	// retain history, so they still share the run-wide drawing budget.
	const updatesPoseOnly =
		!turtleTracerEnabled && !step.command && !turtleFillState.active;
	const poseBudget = updatesPoseOnly ? turtleTimerPoseBudget : null;
	const admission = reserveTurtleAnimationStep(
		poseBudget ?? turtleAnimationBudget,
		turtleTracerEnabled ? step.durationMs : 0
	);
	if (poseBudget) turtleTimerPoseBudget = admission.budget;
	else turtleAnimationBudget = admission.budget;
	const nextStep = {
		...step,
		durationMs: admission.durationMs,
		turtleID: step.turtleID ?? activeTurtleID
	};
	if (!turtleTracerEnabled) {
		// Apply logical movement without scheduling visible intermediate frames.
		completeTurtleAnimationStep(nextStep);
		return;
	}
	turtleQueuedSteps.push(nextStep);
	void scheduleTurtleAnimation();
}

function waitForTurtleAnimation() {
	return turtleAnimationPromise ?? Promise.resolve();
}

function setTurtleState(
	x: number,
	y: number,
	heading: number,
	penDown: boolean,
	penColor: string,
	fillColor: string,
	lineWidth: number
) {
	const fromPose = currentTurtlePose();
	turtleState.x = x;
	turtleState.y = y;
	turtleState.heading = heading;
	turtleState.penDown = penDown;
	turtleState.penColor = penColor;
	turtleState.fillColor = fillColor;
	turtleState.lineWidth = Math.max(0.1, lineWidth);
	const toPose = currentTurtlePose();
	if (turtlePoseChanged(fromPose, toPose)) {
		queueTurtleStep({
			durationMs: turtleMovementDuration(fromPose, toPose),
			fromPose,
			toPose
		});
	}
}

function resetTurtleCanvas() {
	cancelTurtleAnimation();
	clearTurtleTimers();
	turtleKeyPressHandlers.clear();
	turtleKeyReleaseHandlers.clear();
	turtleClickHandlers.clear();
	turtleReleaseHandlers.clear();
	turtleDragHandlers.clear();
	turtleObjectClickHandlers.clear();
	turtleObjectReleaseHandlers.clear();
	turtleObjectDragHandlers.clear();
	refreshActiveTurtleEventHandlerCount();
	activeTurtleDragButton = null;
	turtleStampCounter = 0;
	turtleCompletedCommands = [];
	turtleQueuedSteps = [];
	turtleCanvasWidth.value = 640;
	turtleCanvasHeight.value = 480;
	turtleWorldCoordinates = null;
	turtleBackgroundImage = null;
	turtleRegisteredShapes.clear();
	activeTurtleID = defaultTurtleID;
	turtleTracerEnabled = true;
	turtleManualFrame = null;
	turtleScreenDelayMs = 10;
	turtleState = createDefaultTurtleState();
	turtleStates = new Map<string, TurtleState>([
		[defaultTurtleID, turtleState]
	]);
	turtleVisiblePoses = new Map<string, TurtlePose>();
	turtleFillState.active = false;
	turtleFillState.points = [];
	stopGameLoop();
	const canvasContext = resizeCanvasForDisplay();
	if (!canvasContext) return;

	const { context, rect } = canvasContext;
	setTurtleVisiblePose(currentTurtlePose());

	context.fillStyle = turtleState.background;
	context.fillRect(0, 0, rect.width, rect.height);
	drawTurtleMarker(
		context,
		visibleTurtlePose(),
		createCanvasCoordinateMapper(rect)
	);
}

function cancelActiveTurtleDrawingSteps(turtleID = activeTurtleID) {
	turtleCompletedCommands = turtleCompletedCommands.filter(
		command => command.turtleID !== turtleID
	);
	turtleQueuedSteps = turtleQueuedSteps.filter(
		step => step.turtleID !== turtleID
	);
	if (activeTurtleAnimationStep?.turtleID === turtleID) {
		activeTurtleAnimationStep = null;
		turtleAnimationStepStartedAt = 0;
	}
	if (turtleFillState.active) {
		turtleFillState.active = false;
		turtleFillState.points = [];
	}
}

function clearActiveTurtleDrawing() {
	cancelActiveTurtleDrawingSteps();
	renderTurtleScene(visibleTurtlePose(), undefined, activeTurtleID);
	if (turtleQueuedSteps.length > 0) void scheduleTurtleAnimation();
}

function resetActiveTurtle() {
	cancelActiveTurtleDrawingSteps();
	const background = turtleState.background;
	turtleState = createDefaultTurtleState(background);
	turtleStates.set(activeTurtleID, turtleState);
	setTurtleVisiblePose(currentTurtlePose());
	renderTurtleScene(currentTurtlePose(), undefined, activeTurtleID);
	if (turtleQueuedSteps.length > 0) void scheduleTurtleAnimation();
}

function clearTurtleTimers() {
	turtleTimerGeneration += 1;
	turtleTimerRegistry.clear();
	activeTurtleTimerCallbackCount.value = 0;
}

async function runTurtleTimerCallback(
	callback: () => void,
	timerGeneration: number
) {
	await waitForTurtleAnimation();
	if (timerGeneration !== turtleTimerGeneration) return;

	turtleTimerPoseBudget = createTurtleAnimationBudget();
	try {
		callback();
	} catch (error) {
		reportTurtleFailure(error, "Turtle timer handler failed.");
	} finally {
		turtleTimerPoseBudget = null;
	}
}

function trackTurtleFillPoint(x: number, y: number) {
	if (!turtleFillState.active) return;
	const previous = turtleFillState.points.at(-1);
	if (previous && previous.x === x && previous.y === y) return;
	assertTurtleStepAvailable(turtleAnimationBudget);
	turtleFillState.points.push({ x, y });
}

function teleportTurtle(x: number, y: number, fillGap = false) {
	const fromPose = currentTurtlePose();
	const wasFilling = turtleFillState.active;
	if (wasFilling && !fillGap) endTurtleFill();

	turtleState.x = x;
	turtleState.y = y;
	if (wasFilling && fillGap) trackTurtleFillPoint(x, y);

	const toPose = currentTurtlePose();
	queueTurtleStep({
		durationMs: 0,
		fromPose,
		toPose
	});

	if (wasFilling && !fillGap) beginTurtleFill();
}

function beginTurtleFill() {
	turtleFillState.active = true;
	turtleFillState.color = turtleState.fillColor;
	turtleFillState.points = [{ x: turtleState.x, y: turtleState.y }];
}

function endTurtleFill() {
	const points = turtleFillState.points;
	turtleFillState.active = false;
	turtleFillState.points = [];
	if (points.length < 3) return;

	const pose = currentTurtlePose();
	queueTurtleStep({
		command: {
			color: turtleState.penColor,
			fillColor: turtleFillState.color,
			kind: "fill",
			points: [...points],
			width: turtleState.lineWidth
		},
		durationMs: 120,
		fromPose: pose,
		toPose: pose
	});
}

function drawForward(distance: number) {
	const fromPose = currentTurtlePose();
	const radians = (turtleState.heading * Math.PI) / 180;
	turtleState.x += Math.cos(radians) * distance;
	turtleState.y += Math.sin(radians) * distance;
	const toPose = currentTurtlePose();
	trackTurtleFillPoint(turtleState.x, turtleState.y);

	queueTurtleStep({
		command: turtleState.penDown
			? {
					color: turtleState.penColor,
					from: { x: fromPose.x, y: fromPose.y },
					kind: "line",
					to: { x: toPose.x, y: toPose.y },
					width: turtleState.lineWidth
				}
			: undefined,
		durationMs: turtleMovementDuration(fromPose, toPose),
		fromPose,
		toPose
	});
}

function drawCircle(radius: number) {
	const pose = currentTurtlePose();
	queueTurtleStep({
		command: {
			color: turtleState.penColor,
			kind: "circle",
			radius,
			width: turtleState.lineWidth,
			x: turtleState.x,
			y: turtleState.y
		},
		durationMs: 120,
		fromPose: pose,
		toPose: pose
	});
}

function drawDot(size: number, color?: string) {
	const pose = currentTurtlePose();
	queueTurtleStep({
		command: {
			color: color || turtleState.penColor,
			kind: "dot",
			size,
			x: turtleState.x,
			y: turtleState.y
		},
		durationMs: 90,
		fromPose: pose,
		toPose: pose
	});
}

function stampTurtle() {
	const pose = currentTurtlePose();
	const stampID = ++turtleStampCounter;
	queueTurtleStep({
		command: {
			kind: "stamp",
			pose: {
				...pose,
				shapeTransform: [...pose.shapeTransform],
				speed: 0
			},
			stampID
		},
		durationMs: 90,
		fromPose: pose,
		toPose: pose
	});

	return stampID;
}

function removeTurtleStampCommands(stampID: number) {
	const commandMatchesStamp = (command: TurtleRenderCommand) =>
		command.kind === "stamp" && command.stampID === stampID;
	let removed = false;
	const completedCount = turtleCompletedCommands.length;
	turtleCompletedCommands = turtleCompletedCommands.filter(
		completed => !commandMatchesStamp(completed.command)
	);
	removed ||= completedCount !== turtleCompletedCommands.length;
	const queuedCount = turtleQueuedSteps.length;
	turtleQueuedSteps = turtleQueuedSteps.filter(
		step => !step.command || !commandMatchesStamp(step.command)
	);
	removed ||= queuedCount !== turtleQueuedSteps.length;
	if (
		activeTurtleAnimationStep?.command &&
		commandMatchesStamp(activeTurtleAnimationStep.command)
	) {
		activeTurtleAnimationStep = null;
		turtleAnimationStepStartedAt = 0;
		removed = true;
	}
	return removed;
}

function clearTurtleStamp(stampID: number) {
	if (!removeTurtleStampCommands(stampID)) return;
	renderTurtleScene();
	if (activeTurtleAnimationStep || turtleQueuedSteps.length > 0)
		void scheduleTurtleAnimation();
}

function turtleTextFont(fontName: string, fontSize: number, fontStyle: string) {
	const normalizedStyle = fontStyle.toLowerCase();
	const weight = normalizedStyle.includes("bold") ? "bold" : "normal";
	const style = normalizedStyle.includes("italic") ? "italic" : "normal";
	const family = fontName.trim() || "Arial";
	return `${style} ${weight} ${Math.max(1, fontSize)}px ${JSON.stringify(family)}`;
}

function drawText(
	text: string,
	align = "left",
	fontName = "Arial",
	fontSize = 8,
	fontStyle = "normal"
) {
	const pose = currentTurtlePose();
	const font = turtleTextFont(fontName, fontSize, fontStyle);
	const canvasTextAlign: CanvasTextAlign =
		align === "center" ? "center" : align === "right" ? "right" : "left";
	const context = getCanvasContext();
	if (context) context.font = font;
	const width =
		context?.measureText(text).width ?? text.length * fontSize * 0.6;
	queueTurtleStep({
		command: {
			align: canvasTextAlign,
			color: turtleState.penColor,
			font,
			kind: "text",
			text,
			x: turtleState.x,
			y: turtleState.y
		},
		durationMs: 90,
		fromPose: pose,
		toPose: pose
	});
	return width;
}

function setTurtleScreenSize(width: number, height: number) {
	if (Number.isFinite(width) && width > 0)
		turtleCanvasWidth.value = Math.max(1, Math.round(width));
	if (Number.isFinite(height) && height > 0)
		turtleCanvasHeight.value = Math.max(1, Math.round(height));
	void nextTick(renderTurtleScene);
}

function setTurtleWorldCoordinates(
	left: number,
	bottom: number,
	right: number,
	top: number
) {
	if (![left, bottom, right, top].every(Number.isFinite)) return;
	if (right === left || top === bottom) return;
	turtleWorldCoordinates = [left, bottom, right, top];
	renderTurtleScene();
}

function resetTurtleWorldCoordinates() {
	turtleWorldCoordinates = null;
	renderTurtleScene();
}

function setTurtleBackgroundImage(name: string) {
	const normalizedName = name.trim();
	if (!normalizedName || normalizedName.toLowerCase() === "nopic") {
		turtleBackgroundImage = null;
		renderTurtleScene();
		return;
	}

	const asset = resolveGameAsset(
		"images",
		normalizedName,
		imageAssetExtensions
	);
	if (!asset) {
		turtleBackgroundImage = null;
		appendOutput(
			"system",
			`Missing Turtle background image: ${normalizedName}`
		);
		renderTurtleScene();
		return;
	}

	turtleBackgroundImage = getGameImageEntry(asset);
	if (!turtleBackgroundImage) return;
	if (turtleBackgroundImage.loaded) {
		renderTurtleScene();
		return;
	}
	turtleBackgroundImage.element.addEventListener(
		"load",
		() => renderTurtleScene(),
		{ once: true }
	);
}

function registerTurtleShape(name: string, definitionJson: string) {
	try {
		const definition = JSON.parse(definitionJson) as TurtleShapeDefinition;
		if (
			definition.kind !== "compound" &&
			definition.kind !== "image" &&
			definition.kind !== "polygon"
		) {
			return;
		}
		turtleRegisteredShapes.set(name, definition);
	} catch {
		appendOutput("stderr", `Could not register Turtle shape: ${name}`);
	}
}

function setTurtleShapeTransform(
	stretchWidth: number,
	stretchLength: number,
	outlineWidth: number,
	shearFactor: number,
	tilt: number,
	t11: number,
	t12: number,
	t21: number,
	t22: number
) {
	const fromPose = currentTurtlePose();
	turtleState.stretchWidth = stretchWidth;
	turtleState.stretchLength = stretchLength;
	turtleState.outlineWidth = outlineWidth;
	turtleState.shearFactor = shearFactor;
	turtleState.tilt = tilt;
	turtleState.shapeTransform = [t11, t12, t21, t22];
	const toPose = currentTurtlePose();
	if (!turtlePoseChanged(fromPose, toPose)) return;
	queueTurtleStep({
		durationMs: turtleInstantStepMaxDurationMs,
		fromPose,
		toPose
	});
}

function undoTurtleDrawing(count = 1) {
	let remaining = Math.max(0, Math.trunc(count));
	for (
		let index = turtleQueuedSteps.length - 1;
		index >= 0 && remaining;
		index -= 1
	) {
		if (turtleQueuedSteps[index]?.turtleID !== activeTurtleID) continue;
		if (!turtleQueuedSteps[index]?.command) continue;
		turtleQueuedSteps.splice(index, 1);
		remaining -= 1;
	}

	for (
		let index = turtleCompletedCommands.length - 1;
		index >= 0 && remaining;
		index -= 1
	) {
		if (turtleCompletedCommands[index]?.turtleID !== activeTurtleID)
			continue;
		turtleCompletedCommands.splice(index, 1);
		remaining -= 1;
	}
	renderTurtleScene();
}

function turtlePostScriptColor(color: string) {
	const context = getCanvasContext();
	if (!context) return [0, 0, 0] as const;
	context.fillStyle = "#000000";
	context.fillStyle = color;
	const normalized = context.fillStyle;
	const match = normalized.match(/^#([\dA-F]{2})([\dA-F]{2})([\dA-F]{2})$/i);
	if (!match) return [0, 0, 0] as const;
	return [
		Number.parseInt(match[1] ?? "0", 16) / 255,
		Number.parseInt(match[2] ?? "0", 16) / 255,
		Number.parseInt(match[3] ?? "0", 16) / 255
	] as const;
}

function turtlePostScriptPoint(x: number, y: number) {
	if (turtleWorldCoordinates) {
		const [left, bottom, right, top] = turtleWorldCoordinates;
		return {
			x: ((x - left) / (right - left)) * turtleCanvasWidth.value,
			y: ((y - bottom) / (top - bottom)) * turtleCanvasHeight.value
		};
	}
	return {
		x: turtleCanvasWidth.value / 2 + x,
		y: turtleCanvasHeight.value / 2 + y
	};
}

function escapePostScriptText(text: string) {
	return text
		.replaceAll("\\", "\\\\")
		.replaceAll("(", "\\(")
		.replaceAll(")", "\\)");
}

function exportTurtlePostScript() {
	const lines = [
		"%!PS-Adobe-3.0 EPSF-3.0",
		`%%BoundingBox: 0 0 ${turtleCanvasWidth.value} ${turtleCanvasHeight.value}`,
		"%%Creator: Classes Code IDE",
		"1 setlinejoin 1 setlinecap"
	];
	const commands = [
		...turtleCompletedCommands.map(entry => entry.command),
		...turtleQueuedSteps.flatMap(step =>
			step.command ? [step.command] : []
		)
	];

	for (const command of commands) {
		if (command.kind === "line") {
			const from = turtlePostScriptPoint(command.from.x, command.from.y);
			const to = turtlePostScriptPoint(command.to.x, command.to.y);
			const [red, green, blue] = turtlePostScriptColor(command.color);
			lines.push(
				`${red} ${green} ${blue} setrgbcolor`,
				`${command.width} setlinewidth`,
				`newpath ${from.x} ${from.y} moveto ${to.x} ${to.y} lineto stroke`
			);
			continue;
		}
		if (command.kind === "dot" || command.kind === "circle") {
			const point = turtlePostScriptPoint(command.x, command.y);
			const [red, green, blue] = turtlePostScriptColor(command.color);
			const radius =
				command.kind === "dot"
					? Math.max(1, command.size) / 2
					: Math.abs(command.radius);
			lines.push(
				`${red} ${green} ${blue} setrgbcolor`,
				`newpath ${point.x} ${point.y} ${radius} 0 360 arc ${command.kind === "dot" ? "fill" : "stroke"}`
			);
			continue;
		}
		if (command.kind === "fill") {
			const [first, ...rest] = command.points;
			if (!first) continue;
			const start = turtlePostScriptPoint(first.x, first.y);
			const [red, green, blue] = turtlePostScriptColor(command.fillColor);
			lines.push(
				`${red} ${green} ${blue} setrgbcolor`,
				`newpath ${start.x} ${start.y} moveto`
			);
			for (const point of rest) {
				const mapped = turtlePostScriptPoint(point.x, point.y);
				lines.push(`${mapped.x} ${mapped.y} lineto`);
			}
			lines.push("closepath fill");
			continue;
		}
		if (command.kind === "text") {
			const point = turtlePostScriptPoint(command.x, command.y);
			const [red, green, blue] = turtlePostScriptColor(command.color);
			lines.push(
				`${red} ${green} ${blue} setrgbcolor`,
				"/Helvetica findfont 12 scalefont setfont",
				`${point.x} ${point.y} moveto (${escapePostScriptText(command.text)}) show`
			);
		}
	}

	lines.push("showpage", "%%EOF");
	return `${lines.join("\n")}\n`;
}

function setGameCanvasTransform() {
	const canvas = canvasRef.value;
	return canvas
		? preparePythonIdeGameCanvas(canvas, gameState.width, gameState.height)
		: null;
}

function gameCanvasFillStyle(
	context: CanvasRenderingContext2D,
	color: string,
	gcolor: string | null = gameState.backgroundGradient
) {
	if (!gcolor) return color;

	const gradient = context.createLinearGradient(0, 0, 0, gameState.height);
	gradient.addColorStop(0, color);
	gradient.addColorStop(1, gcolor);
	return gradient;
}

function clearGameCanvas(
	color = gameState.background,
	gcolor: string | null = gameState.backgroundGradient
) {
	const context = setGameCanvasTransform();
	if (!context) return;

	context.fillStyle = gameCanvasFillStyle(context, color, gcolor);
	context.fillRect(0, 0, gameState.width, gameState.height);
}

function resetGameCanvas(width = 640, height = 400) {
	stopGameLoop();
	turtleKeyPressHandlers.clear();
	turtleKeyReleaseHandlers.clear();
	refreshActiveTurtleEventHandlerCount();
	gameKeysDown.clear();
	gameEvents.length = 0;
	activeGameMouseButtons.clear();
	lastGamePointerPoint = null;
	gameLoopRequested = false;
	gameLoopContinuous = false;
	gameTickInFlight = false;
	gameTickQueued = false;
	gameTickCallback = null;
	gameContinuousFrameRunner = null;
	gameState.width = Math.max(1, width);
	gameState.height = Math.max(1, height);
	gameState.background = "#111827";
	gameState.backgroundGradient = null;
	clearGameCanvas();
}

function stopGameLoop() {
	activeGameLoopID += 1;
	if (gameAnimationFrame !== null) {
		cancelAnimationFrame(gameAnimationFrame);
		gameAnimationFrame = null;
	}
	if (gameOnDemandTickFrame !== null) {
		cancelAnimationFrame(gameOnDemandTickFrame);
		gameOnDemandTickFrame = null;
	}
	gameLoopRequested = false;
	gameLoopContinuous = false;
	gameTickInFlight = false;
	gameTickQueued = false;
	gameTickCallback = null;
	gameContinuousFrameRunner = null;
	isGameLoopActive.value = false;
}

function stopAllGameAudio() {
	for (const soundName of [...gameSoundAudio.keys()])
		stopGameSound(soundName);
	gameSoundAudio.clear();
	gameSoundVolumes.clear();
	stopGameMusic();
	stopAllGameTones();
	suspendGameAudioContext();
}

async function ensureGameCourseAssetsLoaded(
	options: { announce?: boolean } = {}
) {
	if (gameCourseAssetPack) return;
	const announce = options.announce ?? true;
	if (
		!announce &&
		(gameCourseAssetPackSilentLoadFailed || gameCourseAssetPackLoadFailed)
	) {
		return;
	}

	if (announce) appendOutput("system", "Loading shared PyGame Zero assets.");

	try {
		gameCourseAssetPack = await loadPythonIdeCourseAssetPack();
		gameCourseAssetPackLoadFailed = false;
		gameCourseAssetPackSilentLoadFailed = false;
		if (announce) {
			appendOutput(
				"system",
				`Loaded ${gameCourseAssetPack.assets.size} shared PyGame Zero assets.`
			);
		}
	} catch (error) {
		if (!announce) {
			gameCourseAssetPackSilentLoadFailed = true;
			return;
		}

		gameCourseAssetPackLoadFailed = true;
		appendOutput(
			"stderr",
			error instanceof Error
				? `Could not load shared PyGame Zero assets: ${error.message}`
				: "Could not load shared PyGame Zero assets."
		);
	}
}

function prepareGameAssetsForExplicitRun() {
	gameCourseAssetPackLoadFailed = false;
	gameCourseAssetPackSilentLoadFailed = false;
	requestedGameImageKeys.clear();
	for (const [key, entry] of gameImageCache) {
		if (entry.failed) gameImageCache.delete(key);
	}
}

function localAssetCandidateNames(
	folder: PythonIdeAssetFolder,
	name: string,
	extensions: string[]
) {
	return new Set(pythonIdeAssetCandidateNames(folder, name, extensions));
}

function findProjectAssetFile(
	folder: PythonIdeAssetFolder,
	name: string,
	extensions: string[]
) {
	const project = selectedProject.value;
	if (!project) return null;
	const candidateNames = localAssetCandidateNames(folder, name, extensions);
	return findPythonIdeProjectAssetFile(project.files, candidateNames);
}

function findCourseAsset(
	folder: PythonIdeAssetFolder,
	name: string,
	extensions: string[]
) {
	return findPythonIdeCourseAsset(
		gameCourseAssetPack,
		pythonIdeAssetCandidateNames(folder, name, extensions)
	);
}

function resolveGameAsset(
	folder: PythonIdeAssetFolder,
	name: string,
	extensions: string[]
): ResolvedGameAsset | null {
	const projectFile = findProjectAssetFile(folder, name, extensions);
	if (projectFile) {
		const src = getPythonIdeAssetDataUrl(projectFile);
		if (src) return { key: `project:${projectFile.name}`, src };
	}

	const courseAsset = findCourseAsset(folder, name, extensions);
	if (!courseAsset) return null;
	return {
		height: courseAsset.height,
		key: `course:${courseAsset.name}`,
		src: getPythonIdeCourseAssetObjectUrl(courseAsset),
		width: courseAsset.width
	};
}

function getGameImageEntry(asset: ResolvedGameAsset) {
	const src = asset.src;
	if (!src) return null;
	requestedGameImageKeys.add(asset.key);

	const cached = gameImageCache.get(asset.key);
	if (cached?.src === src) return cached;

	const entry: CachedGameImage = {
		element: new Image(),
		failed: false,
		loaded: false,
		src
	};
	entry.element.crossOrigin = "anonymous";
	entry.element.addEventListener("load", () => {
		entry.loaded = true;
		requestGameTick();
	});
	entry.element.addEventListener("error", () => {
		entry.failed = true;
		requestGameTick();
	});
	entry.element.src = src;
	gameImageCache.set(asset.key, entry);
	return entry;
}

function courseAssetSize(asset: ResolvedGameAsset | null) {
	if (!asset) return { height: 64, width: 64 };
	if (asset.width && asset.height)
		return { height: asset.height, width: asset.width };

	const cached = gameImageCache.get(asset.key);
	if (
		cached?.src === asset.src &&
		cached.loaded &&
		cached.element.naturalWidth > 0
	) {
		return {
			height: cached.element.naturalHeight,
			width: cached.element.naturalWidth
		};
	}

	return { height: 64, width: 64 };
}

async function prepareProjectGameImages() {
	await Promise.all(
		(selectedProject.value?.files ?? []).map(async file => {
			if (
				!imageAssetExtensions.some(ext =>
					file.name.toLowerCase().endsWith(ext)
				)
			) {
				return;
			}
			const src = getPythonIdeAssetDataUrl(file);
			if (!src) return;
			const entry = getGameImageEntry({
				key: `project:${file.name}`,
				src
			});
			if (!entry) return;
			entry.loaded = await waitForPythonIdeGameImage(entry.element);
			entry.failed = !entry.loaded;
			if (entry.failed)
				throw new Error(`Unable to decode project image: ${file.name}`);
		})
	);
}

async function prepareRequestedGameImages() {
	// Actor construction and image changes request their actual images. Keep
	// unused course media lazy while making those images ready before drawing.
	await Promise.all(
		[...requestedGameImageKeys].map(async key => {
			const entry = gameImageCache.get(key);
			if (!entry || entry.loaded) return;
			entry.loaded = await waitForPythonIdeGameImage(entry.element);
			entry.failed = !entry.loaded;
			if (entry.failed) {
				throw new Error(`Unable to decode game image: ${key}`);
			}
		})
	);
}

function gameImageSizeJson(name: string) {
	const asset = resolveGameAsset("images", name, imageAssetExtensions);
	if (asset) getGameImageEntry(asset);
	return JSON.stringify(courseAssetSize(asset));
}

function resolveProjectAudio(folder: "music" | "sounds", name: string) {
	const asset = resolveGameAsset(folder, name, audioAssetExtensions);
	if (!asset) {
		appendOutput("system", `Missing ${folder} asset: ${name}`);
		return null;
	}
	if (!asset.src) {
		appendOutput(
			"system",
			`Cannot play ${name}; import an audio file or use the shared asset pack.`
		);
		return null;
	}
	return asset;
}

function playProjectAudio(
	asset: ResolvedGameAsset,
	loop = false,
	onPlaybackBlocked?: (audio: HTMLAudioElement) => void,
	volume = 1
) {
	let audio: HTMLAudioElement;
	try {
		audio = new Audio(asset.src);
	} catch {
		reportGameAudioPlaybackBlocked();
		return null;
	}
	audio.loop = loop;
	audio.volume = volume;
	void audio.play().catch(() => {
		if (intentionallyStoppedGameAudio.has(audio)) return;
		onPlaybackBlocked?.(audio);
		reportGameAudioPlaybackBlocked();
	});
	return audio;
}

function reportGameAudioPlaybackBlocked() {
	if (gameAudioPlaybackBlockedNoticeShown) return;
	gameAudioPlaybackBlockedNoticeShown = true;
	appendOutput(
		"system",
		"Audio is waiting for a browser gesture. Click the canvas or press a game key, then trigger the sound again."
	);
}

function reportGameAudioLimitReached() {
	if (gameAudioLimitNoticeShown) return;
	gameAudioLimitNoticeShown = true;
	appendOutput("system", "Audio playback limit reached.");
}

function trackGameSoundAudio(
	name: string,
	audio: HTMLAudioElement,
	release: () => void,
	options: { cleanupOnEnded?: boolean } = {}
) {
	const existing = gameSoundAudio.get(name) ?? new Set<HTMLAudioElement>();
	existing.add(audio);
	gameSoundAudio.set(name, existing);
	const cleanupOnEnded = options.cleanupOnEnded ?? true;

	const cleanup = () => {
		release();
		gameSoundCleanup.delete(audio);
		const activeSounds = gameSoundAudio.get(name);
		if (!activeSounds) return;
		activeSounds.delete(audio);
		if (!activeSounds.size) gameSoundAudio.delete(name);
	};
	gameSoundCleanup.set(audio, cleanup);

	if (cleanupOnEnded)
		audio.addEventListener("ended", cleanup, { once: true });
	audio.addEventListener("error", cleanup, { once: true });
	return cleanup;
}

function playGameSound(name: string, loops = 0) {
	const asset = resolveProjectAudio("sounds", name);
	if (!asset) return;
	if (Number.isFinite(loops) && loops > 32) {
		reportGameAudioLimitReached();
		return;
	}
	const release = gameAudioBudget.acquire(performance.now());
	if (!release) {
		reportGameAudioLimitReached();
		return;
	}
	const repeatCount = Math.max(
		-1,
		Math.trunc(Number.isFinite(loops) ? loops : 0)
	);
	let cleanup: (() => void) | null = null;
	const cleanupBlockedSound = () => {
		cleanup?.();
	};
	const audio = playProjectAudio(
		asset,
		repeatCount < 0,
		cleanupBlockedSound,
		getGameSoundVolume(name)
	);
	if (!audio) {
		release();
		return;
	}

	if (repeatCount <= 0) {
		cleanup = trackGameSoundAudio(name, audio, release);
		return;
	}

	cleanup = trackGameSoundAudio(name, audio, release, {
		cleanupOnEnded: false
	});
	let remainingLoops = repeatCount;
	audio.addEventListener("ended", () => {
		if (intentionallyStoppedGameAudio.has(audio)) return;
		if (remainingLoops <= 0) {
			cleanup?.();
			return;
		}
		if (!gameAudioBudget.allowRestart(performance.now())) {
			cleanup?.();
			reportGameAudioLimitReached();
			return;
		}

		remainingLoops -= 1;
		audio.currentTime = 0;
		void audio.play().catch(() => {
			if (intentionallyStoppedGameAudio.has(audio)) return;
			cleanup?.();
			reportGameAudioPlaybackBlocked();
		});
	});
}

function getGameSoundVolume(name: string) {
	return gameSoundVolumes.get(name) ?? 1;
}

function setGameSoundVolume(name: string, volume: number) {
	if (!Number.isFinite(volume) || volume < 0) return;
	const normalizedVolume = Math.min(1, volume);
	gameSoundVolumes.set(name, normalizedVolume);
	for (const audio of gameSoundAudio.get(name) ?? [])
		audio.volume = normalizedVolume;
}

function stopGameSound(name: string) {
	if (!name) {
		for (const soundName of [...gameSoundAudio.keys()])
			stopGameSound(soundName);
		stopAllGameTones();
		suspendGameAudioContext();
		return;
	}
	const activeSounds = gameSoundAudio.get(name);
	if (!activeSounds) return;
	for (const audio of activeSounds) {
		intentionallyStoppedGameAudio.add(audio);
		audio.pause();
		audio.currentTime = 0;
		gameSoundCleanup.get(audio)?.();
	}
	gameSoundAudio.delete(name);
}

function queueGameMusicEndedEvent(audio: HTMLAudioElement) {
	if (gameMusicAudio !== audio) return;
	gameMusicAudio = null;
	gameEvents.push({ type: "musicended" });
	requestGameTick();
}

function playGameMusic(name: string, loop = true) {
	stopGameMusic();
	const asset = resolveProjectAudio("music", name);
	if (!asset) return;
	const audio = playProjectAudio(asset, loop, blockedAudio => {
		if (gameMusicAudio === blockedAudio) gameMusicAudio = null;
	});
	gameMusicAudio = audio;
	if (!audio) return;
	audio.volume = gameMusicVolume;
	if (!loop) {
		audio.addEventListener("ended", () => queueGameMusicEndedEvent(audio), {
			once: true
		});
	}
}

function pauseGameMusic() {
	gameMusicAudio?.pause();
}

function unpauseGameMusic() {
	const audio = gameMusicAudio;
	if (!audio) return;
	void audio.play().catch(() => {
		if (!intentionallyStoppedGameAudio.has(audio))
			reportGameAudioPlaybackBlocked();
	});
}

function setGameMusicVolume(volume: number) {
	gameMusicVolume = Math.min(1, Math.max(0, volume));
	if (gameMusicAudio) gameMusicAudio.volume = gameMusicVolume;
}

function stopGameMusic() {
	if (!gameMusicAudio) return;
	intentionallyStoppedGameAudio.add(gameMusicAudio);
	gameMusicAudio.pause();
	gameMusicAudio.currentTime = 0;
	gameMusicAudio = null;
}

function gameAudioContext() {
	if (gameToneAudioContext) return gameToneAudioContext;
	const AudioContextConstructor =
		window.AudioContext ??
		(window as typeof window & { webkitAudioContext?: typeof AudioContext })
			.webkitAudioContext;
	if (!AudioContextConstructor) return null;
	gameToneAudioContext = new AudioContextConstructor();
	return gameToneAudioContext;
}

function suspendGameAudioContext() {
	if (!gameToneAudioContext || gameToneAudioContext.state !== "running")
		return;

	void gameToneAudioContext.suspend().catch((error: unknown) => {
		console.warn("Could not suspend PyGame Zero audio context.", error);
	});
}

function stopGameTone(toneID: number) {
	const handle = gameToneAudio.get(toneID);
	if (!handle) return;
	try {
		handle.gain.gain.cancelScheduledValues(handle.gain.context.currentTime);
		handle.gain.gain.setValueAtTime(0, handle.gain.context.currentTime);
		handle.oscillator.stop();
	} catch {
		// Already stopped.
	}
	handle.cleanup();
}

function stopAllGameTones() {
	for (const toneID of [...gameToneAudio.keys()]) stopGameTone(toneID);
}

function playGameTone(frequency: number, duration: number) {
	const release = gameAudioBudget.acquire(performance.now());
	if (!release) {
		reportGameAudioLimitReached();
		return 0;
	}
	const context = gameAudioContext();
	if (!context) {
		release();
		appendOutput(
			"system",
			"Tone playback is not available in this browser."
		);
		return 0;
	}

	const safeFrequency = Math.min(
		12000,
		Math.max(20, Number(frequency) || 440)
	);
	const safeDuration = Math.min(10, Math.max(0.02, Number(duration) || 0.2));
	const toneID = ++gameToneCounter;
	const oscillator = context.createOscillator();
	const gain = context.createGain();
	const startedAt = context.currentTime;
	const stoppedAt = startedAt + safeDuration;
	let timeout: ReturnType<typeof window.setTimeout> | null = null;

	oscillator.type = "sine";
	oscillator.frequency.setValueAtTime(safeFrequency, startedAt);
	gain.gain.setValueAtTime(0.0001, startedAt);
	gain.gain.exponentialRampToValueAtTime(0.22, startedAt + 0.01);
	gain.gain.setValueAtTime(
		0.22,
		Math.max(startedAt + 0.01, stoppedAt - 0.025)
	);
	gain.gain.exponentialRampToValueAtTime(0.0001, stoppedAt);
	oscillator.connect(gain);
	gain.connect(context.destination);

	const cleanup = () => {
		release();
		if (timeout !== null) {
			window.clearTimeout(timeout);
			timeout = null;
		}
		gameToneAudio.delete(toneID);
		try {
			oscillator.disconnect();
			gain.disconnect();
		} catch {
			// Already disconnected.
		}
	};
	oscillator.addEventListener("ended", cleanup, { once: true });

	timeout = window.setTimeout(
		stopGameTone,
		Math.ceil((safeDuration + 0.05) * 1000),
		toneID
	);
	gameToneAudio.set(toneID, { cleanup, gain, oscillator });
	void context.resume().catch(() => reportGameAudioPlaybackBlocked());
	oscillator.start(startedAt);
	oscillator.stop(stoppedAt);
	return toneID;
}

interface StartGameLoopOptions {
	continuous?: boolean;
}

function requestContinuousGameLoop() {
	gameLoopRequested = true;
	if (!gameTickCallback || gameLoopContinuous) return;

	gameLoopContinuous = true;
	gameTickQueued = false;
	if (gameContinuousFrameRunner && gameAnimationFrame === null) {
		gameAnimationFrame = requestAnimationFrame(gameContinuousFrameRunner);
	}
}

function requestGameTick() {
	if (!gameTickCallback || gameLoopContinuous) return;

	if (gameTickInFlight || gameOnDemandTickFrame !== null) {
		gameTickQueued = true;
		return;
	}

	const loopID = activeGameLoopID;
	gameOnDemandTickFrame = requestAnimationFrame(() => {
		gameOnDemandTickFrame = null;
		void runGameTick(loopID);
	});
}

async function runGameTick(loopID: number) {
	const tick = gameTickCallback;
	if (loopID !== activeGameLoopID || !tick || gameTickInFlight) return;

	gameTickInFlight = true;
	try {
		await tick();
	} catch (error) {
		if (loopID !== activeGameLoopID) return;
		appendOutput(
			"stderr",
			error instanceof Error ? error.message : "Game loop failed."
		);
		stopGameLoop();
		runMessage.value = "Run failed";
		emit("runtimeMessage", {
			type: "error",
			message: formatPythonRuntimeError(error).slice(0, 16_000)
		});
	} finally {
		if (loopID === activeGameLoopID) {
			gameTickInFlight = false;
			if (!gameLoopContinuous && gameTickQueued) {
				gameTickQueued = false;
				requestGameTick();
			}
		}
	}
}

function startGameLoop(
	tick: () => Promise<void>,
	options: StartGameLoopOptions = {}
) {
	stopGameLoop();
	const loopID = ++activeGameLoopID;
	gameTickCallback = tick;
	gameLoopContinuous = options.continuous ?? true;
	isGameLoopActive.value = true;

	const runFrame = () => {
		if (loopID !== activeGameLoopID || !gameLoopContinuous) {
			gameAnimationFrame = null;
			return;
		}

		gameAnimationFrame = requestAnimationFrame(runFrame);
		void runGameTick(loopID);
	};
	gameContinuousFrameRunner = runFrame;

	if (gameLoopContinuous) {
		void runGameTick(loopID);
		gameAnimationFrame = requestAnimationFrame(runFrame);
		return;
	}

	requestGameTick();
}

function drawGameActor(
	image: string,
	x: number,
	y: number,
	width: number,
	height: number,
	angle: number,
	anchorX = width / 2,
	anchorY = height / 2
) {
	const context = setGameCanvasTransform();
	if (!context) return;
	const asset = resolveGameAsset("images", image, imageAssetExtensions);
	const assetImage = asset ? getGameImageEntry(asset) : null;

	context.save();
	context.translate(x, y);
	context.rotate((-angle * Math.PI) / 180);
	const left = -anchorX;
	const top = -anchorY;
	if (
		assetImage?.loaded &&
		!assetImage.failed &&
		assetImage.element.naturalWidth > 0
	) {
		context.drawImage(assetImage.element, left, top, width, height);
		context.restore();
		return;
	}

	context.fillStyle = "#5eead4";
	context.strokeStyle = "#134e4a";
	context.lineWidth = 3;
	context.beginPath();
	context.roundRect(left, top, width, height, 12);
	context.fill();
	context.stroke();
	context.fillStyle = "#0f172a";
	context.font = "bold 14px Avenir Next, Segoe UI, sans-serif";
	context.textAlign = "center";
	context.textBaseline = "middle";
	context.fillText(image, 0, 0, Math.max(16, width - 10));
	context.restore();
}

function drawGameImage(
	image: string,
	x: number,
	y: number,
	width: number,
	height: number,
	angle: number
) {
	const context = setGameCanvasTransform();
	if (!context) return;
	const asset = resolveGameAsset("images", image, imageAssetExtensions);
	const assetImage = asset ? getGameImageEntry(asset) : null;

	context.save();
	context.translate(x + width / 2, y + height / 2);
	context.rotate((-angle * Math.PI) / 180);
	if (
		assetImage?.loaded &&
		!assetImage.failed &&
		assetImage.element.naturalWidth > 0
	) {
		context.drawImage(
			assetImage.element,
			-width / 2,
			-height / 2,
			width,
			height
		);
		context.restore();
		return;
	}

	context.fillStyle = "#5eead4";
	context.strokeStyle = "#134e4a";
	context.lineWidth = 3;
	context.beginPath();
	context.roundRect(-width / 2, -height / 2, width, height, 12);
	context.fill();
	context.stroke();
	context.fillStyle = "#0f172a";
	context.font = "bold 14px Avenir Next, Segoe UI, sans-serif";
	context.textAlign = "center";
	context.textBaseline = "middle";
	context.fillText(image, 0, 0, Math.max(16, width - 10));
	context.restore();
}

function drawGameText(
	text: string,
	x: number,
	y: number,
	color: string,
	fontSize: number,
	anchorX = 0,
	anchorY = 0,
	align = anchorX,
	lineHeight = 1,
	shadowX = 0,
	shadowY = 0,
	shadowColor = "black"
) {
	const context = setGameCanvasTransform();
	if (!context) return;

	drawPythonIdeGameText(
		context,
		text,
		x,
		y,
		color,
		fontSize,
		anchorX,
		anchorY,
		align,
		lineHeight,
		shadowX,
		shadowY,
		shadowColor
	);
}

function drawGameRect(
	x: number,
	y: number,
	width: number,
	height: number,
	color: string,
	filled: boolean,
	lineWidth = 1
) {
	const context = setGameCanvasTransform();
	if (!context) return;

	if (filled) {
		context.fillStyle = color;
		context.fillRect(x, y, width, height);
		return;
	}

	context.strokeStyle = color;
	context.lineWidth = Math.max(1, lineWidth);
	context.strokeRect(x, y, width, height);
}

function drawGameLine(
	x1: number,
	y1: number,
	x2: number,
	y2: number,
	color: string,
	lineWidth = 1
) {
	const context = setGameCanvasTransform();
	if (!context) return;

	context.strokeStyle = color;
	context.lineWidth = Math.max(1, lineWidth);
	context.lineCap = "round";
	context.beginPath();
	context.moveTo(x1, y1);
	context.lineTo(x2, y2);
	context.stroke();
}

function drawGameCircle(
	x: number,
	y: number,
	radius: number,
	color: string,
	filled: boolean,
	lineWidth = 1
) {
	const context = setGameCanvasTransform();
	if (!context) return;

	context.beginPath();
	context.arc(x, y, Math.max(0, radius), 0, Math.PI * 2);
	if (filled) {
		context.fillStyle = color;
		context.fill();
		return;
	}

	context.strokeStyle = color;
	context.lineWidth = Math.max(1, lineWidth);
	context.stroke();
}

function normalizeKey(key: string | null | undefined) {
	if (!key) return "";
	const lowercaseKey = key.toLowerCase();
	const directAlias = keyboardKeyAliasMap[lowercaseKey];
	if (directAlias) return directAlias;

	const normalized = lowercaseKey.replace(keyboardKeyWhitespaceRegex, "");
	return keyboardKeyAliasMap[normalized] ?? normalized;
}

function pythonGameKeyFromEvent(event: KeyboardEvent) {
	const codeMatch =
		event.code.match(browserKeyboardLetterCodeRegex) ??
		event.code.match(browserKeyboardDigitCodeRegex);
	if (codeMatch?.[1]) return codeMatch[1].toLowerCase();

	const numpadDigitMatch = event.code.match(
		browserKeyboardNumpadDigitCodeRegex
	);
	if (numpadDigitMatch?.[1]) return `kp${numpadDigitMatch[1]}`;

	const functionKeyMatch = event.code.match(browserKeyboardFunctionCodeRegex);
	if (functionKeyMatch?.[1]) return `f${functionKeyMatch[1]}`;

	return browserKeyboardCodeMap[event.code] ?? normalizeKey(event.key);
}

function gameKeyModifierMask(event: KeyboardEvent) {
	let mod = 0;
	if (event.shiftKey)
		mod |= event.location === 1 ? 1 : event.location === 2 ? 2 : 3;
	if (event.ctrlKey)
		mod |= event.location === 1 ? 4 : event.location === 2 ? 8 : 12;
	if (event.altKey)
		mod |= event.location === 1 ? 16 : event.location === 2 ? 32 : 48;
	if (event.metaKey)
		mod |= event.location === 1 ? 64 : event.location === 2 ? 128 : 192;
	if (event.getModifierState?.("NumLock")) mod |= 256;
	if (event.getModifierState?.("CapsLock")) mod |= 512;
	return mod;
}

function gameKeyUnicode(event: KeyboardEvent) {
	return event.key.length === 1 ? event.key : "";
}

const turtleBridge: TurtleBridge = {
	activate(id: string) {
		activateTurtleState(id);
	},
	reset: resetTurtleCanvas,
	clear: resetTurtleCanvas,
	resetTurtle: resetActiveTurtle,
	clearTurtle: clearActiveTurtleDrawing,
	bgcolor(color: string) {
		for (const state of turtleStates.values()) state.background = color;
		renderTurtleScene();
	},
	bgpic: setTurtleBackgroundImage,
	setScreenSize: setTurtleScreenSize,
	setDelay(delayMs: number) {
		turtleScreenDelayMs = Number.isFinite(delayMs)
			? Math.max(0, delayMs)
			: 10;
	},
	setWorldCoordinates: setTurtleWorldCoordinates,
	resetWorldCoordinates: resetTurtleWorldCoordinates,
	beginFill: beginTurtleFill,
	endFill: endTurtleFill,
	forward: drawForward,
	right(degrees: number) {
		const fromPose = currentTurtlePose();
		turtleState.heading -= degrees;
		const toPose = currentTurtlePose();
		if (turtlePoseChanged(fromPose, toPose)) {
			queueTurtleStep({
				durationMs: turtleMovementDuration(fromPose, toPose),
				fromPose,
				toPose
			});
		}
	},
	left(degrees: number) {
		const fromPose = currentTurtlePose();
		turtleState.heading += degrees;
		const toPose = currentTurtlePose();
		if (turtlePoseChanged(fromPose, toPose)) {
			queueTurtleStep({
				durationMs: turtleMovementDuration(fromPose, toPose),
				fromPose,
				toPose
			});
		}
	},
	setheading(degrees: number) {
		const fromPose = currentTurtlePose();
		turtleState.heading = degrees;
		const toPose = currentTurtlePose();
		if (turtlePoseChanged(fromPose, toPose)) {
			queueTurtleStep({
				durationMs: turtleMovementDuration(fromPose, toPose),
				fromPose,
				toPose
			});
		}
	},
	heading: () => turtleState.heading,
	setState(
		x: number,
		y: number,
		heading: number,
		penDown: boolean,
		penColor: string,
		fillColor: string,
		lineWidth: number
	) {
		setTurtleState(x, y, heading, penDown, penColor, fillColor, lineWidth);
	},
	xcor: () => turtleState.x,
	ycor: () => turtleState.y,
	goto(x: number, y: number) {
		const fromPose = currentTurtlePose();
		turtleState.x = x;
		turtleState.y = y;
		const toPose = currentTurtlePose();
		trackTurtleFillPoint(x, y);
		queueTurtleStep({
			command: turtleState.penDown
				? {
						color: turtleState.penColor,
						from: { x: fromPose.x, y: fromPose.y },
						kind: "line",
						to: { x: toPose.x, y: toPose.y },
						width: turtleState.lineWidth
					}
				: undefined,
			durationMs: turtleMovementDuration(fromPose, toPose),
			fromPose,
			toPose
		});
	},
	teleport: teleportTurtle,
	home() {
		const fromPose = currentTurtlePose();
		turtleState.x = 0;
		turtleState.y = 0;
		turtleState.heading = 0;
		const toPose = currentTurtlePose();
		trackTurtleFillPoint(0, 0);
		queueTurtleStep({
			command: turtleState.penDown
				? {
						color: turtleState.penColor,
						from: { x: fromPose.x, y: fromPose.y },
						kind: "line",
						to: { x: toPose.x, y: toPose.y },
						width: turtleState.lineWidth
					}
				: undefined,
			durationMs: turtleMovementDuration(fromPose, toPose),
			fromPose,
			toPose
		});
	},
	penup() {
		turtleState.penDown = false;
	},
	pendown() {
		turtleState.penDown = true;
	},
	isdown: () => turtleState.penDown,
	pensize(width: number) {
		turtleState.lineWidth = Math.max(0.1, width);
	},
	pencolor(color: string) {
		turtleState.penColor = color;
	},
	fillcolor(color: string) {
		turtleState.fillColor = color;
	},
	color(primary: string, secondary?: string) {
		turtleState.penColor = primary;
		turtleState.fillColor = secondary ?? primary;
	},
	circle: drawCircle,
	dot: drawDot,
	stamp: stampTurtle,
	clearStamp: clearTurtleStamp,
	undo: undoTurtleDrawing,
	write: drawText,
	registerKey(
		key: string,
		callback: (() => void) | null,
		eventType: "press" | "release" = "release"
	) {
		const handlers =
			eventType === "press"
				? turtleKeyPressHandlers
				: turtleKeyReleaseHandlers;
		if (!callback) {
			handlers.delete(normalizeKey(key));
			refreshActiveTurtleEventHandlerCount();
			return;
		}
		handlers.set(normalizeKey(key), callback);
		refreshActiveTurtleEventHandlerCount();
	},
	registerClick(
		button: string,
		callback: ((x: number, y: number) => void) | null
	) {
		if (!callback) {
			turtleClickHandlers.delete(button);
			refreshActiveTurtleEventHandlerCount();
			return;
		}
		turtleClickHandlers.set(button, callback);
		refreshActiveTurtleEventHandlerCount();
	},
	registerRelease(
		button: string,
		callback: ((x: number, y: number) => void) | null
	) {
		if (!callback) {
			turtleReleaseHandlers.delete(button);
			refreshActiveTurtleEventHandlerCount();
			return;
		}
		turtleReleaseHandlers.set(button, callback);
		refreshActiveTurtleEventHandlerCount();
	},
	registerTurtleClick(
		turtleID: string,
		button: string,
		callback: ((x: number, y: number) => void) | null
	) {
		const key = `${turtleID}:${button}`;
		if (callback) turtleObjectClickHandlers.set(key, callback);
		else turtleObjectClickHandlers.delete(key);
		refreshActiveTurtleEventHandlerCount();
	},
	registerTurtleRelease(
		turtleID: string,
		button: string,
		callback: ((x: number, y: number) => void) | null
	) {
		const key = `${turtleID}:${button}`;
		if (callback) turtleObjectReleaseHandlers.set(key, callback);
		else turtleObjectReleaseHandlers.delete(key);
		refreshActiveTurtleEventHandlerCount();
	},
	registerTurtleDrag(
		turtleID: string,
		button: string,
		callback: ((x: number, y: number) => void) | null
	) {
		const key = `${turtleID}:${button}`;
		if (callback) {
			turtleObjectDragHandlers.set(key, callback);
		} else {
			turtleObjectDragHandlers.delete(key);
			if (activeTurtleDragButton === key) activeTurtleDragButton = null;
		}
		refreshActiveTurtleEventHandlerCount();
	},
	registerDrag(
		button: string,
		callback: ((x: number, y: number) => void) | null
	) {
		if (!callback) {
			turtleDragHandlers.delete(button);
			if (activeTurtleDragButton === button)
				activeTurtleDragButton = null;
			refreshActiveTurtleEventHandlerCount();
			return;
		}
		turtleDragHandlers.set(button, callback);
		refreshActiveTurtleEventHandlerCount();
	},
	scheduleTimer(
		delayMs: number,
		callback: (() => void) | null,
		ownedCallback?: (() => void) | null
	) {
		if (!callback) {
			releaseTurtleTimerCallback(ownedCallback, () => {
				console.warn("Could not release a Turtle timer callback.");
			});
			return;
		}

		const timerGeneration = turtleTimerGeneration;
		turtleTimerRegistry.schedule(
			delayMs,
			async () => {
				activeTurtleTimerCallbackCount.value += 1;
				try {
					await runTurtleTimerCallback(callback, timerGeneration);
				} finally {
					activeTurtleTimerCallbackCount.value = Math.max(
						0,
						activeTurtleTimerCallbackCount.value - 1
					);
				}
			},
			ownedCallback
		);
	},
	listen() {
		canvasRef.value?.focus({ preventScroll: true });
	},
	registerShape: registerTurtleShape,
	setShape(shape: string) {
		const fromPose = currentTurtlePose();
		turtleState.shape = normalizeTurtleShape(shape);
		const toPose = currentTurtlePose();
		if (turtlePoseChanged(fromPose, toPose)) {
			queueTurtleStep({
				durationMs: turtleInstantStepMaxDurationMs,
				fromPose,
				toPose
			});
		}
	},
	setShapeTransform: setTurtleShapeTransform,
	setSpeed(speed: number) {
		turtleState.speed = Number.isFinite(speed)
			? Math.max(0, Math.min(10, speed))
			: 3;
	},
	setTracer(value: number) {
		const enabled = value !== 0;
		if (enabled === turtleTracerEnabled) return;
		if (!enabled) {
			// Finish commands issued before tracer(0), then freeze that scene.
			flushTurtleAnimation();
			captureTurtleManualFrame();
			turtleTracerEnabled = false;
		} else {
			turtleTracerEnabled = true;
			turtleManualFrame = null;
			flushTurtleAnimation();
		}
	},
	setVisible(visible: boolean) {
		const fromPose = currentTurtlePose();
		turtleState.visible = visible;
		const toPose = currentTurtlePose();
		if (turtlePoseChanged(fromPose, toPose)) {
			queueTurtleStep({
				durationMs: turtleInstantStepMaxDurationMs,
				fromPose,
				toPose
			});
		}
	},
	update: flushTurtleAnimation,
	exportPostScript: exportTurtlePostScript
};

function invalidateTurtleBridgeRuns() {
	activeTurtleBridgeRunID += 1;
}

function createGuardedTurtleBridgeRun(): TurtleBridge {
	const runID = ++activeTurtleBridgeRunID;
	const isActiveRun = () => runID === activeTurtleBridgeRunID;

	return {
		activate(id: string) {
			if (isActiveRun()) turtleBridge.activate(id);
		},
		reset() {
			if (isActiveRun()) turtleBridge.reset();
		},
		clear() {
			if (isActiveRun()) turtleBridge.clear();
		},
		resetTurtle() {
			if (isActiveRun()) turtleBridge.resetTurtle();
		},
		clearTurtle() {
			if (isActiveRun()) turtleBridge.clearTurtle();
		},
		bgcolor(color: string) {
			if (isActiveRun()) turtleBridge.bgcolor(color);
		},
		bgpic(name: string) {
			if (isActiveRun()) turtleBridge.bgpic(name);
		},
		setScreenSize(width: number, height: number) {
			if (isActiveRun()) turtleBridge.setScreenSize(width, height);
		},
		setDelay(delayMs: number) {
			if (isActiveRun()) turtleBridge.setDelay(delayMs);
		},
		setWorldCoordinates(
			left: number,
			bottom: number,
			right: number,
			top: number
		) {
			if (isActiveRun())
				turtleBridge.setWorldCoordinates(left, bottom, right, top);
		},
		resetWorldCoordinates() {
			if (isActiveRun()) turtleBridge.resetWorldCoordinates();
		},
		beginFill() {
			if (isActiveRun()) turtleBridge.beginFill();
		},
		endFill() {
			if (isActiveRun()) turtleBridge.endFill();
		},
		forward(distance: number) {
			if (isActiveRun()) turtleBridge.forward(distance);
		},
		right(degrees: number) {
			if (isActiveRun()) turtleBridge.right(degrees);
		},
		left(degrees: number) {
			if (isActiveRun()) turtleBridge.left(degrees);
		},
		setheading(degrees: number) {
			if (isActiveRun()) turtleBridge.setheading(degrees);
		},
		heading() {
			return isActiveRun() ? turtleBridge.heading() : 0;
		},
		setState(...args) {
			if (isActiveRun()) turtleBridge.setState(...args);
		},
		xcor() {
			return isActiveRun() ? turtleBridge.xcor() : 0;
		},
		ycor() {
			return isActiveRun() ? turtleBridge.ycor() : 0;
		},
		goto(x: number, y: number) {
			if (isActiveRun()) turtleBridge.goto(x, y);
		},
		teleport(x: number, y: number, fillGap?: boolean) {
			if (isActiveRun()) turtleBridge.teleport(x, y, fillGap);
		},
		home() {
			if (isActiveRun()) turtleBridge.home();
		},
		penup() {
			if (isActiveRun()) turtleBridge.penup();
		},
		pendown() {
			if (isActiveRun()) turtleBridge.pendown();
		},
		isdown() {
			return isActiveRun() && turtleBridge.isdown();
		},
		pensize(width: number) {
			if (isActiveRun()) turtleBridge.pensize(width);
		},
		pencolor(color: string) {
			if (isActiveRun()) turtleBridge.pencolor(color);
		},
		fillcolor(color: string) {
			if (isActiveRun()) turtleBridge.fillcolor(color);
		},
		color(primary: string, secondary?: string) {
			if (isActiveRun()) turtleBridge.color(primary, secondary);
		},
		circle(radius: number) {
			if (isActiveRun()) turtleBridge.circle(radius);
		},
		dot(size: number, color?: string) {
			if (isActiveRun()) turtleBridge.dot(size, color);
		},
		stamp() {
			return isActiveRun() ? turtleBridge.stamp() : 0;
		},
		clearStamp(stampID: number) {
			if (isActiveRun()) turtleBridge.clearStamp(stampID);
		},
		undo(count?: number) {
			if (isActiveRun()) turtleBridge.undo(count);
		},
		write(
			text: string,
			align?: string,
			fontName?: string,
			fontSize?: number,
			fontStyle?: string
		) {
			return isActiveRun()
				? turtleBridge.write(text, align, fontName, fontSize, fontStyle)
				: 0;
		},
		registerKey(
			key: string,
			callback: (() => void) | null,
			eventType?: "press" | "release"
		) {
			if (isActiveRun())
				turtleBridge.registerKey(key, callback, eventType);
		},
		registerClick(
			button: string,
			callback: ((x: number, y: number) => void) | null
		) {
			if (isActiveRun()) turtleBridge.registerClick(button, callback);
		},
		registerRelease(
			button: string,
			callback: ((x: number, y: number) => void) | null
		) {
			if (isActiveRun()) turtleBridge.registerRelease(button, callback);
		},
		registerTurtleClick(turtleID, button, callback) {
			if (isActiveRun())
				turtleBridge.registerTurtleClick(turtleID, button, callback);
		},
		registerTurtleRelease(turtleID, button, callback) {
			if (isActiveRun())
				turtleBridge.registerTurtleRelease(turtleID, button, callback);
		},
		registerTurtleDrag(turtleID, button, callback) {
			if (isActiveRun())
				turtleBridge.registerTurtleDrag(turtleID, button, callback);
		},
		registerDrag(
			button: string,
			callback: ((x: number, y: number) => void) | null
		) {
			if (isActiveRun()) turtleBridge.registerDrag(button, callback);
		},
		scheduleTimer(
			delayMs: number,
			callback: (() => void) | null,
			ownedCallback?: (() => void) | null
		) {
			if (!isActiveRun() || !callback) {
				releaseTurtleTimerCallback(ownedCallback, () => {
					console.warn("Could not release a Turtle timer callback.");
				});
				return;
			}

			turtleBridge.scheduleTimer(
				delayMs,
				() => {
					if (isActiveRun()) callback();
				},
				ownedCallback
			);
		},
		listen() {
			if (isActiveRun()) turtleBridge.listen();
		},
		registerShape(name: string, definitionJson: string) {
			if (isActiveRun()) turtleBridge.registerShape(name, definitionJson);
		},
		setShape(shape: string) {
			if (isActiveRun()) turtleBridge.setShape(shape);
		},
		setShapeTransform(...args) {
			if (isActiveRun()) turtleBridge.setShapeTransform(...args);
		},
		setSpeed(speed: number) {
			if (isActiveRun()) turtleBridge.setSpeed(speed);
		},
		setTracer(value: number) {
			if (isActiveRun()) turtleBridge.setTracer(value);
		},
		setVisible(visible: boolean) {
			if (isActiveRun()) turtleBridge.setVisible(visible);
		},
		update() {
			if (isActiveRun()) turtleBridge.update();
		},
		exportPostScript() {
			return isActiveRun() ? turtleBridge.exportPostScript() : "";
		}
	};
}

const gameBridge: GameBridge = {
	makeSurfaceOpaque(canvas) {
		const context = canvas.getContext("2d");
		if (!context || !canvas.width || !canvas.height) return;
		const image = context.getImageData(0, 0, canvas.width, canvas.height);
		for (let index = 3; index < image.data.length; index += 4) {
			image.data[index] = 255;
		}
		context.putImageData(image, 0, 0);
	},
	applySurfaceColorKey(canvas, red, green, blue) {
		const context = canvas.getContext("2d");
		if (!context || !canvas.width || !canvas.height) return;
		const image = context.getImageData(0, 0, canvas.width, canvas.height);
		const pixels = image.data;
		for (let index = 0; index < pixels.length; index += 4) {
			if (
				pixels[index] === red &&
				pixels[index + 1] === green &&
				pixels[index + 2] === blue
			) {
				pixels[index + 3] = 0;
			}
		}
		context.putImageData(image, 0, 0);
	},
	blitSurface(canvas, x, y, alpha) {
		const context = setGameCanvasTransform();
		if (!context || !canvas.width || !canvas.height) return;
		context.save();
		try {
			context.globalAlpha = Math.max(0, Math.min(1, alpha));
			context.drawImage(canvas, x, y);
		} finally {
			context.restore();
		}
	},
	reset: resetGameCanvas,
	clear: () => clearGameCanvas(),
	fill(color: string, gcolor?: string) {
		gameState.background = color;
		gameState.backgroundGradient = gcolor ?? null;
		clearGameCanvas(color, gameState.backgroundGradient);
	},
	drawActor: drawGameActor,
	drawImage: drawGameImage,
	drawText: drawGameText,
	drawRect: drawGameRect,
	drawLine: drawGameLine,
	drawCircle: drawGameCircle,
	imageSizeJson: gameImageSizeJson,
	prepareImages: prepareRequestedGameImages,
	isKeyDown(key: string) {
		return gameKeysDown.has(normalizeKey(key));
	},
	popEventsJson() {
		const events = JSON.stringify(gameEvents.splice(0));
		return events === "[]" ? "" : events;
	},
	requestLoop() {
		requestContinuousGameLoop();
	},
	consumeLoopRequest() {
		const requested = gameLoopRequested;
		gameLoopRequested = false;
		return requested;
	},
	startLoop: startGameLoop,
	stopLoop: stopGameLoop,
	playSound: playGameSound,
	stopSound: stopGameSound,
	setSoundVolume: setGameSoundVolume,
	getSoundVolume: getGameSoundVolume,
	playMusic: playGameMusic,
	pauseMusic: pauseGameMusic,
	unpauseMusic: unpauseGameMusic,
	setMusicVolume: setGameMusicVolume,
	stopMusic: stopGameMusic,
	playTone: playGameTone,
	isToneActive: toneID => gameToneAudio.has(toneID),
	stopTone: stopGameTone,
	log(text: string) {
		appendOutput("system", text);
	}
};

function invalidateGameBridgeRuns() {
	activeGameBridgeRunID += 1;
}

function createGuardedGameBridgeRun(): GameBridge {
	const runID = ++activeGameBridgeRunID;
	const isActiveRun = () => runID === activeGameBridgeRunID;

	return {
		makeSurfaceOpaque(...args) {
			if (isActiveRun()) gameBridge.makeSurfaceOpaque(...args);
		},
		applySurfaceColorKey(...args) {
			if (isActiveRun()) gameBridge.applySurfaceColorKey(...args);
		},
		blitSurface(...args) {
			if (isActiveRun()) gameBridge.blitSurface(...args);
		},
		reset(width?: number, height?: number) {
			if (!isActiveRun()) return;
			gameBridge.reset(width, height);
		},
		clear() {
			if (isActiveRun()) gameBridge.clear();
		},
		fill(color: string, gcolor?: string) {
			if (isActiveRun()) gameBridge.fill(color, gcolor);
		},
		drawActor(...args) {
			if (isActiveRun()) gameBridge.drawActor(...args);
		},
		drawImage(...args) {
			if (isActiveRun()) gameBridge.drawImage(...args);
		},
		drawText(...args) {
			if (isActiveRun()) gameBridge.drawText(...args);
		},
		drawRect(...args) {
			if (isActiveRun()) gameBridge.drawRect(...args);
		},
		drawLine(...args) {
			if (isActiveRun()) gameBridge.drawLine(...args);
		},
		drawCircle(...args) {
			if (isActiveRun()) gameBridge.drawCircle(...args);
		},
		imageSizeJson(name: string) {
			return isActiveRun()
				? gameBridge.imageSizeJson(name)
				: JSON.stringify({ height: 64, width: 64 });
		},
		async prepareImages() {
			if (isActiveRun()) await gameBridge.prepareImages?.();
		},
		isKeyDown(key: string) {
			return isActiveRun() && gameBridge.isKeyDown(key);
		},
		popEventsJson() {
			return isActiveRun() ? gameBridge.popEventsJson() : "";
		},
		requestLoop() {
			if (isActiveRun()) gameBridge.requestLoop();
		},
		consumeLoopRequest() {
			return isActiveRun() && gameBridge.consumeLoopRequest();
		},
		startLoop(tick: () => Promise<void>, options?: StartGameLoopOptions) {
			if (!isActiveRun()) return;
			gameBridge.startLoop(async () => {
				if (!isActiveRun()) return;
				await tick();
			}, options);
		},
		stopLoop() {
			if (isActiveRun()) gameBridge.stopLoop();
		},
		playSound(name: string, loops?: number) {
			if (isActiveRun()) gameBridge.playSound(name, loops);
		},
		stopSound(name: string) {
			if (isActiveRun()) gameBridge.stopSound(name);
		},
		setSoundVolume(name: string, volume: number) {
			if (isActiveRun()) gameBridge.setSoundVolume(name, volume);
		},
		getSoundVolume(name: string) {
			return isActiveRun() ? gameBridge.getSoundVolume(name) : 1;
		},
		playMusic(name: string, loop?: boolean) {
			if (isActiveRun()) gameBridge.playMusic(name, loop);
		},
		pauseMusic() {
			if (isActiveRun()) gameBridge.pauseMusic();
		},
		unpauseMusic() {
			if (isActiveRun()) gameBridge.unpauseMusic();
		},
		setMusicVolume(volume: number) {
			if (isActiveRun()) gameBridge.setMusicVolume(volume);
		},
		stopMusic() {
			if (isActiveRun()) gameBridge.stopMusic();
		},
		playTone(frequency: number, duration: number) {
			return isActiveRun() ? gameBridge.playTone(frequency, duration) : 0;
		},
		isToneActive(toneID: number) {
			return isActiveRun() && gameBridge.isToneActive(toneID);
		},
		stopTone(toneID: number) {
			if (isActiveRun()) gameBridge.stopTone(toneID);
		},
		log(text: string) {
			if (isActiveRun()) gameBridge.log(text);
		}
	};
}

function resetActiveCanvas() {
	stopAllGameAudio();
	if (selectedProject.value?.mode === "pgzero") {
		resetGameCanvas(gameState.width, gameState.height);
		return;
	}

	resetTurtleCanvas();
}

function redrawActiveCanvas() {
	// Game frames are painted by the program. Preserve the existing bitmap
	// through layout changes until its next draw, rather than erasing it.
	if (selectedProject.value?.mode === "pgzero") return;
	renderTurtleScene();
}

let activePythonIdeRunID = 0;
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
async function runCurrentProject() {
	const project = selectedProject.value;
	if (!project) throw new Error("Missing Python project.");
	const runID = nextPythonIdeRunID();
	isRunning.value = true;
	resetActiveCanvas();
	try {
		if (project.mode === "pgzero") {
			runMessage.value = "Loading assets";
			diagnosticStage.value = "loading-assets";
			prepareGameAssetsForExplicitRun();
			await preparePythonIdeGameFont();
			if (shouldStopPythonIdeRun(runID, project._id)) return;
			await prepareProjectGameImages();
			if (shouldStopPythonIdeRun(runID, project._id)) return;
			await ensureGameCourseAssetsLoaded();
			if (shouldStopPythonIdeRun(runID, project._id)) return;
		}

		diagnosticStage.value = "loading-runtime";
		const { runPythonProject } = await loadPythonRuntimeModule();
		if (shouldStopPythonIdeRun(runID, project._id)) return;
		await runPythonProject({
			files: project.files,
			activeFileName: project.activeFileName,
			inputText: inputText.value,
			mode: project.mode,
			gameBridge:
				project.mode === "pgzero"
					? createGuardedGameBridgeRun()
					: gameBridge,
			turtleBridge:
				project.mode === "turtle"
					? createGuardedTurtleBridgeRun()
					: turtleBridge,
			onArtifact: appendArtifact,
			onProjectFilesUpdate: files =>
				emit("runtimeMessage", { type: "files", files }),
			onOutput: (kind, text) => {
				if (isPythonIdeRunCurrent(runID, project._id))
					appendOutput(kind, text);
			},
			onStage: stage => {
				if (isPythonIdeRunCurrent(runID, project._id))
					diagnosticStage.value = stage;
			},
			onPythonVersion: version => {
				if (isPythonIdeRunCurrent(runID, project._id))
					diagnosticPythonVersion.value = safeRuntimeVersion(version);
			},
			shouldStop: () => shouldStopPythonIdeRun(runID, project._id)
		});
		if (
			project.mode === "turtle" &&
			!shouldStopPythonIdeRun(runID, project._id)
		) {
			runMessage.value = "Drawing";
			diagnosticStage.value = "rendering";
			await waitForTurtleAnimation();
		}
		if (!shouldStopPythonIdeRun(runID, project._id)) {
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
		if (project.mode === "turtle") cancelTurtleAnimation();
		const formattedError = formatPythonRuntimeError(error);
		emit("runtimeMessage", {
			type: "error",
			message: formattedError.slice(0, 16_000)
		});
		runMessage.value = "Run failed";
	} finally {
		if (isPythonIdeRunCurrent(runID, project._id)) {
			isRunning.value = false;
			stopRequested.value = false;
		}
	}
}
function stopActiveRuntimeSurfaces() {
	invalidatePythonIdeRuns();
	isRunning.value = false;
	invalidateTurtleBridgeRuns();
	invalidateGameBridgeRuns();
	stopLoadedPythonRuntimeRun();
	clearTurtleTimers();
	cancelTurtleAnimation();
	stopGameLoop();
	stopAllGameAudio();
	turtleKeyPressHandlers.clear();
	turtleKeyReleaseHandlers.clear();
	gameKeysDown.clear();
	gameEvents.length = 0;
	activeGameMouseButtons.clear();
	lastGamePointerPoint = null;
	turtleClickHandlers.clear();
	turtleReleaseHandlers.clear();
	turtleDragHandlers.clear();
	turtleObjectClickHandlers.clear();
	turtleObjectReleaseHandlers.clear();
	turtleObjectDragHandlers.clear();
	refreshActiveTurtleEventHandlerCount();
	activeTurtleDragButton = null;
}
function visualOutputOwnsKeyboardEvent(event: KeyboardEvent) {
	const canvas = canvasRef.value;
	return Boolean(
		canvas && (event.target === canvas || document.activeElement === canvas)
	);
}
function isCanvasScrollKey(key: string) {
	return [
		"down",
		"end",
		"home",
		"left",
		"pagedown",
		"pageup",
		"right",
		"space",
		"up"
	].includes(key);
}

function reportTurtleFailure(error: unknown, fallback: string) {
	const message = error instanceof Error ? error.message : fallback;
	emit("runtimeMessage", {
		type: "callback-error",
		message: message.slice(-16000)
	});
}

function dispatchTurtleKeyHandlers(
	handlers: Map<string, () => void>,
	key: string,
	event: KeyboardEvent
) {
	const callbacks = new Set(
		[handlers.get(key), handlers.get("")].filter(
			(callback): callback is () => void => Boolean(callback)
		)
	);
	if (!callbacks.size) return false;

	event.preventDefault();
	for (const callback of callbacks) {
		try {
			callback();
		} catch (error) {
			reportTurtleFailure(error, "Turtle key handler failed.");
		}
	}
	return true;
}

function handleKeyDown(event: KeyboardEvent) {
	if (!visualOutputOwnsKeyboardEvent(event)) return;

	const normalizedTurtleKey = normalizeKey(event.key);
	if (
		selectedProject.value?.mode === "karel" &&
		isCanvasScrollKey(normalizedTurtleKey)
	) {
		event.preventDefault();
		return;
	}

	if (
		selectedProject.value?.mode === "turtle" &&
		isCanvasScrollKey(normalizedTurtleKey)
	) {
		event.preventDefault();
	}

	if (
		dispatchTurtleKeyHandlers(
			turtleKeyPressHandlers,
			normalizedTurtleKey,
			event
		)
	) {
		return;
	}

	if (selectedProject.value?.mode !== "pgzero") return;

	const normalizedKey = normalizeKey(pythonGameKeyFromEvent(event));
	const wasDown = gameKeysDown.has(normalizedKey);
	gameKeysDown.add(normalizedKey);
	if (!wasDown) {
		gameEvents.push({
			type: "keydown",
			key: normalizedKey,
			mod: gameKeyModifierMask(event),
			unicode: gameKeyUnicode(event)
		});
		requestGameTick();
	}

	if (isCanvasScrollKey(normalizedKey)) {
		event.preventDefault();
	}
}

function handleKeyUp(event: KeyboardEvent) {
	if (!visualOutputOwnsKeyboardEvent(event)) return;
	const normalizedTurtleKey = normalizeKey(event.key);
	if (
		dispatchTurtleKeyHandlers(
			turtleKeyReleaseHandlers,
			normalizedTurtleKey,
			event
		)
	) {
		return;
	}
	if (selectedProject.value?.mode !== "pgzero") return;

	const normalizedKey = normalizeKey(pythonGameKeyFromEvent(event));
	gameKeysDown.delete(normalizedKey);
	gameEvents.push({
		type: "keyup",
		key: normalizedKey,
		mod: gameKeyModifierMask(event)
	});
	requestGameTick();
}

function gamePointerPosition(event: MouseEvent) {
	const canvas = canvasRef.value;
	if (!canvas) return { x: 0, y: 0 };

	const rect = canvas.getBoundingClientRect();
	return pythonIdeGamePointerPosition(
		event.clientX,
		event.clientY,
		rect,
		gameState.width,
		gameState.height
	);
}

function gameMouseButton(event: MouseEvent): GameInputEvent["button"] {
	if (event.button === 1) return "middle";
	if (event.button === 2) return "right";
	return "left";
}

function gameMouseButtons(event: MouseEvent) {
	const buttons: NonNullable<GameInputEvent["buttons"]> = [];
	if (event.buttons & 1) buttons.push("left");
	if (event.buttons & 4) buttons.push("middle");
	if (event.buttons & 2) buttons.push("right");
	return buttons;
}

function turtleMouseButton(event: MouseEvent) {
	if (event.button === 1) return "2";
	if (event.button === 2) return "3";
	return "1";
}

function turtlePointerPosition(event: MouseEvent) {
	const canvas = canvasRef.value;
	if (!canvas) return { x: 0, y: 0 };

	const rect = canvas.getBoundingClientRect();
	if (turtleWorldCoordinates) {
		const [left, bottom, right, top] = turtleWorldCoordinates;
		return {
			x:
				left +
				((event.clientX - rect.left) / rect.width) * (right - left),
			y: top - ((event.clientY - rect.top) / rect.height) * (top - bottom)
		};
	}
	return {
		x: event.clientX - rect.left - rect.width / 2,
		y: rect.height / 2 - (event.clientY - rect.top)
	};
}

function turtleObjectAtPoint(point: { x: number; y: number }) {
	const entries = [...turtleStates.entries()].reverse();
	for (const [turtleID, state] of entries) {
		if (!state.visible) continue;
		const [t11, t12, t21, t22] = state.shapeTransform;
		const matrixScale = Math.max(
			Math.hypot(t11, t21),
			Math.hypot(t12, t22)
		);
		const hitRadius =
			Math.max(
				12,
				14 *
					Math.max(
						state.stretchLength,
						state.stretchWidth,
						matrixScale
					)
			) +
			Math.abs(state.shearFactor) * 6;
		if (Math.hypot(point.x - state.x, point.y - state.y) <= hitRadius)
			return turtleID;
	}
	return "";
}

function queueGamePointerEvent(
	event: MouseEvent,
	type: GameInputEvent["type"]
) {
	if (selectedProject.value?.mode !== "pgzero") return;

	const point = gamePointerPosition(event);
	const relX = lastGamePointerPoint ? point.x - lastGamePointerPoint.x : 0;
	const relY = lastGamePointerPoint ? point.y - lastGamePointerPoint.y : 0;
	lastGamePointerPoint = point;

	gameEvents.push({
		type,
		x: point.x,
		y: point.y,
		button: gameMouseButton(event),
		buttons: gameMouseButtons(event),
		relX,
		relY
	});
	requestGameTick();

	if (type === "mouseup") lastGamePointerPoint = null;
	if (type !== "mousemove" || event.buttons) event.preventDefault();
}

function dispatchCanvasWheelEvent(event: WheelEvent) {
	if (selectedProject.value?.mode !== "pgzero") return;

	const point = gamePointerPosition(event);
	gameEvents.push({
		type: "mousedown",
		x: point.x,
		y: point.y,
		button: event.deltaY < 0 ? "wheel_up" : "wheel_down"
	});
	requestGameTick();
	canvasRef.value?.focus();
	event.preventDefault();
}

function callTurtlePointerHandler(
	handler: (x: number, y: number) => void,
	event: MouseEvent,
	failureMessage: string
) {
	const point = turtlePointerPosition(event);
	try {
		handler(point.x, point.y);
	} catch (error) {
		reportTurtleFailure(error, failureMessage);
	}
}

function dispatchCanvasPointerEvent(
	event: MouseEvent,
	type: GameInputEvent["type"]
) {
	if (type === "mousedown") canvasRef.value?.focus();

	if (selectedProject.value?.mode === "pgzero") {
		if (type === "mousedown") activeGameMouseButtons.add(event.button);
		if (type === "mouseup") activeGameMouseButtons.delete(event.button);
		queueGamePointerEvent(event, type);
		return;
	}

	if (selectedProject.value?.mode !== "turtle") return;

	if (type === "mouseup") {
		const button = turtleMouseButton(event);
		const releaseHandler = turtleReleaseHandlers.get(button);
		const point = turtlePointerPosition(event);
		const turtleID = turtleObjectAtPoint(point);
		const objectReleaseHandler = turtleID
			? turtleObjectReleaseHandlers.get(`${turtleID}:${button}`)
			: null;
		if (releaseHandler) {
			callTurtlePointerHandler(
				releaseHandler,
				event,
				"Turtle release handler failed."
			);
			event.preventDefault();
		}
		if (objectReleaseHandler) {
			callTurtlePointerHandler(
				objectReleaseHandler,
				event,
				"Turtle release handler failed."
			);
			event.preventDefault();
		}
		activeTurtleDragButton = null;
		return;
	}

	if (type === "mousemove") {
		const dragHandler = activeTurtleDragButton
			? (turtleObjectDragHandlers.get(activeTurtleDragButton) ??
				turtleDragHandlers.get(activeTurtleDragButton))
			: null;
		if (!dragHandler) return;
		callTurtlePointerHandler(
			dragHandler,
			event,
			"Turtle drag handler failed."
		);
		event.preventDefault();
		return;
	}

	if (type !== "mousedown") return;

	const button = turtleMouseButton(event);
	const clickHandler = turtleClickHandlers.get(button);
	const point = turtlePointerPosition(event);
	const turtleID = turtleObjectAtPoint(point);
	const objectKey = turtleID ? `${turtleID}:${button}` : "";
	const objectClickHandler = objectKey
		? turtleObjectClickHandlers.get(objectKey)
		: null;
	const dragHandler = objectKey
		? turtleObjectDragHandlers.get(objectKey)
		: turtleDragHandlers.get(button);

	if (!clickHandler && !objectClickHandler && !dragHandler) return;
	activeTurtleDragButton = dragHandler ? objectKey || button : null;

	if (clickHandler) {
		callTurtlePointerHandler(
			clickHandler,
			event,
			"Turtle click handler failed."
		);
	}
	if (objectClickHandler) {
		callTurtlePointerHandler(
			objectClickHandler,
			event,
			"Turtle click handler failed."
		);
	}

	event.preventDefault();
}

function handleWindowMouseUp(event: MouseEvent) {
	if (
		selectedProject.value?.mode === "pgzero" &&
		activeGameMouseButtons.has(event.button)
	) {
		dispatchCanvasPointerEvent(event, "mouseup");
	}
	activeTurtleDragButton = null;
}

function clearCanvasKeyboardState() {
	gameKeysDown.clear();
	activeTurtleDragButton = null;
}

// The canvas is created after projects load and can be replaced on mode changes.
// Observing only at mount misses it and leaves hidden/reshown output at 1x1.
watch(
	canvasRef,
	canvas => {
		resizeObserver?.disconnect();
		if (!canvas) return;
		resizeObserver ??= new ResizeObserver(() => redrawActiveCanvas());
		resizeObserver.observe(canvas);
	},
	{ flush: "post" }
);
onMounted(() => {
	window.addEventListener("keydown", handleKeyDown, true);
	window.addEventListener("keyup", handleKeyUp, true);
	window.addEventListener("mouseup", handleWindowMouseUp);
});
onBeforeUnmount(() => {
	window.removeEventListener("keydown", handleKeyDown, true);
	window.removeEventListener("keyup", handleKeyUp, true);
	window.removeEventListener("mouseup", handleWindowMouseUp);
	stopRequested.value = true;
	stopActiveRuntimeSurfaces();
	releaseLoadedPythonRuntimeCallbacks();
	resizeObserver?.disconnect();
});
watch(runControlIsStop, active => {
	emit("runtimeMessage", { type: "activity", active });
});
watch(
	diagnosticStage,
	stage => {
		emit("runtimeMessage", { type: "stage", stage });
	},
	{ flush: "sync" }
);
watch(
	diagnosticPythonVersion,
	version => {
		emit("runtimeMessage", { type: "version", version });
	},
	{ flush: "sync" }
);

async function runIsolated(request: unknown) {
	if (window.parent === window || window.origin !== "null") {
		throw new Error("Python execution requires an isolated frame.");
	}
	const run = sandboxRun(request);
	if (!run) throw new Error("Invalid Python runtime request.");
	projects.value = [
		{
			_id: "runtime",
			title: "Python runtime",
			mode: run.mode,
			files: run.files,
			activeFileName: run.activeFileName
		}
	];
	selectedProjectID.value = "runtime";
	inputText.value = run.inputText;

	await nextTick();
	if (usesDrawingCanvas.value)
		canvasRef.value?.focus({ preventScroll: true });
	await runCurrentProject();
	emit("runtimeMessage", { type: "done" });
}

function releaseIsolatedPointer(
	button: number,
	clientX: number,
	clientY: number
) {
	if (window.origin !== "null") return;
	handleWindowMouseUp(
		new MouseEvent("mouseup", { button, clientX, clientY, buttons: 0 })
	);
}
function focusCanvas() {
	canvasRef.value?.focus({ preventScroll: true });
}
defineExpose({ runIsolated, releaseIsolatedPointer, focusCanvas });
</script>

<template>
	<section
		class="isolated-runtime"
		:class="{ 'isolated-runtime--canvas': usesDrawingCanvas }"
		aria-label="Python runtime surface"
	>
		<canvas
			v-show="usesDrawingCanvas"
			ref="canvasRef"
			class="turtle-canvas"
			:class="{ 'turtle-canvas--game': usesGameCanvas }"
			:style="drawingCanvasStyle"
			tabindex="0"
			aria-label="Python drawing canvas"
			@blur="clearCanvasKeyboardState"
			@mousedown="dispatchCanvasPointerEvent($event, 'mousedown')"
			@mousemove="dispatchCanvasPointerEvent($event, 'mousemove')"
			@mouseup="dispatchCanvasPointerEvent($event, 'mouseup')"
			@wheel="dispatchCanvasWheelEvent"
		/>
		<figure
			v-for="artifact in runtimeArtifacts"
			:key="artifact.id"
			class="artifact-card"
		>
			<figcaption>{{ artifact.title }}</figcaption>
			<img
				v-if="artifact.dataUrl"
				:src="artifact.dataUrl"
				:alt="artifact.title"
			/>
			<audio
				v-else-if="artifact.audioUrl"
				controls
				:src="artifact.audioUrl"
			/>
			<iframe
				v-else-if="artifact.srcdoc"
				sandbox="allow-scripts"
				referrerpolicy="no-referrer"
				:srcdoc="artifact.srcdoc"
				:title="artifact.title"
			/>
			<pre v-else>{{ artifact.text }}</pre>
		</figure>
	</section>
</template>

<style scoped>
.isolated-runtime--canvas {
	box-sizing: border-box;
	container-type: size;
	display: grid;
	place-items: center;
	height: calc(100vh - 16px);
	padding: 1rem;
}

.isolated-runtime--canvas .turtle-canvas {
	width: min(100%, calc(100cqh * var(--python-turtle-aspect, 640 / 480)));
}

.isolated-runtime--canvas .turtle-canvas--game {
	width: min(100%, calc(100cqh * var(--python-game-aspect, 640 / 400)));
}

.turtle-canvas:focus {
	outline: 3px solid #007c86;
	outline-offset: -3px;
	box-shadow: inset 0 0 0 5px white;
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

.isolated-runtime .turtle-canvas--game {
	height: auto;
	aspect-ratio: var(--python-game-aspect, 640 / 400);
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
</style>
