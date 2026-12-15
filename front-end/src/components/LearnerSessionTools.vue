<script lang="ts" setup>
import { createReusableTemplate } from "@vueuse/core";
import { computed, nextTick, ref, watch } from "vue";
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
type LoadState = "idle" | "loading" | "ready" | "failed";
const scheduleState = ref<LoadState>("idle");
const notesState = ref<LoadState>("idle");
let scheduleRequest = 0;
let notesRequest = 0;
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
const [DefineNoteForm, NoteForm] = createReusableTemplate();
const statusEdit = ref<{ id: string; status: ScheduledSessionStatus } | null>(
	null
);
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

const inlineNote = computed(
	() => editor.value === "note" && !!noteSessionId.value
);
function classLabel(id: string, unlinked: boolean) {
	const session = scheduledSessions.value.find(item => item._id === id);
	return session
		? `${formatDateTime(session.startAt, session.timezone)} · ${id.slice(-6)}`
		: unlinked
			? "Unlinked"
			: "No class selected";
}

async function startNote(id: string, unlinked = false) {
	if (
		saving.value ||
		draftGenerating.value ||
		(id && !scheduledSessions.value.some(item => item._id === id))
	) {
		return;
	}
	if (
		(noteSessionId.value !== id || noteUnlinked.value !== unlinked) &&
		(noteForm.value.markdown.trim() || noteForm.value.subject.trim()) &&
		!(await confirmation.value?.ask(
			"Move this draft?",
			`${props.userName}: ${classLabel(noteSessionId.value, noteUnlinked.value)} → ${classLabel(id, unlinked)}`,
			"Move draft"
		))
	) {
		return;
	}
	noteSessionId.value = id;
	noteUnlinked.value = unlinked;
	if (selectedDay.value && !dateEdited.value)
		noteForm.value.sessionDate = selectedDay.value;
	editor.value = "note";
	await nextTick();
	const field = document.getElementById(`note-session-${props.userId}`);
	const focusTarget = unlinked
		? document.getElementById(`unlink-${props.userId}`)
		: field;
	focusTarget?.focus({ preventScroll: true });
	if (id)
		field?.closest(".record-item")?.scrollIntoView?.({ block: "start" });
}
function changeClass(event: Event) {
	const select = event.target as HTMLSelectElement;
	const proposed = select.value;
	select.value = noteSessionId.value;
	void startNote(proposed);
}
function changeUnlinked(event: Event) {
	const input = event.target as HTMLInputElement;
	input.checked = noteUnlinked.value;
	void startNote("", !noteUnlinked.value);
}
function studentNotes(notes: SessionNoteRecord[] = []) {
	return notes.filter(note => note.studentId === props.userId);
}

let savedScheduleDraft = JSON.stringify(scheduleForm.value);
const hasUnsavedChanges = computed(
	() =>
		JSON.stringify(scheduleForm.value) !== savedScheduleDraft ||
		(statusEdit.value &&
			scheduledSessions.value.some(
				item =>
					item._id === statusEdit.value?.id &&
					item.status !== statusEdit.value?.status
			)) ||
		!!noteForm.value.subject.trim() ||
		!!noteForm.value.markdown.trim()
);
defineExpose({
	hasUnsavedChanges,
	saving: computed(() => saving.value || draftGenerating.value)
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
			minute: "2-digit",
			timeZoneName: "short"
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

async function loadSchedule() {
	const id = props.userId;
	const token = ++scheduleRequest;
	scheduleState.value = "loading";
	try {
		const { data } = await api.get<{
			scheduledSessions: ScheduledSessionRecord[];
		}>(`/users/${id}/schedule`);
		if (id !== props.userId || token !== scheduleRequest) return;
		if (!Array.isArray(data.scheduledSessions))
			throw new Error("Invalid schedule");
		scheduledSessions.value = data.scheduledSessions;
		scheduleState.value = "ready";
	} catch {
		if (id === props.userId && token === scheduleRequest)
			scheduleState.value = "failed";
	}
}
async function loadNotes() {
	const id = props.userId;
	const token = ++notesRequest;
	notesState.value = "loading";
	try {
		const { data } = await api.get<{ sessionNotes: SessionNoteRecord[] }>(
			`/users/${id}/session-notes/recent`
		);
		if (id !== props.userId || token !== notesRequest) return;
		if (!Array.isArray(data.sessionNotes))
			throw new Error("Invalid history");
		recentSessionNotes.value = studentNotes(data.sessionNotes);
		notesState.value = "ready";
	} catch {
		if (id === props.userId && token === notesRequest)
			notesState.value = "failed";
	}
}
function loadSessionTools() {
	if (!props.userId || (!props.embedded && !opened.value)) return;
	if (scheduleState.value === "idle") void loadSchedule();
	if (notesState.value === "idle") void loadNotes();
}
watch(
	() => props.userId,
	() => {
		++scheduleRequest;
		++notesRequest;
		scheduledSessions.value = [];
		recentSessionNotes.value = [];
		scheduleState.value = "idle";
		notesState.value = "idle";
		noteSessionId.value = "";
		noteUnlinked.value = false;
		noteForm.value = {
			sessionDate: toDatetimeLocalValue(new Date()).slice(0, 10),
			subject: "",
			markdown: ""
		};
		editor.value = null;
		error.value = "";
		success.value = "";
		loadSessionTools();
	},
	{ immediate: true }
);
function onToggle(open: boolean) {
	opened.value = open;
	loadSessionTools();
}

async function createScheduledSession() {
	if (scheduleState.value !== "ready") return;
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
		statusEdit.value = null;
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
	if (draftGenerating.value || scheduleState.value !== "ready") return;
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
		if (Array.isArray(data.recentSessionNotes)) {
			++notesRequest;
			recentSessionNotes.value = studentNotes(data.recentSessionNotes);
			notesState.value = "ready";
		}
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
	<DefineNoteForm
		><form class="tool-form" @submit.prevent="createSessionNote">
			<label
				>Actual session
				<select
					:id="`note-session-${userId}`"
					:value="noteSessionId"
					:disabled="
						scheduleState !== 'ready' ||
						noteUnlinked ||
						saving ||
						draftGenerating
					"
					@change="changeClass"
				>
					<option value="">Select a scheduled session</option>
					<option
						v-for="session in scheduledSessions"
						:key="session._id"
						:value="session._id"
					>
						{{ classLabel(session._id, false) }}
					</option>
				</select>
			</label>
			<label
				><input
					:id="`unlink-${userId}`"
					:checked="noteUnlinked"
					:disabled="
						scheduleState !== 'ready' || saving || draftGenerating
					"
					type="checkbox"
					@change="changeUnlinked"
				/>
				Save without a class link</label
			>
			<p v-if="noteUnlinked" class="muted-copy">
				An administrator will need to review the missing class link.
			</p>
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
				<p v-if="noteSessionId && !selectedDay" role="alert">
					Check the class timezone and note date before continuing.
				</p>
				<p
					v-else-if="
						selectedDay && noteForm.sessionDate !== selectedDay
					"
					role="alert"
				>
					The selected class is on {{ selectedDay }}. The note and
					Zoom search use {{ noteForm.sessionDate }}.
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
				:disabled="
					scheduleState !== 'ready' || saving || draftGenerating
				"
				type="submit"
			>
				Save note only
			</button>
		</form></DefineNoteForm
	>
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
			<span v-if="scheduleState === 'ready'" class="summary-count">
				{{ upcomingSessionCount }} upcoming
			</span>
		</template>

		<div class="tools-body">
			<p v-if="notesState === 'loading'" role="status" class="muted-copy">
				Loading recent notes…
			</p>
			<p
				v-else-if="notesState === 'failed'"
				role="alert"
				class="error-copy"
			>
				Couldn’t load recent notes.
				<button
					type="button"
					class="btn-secondary btn"
					:disabled="saving"
					@click="loadNotes"
				>
					Retry notes
				</button>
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
					<p
						v-if="scheduleState === 'failed'"
						role="alert"
						class="error-copy"
					>
						Couldn’t load the class schedule. Reload it before
						saving a note.
						<button
							class="btn-secondary btn"
							type="button"
							@click="loadSchedule"
						>
							Retry schedule
						</button>
					</p>
					<p
						v-else-if="scheduleState !== 'ready'"
						role="status"
						class="muted-copy"
					>
						Loading schedule…
					</p>
					<p v-else-if="!scheduledSessions.length" class="muted-copy">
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
								<span>{{
									formatDateTime(
										session.startAt,
										session.timezone
									)
								}}</span>
								<small v-if="session.notes"
									>Internal: {{ session.notes }}</small
								>
							</div>
							<div>
								<form
									v-if="statusEdit?.id === session._id"
									class="status-edit"
									@submit.prevent="
										updateSessionStatus(
											session,
											statusEdit.status
										)
									"
								>
									<select
										v-model="statusEdit.status"
										:aria-label="statusSelectLabel(session)"
										:disabled="saving"
									>
										<option
											v-for="status in statusChoices"
											:key="status"
											:value="status"
										>
											{{ status }}
										</option>
									</select>
									<button
										type="submit"
										:disabled="
											saving ||
											statusEdit.status === session.status
										"
										class="btn-primary btn"
									>
										Save status
									</button>
									<button
										type="button"
										:disabled="saving"
										class="btn-secondary btn"
										@click="statusEdit = null"
									>
										Cancel
									</button>
								</form>
								<button
									v-else
									type="button"
									class="edit-status"
									:aria-label="statusSelectLabel(session)"
									:disabled="saving"
									@click="
										statusEdit = {
											id: session._id,
											status: session.status
										}
									"
								>
									{{ session.status }} · Edit
								</button>
								<small
									v-if="statusFeedback.id === session._id"
									role="status"
									>{{ statusFeedback.message }}</small
								>
								<button
									type="button"
									class="add-note"
									:disabled="saving || draftGenerating"
									@click="
										inlineNote &&
										noteSessionId === session._id
											? (editor = null)
											: startNote(session._id)
									"
								>
									{{
										inlineNote &&
										noteSessionId === session._id
											? "Close note"
											: "Add note"
									}}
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
							<div
								v-if="
									inlineNote && noteSessionId === session._id
								"
								class="tool-editor is-open inline-editor"
							>
								<NoteForm />
							</div>
						</li>
					</ul>
				</section>
				<section v-if="otherNotes.length" class="tool-panel">
					<div class="tool-heading">
						<h3>
							{{
								scheduleState === "ready"
									? "Other recent notes"
									: "Recent notes"
							}}
						</h3>
					</div>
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
										? scheduleState === "ready"
											? "Class outside this list"
											: "Linked class"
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
					v-if="scheduleState === 'ready'"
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
							:disabled="
								scheduleState !== 'ready' ||
								saving ||
								draftGenerating
							"
							type="submit"
						>
							Add schedule item
						</button>
					</form>
				</WorkspaceDisclosure>

				<WorkspaceDisclosure
					v-if="!inlineNote"
					class="tool-panel tool-editor"
					:open="editor === 'note'"
					@update:open="editor = $event ? 'note' : null"
				>
					<template #label>{{
						noteForm.markdown || noteForm.subject
							? "Resume note"
							: "Save a note without email"
					}}</template>
					<NoteForm />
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
	align-self: end;
	gap: 0.55rem;
	min-height: 2.75rem;
}
.tool-form .is-wide {
	display: grid;
	gap: 0.5rem;
	min-width: 0;
}
.inline-editor {
	grid-column: 1/-1;
}
.status-edit {
	display: flex;
	flex-wrap: wrap;
	gap: 0.4rem;
}
.edit-status {
	font: inherit;
	text-transform: capitalize;
	border: 0;
	background: transparent;
	color: var(--color-ink-soft);
	cursor: pointer;
	padding: 0.35rem;
}
.add-note {
	color: var(--color-accent);
	cursor: pointer;
	padding: 0.4rem;
	border: none;
	background: transparent;
}
.record-item {
	scroll-margin-top: calc(var(--site-header-height, 0px) + 4rem);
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
.tool-form :is(input:not([type="checkbox"]), textarea, select),
.record-item select {
	width: 100%;
}
.tool-form input[type="checkbox"] {
	flex: none;
	width: 1rem;
	height: 1rem;
	margin: 0;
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
.record-item > div {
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
	color: var(--color-error-text);
}
.success-copy {
	color: var(--color-success-text);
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
