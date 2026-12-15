import { getPythonIdeFileMimeType } from "@/modules/codeIdeFiles";

export const pythonIdeCourseAssetsManifestUrl = "/ide/assets/manifest.json";
export const pythonIdeLegacyCourseAssetsManifestUrl =
	"/python-ide/assets/manifest.json";

const ASSET_PATH_RE = /^(?:images|music|sounds)\/(?:[^/]+\/)*[^/]+\.[\dA-Z]+$/i;
const ASSET_PATH_EXTENSION_RE = /\.[\dA-Z]+$/i;
const ASSET_LOOKUP_SEPARATOR_RE = /[^\dA-Z]+/gi;
const IGNORED_ZIP_PATH_RE =
	/(?:^|\/)(?:__MACOSX|\.DS_Store|Thumbs\.db|desktop\.ini)(?:\/|$)/i;
interface AssetFetcherResponse {
	arrayBuffer: () => Promise<ArrayBuffer>;
	json?: () => Promise<unknown>;
	ok: boolean;
	status: number;
}

export interface LoadPythonIdeCourseAssetPackOptions {
	fetcher?: (url: string) => Promise<AssetFetcherResponse>;
	manifestUrl?: string;
	manifestUrls?: string[];
	url?: string;
	urls?: string[];
}

export interface PythonIdeCourseAsset {
	bytes?: Uint8Array;
	height?: number;
	mimeType: string;
	name: string;
	url?: string;
	width?: number;
}

export interface PythonIdeCourseAssetPack {
	aliases?: Map<string, string>;
	assets: Map<string, PythonIdeCourseAsset>;
	sourceUrl: string;
}

let courseAssetPackPromise: Promise<PythonIdeCourseAssetPack> | null = null;
const assetObjectUrls = new Map<PythonIdeCourseAsset, string>();

export function resetPythonIdeCourseAssetPackCache() {
	courseAssetPackPromise = null;
	for (const url of assetObjectUrls.values()) URL.revokeObjectURL(url);
	assetObjectUrls.clear();
}

export async function loadPythonIdeCourseAssetPack(
	options: LoadPythonIdeCourseAssetPackOptions = {}
) {
	if (courseAssetPackPromise) return courseAssetPackPromise;

	const manifestUrls = options.manifestUrl
		? [options.manifestUrl]
		: (options.manifestUrls ?? [
				pythonIdeCourseAssetsManifestUrl,
				pythonIdeLegacyCourseAssetsManifestUrl
			]);
	const zipSourceUrls = options.url ? [options.url] : (options.urls ?? []);
	const fetcher = options.fetcher ?? window.fetch.bind(window);
	courseAssetPackPromise = (async () => {
		const failures: string[] = [];

		for (const sourceUrl of manifestUrls) {
			try {
				const response = await fetcher(sourceUrl);
				if (!response.ok) {
					failures.push(`${sourceUrl} returned ${response.status}`);
					continue;
				}

				const pack = parsePythonIdeCourseAssetManifest(
					await readAssetManifestResponse(response),
					sourceUrl
				);
				if (!pack.assets.size) {
					failures.push(`${sourceUrl} contained no usable assets`);
					continue;
				}

				return pack;
			} catch (error) {
				failures.push(
					`${sourceUrl} failed: ${formatAssetLoadError(error)}`
				);
			}
		}

		for (const sourceUrl of zipSourceUrls) {
			try {
				const response = await fetcher(sourceUrl);
				if (!response.ok) {
					failures.push(`${sourceUrl} returned ${response.status}`);
					continue;
				}

				const pack = await parsePythonIdeCourseAssetZip(
					new Uint8Array(await response.arrayBuffer()),
					sourceUrl
				);
				if (!pack.assets.size) {
					failures.push(`${sourceUrl} contained no usable assets`);
					continue;
				}

				return pack;
			} catch (error) {
				failures.push(
					`${sourceUrl} failed: ${formatAssetLoadError(error)}`
				);
			}
		}

		throw new Error(
			`Unable to load PyGame Zero assets (${failures.join("; ") || "no asset sources configured"}).`
		);
	})().catch(error => {
		courseAssetPackPromise = null;
		throw error;
	});

	return courseAssetPackPromise;
}

export function parsePythonIdeCourseAssetManifest(
	manifest: unknown,
	sourceUrl = pythonIdeCourseAssetsManifestUrl
): PythonIdeCourseAssetPack {
	const aliases = new Map<string, string>();
	const assets = new Map<string, PythonIdeCourseAsset>();

	if (!isCourseAssetManifest(manifest)) return { aliases, assets, sourceUrl };

	for (const manifestAsset of manifest.assets) {
		const name = normalizeZipAssetName(manifestAsset.name);
		if (!name || !ASSET_PATH_RE.test(name)) continue;
		if (isIgnoredZipAssetName(name)) continue;

		const mimeType =
			manifestAsset.mimeType || getPythonIdeFileMimeType(name);
		const url = safePythonIdeCourseAssetManifestUrl(
			manifestAsset.url,
			name
		);
		if (!mimeType || !url) continue;

		const lookupPath = normalizePythonIdeAssetLookupPath(name);
		assets.set(lookupPath, {
			height: numberOrUndefined(manifestAsset.height),
			mimeType,
			name,
			url,
			width: numberOrUndefined(manifestAsset.width)
		});
		registerPythonIdeAssetAliases(aliases, lookupPath, name);
	}

	return { aliases, assets, sourceUrl };
}

export async function parsePythonIdeCourseAssetZip(
	zipBytes: Uint8Array,
	sourceUrl = "provided-code-ide-assets.zip"
): Promise<PythonIdeCourseAssetPack> {
	const { parsePythonIdeCourseAssetZipBytes } =
		await import("@/modules/pythonIdeCourseAssetZip");
	return parsePythonIdeCourseAssetZipBytes(zipBytes, sourceUrl);
}

export function normalizePythonIdeAssetLookupPath(path: string) {
	return path.trim().replaceAll("\\", "/").replace(/^\/+/, "").toLowerCase();
}

export function pythonIdeAssetLookupAliases(path: string) {
	const normalized = normalizePythonIdeAssetLookupPath(path);
	const match = normalized.match(
		/^(images|music|sounds)\/(.+?)(\.[\dA-Z]+)$/i
	);
	if (!match?.[1] || !match[2] || !match[3]) return [normalized];

	const folder = match[1].toLowerCase();
	const relativeStem = match[2];
	const extension = match[3].toLowerCase();
	const fileStem = relativeStem.split("/").at(-1) ?? relativeStem;
	const aliases = new Set([normalized]);

	for (const stem of [relativeStem, fileStem]) {
		const looseStem = normalizePythonIdeAssetAliasStem(stem);
		if (looseStem) aliases.add(`${folder}/${looseStem}${extension}`);
	}

	return [...aliases];
}

export function pythonIdeAssetCandidateNames(
	folder: "images" | "music" | "sounds",
	name: string,
	extensions: string[]
) {
	const normalized = name
		.trim()
		.replaceAll("\\", "/")
		.replace(/^\/+/, "")
		.replace(/^images\/|^music\/|^sounds\//i, "");
	if (!normalized) return [];
	const candidates = new Set<string>();

	if (ASSET_PATH_EXTENSION_RE.test(normalized)) {
		for (const alias of pythonIdeAssetLookupAliases(
			`${folder}/${normalized}`
		))
			candidates.add(alias);
		return [...candidates];
	}

	for (const extension of extensions) {
		for (const alias of pythonIdeAssetLookupAliases(
			`${folder}/${normalized}${extension}`
		)) {
			candidates.add(alias);
		}
	}

	return [...candidates];
}

export function findPythonIdeCourseAsset(
	pack: PythonIdeCourseAssetPack | null,
	candidateNames: Iterable<string>
) {
	if (!pack) return null;
	for (const candidateName of candidateNames) {
		const lookupPath = normalizePythonIdeAssetLookupPath(candidateName);
		const asset =
			pack.assets.get(lookupPath) ??
			pack.assets.get(pack.aliases?.get(lookupPath) ?? "");
		if (asset) return asset;
	}
	return null;
}

export function findPythonIdeProjectAssetFile<Asset extends { name: string }>(
	files: readonly Asset[],
	candidateNames: Iterable<string>
): Asset | null {
	const candidates = [...candidateNames].map(
		normalizePythonIdeAssetLookupPath
	);
	for (const candidate of candidates) {
		const exact = files.find(
			file => normalizePythonIdeAssetLookupPath(file.name) === candidate
		);
		if (exact) return exact;
	}

	const candidateSet = new Set(candidates);
	return (
		files.find(file =>
			pythonIdeAssetLookupAliases(file.name).some(alias =>
				candidateSet.has(alias)
			)
		) ?? null
	);
}

export function getPythonIdeCourseAssetObjectUrl(asset: PythonIdeCourseAsset) {
	if (asset.url) return asset.url;

	const existing = assetObjectUrls.get(asset);
	if (existing) return existing;
	if (!asset.bytes) return "";

	const url = URL.createObjectURL(
		new Blob([copyBytesToArrayBuffer(asset.bytes)], {
			type: asset.mimeType
		})
	);
	assetObjectUrls.set(asset, url);
	return url;
}

async function readAssetManifestResponse(response: AssetFetcherResponse) {
	if (response.json) return response.json();

	return JSON.parse(
		new TextDecoder().decode(new Uint8Array(await response.arrayBuffer()))
	);
}

function isCourseAssetManifest(value: unknown): value is {
	assets: Array<{
		height?: unknown;
		mimeType?: string;
		name: string;
		url: string;
		width?: unknown;
	}>;
} {
	return (
		typeof value === "object" &&
		value !== null &&
		Array.isArray((value as { assets?: unknown }).assets)
	);
}

function numberOrUndefined(value: unknown) {
	return typeof value === "number" && Number.isFinite(value)
		? value
		: undefined;
}

function copyBytesToArrayBuffer(bytes: Uint8Array): ArrayBuffer {
	const copy = new Uint8Array(bytes.byteLength);
	copy.set(bytes);
	return copy.buffer;
}

function formatAssetLoadError(error: unknown) {
	return error instanceof Error ? error.message : String(error);
}

function normalizePythonIdeAssetAliasStem(stem: string) {
	return stem
		.trim()
		.replaceAll("\\", "/")
		.toLowerCase()
		.replaceAll(ASSET_LOOKUP_SEPARATOR_RE, "_")
		.replace(/^_+|_+$/g, "")
		.replace(/_+/g, "_");
}

function registerPythonIdeAssetAliases(
	aliases: Map<string, string>,
	lookupPath: string,
	name: string
) {
	for (const alias of pythonIdeAssetLookupAliases(name)) {
		if (alias === lookupPath || aliases.has(alias)) continue;
		aliases.set(alias, lookupPath);
	}
}

function normalizeZipAssetName(path: string) {
	return path
		.trim()
		.replaceAll("\\", "/")
		.replace(/^\.\/+/, "");
}

function isIgnoredZipAssetName(path: string) {
	return (
		IGNORED_ZIP_PATH_RE.test(path) ||
		path.split("/").some(part => part.startsWith("."))
	);
}

function safePythonIdeCourseAssetManifestUrl(value: string, name: string) {
	const match = value.match(/^\/(?:ide|python-ide)\/assets\/(.+)$/i);
	if (!match?.[1]) return "";

	const rawSegments = match[1].split("/");
	const nameSegments = name.split("/");
	if (rawSegments.length !== nameSegments.length) return "";

	for (let index = 0; index < rawSegments.length; index += 1) {
		const rawSegment = rawSegments[index] ?? "";
		let decodedSegment = "";
		try {
			decodedSegment = decodeURIComponent(rawSegment);
		} catch {
			return "";
		}
		if (decodedSegment !== nameSegments[index]) return "";
	}

	return value;
}
