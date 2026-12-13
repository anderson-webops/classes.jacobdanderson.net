<script lang="ts" setup>
import type { AdminRecipient } from "@/modules/adminRecipients";
import { useEventListener } from "@vueuse/core";
import DOMPurify from "dompurify";
import { marked } from "marked";
import { computed, inject, nextTick, onMounted, ref, watch } from "vue";
import { onBeforeRouteLeave, routeLocationKey } from "vue-router";
import { api } from "@/api";
import AdminWorkspaceShell from "@/components/AdminWorkspaceShell.vue";
import SessionNoteGenerate from "@/components/SessionNoteGenerate.vue";
import StaffConfirmation from "@/components/StaffConfirmation.vue";
import { fetchAdminRecipients } from "@/modules/adminRecipients";
import { retainNoteSendIntent } from "@/modules/sessionNoteSendIntent";

// allow single newlines to render as <br> and keep GitHub-flavored markdown
marked.setOptions({ breaks: true, gfm: true });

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
	updatedAt: string;
}

interface SendMailResponse {
	operationId?: string;
	evidenceStatus?: string;
	statusReason?: string;
	sendingPaused?: boolean;
	archivalStatus?: string | null;
	ok: boolean;
}

const to = ref("");
const subject = ref("");
const md = ref("");
const activeAction = ref<"save" | "send" | "check" | null>(null);
const busy = computed(() => activeAction.value !== null);
const draftGenerating = ref(false);
const sendValidation = ref("");
const noteStudentId = ref("");
const pendingStudentId = ref<string | null>(null);
const requestedStudentInvalid = ref(false);
const noteRoute = inject(routeLocationKey, null);

const noteStudents = ref<
	{ studentId: string; name: string; recipientName?: string | null }[]
>([]);
const selectedStudent = computed(() =>
	noteStudents.value.find(
		student => student.studentId === noteStudentId.value
	)
);
const noteStudentsLoading = ref(false);
const noteStudentsError = ref("");
const noteOperation = ref<SendMailResponse | null>(null);
const sendingStatus = ref<"checking" | "paused" | "not-paused" | "unavailable">(
	"checking"
);
let pendingNoteSend: { signature: string; key: string; noteId: string } | null =
	null;
const previewOpen = ref(false);
const adminRecipients = ref<AdminRecipient[]>([]);
const recipientsLoading = ref(false);
const recipientsError = ref("");

const subjectDate = ref("");
const recencyLabels = ["Most recent", "2nd most recent", "3rd most recent"];

const result = ref<{ message: string; success?: boolean } | null>(null);
const recentSessionNotes = ref<SessionNoteRecord[]>([]);
const recentNotesLoading = ref(false);
const recentNotesError = ref("");
let recentNotesRequestToken = 0;
const draftSignature = computed(() =>
	JSON.stringify([
		noteStudentId.value,
		to.value,
		subjectDate.value,
		subject.value,
		md.value
	])
);
let trackedDraftSignature = "";
const leaveConfirmation = ref<InstanceType<typeof StaffConfirmation>>();
const hasDraft = computed(() =>
	Boolean(
		md.value.trim() ||
		subjectDate.value ||
		subject.value.trim() ||
		pendingNoteSend ||
		(noteOperation.value && !isConfirmedSend(noteOperation.value))
	)
);
function canSaveOnExit() {
	return (
		!busy.value &&
		!draftGenerating.value &&
		!noteStudentsLoading.value &&
		!noteStudentsError.value &&
		!requestedStudentInvalid.value &&
		!pendingNoteSend &&
		(!noteOperation.value || isConfirmedSend(noteOperation.value)) &&
		!!selectedStudent.value &&
		!!parseDateIso(subjectDate.value) &&
		!!md.value.trim()
	);
}
async function saveBeforeLeaving() {
	if (!canSaveOnExit()) return false;
	pendingStudentId.value = null;
	await submitNote("save");
	return result.value?.success === true && !hasDraft.value;
}
async function saveAndSwitch() {
	const nextStudent = pendingStudentId.value;
	if (nextStudent !== null && (await saveBeforeLeaving()))
		applyNoteStudent(nextStudent);
}
onBeforeRouteLeave(async () => {
	if (busy.value || draftGenerating.value) return false;
	if (!hasDraft.value) return true;
	return (
		(await leaveConfirmation.value?.ask(
			"Leave this note?",
			selectedStudent.value && canSaveOnExit()
				? `Save this note for ${recipientLabel(selectedStudent.value)} before leaving?`
				: "Leaving discards this draft and any send reference.",
			"Discard and leave"
		)) ?? false
	);
});
useEventListener("beforeunload", event => {
	if (busy.value || draftGenerating.value || hasDraft.value) {
		event.preventDefault();
		event.returnValue = true;
	}
});

function clearComposer() {
	md.value = "";
	subjectDate.value = "";
	subject.value = "";
	previewOpen.value = false;
	pendingNoteSend = null;
}

function requestNoteStudent(studentId: string) {
	if (busy.value) return;
	if (
		studentId &&
		!noteStudents.value.some(student => student.studentId === studentId)
	) {
		requestedStudentInvalid.value = true;
		result.value = {
			message:
				"Requested student identity is unavailable. Select a verified student."
		};
		return;
	}
	requestedStudentInvalid.value = false;
	if (studentId === noteStudentId.value) return;
	if (noteStudentId.value && hasDraft.value) {
		pendingStudentId.value = studentId;
		return;
	}
	applyNoteStudent(studentId);
}
function applyNoteStudent(studentId: string) {
	const switchingStudent = Boolean(noteStudentId.value);
	if (switchingStudent) clearComposer();
	pendingNoteSend = null;
	trackedDraftSignature = "";
	noteOperation.value = null;
	pendingStudentId.value = null;
	result.value = null;
	noteStudentId.value = studentId;
}
watch(
	() => noteRoute?.query.student,
	studentId => {
		if (typeof studentId === "string" && noteStudents.value.length)
			requestNoteStudent(studentId);
	}
);

watch(noteStudentId, async () => {
	resetRecentSessionNotes();
	await loadRecentSessionNotes();
});
async function checkNoteOperation() {
	const operationId = noteOperation.value?.operationId;
	if (!operationId || busy.value || draftGenerating.value) return;
	activeAction.value = "check";
	try {
		const { data } = await api.get<SendMailResponse>(
			`/admin-mail/session-notes/operations/${operationId}`
		);
		if (data.operationId !== operationId)
			throw new Error("Invalid operation");
		applyNoteOperation(data);
	} catch {
		result.value = {
			message: `Send status is unavailable. Keep reference ${operationId} and do not send again.`
		};
	} finally {
		activeAction.value = null;
	}
}

function isConfirmedSend(operation: SendMailResponse) {
	return (
		operation.ok === true && operation.evidenceStatus === "smtp_accepted"
	);
}

function applyNoteOperation(operation: SendMailResponse) {
	noteOperation.value = operation;
	if (typeof operation.sendingPaused === "boolean") {
		sendingStatus.value = operation.sendingPaused ? "paused" : "not-paused";
	}
	const success = isConfirmedSend(operation);
	result.value = { message: describeNoteOperation(operation), success };
	if (success) {
		if (draftSignature.value === trackedDraftSignature) clearComposer();
		void loadRecentSessionNotes();
	}
}

function describeNoteOperation(operation: SendMailResponse): string {
	const reference = `Operation ${operation.operationId}: `;
	if (operation.evidenceStatus === "queued") {
		return operation.sendingPaused
			? `${reference}Queued while session-note sending is paused. Operator activation is required before another SMTP attempt. No SMTP acceptance is recorded. Do not submit again.`
			: `${reference}Queued; SMTP has not accepted the message. Check this operation before taking further action. Do not submit again.`;
	}
	if (isConfirmedSend(operation)) {
		if (operation.archivalStatus === "archived") {
			return "Session note sent.";
		}
		const archive =
			operation.archivalStatus === "review_required"
				? "The Sent copy needs review."
				: "The Sent copy is not yet confirmed.";
		return `Session note sent. ${archive} Reference: ${operation.operationId}.`;
	}
	if (
		operation.evidenceStatus === "smtp_rejected" ||
		operation.evidenceStatus === "send_failed"
	) {
		return `${reference}Delivery was not accepted or dispatch failed. Review the operation before any audited retry; do not create a new send.`;
	}
	return `${reference}Delivery outcome is unconfirmed. Keep this reference and do not send again without review.`;
}

// helper to render + sanitize MD -> HTML
function renderPreview(markdown: string): string {
	const raw = marked.parse(markdown);
	if (typeof raw !== "string") return "";
	return DOMPurify.sanitize(raw);
}

const livePreviewHtml = computed(() => renderPreview(md.value));
const selectedRecipientName = computed(
	() =>
		selectedStudent.value?.recipientName ||
		selectedStudent.value?.name ||
		""
);
const selectedRecipient = computed(() =>
	adminRecipients.value.find(
		recipient =>
			recipient.name.trim().toLowerCase() ===
			selectedRecipientName.value.trim().toLowerCase()
	)
);
const primaryEmail = computed(() => selectedRecipient.value?.emails[0] ?? "");
const ccEmails = computed(() =>
	(selectedRecipient.value?.emails.slice(1) ?? []).filter(Boolean)
);

const hasSelectedRecipient = computed(() => !!selectedStudent.value);
const duplicateRecipient = computed(() => {
	const student = selectedStudent.value;
	return student && recipientLabel(student) !== student.name
		? recipientLabel(student)
		: "";
});
const recentNotesHeading = computed(() =>
	selectedStudent.value
		? `Recent session notes for ${selectedStudent.value.name}`
		: "Recent session notes"
);
function recipientLabel(student: { studentId: string; name: string }) {
	return noteStudents.value.filter(
		other =>
			other.name.trim().toLowerCase() ===
			student.name.trim().toLowerCase()
	).length > 1
		? `${student.name} · ${student.studentId.slice(-6)}`
		: student.name;
}

watch(
	selectedRecipient,
	() => {
		const recip = selectedRecipient.value;
		if (!recip) {
			to.value = "";
			return;
		}
		const [primary, ...cc] = recip.emails;
		to.value = [primary, ...cc].filter(Boolean).join(", ");
	},
	{ deep: true, immediate: true }
);

watch(
	subjectDate,
	(value, previous) => {
		if (
			!subject.value.trim() ||
			subject.value === formatSessionSubject(previous)
		) {
			subject.value = formatSessionSubject(value);
		}
	},
	{ flush: "sync" }
);

async function loadAdminRecipientList() {
	recipientsLoading.value = true;
	recipientsError.value = "";
	try {
		adminRecipients.value = await fetchAdminRecipients();
	} catch (error: any) {
		adminRecipients.value = [];
		recipientsError.value =
			error?.response?.data?.message ??
			error?.message ??
			"Unable to load saved recipients.";
	} finally {
		recipientsLoading.value = false;
	}
}

async function loadNoteStudents() {
	noteStudentsLoading.value = true;
	noteStudentsError.value = "";
	try {
		const { data } = await api.get("/admin-mail/session-notes/identities");
		noteStudents.value = data.students ?? [];
		const requested = noteRoute
			? noteRoute.query.student
			: new URLSearchParams(window.location.search).get("student");
		if (typeof requested === "string" && requested)
			requestNoteStudent(requested);
	} catch {
		noteStudentsError.value = "Unable to load recipients. Please retry.";
	} finally {
		noteStudentsLoading.value = false;
	}
}

async function reloadRecipients() {
	await loadAdminRecipientList();
	await loadNoteStudents();
}
async function loadSendingStatus() {
	try {
		const { data } = await api.get<{ sendingPaused: boolean }>(
			"/admin-mail/session-notes/sending-status"
		);
		sendingStatus.value =
			data.sendingPaused === true
				? "paused"
				: data.sendingPaused === false
					? "not-paused"
					: "unavailable";
	} catch {
		sendingStatus.value = "unavailable";
	}
}
onMounted(() => {
	void reloadRecipients();
	void loadSendingStatus();
});

function clearRecipient() {
	requestNoteStudent("");
}

function resetRecentSessionNotes() {
	recentSessionNotes.value = [];
	recentNotesLoading.value = false;
	recentNotesError.value = "";
}

function parseRecipients(raw: string) {
	const parts = raw
		.split(",")
		.map(part => part.trim())
		.filter(Boolean);
	return {
		to: parts[0] ?? "",
		cc: parts.slice(1)
	};
}

function formatSessionSubject(value: string) {
	const parts = parseDateParts(value);
	if (!parts) return "";
	const month = String(parts.month).padStart(2, "0");
	const day = String(parts.day).padStart(2, "0");
	return `Session Notes (${month}/${day})`;
}

const sessionDateFormatter = new Intl.DateTimeFormat("en-US", {
	timeZone: "UTC",
	month: "short",
	day: "numeric",
	year: "numeric"
});

const sessionTimestampFormatter = new Intl.DateTimeFormat("en-US", {
	month: "short",
	day: "numeric",
	year: "numeric",
	hour: "numeric",
	minute: "2-digit"
});

function formatSessionDate(value: string) {
	const parsed = new Date(value);
	if (Number.isNaN(parsed.getTime())) return value;
	return sessionDateFormatter.format(parsed);
}

function formatTimestamp(value: string) {
	const parsed = new Date(value);
	if (Number.isNaN(parsed.getTime())) return value;
	return sessionTimestampFormatter.format(parsed);
}

async function loadRecentSessionNotes() {
	// Saved versions belong to the selected student, even when siblings share a mailbox.
	if (!noteStudentId.value) {
		resetRecentSessionNotes();
		return;
	}
	const studentId = noteStudentId.value;
	const requestToken = ++recentNotesRequestToken;
	recentNotesLoading.value = true;
	recentNotesError.value = "";
	try {
		const { data } = await api.get<{ sessionNotes: SessionNoteRecord[] }>(
			`/users/${studentId}/session-notes/recent`
		);
		if (
			requestToken !== recentNotesRequestToken ||
			studentId !== noteStudentId.value
		) {
			return;
		}
		recentSessionNotes.value = (data.sessionNotes ?? []).filter(
			(note: SessionNoteRecord) => note.studentId === studentId
		);
	} catch {
		if (
			requestToken === recentNotesRequestToken &&
			studentId === noteStudentId.value
		) {
			recentNotesError.value =
				"Saved notes unavailable for this student.";
		}
	} finally {
		if (
			requestToken === recentNotesRequestToken &&
			studentId === noteStudentId.value
		) {
			recentNotesLoading.value = false;
		}
	}
}

const invalidField = ref("");
watch([to, subject, subjectDate, md, noteStudentId, pendingStudentId], () => {
	sendValidation.value = "";
	invalidField.value = "";
});

async function showNoteValidation(message: string, fieldId: string) {
	sendValidation.value = message;
	invalidField.value = fieldId;
	if (fieldId === "markdown-input") previewOpen.value = false;
	await nextTick();
	document.getElementById(fieldId)?.focus();
}

async function submitNote(action: "save" | "send") {
	if (draftGenerating.value || busy.value) return;
	const actionLabel = action === "save" ? "saving" : "sending";
	if (noteStudentsLoading.value || noteStudentsError.value) {
		return showNoteValidation(
			noteStudentsError.value ||
				"Recipients are still loading. Please try again.",
			"recipient-select"
		);
	}
	if (!selectedStudent.value || requestedStudentInvalid.value) {
		return showNoteValidation(
			`Select a recipient before ${actionLabel}.`,
			"recipient-select"
		);
	}
	if (pendingStudentId.value !== null) {
		return showNoteValidation(
			`Keep the current recipient or confirm the change before ${actionLabel}.`,
			"recipient-select"
		);
	}
	if (action === "send" && !to.value.trim()) {
		return showNoteValidation(
			"No saved recipient address is available. Update this student's recipient in People before sending.",
			"recipient-select"
		);
	}
	const sessionDateIso = parseDateIso(subjectDate.value);
	if (!sessionDateIso) {
		return showNoteValidation(
			`Choose a class date before ${actionLabel}.`,
			"subject-date-input"
		);
	}
	if (action === "send" && !subject.value.trim()) {
		return showNoteValidation(
			"Enter a subject before sending.",
			"subject-input"
		);
	}
	if (!md.value.trim()) {
		return showNoteValidation(
			`Write the note before ${actionLabel}.`,
			"markdown-input"
		);
	}
	sendValidation.value = "";
	result.value = null;
	activeAction.value = action;
	const submittedDraft = draftSignature.value;
	const curTo = to.value.trim();
	const curSubject = subject.value.trim();
	const curMd = md.value;
	const payload = {
		to: curTo,
		subject: curSubject,
		md: curMd,
		sessionDate: sessionDateIso,
		recipientName: selectedRecipientName.value
	};
	const identity = {
		studentId: noteStudentId.value,
		scheduledSessionId: undefined,
		unlinked: true
	};
	const saveToProfile = async () => {
		const recipients = parseRecipients(curTo);
		const { data } = await api.post<{ sessionNote: SessionNoteRecord }>(
			`/users/${identity.studentId}/session-notes`,
			{
				...identity,
				sessionDate: sessionDateIso.slice(0, 10),
				subject: curSubject,
				markdown: curMd,
				...(action === "send" && {
					primaryEmail: recipients.to,
					ccEmails: recipients.cc
				})
			}
		);
		if (
			!/^[a-f0-9]{24}$/.test(data.sessionNote?._id ?? "") ||
			data.sessionNote.studentId !== identity.studentId
		) {
			throw new Error("Invalid saved note confirmation");
		}
		return data.sessionNote._id;
	};
	try {
		if (action === "save") {
			await saveToProfile();
			if (draftSignature.value === submittedDraft) clearComposer();
			result.value = {
				message: "Session note saved to the profile.",
				success: true
			};
			void loadRecentSessionNotes();
			return;
		}
		const signature = JSON.stringify({
			...payload,
			...identity,
			selectedSavedNoteId: ""
		});
		if (!pendingNoteSend || pendingNoteSend.signature !== signature) {
			pendingNoteSend = await retainNoteSendIntent(
				signature,
				saveToProfile
			);
		}
		const { data } = await api.post<SendMailResponse>(
			"/admin-mail/send",
			{
				...payload,
				...identity,
				noteId: pendingNoteSend.noteId,
				idempotencyKey: pendingNoteSend.key
			},
			{ withCredentials: true }
		);
		if (!data?.operationId) throw new Error("Invalid send confirmation");
		trackedDraftSignature = submittedDraft;
		applyNoteOperation(data);
	} catch {
		result.value = {
			message:
				action === "save"
					? "Saving could not be confirmed. Your draft is still here."
					: "Sending could not be confirmed. Keep this draft and do not create a separate send."
		};
	} finally {
		activeAction.value = null;
	}
}
function parseDateParts(value: string) {
	const [yearStr, monthStr, dayStr] = value.split("-");
	const year = Number(yearStr);
	const month = Number(monthStr);
	const day = Number(dayStr);
	if (!year || !month || !day) return null;
	return { year, month, day };
}

function parseDateIso(value: string): string | null {
	const parts = parseDateParts(value);
	if (!parts) return null;
	// store at UTC noon to avoid timezone shifts presenting as previous day
	return new Date(
		Date.UTC(parts.year, parts.month - 1, parts.day, 12)
	).toISOString();
}
</script>

<template>
	<AdminWorkspaceShell title="Session notes">
		<StaffConfirmation ref="leaveConfirmation" v-slot="{ respond }">
			<button
				v-if="canSaveOnExit()"
				class="btn-primary btn"
				type="button"
				@click="respond(saveBeforeLeaving())"
			>
				Save without email and leave
			</button>
		</StaffConfirmation>
		<section class="wrap">
			<div class="mail-card">
				<div class="field-grid">
					<div class="field">
						<label for="recipient-select">Recipient</label>
						<div class="recipient-row">
							<select
								id="recipient-select"
								class="staff-select"
								:value="noteStudentId"
								:disabled="
									busy ||
									noteStudentsLoading ||
									recipientsLoading
								"
								@change="
									requestNoteStudent(
										($event.target as HTMLSelectElement)
											.value
									)
								"
							>
								<option disabled value="">
									Select a person
								</option>
								<option
									v-for="student in noteStudents"
									:key="student.studentId"
									:value="student.studentId"
								>
									{{ recipientLabel(student) }}
								</option>
							</select>
							<button
								v-if="noteStudentId"
								class="clear-recipient"
								:disabled="busy"
								type="button"
								aria-label="Clear recipient"
								title="Clear recipient"
								@click="clearRecipient"
							>
								×
							</button>
						</div>
						<p
							v-if="recipientsLoading || noteStudentsLoading"
							class="hint"
						>
							Loading recipients…
						</p>
						<div
							v-else-if="recipientsError || noteStudentsError"
							role="alert"
						>
							{{ recipientsError || noteStudentsError }}
							<button type="button" @click="reloadRecipients">
								Retry recipients
							</button>
						</div>
						<div
							v-if="pendingStudentId !== null"
							class="student-context-confirmation"
							role="alert"
						>
							<p>
								Changing recipients clears this draft and any
								send reference.
							</p>
							<button
								v-if="canSaveOnExit()"
								type="button"
								@click="saveAndSwitch"
							>
								Save without email and switch
							</button>
							<button
								class="discard-recipient"
								type="button"
								@click="applyNoteStudent(pendingStudentId!)"
							>
								Discard draft and switch recipient
							</button>
							<button
								type="button"
								@click="pendingStudentId = null"
							>
								Keep current recipient
							</button>
						</div>
						<p v-if="requestedStudentInvalid" role="alert">
							The requested student is unavailable. Select a
							recipient before continuing.
						</p>
					</div>
					<div class="field">
						<label for="subject-date-input">Class date</label>
						<input
							id="subject-date-input"
							v-model="subjectDate"
							:aria-invalid="
								invalidField === 'subject-date-input'
							"
							:aria-describedby="
								invalidField === 'subject-date-input'
									? 'send-validation'
									: undefined
							"
							type="date"
							:disabled="busy"
						/>
						<p
							v-if="
								invalidField === 'subject-date-input' &&
								sendValidation
							"
							id="send-validation"
							role="alert"
						>
							{{ sendValidation }}
						</p>
					</div>
					<div class="field subject-group">
						<label for="subject-input">Subject</label>
						<input
							id="subject-input"
							v-model="subject"
							placeholder="Session Notes (MM/DD)"
							aria-label="Email subject"
							:disabled="busy"
						/>
					</div>
					<div v-if="hasSelectedRecipient" class="recipient-preview">
						<span
							><strong>To:</strong>
							{{ primaryEmail || "—" }}</span
						>
						<span v-if="ccEmails.length">
							<strong>CC:</strong> {{ ccEmails.join(", ") }}
						</span>
					</div>
				</div>
				<div class="editor-toolbar">
					<div
						class="composer-view-controls"
						role="group"
						aria-label="Session note view"
					>
						<button
							type="button"
							data-testid="compose-toggle"
							:aria-pressed="!previewOpen"
							aria-controls="note-composer"
							@click="previewOpen = false"
						>
							Compose
						</button>
						<button
							type="button"
							data-testid="preview-toggle"
							:aria-pressed="previewOpen"
							:aria-controls="
								previewOpen ? 'note-preview' : undefined
							"
							@click="previewOpen = true"
						>
							Preview
						</button>
					</div>
					<SessionNoteGenerate
						v-show="!previewOpen"
						class="composer-tools"
						hide-label
						:student-id="
							pendingStudentId === null ? noteStudentId : ''
						"
						:student-name="selectedStudent?.name ?? ''"
						:class-date="subjectDate"
						:markdown="md"
						editor-id="markdown-input"
						:disabled="busy"
						@generated="md = $event"
						@busy="draftGenerating = $event"
					/>
				</div>
				<div v-show="!previewOpen" id="note-composer">
					<textarea
						id="markdown-input"
						v-model="md"
						placeholder="Write session notes…"
						data-testid="md-input"
						:disabled="busy"
					></textarea>
				</div>
				<div
					v-if="previewOpen"
					id="note-preview"
					class="preview-pane"
					role="region"
					aria-label="Note preview"
					data-testid="live-preview"
				>
					<div
						class="preview-body"
						data-testid="live-preview-body"
						v-html="livePreviewHtml"
					/>
				</div>
				<div class="mail-card__footer">
					<p
						v-if="result"
						class="result"
						:role="result.success ? 'status' : 'alert'"
					>
						{{ result.message }}
					</p>
					<p
						v-if="sendingStatus === 'paused'"
						class="hint"
						role="status"
					>
						Sending is paused. Queued email waits until sending
						resumes.
					</p>
					<p
						v-else-if="sendingStatus === 'unavailable'"
						class="hint"
						role="status"
					>
						Sending status is unavailable. Check the result before
						submitting again.
					</p>
					<p
						v-if="
							sendValidation &&
							invalidField !== 'subject-date-input'
						"
						id="send-validation"
						role="alert"
					>
						{{ sendValidation }}
					</p>
					<button
						v-if="
							noteOperation &&
							(!isConfirmedSend(noteOperation) ||
								noteOperation.archivalStatus !== 'archived')
						"
						type="button"
						class="ghost-btn"
						:disabled="busy || draftGenerating"
						@click="checkNoteOperation"
					>
						Check send status
					</button>
					<strong v-if="duplicateRecipient">{{
						duplicateRecipient
					}}</strong>
					<div class="mail-card__actions">
						<button
							type="button"
							class="ghost-btn save-note-btn"
							:disabled="busy || draftGenerating"
							:aria-describedby="
								sendValidation ? 'send-validation' : undefined
							"
							@click="submitNote('save')"
						>
							{{
								activeAction === "save"
									? "Saving…"
									: "Save without email"
							}}
						</button>
						<button
							type="button"
							class="send-btn"
							:disabled="busy || draftGenerating"
							:aria-describedby="
								sendValidation ? 'send-validation' : undefined
							"
							@click="submitNote('send')"
						>
							{{
								activeAction === "send"
									? "Submitting…"
									: sendingStatus === "not-paused"
										? "Send"
										: sendingStatus === "paused"
											? "Queue email"
											: "Submit note"
							}}
						</button>
					</div>
				</div>
			</div>

			<section
				v-if="hasSelectedRecipient"
				class="history-card"
				aria-labelledby="recent-notes-heading"
			>
				<h2 id="recent-notes-heading">{{ recentNotesHeading }}</h2>
				<div id="recent-notes">
					<p
						v-if="recentNotesLoading"
						role="status"
						class="history-card__empty"
					>
						Loading recent session notes…
					</p>
					<p
						v-else-if="recentNotesError"
						role="alert"
						class="history-card__empty"
					>
						{{ recentNotesError }}
					</p>
					<p
						v-else-if="recentSessionNotes.length === 0"
						role="status"
						class="history-card__empty"
					>
						No saved session notes were found for this recipient
						yet.
					</p>
					<div v-else class="history-card__list">
						<article
							v-for="(note, index) in recentSessionNotes"
							:key="note._id"
							class="history-note"
						>
							<header class="history-note__header">
								<div>
									<time :datetime="note.sessionDate">{{
										formatSessionDate(note.sessionDate)
									}}</time>
									<h3>{{ note.subject }}</h3>
								</div>
								<span class="history-note__badge">{{
									recencyLabels[index]
								}}</span>
							</header>
							<p class="history-note__meta">
								<template v-if="note.primaryEmail"
									>Recipients: {{ note.primaryEmail
									}}<template v-if="note.ccEmails.length">
										· CC
										{{ note.ccEmails.join(", ") }}</template
									>
									·
								</template>
								Saved {{ formatTimestamp(note.createdAt) }}
							</p>
							<div
								class="history-note__body"
								v-html="renderPreview(note.markdown)"
							/>
						</article>
					</div>
				</div>
			</section>
		</section>
	</AdminWorkspaceShell>
</template>

<style scoped>
.wrap {
	display: grid;
	gap: 1.5rem;
	grid-template-columns: minmax(0, 1fr);
	color: var(--color-ink);
}
.mail-card,
.history-card,
.field,
.recipient-row,
.history-card__list {
	min-width: 0;
	display: grid;
	gap: 0.55rem;
}
.mail-card,
.history-card {
	gap: 0.9rem;
	overflow-wrap: anywhere;
}
.field-grid {
	display: grid;
	grid-template-columns: minmax(0, 1fr) 13rem minmax(0, 1fr);
	gap: 0.5rem 1rem;
	align-items: start;
}
label {
	font-weight: 600;
	font-size: 0.95rem;
}
input,
select,
textarea,
.preview-pane {
	min-width: 0;
	width: 100%;
	box-sizing: border-box;
	border: 1px solid var(--color-border-strong);
	border-radius: var(--radius-sm);
	background: var(--color-surface);
	color: var(--color-ink);
	padding: 0.55rem 0.7rem;
	font: inherit;
}
input,
select {
	height: 2.75rem;
}
input[type="date"] {
	-webkit-text-fill-color: var(--color-ink);
	text-align: left;
}
input[type="date"]::-webkit-date-and-time-value {
	color: var(--color-ink);
	text-align: left;
}
.editor-toolbar {
	display: grid;
	grid-template-columns: auto minmax(0, 1fr);
	align-items: center;
	gap: 0.5rem;
}
.editor-toolbar .composer-tools {
	display: contents;
}
.composer-tools :deep(> *) {
	grid-column: 1 / -1;
}
.composer-tools :deep(.note-generation__header) {
	grid-area: 1 / 2;
	justify-content: flex-end;
}
textarea,
.preview-pane {
	display: block;
	height: clamp(14rem, 38dvh, 25rem);
	resize: vertical;
	line-height: 1.55;
	overflow: auto;
	padding: 0.85rem 1rem;
}
textarea {
	font-family: ui-monospace, Menlo, Consolas, monospace;
}
.recipient-preview,
.hint,
.history-note__meta,
.history-card__empty {
	color: var(--color-ink-soft);
	font-size: 0.92rem;
	line-height: 1.45;
	margin: 0;
}
.composer-view-controls,
.mail-card__actions,
.student-context-confirmation,
.mail-card__footer {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 0.5rem;
}
.student-context-confirmation p,
.mail-card__footer p {
	margin: 0;
	flex-basis: 100%;
}
.mail-card__footer {
	padding-bottom: env(safe-area-inset-bottom);
}
.mail-card__actions {
	margin-inline-start: auto;
}
button {
	border: 1px solid var(--color-border-strong);
	border-radius: var(--radius-sm);
	color: inherit;
	background: transparent;
	cursor: pointer;
	padding: 0.5rem 0.85rem;
	font: inherit;
	font-weight: 600;
	min-height: 2.5rem;
}
button:enabled:hover,
.composer-view-controls [aria-pressed="true"] {
	background: var(--color-accent-soft);
	color: var(--color-accent);
	border-color: var(--color-accent);
}
.student-context-confirmation .discard-recipient,
[role="alert"] {
	color: var(--color-error-text);
}
.student-context-confirmation button {
	color: var(--color-ink);
}
.result[role="status"] {
	color: var(--color-success-text);
}
.send-btn {
	background: #1f639b;
	color: white;
	min-width: 6rem;
}
.send-btn:enabled:hover {
	background: #17476f;
	color: white;
}
button:disabled {
	opacity: 0.65;
	cursor: not-allowed;
}
.recipient-row {
	display: flex;
	gap: 0.25rem;
}
.recipient-row .clear-recipient {
	flex: 0 0 2.5rem;
	padding: 0;
	font-size: 1.25rem;
	border-color: transparent;
	color: var(--color-ink-soft);
}
.recipient-preview {
	grid-column: 1 / -1;
	display: flex;
	flex-wrap: wrap;
	gap: 0.2rem 1rem;
}
.history-card {
	border-top: 1px solid var(--color-border);
	padding-top: 1.25rem;
}
.history-card h2 {
	font-size: 1.35rem;
	line-height: 1.3;
}
.history-card__list {
	gap: 1rem;
}
.history-note {
	min-width: 0;
	background: var(--color-surface);
	border: 1px solid var(--color-border);
	border-radius: var(--radius-sm);
	padding: clamp(0.9rem, 2vw, 1.25rem);
}
.history-note__header {
	display: flex;
	justify-content: space-between;
	align-items: flex-start;
	flex-wrap: wrap;
	gap: 0.5rem;
	margin-bottom: 0.4rem;
}
.history-note__header time {
	font-size: 0.9rem;
	font-weight: 600;
	color: var(--color-accent);
}
.history-note__header h3 {
	font: 600 1.125rem/1.4 var(--font-sans);
	margin-top: 0.15rem;
}
.history-note__badge {
	border-radius: var(--radius-pill);
	padding: 0.25rem 0.7rem;
	background: var(--color-accent-soft);
	color: var(--color-accent-strong);
	font-size: 0.86rem;
	font-weight: 600;
}
.history-note__body {
	margin-top: 1rem;
	max-width: 80ch;
	line-height: 1.6;
}
.history-note__body :deep(a),
.preview-body :deep(a) {
	color: var(--color-link);
	text-decoration: underline;
}
@media (max-width: 55rem) {
	.field-grid {
		grid-template-columns: minmax(0, 1fr) 12rem;
	}
	.subject-group {
		grid-column: 1 / -1;
	}
}
@media (max-width: 35rem) {
	.field-grid {
		grid-template-columns: minmax(0, 1fr);
		gap: 0.5rem;
	}
	input,
	select,
	button {
		padding: 0.5rem 0.6rem;
	}
	.composer-view-controls,
	.composer-tools :deep(button) {
		font-size: 0.9rem;
	}
	.recipient-preview {
		font-size: 0.875rem;
	}
	.mail-card__actions {
		width: 100%;
	}
	.mail-card__actions button {
		flex: auto;
	}
}
@media (max-width: 19rem) {
	.composer-tools :deep(.note-generation__header) {
		grid-area: auto / 1 / auto / -1;
		justify-content: start;
	}
}
.history-note__body :deep(p),
.history-note__body :deep(blockquote),
.preview-body :deep(p),
.preview-body :deep(blockquote) {
	margin: 0.6em 0;
}

.history-note__body :deep(ul),
.history-note__body :deep(ol),
.preview-body :deep(ul),
.preview-body :deep(ol) {
	margin: 0.75em 0 0.75em 0.25rem;
	padding-inline-start: 1.65rem;
	list-style-position: outside;
}

.history-note__body :deep(li),
.preview-body :deep(li) {
	padding-inline-start: 0.25rem;
}

.history-note__body :deep(li + li),
.preview-body :deep(li + li) {
	margin-top: 0.4em;
}

.history-note__body :deep(code),
.preview-body :deep(code) {
	background: var(--color-accent-soft);
	color: var(--color-ink-strong);
	padding: 0.1em 0.35em;
	border-radius: 4px;
}
.history-note__body :deep(pre),
.preview-body :deep(pre) {
	background: var(--color-surface-inset);
	color: var(--color-ink);
	border-radius: 10px;
	padding: 12px;
	overflow-x: auto;
	margin: 0.8em 0;
}
.history-note__body :deep(pre code),
.preview-body :deep(pre code) {
	background: transparent;
	color: inherit;
	padding: 0;
	font-family:
		ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono",
		monospace;
}
</style>

<route lang="yaml">
meta:
    layout: default
    requiresAdmin: true
</route>
