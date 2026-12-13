<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { api } from "@/api";
import WorkspaceDisclosure from "@/components/WorkspaceDisclosure.vue";

import { retainEvidenceActionKey } from "@/modules/sessionNoteSendIntent";

interface Operation {
	operationId: string;
	noteId: string;
	evidenceStatus: string;
	statusReason: string;
	archivalStatus: string;
}
function stateLabel(code: string) {
	const labels: Record<string, string> = {
		smtp_accepted: "Accepted by SMTP",
		smtp_rejected: "Rejected by SMTP",
		send_failed: "Send failed",
		delivery_unconfirmed: "Send outcome unknown",
		review_required: "Check the Sent copy",
		not_applicable: "Not required",
		queued: "Send queued",
		preparing: "Preparing to send",
		dispatch_identity_changed: "Recipient changed",
		confirmed_not_accepted: "Nonacceptance confirmed",
		smtp_nonacceptance: "SMTP did not accept the message",
		tracking_reconciliation_required: "Verify mail evidence"
	};
	return labels[code] ?? (code || "Unknown").replaceAll("_", " ");
}
const operations = ref<Operation[]>([]);
const sendingPaused = ref<boolean | null>(null);
const unlinked = ref<{ noteId: string; studentId: string | null }[]>([]);
const external = ref<
	{ recordId: string; studentId: string; evidenceStatus: string }[]
>([]);
const writers = ref<
	{
		studentId: string;
		writerId: string;
		startedAt: string;
		active: boolean;
	}[]
>([]);
const writer = ref({ studentId: "", writerId: "", evidenceRef: "" });
const message = ref("");
const loading = ref(false);
const selectedOperation = ref("");
const evidenceRef = ref("");
const decision = ref("");
const action = ref<
	"archive" | "delivery" | "writer" | "association" | "external" | null
>(null);
const current = computed(() =>
	operations.value.find(item => item.operationId === selectedOperation.value)
);
const pending = ref(false);
function openOperation(item: Operation, kind: "delivery" | "archive") {
	selectedOperation.value = item.operationId;
	decision.value = "";
	evidenceRef.value = "";
	action.value = kind;
}
function canRetry(item: Operation) {
	return (
		item.evidenceStatus === "smtp_rejected" ||
		(item.evidenceStatus === "send_failed" &&
			[
				"smtp_nonacceptance",
				"dispatch_identity_changed",
				"confirmed_not_accepted"
			].includes(item.statusReason))
	);
}
async function submitCase(save: () => Promise<void>) {
	if (pending.value || loading.value) return;
	pending.value = true;
	try {
		await save();
	} finally {
		pending.value = false;
	}
}
onMounted(loadReview);
const association = ref({ noteId: "", studentId: "", scheduledSessionId: "" });
const registration = ref({
	studentId: "",
	scheduledSessionId: "",
	noteId: "",
	classDate: "",
	source: "admin_attestation",
	observedSendAt: "",
	evidenceRef: "",
	unlinked: false
});
async function loadReview() {
	loading.value = true;
	action.value = null;
	try {
		const { data } = await api.get("/admin-mail/session-notes/review");
		operations.value = data.operations;
		sendingPaused.value =
			typeof data.sendingPaused === "boolean" ? data.sendingPaused : null;
		unlinked.value = data.unlinkedNotes ?? [];
		external.value = data.externalEvidence ?? [];
		writers.value = data.writerMarkers ?? [];
	} catch {
		sendingPaused.value = null;
		message.value = "Review queue unavailable.";
	} finally {
		loading.value = false;
	}
}
async function disposition() {
	if (
		!decision.value ||
		!current.value ||
		decision.value.startsWith("archive_") !== (action.value === "archive")
	) {
		return;
	}
	try {
		await api.post(
			`/admin-mail/session-notes/operations/${selectedOperation.value}/disposition`,
			{
				decision: decision.value,
				evidenceRef: evidenceRef.value,
				idempotencyKey: await retainEvidenceActionKey(
					JSON.stringify({
						kind: "disposition",
						operation: selectedOperation.value,
						decision: decision.value,
						evidenceRef: evidenceRef.value
					})
				)
			}
		);
		message.value = decision.value.startsWith("archive_")
			? "Archival disposition recorded. SMTP evidence is unchanged; no email was sent."
			: decision.value === "retry_nonaccepted"
				? "Audited retry queued. Delivery occurs only when sending is enabled."
				: "Disposition recorded. No email was sent.";
		await loadReview();
	} catch {
		message.value =
			"Disposition rejected or unavailable. The existing state is preserved.";
	}
}
async function releaseWriter() {
	try {
		await api.post(
			`/admin-mail/session-notes/students/${writer.value.studentId}/writer-disposition`,
			{
				writerId: writer.value.writerId,
				evidenceRef: writer.value.evidenceRef,
				decision: "confirmed_process_stopped",
				idempotencyKey: await retainEvidenceActionKey(
					JSON.stringify({
						kind: "writer-disposition",
						...writer.value
					})
				)
			}
		);
		message.value =
			"Stopped writer disposition recorded. No email was sent.";
		await loadReview();
	} catch {
		message.value =
			"Marker retained. Pause sending/recovery, verify the old process stopped, and check the protected evidence reference.";
	}
}
async function correctAssociation() {
	try {
		await api.post(
			`/admin-mail/session-notes/${association.value.noteId}/association`,
			{
				studentId: association.value.studentId,
				scheduledSessionId: association.value.scheduledSessionId,
				idempotencyKey: await retainEvidenceActionKey(
					JSON.stringify({
						kind: "association",
						...association.value
					})
				)
			}
		);
		message.value = "Session identity correction recorded with history.";
		await loadReview();
	} catch {
		message.value =
			"Association rejected. Verify the actual student and session IDs.";
	}
}
let evidenceKey = "";
let evidenceSignature = "";
async function registerEvidence() {
	const { noteId, scheduledSessionId, ...fields } = registration.value;
	const signature = JSON.stringify(registration.value);
	if (signature !== evidenceSignature) {
		evidenceSignature = signature;
		evidenceKey = crypto.randomUUID();
	}
	try {
		await api.post("/session-notes/evidence", {
			...fields,
			noteId: noteId || undefined,
			scheduledSessionId: scheduledSessionId || undefined,
			evidenceType:
				fields.source === "mac_sent_item"
					? "observed_sent_item"
					: "user_attestation",
			idempotencyKey: evidenceKey
		});
		message.value =
			"External evidence registered separately. This does not claim site SMTP acceptance or inbox delivery.";
	} catch {
		message.value =
			"Registration rejected or unavailable. Keep the same evidence reference for retries.";
	}
}
</script>

<template>
	<section class="evidence-review">
		<h2>Session-note recovery</h2>
		<p v-if="sendingPaused === true" role="status">
			Session-note sending is paused. Queued operations require operator
			activation before they can attempt SMTP; do not submit duplicate
			sends.
		</p>
		<p role="status">{{ message }}</p>
		<fieldset :disabled="loading || pending">
			<legend>Review queue</legend>
			<div class="review-actions">
				<button
					type="button"
					@click="
						message = '';
						loadReview();
					"
				>
					Refresh review queue
				</button>
				<button
					v-if="!action"
					type="button"
					@click="action = 'external'"
				>
					Register outside evidence
				</button>
				<button
					v-if="!action"
					type="button"
					@click="
						association = {
							noteId: '',
							studentId: '',
							scheduledSessionId: ''
						};
						action = 'association';
					"
				>
					Correct a session
				</button>
				<button v-if="action" type="button" @click="action = null">
					Back to cases
				</button>
			</div>
			<template v-if="!action">
				<p v-if="loading" role="status">Loading…</p>
				<p
					v-else-if="
						!message &&
						!operations.length &&
						!unlinked.length &&
						!external.length &&
						!writers.length
					"
				>
					No cases awaiting review.
				</p>
				<ul>
					<li
						v-for="operation in operations"
						:key="operation.operationId"
					>
						<strong>{{
							operation.archivalStatus === "review_required"
								? "Check the Sent copy"
								: "Verify the send outcome"
						}}</strong>
						<small
							>{{ stateLabel(operation.evidenceStatus) }} · …{{
								operation.operationId.slice(-8)
							}}</small
						>
						<div class="review-actions">
							<button
								v-if="
									operation.archivalStatus ===
									'review_required'
								"
								type="button"
								@click="openOperation(operation, 'archive')"
							>
								Review archive
							</button>
							<button
								v-if="
									[
										'preparing',
										'queued',
										'delivery_unconfirmed',
										'send_failed',
										'smtp_rejected'
									].includes(operation.evidenceStatus)
								"
								type="button"
								@click="openOperation(operation, 'delivery')"
							>
								Review delivery
							</button>
						</div>
					</li>
					<li v-for="note in unlinked" :key="note.noteId">
						<strong>Match note to a class</strong
						><small
							>Note …{{ note.noteId.slice(-8) }} ·
							{{
								note.studentId
									? `Student …${note.studentId.slice(-6)}`
									: "Student unverified"
							}}</small
						>
						<button
							type="button"
							@click="
								association = {
									noteId: note.noteId,
									studentId: note.studentId || '',
									scheduledSessionId: ''
								};
								action = 'association';
							"
						>
							Verify session
						</button>
					</li>
					<li v-for="item in writers" :key="item.writerId">
						<strong
							>Check writer …{{ item.writerId.slice(-8) }}</strong
						>
						<small
							>Since
							{{
								new Date(item.startedAt).toLocaleString()
							}}</small
						>
						<WorkspaceDisclosure
							v-if="item.active"
							label="Active writer references"
							><small
								>Writer <code>{{ item.writerId }}</code></small
							><small
								>Student
								<code>{{ item.studentId }}</code></small
							></WorkspaceDisclosure
						>
						<button
							v-else
							type="button"
							@click="
								writer = {
									studentId: item.studentId,
									writerId: item.writerId,
									evidenceRef: ''
								};
								action = 'writer';
							"
						>
							Review stopped writer
						</button>
					</li>
					<li v-for="item in external" :key="item.recordId">
						<WorkspaceDisclosure
							:label="`Outside evidence · ${stateLabel(
								item.evidenceStatus
							)} · …${item.recordId.slice(-8)}`"
						>
							<small
								>Record <code>{{ item.recordId }}</code></small
							><small
								>Student
								<code>{{ item.studentId }}</code></small
							></WorkspaceDisclosure
						>
					</li>
				</ul>
			</template>
			<form
				v-if="action === 'writer'"
				@submit.prevent="submitCase(releaseWriter)"
			>
				<h3>Review a stopped writer</h3>
				<p>
					Pause sending and recovery first. Verify that the old
					process has stopped using protected operational evidence.
					Time alone cannot prove it stopped; active writers cannot be
					cleared.
				</p>
				<label
					>Student ID
					<input v-model="writer.studentId" readonly required
				/></label>
				<label
					>Writer ID
					<input v-model="writer.writerId" readonly required
				/></label>
				<label
					>Protected evidence reference (SHA-256)
					<input
						v-model="writer.evidenceRef"
						required
						pattern="[a-f0-9]{64}"
				/></label>
				<button type="submit">
					Record stopped-process disposition
				</button>
			</form>
			<form
				v-if="
					(action === 'delivery' || action === 'archive') && current
				"
				@submit.prevent="submitCase(disposition)"
			>
				<h3>
					{{
						action === "archive"
							? "Archive review"
							: "Delivery review"
					}}
				</h3>
				<p>
					{{ stateLabel(current.evidenceStatus)
					}}<span
						v-if="current.statusReason !== current.evidenceStatus"
					>
						· {{ stateLabel(current.statusReason) }}</span
					>
					<small
						>Archive:
						{{ stateLabel(current.archivalStatus) }}</small
					>
					<small
						>Note ID: <code>{{ current.noteId }}</code></small
					>
				</p>
				<label
					>Operation ID
					<input v-model="selectedOperation" readonly required
				/></label>
				<label
					>Protected evidence reference (SHA-256)
					<input
						v-model="evidenceRef"
						required
						pattern="[a-f0-9]{64}"
				/></label>
				<label
					>Disposition
					<select v-model="decision" required>
						<option disabled value="">Choose a disposition</option>
						<template v-if="action === 'delivery'">
							<option
								v-if="canRetry(current)"
								value="retry_nonaccepted"
							>
								Queue a retry after proven nonacceptance
							</option>
							<option value="keep_unconfirmed">
								Keep outcome unconfirmed
							</option>
							<option value="confirmed_not_accepted">
								Evidence establishes nonacceptance
							</option> </template
						><template v-else
							><option value="archive_confirmed_present">
								Archive: evidence confirms the Sent copy exists
							</option>
							<option value="archive_confirmed_absent">
								Archive: proven absent, queue an archive-only
								retry
							</option>
							<option value="archive_keep_unconfirmed">
								Archive: keep the append outcome unconfirmed
							</option></template
						>
					</select></label
				>
				<p v-if="action === 'archive'">
					Pause sending and recovery before resolving the archive.
					Verify the Sent copy against protected mailbox evidence.
					This changes only the archive.
				</p>
				<p v-else>
					Queue a retry only with proof of nonacceptance. A Sent item
					cannot establish an SMTP acceptance timestamp.
				</p>
				<button type="submit" :disabled="!decision">
					Record disposition
				</button>
			</form>
			<form
				v-if="action === 'association'"
				@submit.prevent="submitCase(correctAssociation)"
			>
				<p>
					Verify the student and session IDs independently. Dates and
					shared mailboxes do not identify a class.
				</p>
				<h3>Verify or correct a note’s session</h3>
				<label
					>Note ID <input v-model="association.noteId" required
				/></label>
				<label
					>Student ID <input v-model="association.studentId" required
				/></label>
				<label
					>Actual scheduled session ID
					<input v-model="association.scheduledSessionId" required
				/></label>
				<button type="submit">Record session correction</button>
			</form>
			<form
				v-if="action === 'external'"
				@submit.prevent="submitCase(registerEvidence)"
			>
				<h3>Register mail sent outside Classes</h3>
				<label
					>Student ID
					<input v-model="registration.studentId" required
				/></label>
				<label
					>Scheduled session ID
					<input
						v-model="registration.scheduledSessionId"
						:disabled="registration.unlinked"
				/></label>
				<label
					><input
						v-model="registration.unlinked"
						type="checkbox"
						@change="registration.scheduledSessionId = ''"
					/>
					No verified session; review required</label
				>
				<label
					>Saved note ID (optional)
					<input v-model="registration.noteId"
				/></label>
				<label
					>Class date
					<input
						v-model="registration.classDate"
						type="date"
						required
				/></label>
				<label
					>Observed send timestamp (ISO 8601 with timezone)
					<input
						v-model="registration.observedSendAt"
						placeholder="2026-10-04T15:00:00Z"
						required
				/></label>
				<label
					>Evidence source
					<select v-model="registration.source">
						<option value="admin_attestation">
							Administrator attestation
						</option>
						<option value="mac_sent_item">
							Observed Sent item
						</option>
					</select></label
				>
				<label
					>Opaque local evidence reference (SHA-256)
					<input
						v-model="registration.evidenceRef"
						pattern="[a-f0-9]{64}"
						required
				/></label>
				<p>
					Submit metadata only. Keep note contents, subjects,
					addresses and mailbox identifiers private.
				</p>
				<button type="submit">Register evidence</button>
			</form>
		</fieldset>
	</section>
</template>

<style scoped>
.review-actions {
	display: flex;
	gap: 0.6rem;
	flex-wrap: wrap;
}
fieldset {
	min-width: 0;
	padding: 0;
	border: 0;
}
legend {
	font-weight: 600;
	margin-block: 0.7rem;
}
ul {
	list-style: none;
	padding: 0;
}
li {
	border-bottom: 1px solid var(--color-border);
	padding: 0.75rem 0;
}
code,
input[readonly] {
	user-select: all;
}
small {
	display: block;
	color: var(--color-ink-soft);
	margin-block: 0.4rem;
}
button,
select,
input {
	padding: 0.5rem;
	border-radius: var(--radius-sm);
	color: inherit;
	background: var(--color-surface);
	border: 1px solid var(--color-border-strong);
	max-width: 100%;
	min-width: 0;
}
button {
	cursor: pointer;
}
.evidence-review {
	max-width: 56rem;
	overflow-wrap: anywhere;
	margin: 1.5rem 0;
}
form {
	display: grid;
	gap: 0.75rem;
	margin-top: 1.5rem;
}
label {
	display: grid;
	gap: 0.25rem;
}
input,
select {
	width: 100%;
}
input[type="checkbox"] {
	width: auto;
}
li {
	overflow-wrap: anywhere;
}
</style>
