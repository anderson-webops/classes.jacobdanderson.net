<script lang="ts" setup>
import type {
	ManagedPythonIdeProject,
	ManagedPythonIdeProjectMetadata,
	PythonIdeFile,
	PythonIdeProject,
	PythonIdeProjectMetadata,
	PythonIdeProjectReview
} from "@/modules/pythonIde";
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import AccessibleDialog from "@/components/AccessibleDialog.vue";
import StaffConfirmation from "@/components/StaffConfirmation.vue";
import WorkspaceDisclosure from "@/components/WorkspaceDisclosure.vue";
import {
	createPythonIdeProjectReview,
	fetchManagedPythonIdeProject,
	fetchManagedPythonIdeProjects,
	isPythonIdeBinaryAssetFile,
	updatePythonIdeProjectReview
} from "@/modules/pythonIde";

const props = defineProps<{
	userId: string;
	userName: string;
	userEmail: string;
	embedded?: boolean;
}>();
const confirmation = ref<InstanceType<typeof StaffConfirmation>>();
const opened = ref(false);
const loaded = ref(false);
const loading = ref(false);
const saving = ref(false);
const error = ref("");
const success = ref("");
const records = ref<ManagedPythonIdeProjectMetadata[]>([]);
const selectedRecordDetail = ref<ManagedPythonIdeProject | null>(null);
const selectedProjectID = ref("");
const selectedFileName = ref("");
const edits = ref(new Map<string, string>());
const pane = ref<"original" | "copy">("copy");
const pendingProject = ref("");

const noteDraft = ref("");
const visibleDraft = ref(false);

const selectedRecord = computed(() =>
	selectedRecordDetail.value?.project._id === selectedProjectID.value
		? selectedRecordDetail.value
		: null
);
const selectedProject = computed(() => selectedRecord.value?.project ?? null);
const selectedReview = computed(() => selectedRecord.value?.review ?? null);
const selectedStudentFile = computed(() =>
	selectedProject.value?.files.find(
		file => file.name === selectedFileName.value
	)
);
const selectedReviewFile = computed(() =>
	selectedReview.value?.files.find(
		file => file.name === selectedFileName.value
	)
);
const projectCountLabel = computed(
	() =>
		`${records.value.length} project${records.value.length === 1 ? "" : "s"}`
);
const fileNames = computed(() => {
	const names = new Set<string>();
	for (const file of selectedProject.value?.files ?? []) names.add(file.name);
	for (const file of selectedReview.value?.files ?? []) names.add(file.name);
	return [...names];
});
const canEditSelectedFile = computed(() => {
	if (!selectedReview.value || !selectedFileName.value) return false;
	const file = selectedReviewFile.value ?? selectedStudentFile.value;
	return !!file && !isPythonIdeBinaryAssetFile(file);
});
const editFileContent = computed({
	get: () =>
		edits.value.get(selectedFileName.value) ??
		filePreview(selectedReviewFile.value ?? selectedStudentFile.value),
	set(content: string) {
		if (!canEditSelectedFile.value || saving.value) return;
		if (
			content ===
			filePreview(selectedReviewFile.value ?? selectedStudentFile.value)
		) {
			edits.value.delete(selectedFileName.value);
		} else {
			edits.value.set(selectedFileName.value, content);
		}
	}
});
const sourceIsNewer = computed(() => {
	const reviewSourceUpdated = selectedReview.value?.sourceUpdatedAt;
	const projectUpdated = selectedProject.value?.updatedAt;
	if (!reviewSourceUpdated || !projectUpdated) return false;
	return (
		new Date(projectUpdated).getTime() >
		new Date(reviewSourceUpdated).getTime()
	);
});

const hasUnsavedChanges = computed(
	() =>
		!!selectedReview.value &&
		(noteDraft.value !== (selectedReview.value.note ?? "") ||
			visibleDraft.value !== !!selectedReview.value.visibleToStudent ||
			edits.value.size > 0)
);
defineExpose({ hasUnsavedChanges, saving });
onMounted(() => {
	if (props.embedded) void loadProjectReviews();
});

function formatDate(value: string | undefined) {
	if (!value) return "";
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return value;

	return new Intl.DateTimeFormat("en-US", {
		month: "short",
		day: "numeric",
		year: "numeric",
		hour: "numeric",
		minute: "2-digit"
	}).format(date);
}

function projectLabel(project: PythonIdeProject | PythonIdeProjectMetadata) {
	return project.courseProjectTitle || project.title;
}

function filePreview(file: PythonIdeFile | undefined) {
	if (!file) return "";
	if (isPythonIdeBinaryAssetFile(file)) return `[Binary asset: ${file.name}]`;
	return file.content;
}

function replaceRecord(
	project: PythonIdeProject,
	review: PythonIdeProjectReview
) {
	const { files: _projectFiles, ...projectMetadata } = project;
	const { files: _reviewFiles, ...reviewMetadata } = review;
	records.value = records.value.map(record =>
		record.project._id === project._id
			? { project: projectMetadata, review: reviewMetadata }
			: record
	);
	selectedRecordDetail.value = { project, review };
}

function selectDefaultFile(record: ManagedPythonIdeProject | null) {
	const activeFileName =
		record?.review?.activeFileName ||
		record?.project.activeFileName ||
		record?.project.files[0]?.name ||
		"";
	selectedFileName.value = activeFileName;
}

function syncDrafts() {
	const review = selectedReview.value;
	noteDraft.value = review?.note ?? "";
	visibleDraft.value = !!review?.visibleToStudent;
	edits.value.clear();
	pane.value = "copy";
}

async function loadProjectReviews() {
	if (!props.userId) return;

	loading.value = true;
	error.value = "";

	try {
		records.value = await fetchManagedPythonIdeProjects(props.userId);
		if (
			!selectedProjectID.value ||
			!records.value.some(
				record => record.project._id === selectedProjectID.value
			)
		) {
			selectedProjectID.value = records.value[0]?.project._id ?? "";
		}
		await loadSelectedProject();
		loaded.value = true;
	} catch (err: any) {
		error.value =
			err.response?.data?.message ||
			err.message ||
			"Unable to load saved Code IDE projects.";
		records.value = [];
	} finally {
		loading.value = false;
	}
}

let selectedProjectLoadRun = 0;
let selectedProjectLoadingID = "";
let selectedProjectAbortController: AbortController | null = null;
async function loadSelectedProject() {
	const projectID = selectedProjectID.value;
	const loadRun = ++selectedProjectLoadRun;
	selectedProjectAbortController?.abort();
	selectedRecordDetail.value = null;
	if (!props.userId || !projectID) return;

	const abortController = new AbortController();
	selectedProjectAbortController = abortController;
	selectedProjectLoadingID = projectID;
	loading.value = true;
	error.value = "";
	try {
		const record = await fetchManagedPythonIdeProject(
			props.userId,
			projectID,
			abortController.signal
		);
		if (
			loadRun !== selectedProjectLoadRun ||
			projectID !== selectedProjectID.value
		) {
			return;
		}
		selectedRecordDetail.value = record;
		selectDefaultFile(record);
	} catch (err: any) {
		if (abortController.signal.aborted) return;
		if (loadRun !== selectedProjectLoadRun) return;
		error.value =
			err.response?.data?.message ||
			err.message ||
			"Unable to load this saved Code IDE project.";
	} finally {
		if (loadRun === selectedProjectLoadRun) {
			selectedProjectLoadingID = "";
			loading.value = false;
		}
		if (selectedProjectAbortController === abortController) {
			selectedProjectAbortController = null;
		}
	}
}

async function onToggle(open: boolean) {
	opened.value = open;
	if (opened.value && !loaded.value && !loading.value)
		await loadProjectReviews();
}

async function createReviewCopy() {
	const project = selectedProject.value;
	if (!project) return;

	saving.value = true;
	error.value = "";
	success.value = "";

	try {
		const { project: savedProject, review } =
			await createPythonIdeProjectReview(props.userId, project._id);
		replaceRecord(savedProject, review);
		selectedProjectID.value = savedProject._id;
		selectedFileName.value = review.activeFileName;
		success.value = "Staff review copy created.";
	} catch (err: any) {
		error.value =
			err.response?.data?.message ??
			err.message ??
			"Unable to create the staff review copy.";
	} finally {
		saving.value = false;
	}
}

function reviewFilesForSave() {
	const review = selectedReview.value;
	if (!review) return [];

	const files = new Map(review.files.map(file => [file.name, file]));
	for (const [name, content] of edits.value) {
		const base =
			files.get(name) ??
			selectedProject.value?.files.find(file => file.name === name);
		if (base && !isPythonIdeBinaryAssetFile(base)) {
			files.set(name, {
				...base,
				content,
				encoding: base.encoding ?? "text"
			});
		}
	}
	return [...files.values()];
}

function changeProject(event: Event) {
	const input = event.target as HTMLSelectElement;
	const next = input.value;
	input.value = selectedProjectID.value;
	if (saving.value || next === selectedProjectID.value) return;
	if (hasUnsavedChanges.value) pendingProject.value = next;
	else selectedProjectID.value = next;
}
async function switchProject(save: boolean) {
	if (saving.value || !pendingProject.value) return;
	if (save && !(await saveReviewCopy())) return;
	selectedProjectID.value = pendingProject.value;
	pendingProject.value = "";
}

async function saveReviewCopy() {
	if (saving.value) return false;
	const project = selectedProject.value;
	const review = selectedReview.value;
	if (!project || !review) return;

	saving.value = true;
	error.value = "";
	success.value = "";

	try {
		const { project: savedProject, review: savedReview } =
			await updatePythonIdeProjectReview(
				props.userId,
				project._id,
				review._id,
				{
					expectedRevision: review.revision ?? 0,
					activeFileName:
						selectedFileName.value || review.activeFileName,
					files: reviewFilesForSave(),
					note: noteDraft.value,
					visibleToStudent: visibleDraft.value
				}
			);
		replaceRecord(savedProject, savedReview);
		success.value = savedReview.visibleToStudent
			? "Review copy saved and visible to the learner."
			: "Review copy saved.";
		return true;
	} catch (err: any) {
		error.value =
			err.response?.data?.message ??
			err.message ??
			"Unable to save the review copy.";
	} finally {
		saving.value = false;
	}
}

async function refreshReviewCopyFromStudent() {
	if (
		hasUnsavedChanges.value ||
		saving.value ||
		!(await confirmation.value?.ask(
			"Replace the entire staff copy?",
			"Every file will be replaced with the student’s current files.",
			"Replace all files"
		))
	) {
		return;
	}
	const project = selectedProject.value;
	const review = selectedReview.value;
	if (!project || !review) return;

	saving.value = true;
	error.value = "";
	success.value = "";

	try {
		const { project: savedProject, review: savedReview } =
			await updatePythonIdeProjectReview(
				props.userId,
				project._id,
				review._id,
				{
					expectedRevision: review.revision ?? 0,
					note: noteDraft.value,
					refreshFromSource: true,
					visibleToStudent: visibleDraft.value
				}
			);
		replaceRecord(savedProject, savedReview);
		selectedFileName.value = savedReview.activeFileName;
		success.value =
			"Staff review copy refreshed from the student's current project.";
	} catch (err: any) {
		error.value =
			err.response?.data?.message ??
			err.message ??
			"Unable to refresh the review copy.";
	} finally {
		saving.value = false;
	}
}

async function resetFileFromStudent() {
	if (
		!(await confirmation.value?.ask(
			`Reset ${selectedFileName.value}?`,
			"Replace this file with the student’s version. Other edits will be kept.",
			"Reset file"
		))
	) {
		return;
	}
	editFileContent.value = filePreview(selectedStudentFile.value);
}

watch(selectedProjectID, () => {
	if (selectedProjectLoadingID === selectedProjectID.value) return;
	void loadSelectedProject();
});

watch(selectedReview, syncDrafts, { immediate: true });

onBeforeUnmount(() => {
	selectedProjectAbortController?.abort();
});
</script>

<template>
	<WorkspaceDisclosure
		:id="`learner-${userId}-projects`"
		:embedded="embedded"
		trigger-class="tools-summary"
		:class="{ 'is-embedded': embedded }"
		class="code-review-tools"
		@toggle="onToggle"
	>
		<template #label>
			<span>
				<strong>Code review</strong>
				<small>{{ userName }} - {{ userEmail }}</small>
			</span>
			<span v-if="loaded" class="summary-count">
				{{ projectCountLabel }}
			</span>
		</template>

		<div class="tools-body">
			<p v-if="loading" class="muted-copy">
				Loading saved Code IDE projects...
			</p>
			<p v-if="error" class="error-copy" role="alert">{{ error }}</p>
			<p
				v-if="success"
				class="success-copy"
				role="status"
				aria-live="polite"
			>
				{{ success }}
			</p>

			<p v-if="loaded && records.length === 0" class="muted-copy">
				No synced Code IDE projects are available for this learner yet.
			</p>

			<div v-else-if="selectedProject" class="review-workspace">
				<div class="review-controls">
					<label>
						Project
						<select
							:value="selectedProjectID"
							:disabled="saving"
							@change="changeProject"
						>
							<option
								v-for="record in records"
								:key="record.project._id"
								:value="record.project._id"
							>
								{{ projectLabel(record.project) }}
							</option>
						</select>
					</label>
					<label class="file-select"
						>File<select
							v-model="selectedFileName"
							:disabled="saving"
						>
							<option
								v-for="file in fileNames"
								:key="file"
								:value="file"
							>
								{{ file
								}}{{ edits.has(file) ? " (edited)" : "" }}
							</option>
						</select></label
					>
					<button
						v-if="!selectedReview"
						aria-description="Leave feedback without changing the student’s code"
						class="btn-primary btn"
						:disabled="saving"
						type="button"
						@click="createReviewCopy"
					>
						Create staff copy
					</button>
				</div>

				<div class="project-meta">
					<span
						>Student saved
						{{ formatDate(selectedProject.updatedAt) }}</span
					>
					<span v-if="selectedReview">
						Review saved {{ formatDate(selectedReview.updatedAt) }}
					</span>
					<span v-if="sourceIsNewer" class="is-warning">
						Student code changed after this review copy was created
					</span>
				</div>

				<div class="review-context">
					<strong
						>{{ userName }} · {{ projectLabel(selectedProject) }} ·
						{{ selectedFileName }}</strong
					>
					<div v-if="selectedReview" class="review-switch">
						<button
							type="button"
							class="btn"
							:aria-pressed="pane === 'original'"
							@click="pane = 'original'"
						>
							Student original
						</button>
						<button
							type="button"
							class="btn"
							:aria-pressed="pane === 'copy'"
							@click="pane = 'copy'"
						>
							Staff copy
						</button>
					</div>
				</div>
				<div
					class="code-review-grid"
					:class="{ single: !selectedReview }"
					:data-pane="pane"
				>
					<section class="code-pane">
						<header>
							<p>Student current</p>
							<small>{{
								selectedStudentFile?.name || "No file"
							}}</small>
						</header>
						<pre
							v-if="selectedStudentFile"
						><code>{{ filePreview(selectedStudentFile) }}</code></pre>
						<p v-else class="muted-copy">
							This file is not in the student's current project.
						</p>
					</section>

					<section v-if="selectedReview" class="code-pane">
						<header>
							<p>Staff review copy</p>
							<small>
								{{
									selectedReview
										? selectedReviewFile?.name ||
											selectedFileName
										: "No staff copy yet"
								}}
							</small>
						</header>
						<textarea
							v-if="canEditSelectedFile"
							v-model="editFileContent"
							:disabled="saving"
							aria-label="Edit staff review copy"
							spellcheck="false"
						/>
						<pre
							v-else-if="selectedReviewFile"
						><code>{{ filePreview(selectedReviewFile) }}</code></pre>
						<p v-else class="muted-copy">
							No review file for this asset.
						</p>
					</section>
				</div>

				<div v-if="selectedReview" class="review-options">
					<label
						>Feedback<textarea
							v-model="noteDraft"
							rows="2"
							:disabled="saving"
						/>
					</label>
					<div class="action-row">
						<label class="visibility-toggle"
							><input
								v-model="visibleDraft"
								type="checkbox"
								:disabled="saving"
							/>Visible to learner</label
						>
						<button
							class="btn-primary btn"
							:disabled="saving"
							type="button"
							aria-label="Save review copy"
							@click="saveReviewCopy"
						>
							{{ saving ? "Saving..." : "Save review copy" }}
						</button>
					</div>
					<WorkspaceDisclosure label="Restore from student">
						<div class="restore-actions">
							<button
								class="btn-secondary btn"
								:disabled="
									saving ||
									!selectedStudentFile ||
									!canEditSelectedFile
								"
								type="button"
								@click="resetFileFromStudent"
							>
								Restore this file
							</button>
							<button
								class="btn-secondary btn"
								:disabled="saving || hasUnsavedChanges"
								type="button"
								@click="refreshReviewCopyFromStudent"
							>
								Restore entire copy
							</button>
						</div>
					</WorkspaceDisclosure>
				</div>
				<AccessibleDialog
					dialog-id="review-project-change"
					:open="!!pendingProject"
					title="Unsaved project review"
					description="Save your review before changing projects?"
					@close="!saving && (pendingProject = '')"
				>
					<template #footer
						><button
							type="button"
							class="btn"
							:disabled="saving"
							@click="pendingProject = ''"
						>
							Keep editing
						</button>
						<button
							type="button"
							class="btn-danger btn"
							:disabled="saving"
							@click="switchProject(false)"
						>
							Discard and switch
						</button>
						<button
							type="button"
							class="btn-primary btn"
							:disabled="saving"
							@click="switchProject(true)"
						>
							Save and switch
						</button></template
					>
				</AccessibleDialog>
			</div>
		</div>
		<StaffConfirmation ref="confirmation" />
	</WorkspaceDisclosure>
</template>

<style scoped>
.code-review-tools {
	margin-top: 1rem;
	border-radius: 18px;
	background: var(--color-surface);
	box-shadow: inset 0 0 0 1px var(--color-border);
}

:deep(.tools-summary) {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 1rem;
	padding: 1rem 1.1rem;
	cursor: pointer;
	list-style: none;
	min-width: 0;
	max-width: 100%;
}

:deep(.tools-summary)::-webkit-details-marker {
	display: none;
}

:deep(.tools-summary) span:first-child {
	display: grid;
	gap: 0.2rem;
	min-width: 0;
}

:deep(.tools-summary) strong {
	color: var(--color-ink);
}

:deep(.tools-summary) small,
.summary-count,
.muted-copy,
.project-meta,
.code-pane small {
	color: var(--color-ink-soft);
	overflow-wrap: anywhere;
}

.summary-count {
	font-size: 0.8rem;
	font-weight: 700;
	text-transform: uppercase;
	letter-spacing: 0.08em;
}

.tools-body {
	display: grid;
	gap: 1rem;
	padding: 0 1.1rem 1.1rem;
}

.review-workspace,
.review-options {
	display: grid;
	gap: 1rem;
}

.review-controls {
	display: grid;
	grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr) auto;
	gap: 0.75rem;
	align-items: end;
}
.restore-actions,
.action-row {
	display: flex;
	flex-wrap: wrap;
	align-items: end;
	justify-content: space-between;
	gap: 0.8rem;
}

.review-controls label,
.review-options label,
.file-select {
	display: grid;
	gap: 0.35rem;
	font-size: 0.82rem;
	font-weight: 700;
	color: var(--color-ink);
}

.review-controls select,
.review-options textarea,
.file-select select,
.code-pane textarea {
	width: 100%;
	box-sizing: border-box;
	border: 1px solid var(--color-border-strong);
	border-radius: 12px;
	background: var(--color-surface);
	color: var(--color-ink);
	font: inherit;
}

.review-controls select,
.file-select select {
	padding: 0.65rem 0.75rem;
}

.review-options textarea {
	min-height: 5rem;
	padding: 0.75rem;
	line-height: 1.5;
	resize: vertical;
}

.visibility-toggle {
	display: flex !important;
	grid-template-columns: auto 1fr;
	align-items: center;
	width: fit-content;
}

.project-meta {
	color: var(--color-ink-soft);
	display: flex;
	flex-wrap: wrap;
	gap: 0.45rem;
	font-size: 0.82rem;
}

.project-meta span {
	padding: 0.25rem 0.5rem;
	border-radius: 999px;
	border-left: 1px solid var(--color-border);
	border-radius: 0;
}

.project-meta .is-warning {
	background: #fef3c7;
	color: #92400e;
}

.code-review-grid {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 1rem;
}

.code-pane {
	min-width: 0;
	display: grid;
	gap: 0.6rem;
	align-content: start;
}

.code-pane header {
	display: flex;
	justify-content: space-between;
	gap: 0.75rem;
}

.code-pane header p {
	margin: 0;
	font-weight: 800;
	color: var(--color-ink);
}

.code-pane pre,
.code-pane textarea {
	min-height: 18rem;
	max-height: 32rem;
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

.code-pane textarea {
	border: 1px solid #334155;
	resize: vertical;
}

.error-copy,
.success-copy,
.muted-copy {
	margin: 0;
	line-height: 1.55;
}

.error-copy {
	color: var(--color-error-text);
}

.success-copy {
	color: var(--color-success-text);
}

.review-context {
	display: none;
}
.review-switch {
	display: none;
}
.action-row {
	align-items: center;
}
.action-row .visibility-toggle {
	margin-right: auto;
}
.code-review-grid.single {
	grid-template-columns: minmax(0, 1fr);
}
.review-controls label,
.review-workspace,
.code-pane,
.tools-body,
.review-options {
	min-width: 0;
}
@media (max-width: 650px) {
	.review-controls {
		grid-template-columns: minmax(0, 1fr);
	}
	.review-controls .btn {
		justify-self: start;
	}
}
.project-meta span {
	padding: 0 0.5rem;
}
.project-meta span:first-child {
	padding-left: 0;
	border: 0;
}
.code-pane textarea,
.code-pane pre {
	min-height: clamp(11rem, 30vh, 24rem);
}
@media (max-width: 860px) {
	.review-context {
		position: sticky;
		top: var(--site-header-height, 0);
		z-index: 2;
		display: grid;
		gap: 0.4rem;
		padding: 0.5rem 0;
		background: var(--color-surface);
		overflow-wrap: anywhere;
	}
	.review-context strong {
		font-size: 0.95rem;
	}
	.review-switch {
		display: flex;
		gap: 0.5rem;
	}
	.review-switch button {
		color: var(--color-ink-soft);
		border: 1px solid var(--color-border);
	}
	.review-switch button[aria-pressed="true"] {
		color: var(--color-ink);
		border-color: var(--color-accent);
		background: var(--color-accent-soft);
	}
	.code-review-grid:not(.single)[data-pane="copy"] section:first-child,
	.code-review-grid[data-pane="original"] section:nth-child(2) {
		display: none;
	}
	.action-row .btn-primary {
		order: -1;
	}
	.action-row .visibility-toggle {
		order: -2;
	}
	.code-review-grid {
		grid-template-columns: 1fr;
	}
}
</style>

<style scoped>
.code-review-tools.is-embedded {
	border: 0;
	border-radius: 0;
	background: transparent;
	box-shadow: none;
	padding: 0;
}
.is-embedded .tools-body {
	padding: 0;
	border: 0;
}
</style>
