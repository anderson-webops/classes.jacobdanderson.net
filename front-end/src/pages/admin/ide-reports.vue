<script setup lang="ts">
import type { IdeDiagnostics } from "@/modules/ideDiagnostics";
import { computed, onMounted, ref } from "vue";
import { api } from "@/api";
import AdminWorkspaceShell from "@/components/AdminWorkspaceShell.vue";
import WorkspaceDisclosure from "@/components/WorkspaceDisclosure.vue";
import { ideCategoryLabels } from "@/modules/ideDiagnostics";

interface Report {
	referenceID: string;
	diagnostics: IdeDiagnostics;
	description: string;
	status: "new" | "reviewed" | "resolved";
	createdAt: string;
}
const selectedReport = ref("");
const reports = ref<Report[]>([]);
const sortedReports = computed(() =>
	[...reports.value].sort(
		(left, right) =>
			Number(left.status === "resolved") -
			Number(right.status === "resolved")
	)
);
function reportAge(createdAt: string) {
	const minutes = Math.max(
		0,
		Math.floor((Date.now() - Date.parse(createdAt)) / 60000)
	);
	if (minutes < 1) return "Just now";
	if (minutes < 60) return `${minutes} min ago`;
	if (minutes < 1440) return `${Math.floor(minutes / 60)} hr ago`;
	const days = Math.floor(minutes / 1440);
	return `${days} day${days === 1 ? "" : "s"} ago`;
}
const referenceFilter = ref("");
const cursor = ref<string | null>(null);
const busy = ref(false);
const message = ref("");

async function load(more = false) {
	if (busy.value) return;
	busy.value = true;
	message.value = "";
	if (!more) {
		reports.value = [];
		selectedReport.value = "";
		cursor.value = null;
	}
	try {
		const { data } = await api.get("/ide-reports", {
			params: {
				...(more ? { before: cursor.value } : {}),
				...(referenceFilter.value.trim()
					? { referenceID: referenceFilter.value.trim() }
					: { order: "triage" })
			},
			timeout: 15000
		});
		reports.value = more
			? [
					...reports.value,
					...data.reports.filter(
						(report: Report) =>
							!reports.value.some(
								previous =>
									previous.referenceID === report.referenceID
							)
					)
				]
			: data.reports;
		cursor.value = data.nextCursor;
	} catch {
		message.value =
			"Could not load reports. An active administrator session is required.";
	} finally {
		busy.value = false;
	}
}

async function setStatus(report: Report, status: Report["status"]) {
	busy.value = true;
	try {
		await api.patch(
			`/ide-reports/${report.referenceID}`,
			{ status },
			{ timeout: 15000 }
		);
		report.status = status;
		message.value = `Report marked ${status}.`;
	} catch {
		message.value = "Could not update the report.";
	} finally {
		busy.value = false;
	}
}
onMounted(() => load());
</script>

<template>
	<AdminWorkspaceShell title="IDE problem reports">
		<div class="report-inbox">
			<label for="report-reference-filter">Reference ID</label>
			<form class="report-actions" @submit.prevent="load()">
				<input
					id="report-reference-filter"
					v-model="referenceFilter"
					aria-label="Reference ID"
					maxlength="36"
					placeholder="Search by ID"
					:disabled="busy"
					@input="cursor = null"
				/>
				<button type="submit" :disabled="busy">
					{{ referenceFilter.trim() ? "Find" : "Refresh" }}
				</button>
				<button
					v-if="referenceFilter"
					type="button"
					:disabled="busy"
					@click="
						referenceFilter = '';
						load();
					"
				>
					Clear
				</button>
			</form>
			<p role="status">{{ busy ? "Loading…" : message }}</p>
			<p v-if="!busy && !message && !reports.length">No reports yet.</p>
			<article v-for="report in sortedReports" :key="report.referenceID">
				<button
					class="report-summary"
					type="button"
					:aria-expanded="selectedReport === report.referenceID"
					@click="
						selectedReport =
							selectedReport === report.referenceID
								? ''
								: report.referenceID
					"
				>
					<span class="report-topic"
						><strong>{{
							ideCategoryLabels[report.diagnostics.category]
						}}</strong
						><small
							v-if="
								report.diagnostics.errorType &&
								!['None', 'UnknownError'].includes(
									report.diagnostics.errorType
								)
							"
							>{{ report.diagnostics.errorType }}</small
						></span
					>
					<span>{{ report.diagnostics.mode }}</span>
					<time
						:datetime="report.createdAt"
						:title="new Date(report.createdAt).toLocaleString()"
						>{{ reportAge(report.createdAt) }}</time
					>
					<span>{{ report.status }}</span><span aria-hidden="true">{{
						selectedReport === report.referenceID ? "−" : "+"
					}}</span>
				</button>
				<div
					v-if="selectedReport === report.referenceID"
					class="report-detail"
				>
					<p>
						{{ ideCategoryLabels[report.diagnostics.category] }} ·
						{{ report.diagnostics.site }} ·
						{{ report.diagnostics.release }} ·
						{{ report.diagnostics.stage }}
					</p>
					<p>
						Reported
						{{ new Date(report.createdAt).toLocaleString() }}
					</p>
					<p>Reference: {{ report.referenceID }}</p>
					<p v-if="report.description" class="report-description">
						{{ report.description }}
					</p>
					<label
						>Status
						<select
							:key="report.status + String(busy)"
							:disabled="busy"
							:value="report.status"
							@change="
								setStatus(
									report,
									($event.target as HTMLSelectElement)
										.value as Report['status']
								)
							"
						>
							<option value="new">New</option>
							<option value="reviewed">Reviewed</option>
							<option value="resolved">Resolved</option>
						</select></label
					>
					<WorkspaceDisclosure
						><template #label
							>Diagnostics and sanitized stack</template
						>
						<pre>{{
							JSON.stringify(report.diagnostics, null, 2)
						}}</pre>
					</WorkspaceDisclosure>
				</div>
			</article>
			<button
				v-if="cursor"
				type="button"
				:disabled="busy"
				@click="load(true)"
			>
				Load older reports
			</button>
		</div>
	</AdminWorkspaceShell>
</template>

<route lang="yaml">
meta:
    layout: default
    requiresAdmin: true
</route>

<style scoped>
.report-inbox {
	color: var(--color-ink, #14243b);
	display: grid;
	gap: 1rem;
	min-width: 0;
}
.report-inbox article {
	border-bottom: 1px solid var(--color-border);
	min-width: 0;
	overflow-wrap: anywhere;
}
.report-summary {
	display: grid;
	grid-template-columns: minmax(0, 1fr) 16% 25% minmax(5rem, 13%) 1rem;
	align-items: center;
	gap: 0.65rem;
	width: 100%;
	background: none;
	border: 0;
	text-align: left;
	color: inherit;
	cursor: pointer;
	font: inherit;
	padding: 0.65rem 0;
}
.report-summary[aria-expanded="true"] strong,
.report-summary:hover strong {
	color: var(--color-accent);
}
.report-topic {
	display: grid;
	gap: 0.15rem;
	overflow-wrap: anywhere;
}
.report-topic small,
.report-summary time,
.report-detail p {
	color: var(--color-ink-soft);
}
.report-detail {
	display: grid;
	gap: 0.6rem;
	grid-template-columns: minmax(0, 1fr);
	padding-bottom: 1rem;
}
.report-detail p {
	margin: 0;
}
.report-description,
.report-inbox pre {
	white-space: pre-wrap;
	overflow-wrap: anywhere;
}
.report-inbox pre {
	max-height: 24rem;
	overflow: auto;
	background: var(--color-surface-inset);
	padding: 0.8rem;
}
.report-actions {
	display: flex;
	gap: 0.5rem;
}
.report-actions input {
	flex: 1;
	min-width: 0;
}
.report-inbox button:not(.report-summary) {
	font: inherit;
	color: inherit;
	padding: 0.5rem 0.7rem;
	background: var(--color-surface);
	border: 1px solid var(--color-border-strong);
	border-radius: var(--radius-sm);
}
.report-inbox > button {
	justify-self: start;
}
.report-inbox button:disabled {
	opacity: 0.55;
}
@media (max-width: 42rem) {
	.report-summary {
		grid-template-columns: minmax(0, 1fr) auto 1rem;
	}
	.report-summary time {
		grid-row: 2;
		grid-column: 1;
	}
	.report-summary span:last-child {
		grid-column: 3;
		grid-row: 1/3;
	}
}
</style>
