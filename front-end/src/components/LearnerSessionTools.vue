<script lang="ts" setup>
import { computed, nextTick, onMounted, ref } from "vue";
import { api } from "@/api";
import SessionNoteGenerate from "@/components/SessionNoteGenerate.vue";
import StaffConfirmation from "@/components/StaffConfirmation.vue";
import WorkspaceDisclosure from "@/components/WorkspaceDisclosure.vue";

type ScheduledSessionStatus =
	"scheduled" | "cancelled" | "completed" | "rescheduled";

interface ScheduledSessionRecord {
	_id: string;
	title: string;
	courseId: string | null;
	startAt: string;
	endAt: string;
	timezone: string;
	status: ScheduledSessionStatus;
	notes: string | null;
}

interface SessionNoteRecord {
	studentId: string | null;
	scheduledSessionId: string | null;
	_id: string;
	studentName: string;
	primaryEmail: string;
	ccEmails: string[];
	subject: string;
	sessionDate: string;
	markdown: string;
	createdAt: string;
}

const props = defineProps<{
	userId: string;
	userName: string;
	userEmail: string;
	embedded?: boolean;
}>();
const confirmation = ref<InstanceType<typeof StaffConfirmation>>();
const statusChoices: ScheduledSessionStatus[] = [
	"scheduled",
	"rescheduled",
	"completed",
	"cancelled"
];

const timezone =
	Intl.DateTimeFormat().resolvedOptions().timeZone || "America/New_York";
const opened = ref(false);
const loaded = ref(false);
const loading = ref(false);
const saving = ref(false);
const draftGenerating = ref(false);
const error = ref("");
const success = ref("");
const scheduledSessions = ref<ScheduledSessionRecord[]>([]);
const recentSessionNotes = ref<SessionNoteRecord[]>([]);
const scheduleForm = ref({
	title: "Class session",
	startAtLocal: defaultStartAtLocal(),
	durationMinutes: 60,
	timezone,
	notes: ""
});
const editor = ref<"class" | "note" | null>(null);
const dateEdited = ref(false);
const statusFeedback = ref({ id: "", message: "" });
const otherNotes = computed(() =>
	recentSessionNotes.value.filter(
		note =>
			!note.scheduledSessionId ||
			!scheduledSessions.value.some(
				session => session._id === note.scheduledSessionId
			)
	)
);
const noteSessionId = ref("");
const noteUnlinked = ref(false);
const noteForm = ref({
	sessionDate: toDatetimeLocalValue(new Date()).slice(0, 10),
	subject: "",
	markdown: ""
});

const selectedDay = computed(() => {
	const session = scheduledSessions.value.find(
		item => item._id === noteSessionId.value
	);
	if (!session) return "";
	try {
		return new Intl.DateTimeFormat("sv-SE", {
			timeZone: session.timezone,
			year: "numeric",
			month: "2-digit",
			day: "2-digit"
		}).format(new Date(session.startAt));
	} catch {
		return "";
	}
});

function selectSession(id: string) {
	noteSessionId.value = id;
	noteUnlinked.value = false;
	if (selectedDay.value && !dateEdited.value)
		noteForm.value.sessionDate = selectedDay.value;
}

async function startNote(id: string) {
	if (
		noteSessionId.value !== id &&
		(noteForm.value.markdown.trim() || noteForm.value.subject.trim()) &&
		!(await confirmation.value?.ask(
			"Move this draft?",
			"The note will be linked to the selected class.",
			"Move draft"
		))
	) {
		return;
	}
	selectSession(id);
	editor.value = "note";
	await nextTick();
	document.getElementById(`note-session-${props.userId}`)?.focus();
}
function studentNotes(notes: SessionNoteRecord[] = []) {
	return notes.filter(note => note.studentId === props.userId);
}

let savedScheduleDraft = JSON.stringify(scheduleForm.value);
const hasUnsavedChanges = computed(
	() =>
		JSON.stringify(scheduleForm.value) !== savedScheduleDraft ||
		!!noteForm.value.subject.trim() ||
		!!noteForm.value.markdown.trim()
);
defineExpose({
	hasUnsavedChanges,
	saving: computed(() => saving.value || draftGenerating.value)
});
onMounted(() => {
	if (props.embedded) void loadSessionTools();
});

const upcomingSessionCount = computed(
	() =>
		scheduledSessions.value.filter(
			session =>
				session.status === "scheduled" ||
				session.status === "rescheduled"
		).length
);

function defaultStartAtLocal() {
	const nextHour = new Date();
	nextHour.setHours(nextHour.getHours() + 1, 0, 0, 0);
	return toDatetimeLocalValue(nextHour);
}

function toDatetimeLocalValue(date: Date) {
	const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
	return local.toISOString().slice(0, 16);
}

function formatDateTime(value: string, timeZone: string) {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return value;
	try {
		return new Intl.DateTimeFormat("en-US", {
			timeZone,
			month: "short",
			day: "numeric",
			year: "numeric",
			hour: "numeric",
			minute: "2-digit"
		}).format(date);
	} catch {
		return date.toISOString();
	}
}

function formatDate(value: string) {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return value;

	return new Intl.DateTimeFormat("en-US", {
		month: "short",
		day: "numeric",
		year: "numeric",
		timeZone: "UTC"
	}).format(date);
}

function notePreview(markdown: string) {
	return markdown
		.replace(/\*\*/g, "")
		.replace(/\s+/g, " ")
		.trim()
		.slice(0, 180);
}

function statusSelectLabel(session: ScheduledSessionRecord) {
	return `Update status for ${session.title} on ${formatDateTime(session.startAt, session.timezone)}`;
}

async function loadSessionTools() {
	if (!props.userId) return;

	loading.value = true;
	error.value = "";

	try {
		const [scheduleResponse, notesResponse] = await Promise.all([
			api.get<{ scheduledSessions: ScheduledSessionRecord[] }>(
				`/users/${props.userId}/schedule`
			),
			api.get<{ sessionNotes: SessionNoteRecord[] }>(
				`/users/${props.userId}/session-notes/recent`
			)
		]);
		scheduledSessions.value = scheduleResponse.data.scheduledSessions ?? [];
		recentSessionNotes.value = studentNotes(
			notesResponse.data.sessionNotes
		);
		loaded.value = true;
	} catch (err: any) {
		error.value =
			err.response?.data?.message ??
			err.message ??
			"Unable to load session tools.";
	} finally {
		loading.value = false;
	}
}

async function onToggle(open: boolean) {
	opened.value = open;
	if (opened.value && !loaded.value && !loading.value) {
		await loadSessionTools();
	}
}

async function createScheduledSession() {
	const start = new Date(scheduleForm.value.startAtLocal);
	if (Number.isNaN(start.getTime())) {
		error.value = "Choose a valid start time.";
		return;
	}

	const durationMinutes = Number(scheduleForm.value.durationMinutes);
	if (!Number.isFinite(durationMinutes) || durationMinutes < 15) {
		error.value = "Duration must be at least 15 minutes.";
		return;
	}

	saving.value = true;
	error.value = "";
	success.value = "";

	try {
		const end = new Date(start.getTime() + durationMinutes * 60_000);
		const { data } = await api.post<{
			scheduledSession: ScheduledSessionRecord;
		}>(`/users/${props.userId}/schedule`, {
			title: scheduleForm.value.title,
			startAt: start.toISOString(),
			endAt: end.toISOString(),
			timezone: scheduleForm.value.timezone,
			notes: scheduleForm.value.notes
		});
		scheduledSessions.value = [
			...scheduledSessions.value,
			data.scheduledSession
		].sort(
			(a, b) =>
				new Date(a.startAt).getTime() - new Date(b.startAt).getTime()
		);
		scheduleForm.value = {
			title: "Class session",
			startAtLocal: defaultStartAtLocal(),
			durationMinutes: 60,
			timezone,
			notes: ""
		};
		savedScheduleDraft = JSON.stringify(scheduleForm.value);
		success.value = "Scheduled session added.";
		editor.value = null;
	} catch (err: any) {
		error.value =
			err.response?.data?.message ??
			err.message ??
			"Unable to add scheduled session.";
	} finally {
		saving.value = false;
	}
}

async function updateSessionStatus(
	session: ScheduledSessionRecord,
	status: ScheduledSessionStatus
) {
	statusFeedback.value = { id: session._id, message: "Saving…" };
	saving.value = true;
	error.value = "";
	success.value = "";

	try {
		const { data } = await api.put<{
			scheduledSession: ScheduledSessionRecord;
		}>(`/users/${props.userId}/schedule/${session._id}`, { status });
		scheduledSessions.value = scheduledSessions.value.map(existing =>
			existing._id === session._id ? data.scheduledSession : existing
		);
		statusFeedback.value = { id: session._id, message: "Status saved." };
	} catch (err: any) {
		error.value =
			err.response?.data?.message ??
			err.message ??
			"Unable to update session status.";
		statusFeedback.value = {
			id: session._id,
			message: "Status unchanged."
		};
	} finally {
		saving.value = false;
	}
}

async function createSessionNote() {
	if (draftGenerating.value) return;
	if (!noteSessionId.value && !noteUnlinked.value) {
		error.value =
			"Select the actual session or explicitly mark this note unlinked.";
		return;
	}
	if (!noteForm.value.markdown.trim()) {
		error.value = "Session notes are required.";
		return;
	}

	saving.value = true;
	error.value = "";
	success.value = "";

	try {
		const { data } = await api.post<{
			sessionNote: SessionNoteRecord;
			recentSessionNotes: SessionNoteRecord[];
		}>(`/users/${props.userId}/session-notes`, {
			sessionDate: noteForm.value.sessionDate,
			scheduledSessionId: noteSessionId.value || undefined,
			unlinked: noteUnlinked.value,
			subject: noteForm.value.subject,
			markdown: noteForm.value.markdown
		});
		if (
			!data.sessionNote?._id ||
			data.sessionNote.studentId !== props.userId ||
			(data.sessionNote.scheduledSessionId ?? "") !== noteSessionId.value
		) {
			error.value =
				"The save could not be verified. Check recent notes before trying again.";
			return;
		}
		recentSessionNotes.value = studentNotes(data.recentSessionNotes);
		editor.value = null;
		noteSessionId.value = "";
		noteUnlinked.value = false;
		dateEdited.value = false;
		noteForm.value = {
			sessionDate: toDatetimeLocalValue(new Date()).slice(0, 10),
			subject: "",
			markdown: ""
		};
		success.value = "Session note saved without sending email.";
	} catch (err: any) {
		error.value =
			err.response?.data?.message ??
			err.message ??
			"Unable to save session note.";
	} finally {
		saving.value = false;
	}
}
</script>

<template>
	<WorkspaceDisclosure
		:id="`learner-${userId}-sessions`"
		:embedded="embedded"
		trigger-class="tools-summary"
		:class="{ 'is-embedded': embedded }"
		class="session-tools"
		@toggle="onToggle"
	>
		<template #label>
			<span>
				<strong>Schedule and notes</strong>
				<small>{{ userName }} - {{ userEmail }}</small>
			</span>
			<span v-if="loaded" class="summary-count">
				{{ upcomingSessionCount }} upcoming
			</span>
		</template>

		<div class="tools-body">
			<p v-if="loading" class="muted-copy">
				Loading schedule and notes...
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

			<div class="tools-grid">
				<section class="tool-panel">
					<div class="tool-heading">
						<h3>Scheduled classes</h3>
					</div>
					<p v-if="!scheduledSessions.length" class="muted-copy">
						No schedule items are attached yet.
					</p>
					<ul v-else class="record-list">
						<li
							v-for="session in scheduledSessions"
							:key="session._id"
							class="record-item"
						>
							<div>
								<strong>{{ session.title }}</strong>
								<span
									>{{
										formatDateTime(
											session.startAt,
											session.timezone
										)
									}}
									- {{ session.timezone }}</span
								>
								<small v-if="session.notes"
									>Internal: {{ session.notes }}</small
								>
							</div>
							<div>
								<select
									:key="
										session.status + statusFeedback.message
									"
									:value="session.status"
									:aria-label="statusSelectLabel(session)"
									:disabled="saving"
									@change="
										updateSessionStatus(
											session,
											($event.target as HTMLSelectElement)
												.value as ScheduledSessionStatus
										)
									"
								>
									<option
										v-for="status in statusChoices"
										:key="status"
										:value="status"
									>
										{{ status }}
									</option>
								</select>
								<small
									v-if="statusFeedback.id === session._id"
									role="status"
									>{{ statusFeedback.message }}</small
								>
								<button
									type="button"
									class="add-note"
									:disabled="saving || draftGenerating"
									@click="startNote(session._id)"
								>
									Add note
								</button>
							</div>
							<div
								v-for="note in recentSessionNotes.filter(
									item =>
										item.scheduledSessionId === session._id
								)"
								:key="note._id"
								class="linked-note"
							>
								<strong>{{ note.subject }}</strong>
								<small>{{ notePreview(note.markdown) }}</small>
							</div>
						</li>
					</ul>
				</section>
				<section v-if="otherNotes.length" class="tool-panel">
					<div class="tool-heading"><h3>Other recent notes</h3></div>
					<ul class="record-list">
						<li
							v-for="note in otherNotes"
							:key="note._id"
							class="record-item is-note"
						>
							<div>
								<strong
									>{{ formatDate(note.sessionDate) }} ·
									{{ note.subject }}</strong
								>
								<span>{{
									note.scheduledSessionId
										? "Class outside this list"
										: "No verified class link"
								}}</span>
								<small>{{ notePreview(note.markdown) }}</small>
							</div>
						</li>
					</ul>
				</section>
			</div>
			<div class="tools-grid">
				<WorkspaceDisclosure
					class="tool-panel tool-editor"
					:open="editor === 'class'"
					@update:open="editor = $event ? 'class' : null"
				>
					<template #label>Add class</template>
					<form
						class="tool-form"
						@submit.prevent="createScheduledSession"
					>
						<label>
							Title
							<input v-model="scheduleForm.title" type="text" />
						</label>
						<label>
							Start ({{ timezone }})
							<input
								v-model="scheduleForm.startAtLocal"
								type="datetime-local"
							/>
						</label>
						<label>
							Duration minutes
							<input
								v-model.number="scheduleForm.durationMinutes"
								min="15"
								step="15"
								type="number"
							/>
						</label>
						<label>
							Timezone
							<input
								v-model="scheduleForm.timezone"
								type="text"
							/>
						</label>
						<label class="is-wide">
							Internal schedule note
							<textarea v-model="scheduleForm.notes" rows="3" />
						</label>
						<button
							class="btn-primary btn"
							:disabled="saving || draftGenerating"
							type="submit"
						>
							Add schedule item
						</button>
					</form>
				</WorkspaceDisclosure>

				<WorkspaceDisclosure
					class="tool-panel tool-editor"
					:open="editor === 'note'"
					@update:open="editor = $event ? 'note' : null"
				>
					<template #label>Save a note without email</template>
					<form class="tool-form" @submit.prevent="createSessionNote">
						<label
							>Actual session
							<select
								:id="`note-session-${userId}`"
								:value="noteSessionId"
								:disabled="
									noteUnlinked || saving || draftGenerating
								"
								@change="
									selectSession(
										($event.target as HTMLSelectElement)
											.value
									)
								"
							>
								<option value="">
									Select a scheduled session
								</option>
								<option
									v-for="session in scheduledSessions"
									:key="session._id"
									:value="session._id"
								>
									{{
										formatDateTime(
											session.startAt,
											session.timezone
										)
									}}
									· {{ session.timezone }} ·
									{{ session._id.slice(-6) }}
								</option>
							</select>
						</label>
						<label
							><input
								v-model="noteUnlinked"
								:disabled="saving || draftGenerating"
								type="checkbox"
								@change="noteSessionId = ''"
							/>
							No verified session available; operator review
							required</label
						>
						<label>
							Session date
							<input
								v-model="noteForm.sessionDate"
								:disabled="saving || draftGenerating"
								type="date"
								required
								@input="dateEdited = true"
							/>
						</label>
						<label>
							Subject
							<input
								v-model="noteForm.subject"
								:disabled="saving"
								placeholder="Optional"
								type="text"
							/>
						</label>
						<div class="is-wide">
							<p
								v-if="noteSessionId && !selectedDay"
								role="alert"
							>
								Check the class timezone and note date before
								continuing.
							</p>
							<p
								v-else-if="
									selectedDay &&
									noteForm.sessionDate !== selectedDay
								"
								role="alert"
							>
								The selected class is on {{ selectedDay }}. The
								note and Zoom search use
								{{ noteForm.sessionDate }}.
								<button
									type="button"
									:disabled="saving || draftGenerating"
									@click="
										dateEdited = false;
										noteForm.sessionDate = selectedDay;
									"
								>
									Use class date
								</button>
							</p>
							<SessionNoteGenerate
								:student-id="userId"
								:student-name="userName"
								:class-date="noteForm.sessionDate"
								:markdown="noteForm.markdown"
								:editor-id="`note-markdown-${userId}`"
								:disabled="saving"
								@generated="noteForm.markdown = $event"
								@busy="draftGenerating = $event"
							/>
							<textarea
								:id="`note-markdown-${userId}`"
								v-model="noteForm.markdown"
								rows="6"
								:disabled="saving"
							/>
						</div>
						<button
							class="btn-primary btn"
							:disabled="saving || draftGenerating"
							type="submit"
						>
							Save note only
						</button>
					</form>
				</WorkspaceDisclosure>
			</div>
		</div>
		<StaffConfirmation ref="confirmation" />
	</WorkspaceDisclosure>
</template>

<style scoped>
.session-tools {
	margin-top: 1rem;
	border: 1px solid var(--color-border);
	border-radius: var(--radius-sm);
	background: var(--color-surface);
	color: var(--color-ink);
}
:deep(.tools-summary) {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 1rem;
	padding: 0.75rem;
	cursor: pointer;
	min-width: 0;
	max-width: 100%;
}
:deep(.tools-summary) span:first-child {
	display: grid;
	gap: 0.2rem;
	min-width: 0;
}
:deep(.tools-summary) strong {
	font-size: 1rem;
}
:deep(.tools-summary) small,
.record-item small,
.record-item span,
.muted-copy {
	color: var(--color-ink-soft);
	line-height: 1.5;
	overflow-wrap: anywhere;
}
.tools-body {
	display: grid;
	gap: 1rem;
	padding: 1rem;
}
.tools-grid {
	display: grid;
	gap: 1rem;
	grid-template-columns: minmax(0, 1fr);
}
.linked-note {
	grid-column: 1/-1;
	border-inline-start: 3px solid var(--color-accent);
	padding-left: 0.75rem;
}
.tool-form label:has(input[type="checkbox"]) {
	display: flex;
	align-items: center;
}
.tool-form :is(input, select, textarea),
.tool-form .is-wide {
	min-width: 0;
}
.add-note {
	color: var(--color-accent);
	cursor: pointer;
	padding: 0.4rem;
	border: none;
	background: transparent;
}
.record-item {
	overflow-wrap: anywhere;
}
.tool-panel {
	display: grid;
	gap: 0.75rem;
	min-width: 0;
	margin: 0;
}
.tool-heading h3 {
	margin: 0;
	font: 600 1rem var(--font-sans);
	color: var(--color-ink);
}
.tool-editor {
	display: block;
	border-top: 1px solid var(--color-border);
	padding-top: 0.75rem;
}
.tool-editor :deep(.workspace-disclosure__trigger) {
	cursor: pointer;
	font-size: 0.95rem;
}
.tool-editor.is-open .tool-form {
	margin-top: 0.75rem;
}
.tool-form {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 0.75rem;
}
.tool-form label {
	display: grid;
	gap: 0.35rem;
	font-size: 0.95rem;
	font-weight: 400;
	color: var(--color-ink);
	min-width: 0;
}
.tool-form .is-wide,
.tool-form button {
	grid-column: 1 / -1;
}
.tool-form :is(input, textarea, select),
.record-item select {
	width: 100%;
	box-sizing: border-box;
	padding: 0.5rem;
	border: 1px solid var(--color-border);
	border-radius: var(--radius-sm);
	background: var(--color-surface);
	color: var(--color-ink);
	font: inherit;
}
.tool-form input[type="checkbox"] {
	width: auto;
	justify-self: start;
}
.tool-form textarea {
	resize: vertical;
}
.record-list {
	display: grid;
	gap: 0.7rem;
	margin: 0;
	padding: 0;
	list-style: none;
}
.record-item {
	display: grid;
	grid-template-columns: minmax(0, 1fr) minmax(9rem, 12rem);
	gap: 0.75rem;
	align-items: center;
	padding: 0.75rem 0;
	border-bottom: 1px solid var(--color-border);
}
.record-item.is-note {
	grid-template-columns: 1fr;
}
.record-item div {
	display: grid;
	gap: 0.2rem;
	min-width: 0;
}
.error-copy,
.success-copy,
.muted-copy {
	margin: 0;
}
.error-copy {
	color: var(--color-danger, #b91c1c);
}
.success-copy {
	color: var(--color-accent);
}
.session-tools.is-embedded {
	border: 0;
	background: transparent;
	margin: 0;
}
.is-embedded .tools-body {
	padding: 0;
}
@media (max-width: 900px) {
	.tools-grid,
	.tool-form,
	.record-item {
		grid-template-columns: minmax(0, 1fr);
	}
}
</style>
