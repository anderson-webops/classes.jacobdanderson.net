<script setup lang="ts">
import type { CourseStatusMap } from "@/modules/courseAccess";
import { computed, ref } from "vue";

const props = defineProps<{
	courses: { id: string; name: string }[];
	selected: string[];
	allowed?: Set<string>;
	statuses?: CourseStatusMap;
	person: string;
	disabled?: boolean;
}>();
const emit = defineEmits<{
	toggle: [id: string, checked: boolean];
	status: [id: string, value: string];
}>();
const query = ref("");
const adding = ref(false);
const initial = new Set(props.selected);
const initialStatuses = { ...props.statuses };
const rows = computed(() =>
	props.courses.filter(
		course => initial.has(course.id) || props.selected.includes(course.id)
	)
);
const candidates = computed(() =>
	props.courses.filter(
		course =>
			!initial.has(course.id) &&
			!props.selected.includes(course.id) &&
			(!props.allowed || props.allowed.has(course.id)) &&
			course.name.toLowerCase().includes(query.value.trim().toLowerCase())
	)
);
const blocked = (id: string) => !!props.allowed && !props.allowed.has(id);
function changed(id: string) {
	return (
		initial.has(id) !== props.selected.includes(id) ||
		(props.statuses?.[id] ?? "current") !==
			(initialStatuses[id] ?? "current")
	);
}
</script>

<template>
	<section class="access-list" aria-label="Course access">
		<header>
			<h3>Course access</h3>
			<button
				class="btn-secondary btn"
				type="button"
				:aria-expanded="adding"
				@click="adding = !adding"
			>
				{{ adding ? "Close catalog" : "Add course" }}
			</button>
		</header>
		<div v-if="adding" class="catalog">
			<input
				v-model="query"
				type="search"
				aria-label="Find a course"
				placeholder="Find a course"
			/>
			<ul>
				<li v-for="course in candidates" :key="course.id">
					<button
						type="button"
						:disabled="disabled"
						@click="emit('toggle', course.id, true)"
					>
						<span aria-hidden="true">＋</span> {{ course.name }}
					</button>
				</li>
			</ul>
			<p v-if="!candidates.length" role="status">
				{{
					query
						? "No eligible matches."
						: "No other courses available."
				}}
			</p>
		</div>
		<p v-if="!rows.length">No courses assigned.</p>
		<div v-for="course in rows" :key="course.id" class="access-row">
			<label
				><input
					type="checkbox"
					:checked="
						selected.includes(course.id) && !blocked(course.id)
					"
					:disabled="disabled || blocked(course.id)"
					@change="
						emit(
							'toggle',
							course.id,
							($event.target as HTMLInputElement).checked
						)
					"
				/>
				<span
					>{{ course.name
					}}<small v-if="blocked(course.id)"
						>No assigned tutor has access. Saving removes this
						course.</small
					><small v-else-if="changed(course.id)">{{
						selected.includes(course.id)
							? "Changed"
							: "Will be removed"
					}}</small></span
				></label
			>
			<select
				v-if="
					statuses &&
					selected.includes(course.id) &&
					!blocked(course.id)
				"
				:disabled="disabled"
				:value="statuses[course.id] ?? 'current'"
				:aria-label="`Set ${course.name} status for ${person}`"
				@change="
					emit(
						'status',
						course.id,
						($event.target as HTMLSelectElement).value
					)
				"
			>
				<option value="current">Current</option>
				<option value="past">Past</option>
				<option value="available">Available</option>
			</select>
		</div>
	</section>
</template>

<style scoped>
.access-list {
	min-width: 0;
	color: var(--color-ink);
}
header,
.access-row,
.access-row label {
	display: flex;
	align-items: center;
	gap: 0.7rem;
	justify-content: space-between;
	margin: 0;
}
header h3 {
	margin: 0;
	font: 600 1.1rem var(--font-sans);
}
.access-row {
	border-bottom: 1px solid var(--color-border);
	padding: 0.6rem 0;
}
.access-row label {
	justify-content: flex-start;
	overflow-wrap: anywhere;
	font-weight: 500;
	flex: 1;
	min-width: 0;
}
.access-row small {
	display: block;
	color: var(--color-accent);
}
.access-row input {
	width: 1rem;
	height: 1rem;
	flex-shrink: 0;
	accent-color: var(--color-accent);
}
select,
.catalog input {
	background: var(--color-surface);
	color: inherit;
	padding: 0.5rem;
	border: 1px solid var(--color-border-strong);
	border-radius: var(--radius-sm);
	font: inherit;
	max-width: 100%;
}
.catalog {
	padding: 0.75rem 0;
}
.catalog input {
	width: 100%;
}
.catalog ul {
	list-style: none;
	padding: 0;
	margin: 0.4rem 0;
	max-height: min(32vh, 19rem);
	overflow-y: auto;
	overscroll-behavior: contain;
}
.catalog button {
	color: inherit;
	text-align: left;
	width: 100%;
	border: none;
	background: transparent;
	padding: 0.65rem;
	font: inherit;
	cursor: pointer;
}
.catalog button:hover,
.catalog button:focus-visible {
	background: var(--color-accent-soft);
}
</style>
