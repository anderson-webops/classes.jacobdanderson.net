<script setup lang="ts">
import type { NoteDraftStage } from "@/modules/sessionNoteDraftDiagnostics";
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { api } from "@/api";
import { noteDraftDiagnostic } from "@/modules/sessionNoteDraftDiagnostics";
import { useSessionNoteDraftSettings } from "@/modules/useSessionNoteDraftSettings";

const props = defineProps<{
	studentId: string;
	studentName: string;
	classDate: string;
	markdown: string;
	editorId: string;
	disabled?: boolean;
}>();
const emit = defineEmits<{
	generated: [markdown: string];
	busy: [value: boolean];
}>();
interface Candidate {
	selectionToken: string;
	startAt: string;
	timezone: string;
}
const {
	settings,
	loading: settingsLoading,
	loadError,
	loadSettings
} = useSessionNoteDraftSettings();
const available = computed(
	() =>
		settings.value?.siteAvailable === true &&
		settings.value.allowed === true
);
const ready = computed(() => settings.value?.ready === true);
const busy = ref(false);
const error = ref("");
const diagnostic = ref<ReturnType<typeof noteDraftDiagnostic> | null>(null);
const copyResult = ref<"copied" | "failed" | null>(null);
const warningLabels = {
	homework_uncertain: null,
	transcript_incomplete: null,
	follow_up_uncertain:
		"Check whether promised resources or follow-up are still outstanding."
};
const reviewWarnings = ref<(keyof typeof warningLabels)[]>([]);
const meetingId = ref("2543520025");
const requestMeeting = ref(false);
const candidates = ref<Candidate[]>([]);
const selectionToken = ref("");
const confirmedStudent = ref(false);
const confirmReplace = ref(false);
let replacementApproved = false;
let requestVersion = 0;
let controller: AbortController | undefined;
let disposed = false;

const canGenerate = computed(
	() =>
		!!props.studentId &&
		/^\d{4}-\d{2}-\d{2}$/.test(props.classDate) &&
		!props.disabled &&
		!busy.value &&
		(!candidates.value.length ||
			(!!selectionToken.value && confirmedStudent.value))
);

function setBusy(value: boolean) {
	busy.value = value;
	emit("busy", value);
}

function cancel() {
	requestVersion++;
	controller?.abort();
	setBusy(false);
}

function reset() {
	cancel();
	candidates.value = [];
	selectionToken.value = "";
	confirmedStudent.value = false;
	confirmReplace.value = false;
	replacementApproved = false;
	error.value = "";
	diagnostic.value = null;
	copyResult.value = null;
	reviewWarnings.value = [];
}

watch(
	() => [props.studentId, props.classDate],
	() => {
		reset();
		meetingId.value = "2543520025";
		requestMeeting.value = false;
	}
);
watch(meetingId, reset);
watch(selectionToken, () => {
	confirmedStudent.value = false;
});
watch(
	() => props.markdown,
	() => {
		if (busy.value) cancel();
		replacementApproved = false;
	}
);
watch(
	() => props.disabled,
	value => {
		if (value) cancel();
	}
);
onBeforeUnmount(() => {
	disposed = true;
	cancel();
});

const chosenClass = computed(() =>
	candidates.value.find(
		candidate => candidate.selectionToken === selectionToken.value
	)
);
function classLabel(candidate: Candidate) {
	return `${new Intl.DateTimeFormat("en-US", {
		dateStyle: "medium",
		timeStyle: "short",
		timeZone: candidate.timezone
	}).format(new Date(candidate.startAt))} · ${candidate.timezone}`;
}

async function generate() {
	if (!available.value || settingsLoading.value || !canGenerate.value) return;
	error.value = "";
	diagnostic.value = null;
	copyResult.value = null;
	if (!ready.value) {
		error.value =
			"AI drafting needs Zoom and AI configuration from the administrator.";
		diagnostic.value = noteDraftDiagnostic(
			{ response: { data: { code: "CONFIGURATION_UNAVAILABLE" } } },
			"configuration"
		);
		return;
	}
	if (props.markdown.trim() && !replacementApproved) {
		confirmReplace.value = true;
		return;
	}
	if (!/^\d{9,11}$/.test(meetingId.value)) {
		error.value = "Enter a 9–11 digit Zoom meeting ID.";
		return;
	}
	const version = ++requestVersion;
	const original = {
		studentId: props.studentId,
		classDate: props.classDate,
		markdown: props.markdown
	};
	controller = new AbortController();
	setBusy(true);
	let stage: NoteDraftStage = "zoom_lookup";
	try {
		const input = {
			studentId: original.studentId,
			classDate: original.classDate,
			meetingId: meetingId.value
		};
		const selected = candidates.value.length > 0;
		if (selected) stage = "generation";
		const { data } = await api.post(
			`/session-notes/drafting/${selected ? "generate" : "candidates"}`,
			selected
				? {
						...input,
						selectionToken: selectionToken.value,
						confirmedStudent: true
					}
				: input,
			{ signal: controller.signal, timeout: 95_000 }
		);
		if (
			version !== requestVersion ||
			disposed ||
			props.disabled ||
			props.studentId !== original.studentId ||
			props.classDate !== original.classDate ||
			props.markdown !== original.markdown
		) {
			return;
		}
		if (!selected) {
			candidates.value = data.candidates ?? [];
			if (!candidates.value.length) {
				requestMeeting.value = true;
				error.value =
					"No transcript found for this meeting on the selected date. Enter another Zoom meeting ID.";
			} else {
				selectionToken.value =
					candidates.value.length === 1
						? candidates.value[0].selectionToken
						: "";
			}
		} else if (
			typeof data.markdown === "string" &&
			data.draftOnly === true
		) {
			stage = "validation";
			const warnings: unknown =
				data.reviewWarnings === undefined ? [] : data.reviewWarnings;
			if (
				!Array.isArray(warnings) ||
				warnings.length > 3 ||
				!warnings.every(
					code =>
						typeof code === "string" &&
						Object.hasOwn(warningLabels, code)
				)
			) {
				throw new Error("Invalid draft review warnings");
			}
			reviewWarnings.value = [...new Set(warnings)].filter(
				code => warningLabels[code as keyof typeof warningLabels]
			) as (keyof typeof warningLabels)[];
			setBusy(false);
			emit("generated", data.markdown);
			candidates.value = [];
			selectionToken.value = "";
			replacementApproved = false;
		}
	} catch (cause: any) {
		if (version !== requestVersion || disposed) return;
		diagnostic.value = noteDraftDiagnostic(cause, stage);
		error.value =
			cause.response?.data?.message ??
			"Generation did not complete. Your existing notes are unchanged.";
		if (cause.response?.data?.code === "SELECTION_EXPIRED") {
			error.value =
				"Zoom selections expire after 5 minutes. Generate again to select the class.";
			candidates.value = [];
			selectionToken.value = "";
			confirmedStudent.value = false;
		}
	} finally {
		if (version === requestVersion && !disposed) setBusy(false);
	}
}

async function copyDiagnostics() {
	if (!diagnostic.value) return;
	try {
		await navigator.clipboard.writeText(
			JSON.stringify(diagnostic.value, null, 2)
		);
		copyResult.value = "copied";
	} catch {
		copyResult.value = "failed";
	}
}

function replaceDraft() {
	replacementApproved = true;
	confirmReplace.value = false;
	void generate();
}
</script>

<template>
	<div class="note-generation">
		<div class="note-generation__header">
			<label :for="editorId">Markdown</label>
			<button
				v-if="available"
				type="button"
				:disabled="!canGenerate"
				title="Create an editable draft using the Zoom transcript and AI"
				@click="generate"
			>
				{{ busy ? "Generating…" : "Generate" }}
			</button>
		</div>
		<div v-if="loadError" class="note-generation__choice" role="alert">
			<span>{{ loadError }}</span>
			<button
				type="button"
				:disabled="settingsLoading"
				@click="loadSettings"
			>
				Retry drafting settings
			</button>
		</div>
		<div v-if="confirmReplace" class="note-generation__choice" role="alert">
			<span>Replace the existing draft after generation?</span>
			<button type="button" @click="replaceDraft">Continue</button>
			<button type="button" @click="confirmReplace = false">
				Keep draft
			</button>
		</div>
		<div
			v-if="available && candidates.length"
			class="note-generation__choice"
		>
			<label>
				<span>Zoom class</span>
				<select v-model="selectionToken" :disabled="busy">
					<option value="">Select the class</option>
					<option
						v-for="candidate in candidates"
						:key="candidate.selectionToken"
						:value="candidate.selectionToken"
					>
						{{ classLabel(candidate) }}
					</option>
				</select>
				<small v-if="chosenClass" class="selected-class">{{
					classLabel(chosenClass)
				}}</small>
			</label>
			<label class="note-generation__confirmation">
				<input
					v-model="confirmedStudent"
					type="checkbox"
					:disabled="busy || !selectionToken"
				/>
				This is {{ studentName }}’s class
			</label>
			<span>Selections expire after 5 minutes.</span>
		</div>
		<label
			v-if="available && requestMeeting"
			class="note-generation__choice"
		>
			<span>Zoom meeting ID</span>
			<input
				v-model="meetingId"
				inputmode="numeric"
				maxlength="11"
				:disabled="busy"
			/>
		</label>
		<p v-if="available && error" role="alert">{{ error }}</p>
		<div
			v-if="available && diagnostic"
			class="note-generation__choice"
			aria-label="Draft diagnostics"
		>
			<code>{{ diagnostic.stage }} · {{ diagnostic.code }}</code>
			<button type="button" @click="copyDiagnostics">
				{{ copyResult === "copied" ? "Copied" : "Copy diagnostics" }}
			</button>
			<span v-if="copyResult === 'failed'" role="status"
				>Could not copy diagnostics.</span
			>
		</div>
		<aside
			v-if="available && reviewWarnings.length"
			class="note-generation__review"
			role="status"
			aria-label="Instructor review"
		>
			<strong>Review</strong>
			<ul>
				<li v-for="code in reviewWarnings" :key="code">
					{{ warningLabels[code] }}
				</li>
			</ul>
		</aside>
	</div>
</template>

<style scoped>
.note-generation {
	display: grid;
	gap: 0.5rem;
	min-width: 0;
}
.note-generation__header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 0.75rem;
}
.note-generation__header label {
	margin: 0;
	font: inherit;
}
.note-generation button {
	padding: 0.35rem 0.75rem;
	font: inherit;
	border: 1px solid var(--color-border);
	border-radius: var(--radius-sm);
	background: var(--color-surface);
	color: var(--color-ink);
}
.note-generation button:disabled {
	opacity: 0.45;
	cursor: not-allowed;
}
.selected-class {
	display: none;
}
.note-generation__choice,
.note-generation__choice label,
.note-generation__choice select {
	min-width: 0;
	max-width: 100%;
	overflow-wrap: anywhere;
}
@media (max-width: 42rem) {
	.note-generation__choice label:has(select) {
		flex-direction: column;
		align-items: stretch;
		width: 100%;
	}
	.note-generation__choice select {
		width: 100%;
	}
	.selected-class {
		display: block;
	}
}
.note-generation__choice {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 0.6rem;
	font-size: 0.9rem;
}
.note-generation__choice label {
	display: flex;
	gap: 0.5rem;
	align-items: center;
}
.note-generation__choice :is(select, input:not([type="checkbox"])) {
	padding: 0.35rem 0.5rem;
	max-width: 100%;
	color: var(--color-ink);
	background: var(--color-surface);
	border: 1px solid var(--color-border);
	border-radius: var(--radius-sm);
	font: inherit;
}
.note-generation__confirmation input {
	width: auto;
}
.note-generation p {
	margin: 0;
	font-size: 0.9rem;
}
.note-generation__review {
	font-size: 0.9rem;
}
.note-generation__review ul {
	margin: 0.25rem 0 0;
	padding-inline-start: 1.25rem;
}
</style>
