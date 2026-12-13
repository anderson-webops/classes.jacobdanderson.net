<script setup lang="ts">
import { computed, ref } from "vue";

const props = defineProps<{
	courses: { id: string; name: string }[];
	disabled?: boolean;
}>();
const emit = defineEmits<{ choose: [id: string] }>();
const query = ref("");
const matches = computed(() =>
	props.courses.filter(course =>
		course.name.toLowerCase().includes(query.value.trim().toLowerCase())
	)
);
</script>

<template>
	<div class="catalog">
		<input
			v-model="query"
			type="search"
			aria-label="Find a course"
			placeholder="Find a course"
		/>
		<ul>
			<li v-for="course in matches" :key="course.id">
				<button
					type="button"
					:disabled="disabled"
					@click="emit('choose', course.id)"
				>
					<span aria-hidden="true">＋</span> {{ course.name }}
				</button>
			</li>
		</ul>
		<p v-if="!matches.length" role="status">
			{{ query ? "No eligible matches." : "No other courses available." }}
		</p>
	</div>
</template>

<style scoped>
.catalog input {
	box-sizing: border-box;
	background: var(--color-surface);
	color: inherit;
	padding: 0.5rem;
	border: 1px solid var(--color-border-strong);
	border-radius: var(--radius-sm);
	font: inherit;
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
