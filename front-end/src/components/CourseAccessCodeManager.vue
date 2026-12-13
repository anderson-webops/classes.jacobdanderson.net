<script setup lang="ts">
import type { CourseAccessCodeSummary } from "@/modules/courseAccessCodes";
import { computed, nextTick, onMounted, ref, watch } from "vue";

import StaffCourseCatalog from "@/components/StaffCourseCatalog.vue";
import {
	createCourseAccessCode,
	fetchCourseAccessCodes,
	recoverCourseCodeLearner,
	updateCourseAccessCode
} from "@/modules/courseAccessCodes";

interface CourseOption {
	id: string;
	name: string;
}

const props = defineProps<{
	courses: CourseOption[];
}>();

const codes = ref<CourseAccessCodeSummary[]>([]);
const selectedCourseID = ref("");
const label = ref("");
const newCode = ref("");
const error = ref("");
const success = ref("");
const loading = ref(true);
const submitting = ref(false);
const updatingCodeID = ref("");
const recoveryCodeID = ref("");
const recoveryUsername = ref("");
const recoveryConfirmed = ref(false);
const recoveryPassword = ref("");
const recovering = ref(false);
const creatingCode = ref(false);
const recoveryCourse = computed(
	() => codes.value.find(code => code._id === recoveryCodeID.value)?.courseID
);
function toggleCreate() {
	if (recovering.value || recoveryPassword.value) return;
	if (recoveryCodeID.value) void startRecovery("");
	creatingCode.value = !creatingCode.value;
}
const recoveryForm = ref<HTMLFormElement>();
async function startRecovery(id: string) {
	if (id) creatingCode.value = false;
	recoveryUsername.value = "";
	recoveryConfirmed.value = false;
	recoveryPassword.value = "";
	recoveryCodeID.value = id;
	await nextTick();
	recoveryForm.value?.querySelector("input")?.focus();
}

watch([recoveryCodeID, recoveryUsername], () => {
	recoveryConfirmed.value = false;
	recoveryPassword.value = "";
});

async function recoverLearner() {
	if (
		!recoveryCodeID.value ||
		!recoveryUsername.value.trim() ||
		!recoveryConfirmed.value ||
		recovering.value
	) {
		return;
	}
	recovering.value = true;
	recoveryPassword.value = "";
	error.value = "";
	try {
		recoveryPassword.value = await recoverCourseCodeLearner(
			recoveryCodeID.value,
			recoveryUsername.value
		);
		recoveryConfirmed.value = false;
	} catch (reason: any) {
		error.value =
			reason.response?.data?.message ??
			"Unable to recover this workspace.";
	} finally {
		recovering.value = false;
	}
}

const courseNameMap = computed(
	() =>
		new Map(props.courses.map(course => [course.id, course.name] as const))
);
const canCreate = computed(
	() =>
		creatingCode.value &&
		courseNameMap.value.has(selectedCourseID.value) &&
		!submitting.value
);

watch(
	() => props.courses,
	courseOptions => {
		if (
			!selectedCourseID.value ||
			!courseOptions.some(course => course.id === selectedCourseID.value)
		) {
			selectedCourseID.value = "";
		}
	},
	{ immediate: true }
);

async function loadCodes() {
	loading.value = true;
	error.value = "";
	try {
		codes.value = await fetchCourseAccessCodes();
	} catch (reason: any) {
		error.value =
			reason.response?.data?.message ??
			reason.message ??
			"Unable to load course codes.";
	} finally {
		loading.value = false;
	}
}

async function issueCode() {
	if (!canCreate.value) return;
	submitting.value = true;
	error.value = "";
	success.value = "";
	newCode.value = "";
	try {
		const created = await createCourseAccessCode({
			courseID: selectedCourseID.value,
			...(label.value.trim() ? { label: label.value.trim() } : {})
		});
		codes.value = [
			created.accessCode,
			...codes.value.filter(code => code._id !== created.accessCode._id)
		];
		newCode.value = created.code;
		selectedCourseID.value = "";
		creatingCode.value = false;
		label.value = "";
		success.value =
			"Code created. Copy it now; the full code cannot be recovered later, and only its final four characters will be shown for identification.";
	} catch (reason: any) {
		error.value =
			reason.response?.data?.message ??
			reason.message ??
			"Unable to create a course code.";
	} finally {
		submitting.value = false;
	}
}

async function copyNewCode() {
	if (!newCode.value) return;
	try {
		await navigator.clipboard.writeText(newCode.value);
		success.value = "Course code copied.";
	} catch {
		success.value = "Select and copy the displayed course code.";
	}
}

async function setCodeActive(
	accessCode: CourseAccessCodeSummary,
	active: boolean
) {
	updatingCodeID.value = accessCode._id;
	error.value = "";
	success.value = "";
	try {
		const updated = await updateCourseAccessCode(accessCode._id, {
			active
		});
		codes.value = codes.value.map(code =>
			code._id === updated._id ? updated : code
		);
		success.value = active
			? "Course code enabled."
			: "Course code disabled. Existing code sessions can no longer sync or reopen projects.";
	} catch (reason: any) {
		error.value =
			reason.response?.data?.message ??
			reason.message ??
			"Unable to update the course code.";
	} finally {
		updatingCodeID.value = "";
	}
}

onMounted(loadCodes);
</script>

<template>
	<section class="course-code-manager">
		<div class="manager-heading">
			<h3>Classroom codes</h3>
			<button
				type="button"
				class="manager-button"
				:disabled="submitting || recovering || !!recoveryPassword"
				:aria-expanded="creatingCode"
				@click="toggleCreate"
			>
				{{ creatingCode ? "Close" : "New code" }}
			</button>
		</div>

		<form
			v-if="creatingCode"
			class="code-creation-form"
			@submit.prevent="issueCode"
		>
			<div class="course-picker">
				<strong>{{
					selectedCourseID
						? courseNameMap.get(selectedCourseID)
						: "Choose a course"
				}}</strong>
				<button
					v-if="selectedCourseID"
					type="button"
					class="manager-button"
					:disabled="submitting"
					@click="selectedCourseID = ''"
				>
					Change course
				</button>
				<StaffCourseCatalog
					v-else
					:courses="courses"
					:disabled="submitting"
					@choose="selectedCourseID = $event"
				/>
			</div>
			<label>
				<span>Label <small>(optional)</small></span>
				<input
					v-model="label"
					maxlength="80"
					placeholder="Period 2 or July workshop"
				/>
			</label>
			<button
				class="manager-button is-primary"
				:disabled="!canCreate"
				type="submit"
			>
				{{ submitting ? "Creating…" : "Create code" }}
			</button>
		</form>

		<div v-if="newCode" class="new-code-panel" role="status">
			<div>
				<span>New course code</span>
				<strong>{{ newCode }}</strong>
			</div>
			<button class="manager-button" type="button" @click="copyNewCode">
				Copy code
			</button>
		</div>

		<p v-if="success" class="manager-status is-success" role="status">
			{{ success }}
		</p>
		<p v-if="error" class="manager-status is-error" role="alert">
			{{ error }}
		</p>

		<p v-if="loading" class="empty-copy" role="status">
			Loading course codes…
		</p>
		<p v-else-if="!courses.length" class="empty-copy">
			Enable at least one course before issuing a code.
		</p>
		<p v-else-if="!codes.length" class="empty-copy">
			No course codes have been created yet.
		</p>
		<div v-else class="code-list">
			<article
				v-for="accessCode in codes"
				:key="accessCode._id"
				class="code-card"
			>
				<div class="code-card-copy">
					<div class="code-card-title">
						<h4>{{ accessCode.label }}</h4>
						<span
							class="status-chip"
							:class="{ 'is-inactive': !accessCode.active }"
						>
							{{ accessCode.active ? "Active" : "Disabled" }}
						</span>
					</div>
					<p>
						{{
							courseNameMap.get(accessCode.courseID) ||
							accessCode.courseID
						}}
					</p>
					<p class="code-hint">
						Code ending in
						<strong>{{ accessCode.codeHint }}</strong> · Created by
						{{ accessCode.createdByName }}
					</p>
				</div>
				<button
					type="button"
					class="manager-button"
					:disabled="recovering || submitting || !!recoveryPassword"
					@click="startRecovery(accessCode._id)"
				>
					Recover workspace
				</button>
				<button
					class="manager-button"
					:class="{ 'is-danger': accessCode.active }"
					:disabled="updatingCodeID === accessCode._id"
					type="button"
					@click="setCodeActive(accessCode, !accessCode.active)"
				>
					{{
						updatingCodeID === accessCode._id
							? "Updating…"
							: accessCode.active
								? "Disable"
								: "Enable"
					}}
				</button>
			</article>
		</div>

		<section v-if="recoveryCodeID" class="recovery">
			<h4>Recover workspace</h4>
			<strong v-if="recoveryCourse">{{
				courseNameMap.get(recoveryCourse) || recoveryCourse
			}}</strong>
			<p class="privacy-note">
				Confirm the learner's identity using your existing class records
				or a private conversation. A shared course code or claimed
				username is not proof of ownership. Recovery replaces the
				password and signs out existing sessions, without deleting
				projects.
			</p>
			<form
				ref="recoveryForm"
				class="code-creation-form"
				@submit.prevent="recoverLearner"
			>
				<label>
					<span>Workspace course code</span>
					<select
						v-model="recoveryCodeID"
						:disabled="recovering"
						required
					>
						<option disabled value="">Choose a code</option>
						<option
							v-for="code in codes"
							:key="code._id"
							:value="code._id"
						>
							{{ code.label }} ({{ code.codeHint }})
						</option>
					</select>
				</label>
				<label>
					<span>Existing learner username</span>
					<input
						v-model="recoveryUsername"
						:disabled="recovering"
						maxlength="40"
						required
					/>
				</label>
				<label class="verify-identity">
					<input
						v-model="recoveryConfirmed"
						type="checkbox"
						:disabled="recovering"
						required
					/>
					<span
						>I verified this learner's identity independently.</span
					>
				</label>
				<button
					class="manager-button"
					type="submit"
					:disabled="!recoveryConfirmed || recovering"
				>
					{{ recovering ? "Recovering…" : "Reset learner password" }}
				</button>
			</form>
			<div v-if="recoveryPassword" class="new-code-panel" role="status">
				<div>
					<span
						>New private password. Give it only to the verified
						learner. It cannot be retrieved later.</span
					>
					<strong>{{ recoveryPassword }}</strong>
				</div>
				<button
					class="manager-button"
					type="button"
					@click="recoveryPassword = ''"
				>
					Hide password
				</button>
			</div>
			<button
				class="manager-button"
				type="button"
				:disabled="recovering"
				@click="startRecovery('')"
			>
				Close recovery
			</button>
		</section>
	</section>
</template>

<style scoped>
.course-code-manager {
	--manager-accent: #0f766e;
	--manager-border: rgba(148, 163, 184, 0.3);
	--manager-border-strong: #cbd5e1;
	--manager-card-border: #d8e3ed;
	--manager-danger-border: #fecaca;
	--manager-danger-text: #b42318;
	--manager-error-surface: #fef2f2;
	--manager-error-text: #b42318;
	--manager-ink: #10263a;
	--manager-ink-muted: #64748b;
	--manager-ink-soft: #526779;
	--manager-new-code-border: #5eead4;
	--manager-new-code-surface: #f0fdfa;
	--manager-primary-border: #0f766e;
	--manager-primary-surface: #0f766e;
	--manager-primary-text: #fff;
	--manager-shadow: 0 24px 55px -44px rgba(15, 23, 42, 0.45);
	--manager-status-active-surface: #d1fae5;
	--manager-status-inactive-surface: #e2e8f0;
	--manager-status-inactive-text: #475569;
	--manager-success-surface: #ecfdf5;
	--manager-success-text: #166534;
	--manager-surface: rgba(255, 255, 255, 0.88);
	--manager-surface-muted: #f8fafc;
	--manager-surface-strong: #fff;
	display: grid;
	gap: 1.2rem;
	padding: clamp(1.35rem, 2.1vw, 1.8rem);
	border: 1px solid var(--manager-border);
	border-radius: 26px;
	background: var(--manager-surface);
	box-shadow: var(--manager-shadow);
	color: var(--manager-ink);
}

:global(html.dark .course-code-manager) {
	--manager-accent: var(--color-accent);
	--manager-border: var(--color-border);
	--manager-border-strong: var(--color-border-strong);
	--manager-card-border: var(--color-border);
	--manager-danger-border: var(--color-error-border);
	--manager-danger-text: var(--color-error-text);
	--manager-error-surface: var(--color-error-surface);
	--manager-error-text: var(--color-error-text);
	--manager-ink: var(--color-ink);
	--manager-ink-muted: var(--color-ink-muted);
	--manager-ink-soft: var(--color-ink-soft);
	--manager-new-code-border: rgba(94, 234, 212, 0.34);
	--manager-new-code-surface: var(--color-surface-muted);
	--manager-primary-border: rgba(125, 199, 255, 0.42);
	--manager-primary-surface: #1f6fa6;
	--manager-primary-text: var(--color-button-primary-text);
	--manager-shadow: 0 28px 58px -40px rgba(0, 0, 0, 0.74);
	--manager-status-active-surface: var(--color-success-surface);
	--manager-status-inactive-surface: var(--color-surface-inset);
	--manager-status-inactive-text: var(--color-ink-soft);
	--manager-success-surface: var(--color-success-surface);
	--manager-success-text: var(--color-success-text);
	--manager-surface: var(--color-surface);
	--manager-surface-muted: var(--color-surface-muted);
	--manager-surface-strong: var(--color-surface-strong);
}

.manager-heading {
	display: flex;
	gap: 0.75rem;
	align-items: center;
	justify-content: space-between;
	flex-wrap: wrap;
}

.manager-heading > div,
.code-card-copy {
	display: grid;
	gap: 0.4rem;
}

.manager-eyebrow {
	margin: 0;
	font-size: 0.78rem;
	font-weight: 700;
	letter-spacing: 0.14em;
	text-transform: uppercase;
	color: var(--manager-accent);
}

.manager-heading h3,
.manager-heading p,
.code-card h4,
.code-card p,
.privacy-note,
.empty-copy {
	margin: 0;
}

.manager-heading h3 {
	font-size: clamp(1.65rem, 2.8vw, 2.2rem);
}

.manager-heading > p,
.privacy-note,
.empty-copy,
.code-card p {
	color: var(--manager-ink-soft);
	line-height: 1.6;
}

.course-picker {
	min-width: 0;
	display: grid;
	gap: 0.4rem;
	align-self: start;
}
.code-creation-form:has(.catalog) .course-picker {
	grid-column: 1/-1;
}
.code-creation-form {
	display: grid;
	grid-template-columns: minmax(14rem, 1fr) minmax(14rem, 1fr) auto;
	align-items: end;
	gap: 1rem;
}

.code-creation-form label {
	display: grid;
	gap: 0.45rem;
	font-weight: 650;
}

.code-creation-form small {
	font-weight: 500;
	color: var(--manager-ink-muted);
}

.code-creation-form input,
.code-creation-form select {
	width: 100%;
	min-height: 2.8rem;
	padding: 0.7rem 0.85rem;
	border: 1px solid var(--manager-border-strong);
	border-radius: 12px;
	background: var(--manager-surface-strong);
	color: var(--manager-ink);
}

.manager-button {
	min-height: 2.75rem;
	padding: 0.65rem 1rem;
	border: 1px solid var(--manager-border-strong);
	border-radius: 12px;
	background: var(--manager-surface-strong);
	color: var(--manager-ink);
	font-weight: 700;
}

.manager-button.is-primary {
	border-color: var(--manager-primary-border);
	background: var(--manager-primary-surface);
	color: var(--manager-primary-text);
}

.manager-button.is-danger {
	border-color: var(--manager-danger-border);
	color: var(--manager-danger-text);
}

.manager-button:disabled {
	cursor: not-allowed;
	opacity: 0.55;
}

.new-code-panel,
.code-card,
.code-card-title {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 1rem;
}

.new-code-panel {
	flex-wrap: wrap;
	padding: 1rem;
	border: 1px solid var(--manager-new-code-border);
	border-radius: 16px;
	background: var(--manager-new-code-surface);
}

.new-code-panel > div {
	display: grid;
	gap: 0.3rem;
}

.new-code-panel span {
	color: var(--manager-ink-soft);
	font-size: 0.84rem;
}

.new-code-panel strong {
	font-family:
		ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
	font-size: clamp(1.2rem, 3vw, 1.65rem);
	letter-spacing: 0.08em;
}

.manager-status {
	margin: 0;
	padding: 0.75rem 0.9rem;
	border-radius: 12px;
}

.manager-status.is-success {
	background: var(--manager-success-surface);
	color: var(--manager-success-text);
}

.manager-status.is-error {
	background: var(--manager-error-surface);
	color: var(--manager-error-text);
}

.code-list {
	display: grid;
	gap: 0.75rem;
}

.code-card {
	padding: 1rem;
	border: 1px solid var(--manager-card-border);
	border-radius: 16px;
	background: var(--manager-surface-muted);
}

.code-card-title {
	justify-content: flex-start;
	flex-wrap: wrap;
}

.code-card h4 {
	font-size: 1.05rem;
}

.code-hint {
	font-size: 0.88rem;
}

.status-chip {
	padding: 0.25rem 0.55rem;
	border-radius: 999px;
	background: var(--manager-status-active-surface);
	color: var(--manager-success-text);
	font-size: 0.75rem;
	font-weight: 700;
}

.status-chip.is-inactive {
	background: var(--manager-status-inactive-surface);
	color: var(--manager-status-inactive-text);
}

.privacy-note {
	padding-top: 0.2rem;
	font-size: 0.9rem;
}

@media (max-width: 900px) {
	.manager-heading,
	.code-creation-form {
		grid-template-columns: 1fr;
	}

	.code-creation-form .manager-button {
		width: 100%;
	}
}

@media (max-width: 620px) {
	.code-list .code-card .code-card-copy {
		flex-basis: 100%;
		gap: 0.3rem;
	}
	.code-list .code-card .manager-button {
		font-size: 0.95rem;
		min-height: 2.5rem;
		padding: 0.45rem 0.6rem;
	}
	.code-card-title {
		justify-content: start;
	}
}
.course-code-manager {
	padding: 0;
	border: 0;
	background: transparent;
	box-shadow: none;
}
.code-list .code-card {
	display: flex;
	gap: 0.65rem;
	align-items: center;
	flex-wrap: wrap;
	border: 0;
	border-radius: 0;
	border-bottom: 1px solid var(--color-border);
	padding: 1rem 0;
	background: transparent;
}
.code-card-copy {
	flex: 1 1 18rem;
}
.code-creation-form .verify-identity {
	grid-column: 1/-1;
	display: flex;
	align-items: center;
	gap: 0.7rem;
}
.code-creation-form .verify-identity input[type="checkbox"] {
	padding: 0;
	width: 1.15rem;
	min-height: 0;
	height: 1.15rem;
	flex-shrink: 0;
}
.recovery {
	display: grid;
	gap: 0.8rem;
	scroll-margin-top: 5rem;
}
</style>
