<script setup lang="ts">
import type { User } from "@/stores/app";
import { useEventListener } from "@vueuse/core";
import { computed, ref, watch } from "vue";
import { onBeforeRouteLeave } from "vue-router";
import AccessibleDialog from "@/components/AccessibleDialog.vue";
import LearnerCodeReviewTools from "@/components/LearnerCodeReviewTools.vue";
import LearnerSessionTools from "@/components/LearnerSessionTools.vue";
import StaffConfirmation from "@/components/StaffConfirmation.vue";
import WorkspaceViewToggle from "@/components/WorkspaceViewToggle.vue";

import { useAppStore } from "@/stores/app";

const props = defineProps<{
	learners: User[];
	busy?: boolean;
	dirty?: boolean;
	canSend?: boolean;
}>();
const emit = defineEmits<{ discard: [studentId: string] }>();
const app = useAppStore();
const confirmation = ref<InstanceType<typeof StaffConfirmation>>();
const selectedId = defineModel<string>({ required: true });
const selected = computed(() =>
	props.learners.find(user => user._id === selectedId.value)
);
const mode = ref(app.staffWorkspace?.tab ?? "courses");
const visited = ref([mode.value]);
const pendingId = ref<string | null>(null);
const sessions = ref<InstanceType<typeof LearnerSessionTools>>();
const projects = ref<InstanceType<typeof LearnerCodeReviewTools>>();
const busy = computed(
	() => props.busy || sessions.value?.saving || projects.value?.saving
);
const hasUnsavedChanges = computed(
	() =>
		!!(
			props.dirty ||
			sessions.value?.hasUnsavedChanges ||
			projects.value?.hasUnsavedChanges
		)
);
defineExpose({ hasUnsavedChanges, busy });
onBeforeRouteLeave(async () => {
	if (busy.value) return false;
	if (!hasUnsavedChanges.value) return true;
	return (
		(await confirmation.value?.ask(
			"Leave with unsaved changes?",
			"Your unsaved changes will be discarded.",
			"Discard and leave"
		)) ?? false
	);
});
useEventListener("beforeunload", event => {
	if (hasUnsavedChanges.value || busy.value) {
		event.preventDefault();
		event.returnValue = true;
	}
});
const options = [
	{ value: "courses", label: "Courses" },
	{ value: "projects", label: "Projects" },
	{ value: "sessions", label: "Sessions & notes" }
];
watch(
	() => props.learners,
	learners => {
		if (!learners.length && props.busy) return;
		const candidate = selectedId.value || app.staffWorkspace?.studentId;
		if (candidate && !learners.some(user => user._id === candidate)) {
			app.staffWorkspace = null;
			selectedId.value = "";
			mode.value = "courses";
			return;
		}
		selectedId.value = candidate ?? learners[0]?._id ?? "";
	},
	{ immediate: true }
);
watch(
	[selected, mode],
	([student, tab]) => {
		if (student && (app.isAdmin || app.currentTutor))
			app.staffWorkspace = { studentId: student._id, tab };
	},
	{ immediate: true }
);
watch(selectedId, () => {
	visited.value = [mode.value];
	pendingId.value = null;
});
watch(mode, value => {
	if (!visited.value.includes(value)) visited.value.push(value);
});
function labelFor(user: User) {
	return props.learners.filter(other => other.name === user.name).length > 1
		? `${user.name} · ${user._id.slice(-6)}`
		: user.name;
}
function selectLearner(event: Event) {
	const input = event.target as HTMLSelectElement;
	const nextId = input.value;
	input.value = selectedId.value;
	if (
		nextId === selectedId.value ||
		!props.learners.some(user => user._id === nextId) ||
		busy.value
	) {
		return;
	}
	if (hasUnsavedChanges.value) {
		pendingId.value = nextId;
		return;
	}
	if (selectedId.value) emit("discard", selectedId.value);
	selectedId.value = nextId;
}
function discardAndSwitch() {
	if (!pendingId.value || busy.value) return;
	emit("discard", selectedId.value);
	selectedId.value = pendingId.value;
}
</script>

<template>
	<section class="learner-workspace" :aria-busy="busy">
		<div class="student-heading">
			<label class="learner-selector">
				<span class="sr-only">Select student</span>
				<select
					:value="selectedId"
					:disabled="busy || !learners.length"
					@change="selectLearner"
				>
					<option
						v-if="learners.length && !selected"
						disabled
						value=""
					>
						Select a student
					</option>
					<option v-if="!learners.length" value="">
						No students assigned
					</option>
					<option
						v-for="learner in learners"
						:key="learner._id"
						:value="learner._id"
					>
						{{ labelFor(learner) }}
					</option>
				</select> </label
			><RouterLink
				v-if="canSend && selected"
				:to="{
					path: '/admin/mdmail',
					query: { student: selected._id }
				}"
				>Write session note</RouterLink
			>
		</div>
		<template v-if="selected"
			><div class="learner-toolbar">
				<WorkspaceViewToggle
					v-model="mode"
					label="Student work"
					:options="options"
				/>
			</div>
			<div :key="selected._id" class="learner-content">
				<div v-show="mode === 'courses'">
					<slot :learner="selected" />
				</div>
				<LearnerCodeReviewTools
					v-if="visited.includes('projects')"
					v-show="mode === 'projects'"
					ref="projects"
					embedded
					:user-id="selected._id"
					:user-name="selected.name"
					:user-email="selected.email"
				/>
				<LearnerSessionTools
					v-if="visited.includes('sessions')"
					v-show="mode === 'sessions'"
					ref="sessions"
					embedded
					:user-id="selected._id"
					:user-name="selected.name"
					:user-email="selected.email"
				/>
			</div>
		</template>
		<AccessibleDialog
			dialog-id="learner-switch-confirmation"
			:open="pendingId !== null"
			title="Discard unsaved changes?"
			description="Save your changes before switching students, or discard them to continue."
			close-label="Keep editing"
			@close="pendingId = null"
		>
			<template #footer>
				<button
					class="btn-secondary btn"
					type="button"
					@click="pendingId = null"
				>
					Keep editing
				</button>
				<button
					class="btn-danger btn"
					type="button"
					:disabled="busy"
					@click="discardAndSwitch"
				>
					Discard and switch
				</button>
			</template>
		</AccessibleDialog>
		<StaffConfirmation ref="confirmation" />
	</section>
</template>

<style scoped>
.learner-workspace {
	display: grid;
	gap: 0.75rem;
	min-width: 0;
	color: var(--color-ink);
}
.student-heading {
	display: flex;
	align-items: center;
	gap: 0.6rem;
	position: sticky;
	top: var(--site-header-height, 0px);
	z-index: 3;
	background: var(--color-surface);
	backdrop-filter: blur(10px);
	padding-block: 0.25rem;
}
.student-heading a {
	font-size: 0.95rem;
	text-align: right;
}
.learner-selector {
	flex: 1;
	min-width: 0;
	max-width: 26rem;
	margin: 0;
}
.learner-selector select {
	width: 100%;
	max-width: 100%;
	padding: 0.6rem 0.8rem;
	font: inherit;
	background: var(--color-surface);
	color: var(--color-ink);
	border: 1px solid var(--color-border);
	border-radius: var(--radius-sm);
}
.learner-toolbar {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: 0.5rem;
	padding-bottom: 0.5rem;
	border-bottom: 1px solid var(--color-border);
}
@media (max-width: 36rem) {
	.student-heading {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
	}
	.student-heading a {
		max-width: 6.7rem;
		line-height: 1.25;
	}
	.learner-workspace {
		gap: 0.45rem;
	}
}
.learner-content {
	min-width: 0;
}
</style>
