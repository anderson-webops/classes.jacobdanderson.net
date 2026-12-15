<script setup lang="ts">
import type { IdeStarter } from "@/modules/ideStarterCatalog";
import { computed, ref, watch } from "vue";
import AccessibleDialog from "@/components/AccessibleDialog.vue";
import { codeIdeModes, executionLabel, modeKeys } from "@/modules/codeIdeModes";
import { ideStarters } from "@/modules/ideStarterCatalog";

const props = defineProps<{ open: boolean; preferredLanguage?: string }>();
const emit = defineEmits<{
	close: [];
	choose: [starter: IdeStarter];
	import: [];
}>();
const language = ref("all");
const category = ref("");
const search = ref("");
const searching = computed(() => !!search.value.trim());
const matches = computed(() =>
	ideStarters.filter(
		item => language.value === "all" || item.mode === language.value
	)
);
const categories = computed(() =>
	["Templates", "Classroom", "Demos", "Blank"]
		.map(name => ({
			name,
			count: matches.value.filter(item => item.category === name).length
		}))
		.filter(item => item.count)
);
watch(
	categories,
	options => {
		if (!options.some(item => item.name === category.value))
			category.value = options[0]?.name ?? "";
	},
	{ immediate: true, flush: "sync" }
);
watch(
	() => props.open,
	open => {
		if (!open) return;
		language.value = modeKeys.some(key => key === props.preferredLanguage)
			? props.preferredLanguage!
			: "all";
		category.value = categories.value[0]?.name ?? "";
		search.value = "";
	},
	{ immediate: true }
);
const visible = computed(() => {
	const term = search.value.trim().toLowerCase();
	return term
		? ideStarters.filter(item =>
				[
					item.label,
					codeIdeModes[item.mode].label,
					item.mode,
					item.category
				]
					.join(" ")
					.toLowerCase()
					.includes(term)
			)
		: matches.value.filter(item => item.category === category.value);
});
</script>

<template>
	<AccessibleDialog
		:open="open"
		dialog-id="ide-starter-picker"
		title="Choose a starter"
		description="Creates a separate project; your current files are preserved."
		@close="emit('close')"
	>
		<div class="starter-filters">
			<label
				>Language<select v-model="language" :disabled="searching">
					<option value="all">All languages</option>
					<option v-for="mode in modeKeys" :key="mode" :value="mode">
						{{
							mode === "java"
								? "Java / BlueJ"
								: codeIdeModes[mode].label
						}}
					</option>
				</select></label
			>
			<label
				>Project type<select v-model="category" :disabled="searching">
					<option
						v-for="item in categories"
						:key="item.name"
						:value="item.name"
					>
						{{ item.name }} ({{ item.count }})
					</option>
				</select></label
			>
			<label
				>Search all starters<input v-model="search" type="search"
			/></label>
		</div>
		<ul class="starter-results">
			<li v-for="item in visible" :key="item.id">
				<button type="button" @click="emit('choose', item)">
					<span>{{ item.label }}</span>
					<small>
						<template
							v-if="
								!item.label.includes(
									codeIdeModes[item.mode].label
								) &&
								codeIdeModes[item.mode].execution !== 'preview'
							"
						>
							{{ codeIdeModes[item.mode].label }} ·
						</template>
						{{ executionLabel(item.mode)
						}}<template
							v-if="
								item.template === 'picasso' ||
								item.template === 'triangle-motion'
							"
						>
							· Keyboard required</template
						>
					</small>
				</button>
			</li>
		</ul>
		<p v-if="!visible.length" role="status">No matching starters.</p>
		<button
			v-if="
				language === 'java' ||
				language === 'all' ||
				search.trim().toLowerCase().includes('bluej')
			"
			type="button"
			class="site-button site-button--secondary"
			@click="emit('import')"
		>
			Import BlueJ ZIP
		</button>
	</AccessibleDialog>
</template>

<style scoped>
.starter-filters {
	display: grid;
	gap: 0.75rem;
}
.starter-filters label:has(select:disabled) {
	opacity: 0.65;
}
.starter-filters label {
	display: grid;
	gap: 0.3rem;
	font: inherit;
	text-transform: none;
	letter-spacing: normal;
}
.starter-filters input,
.starter-filters select {
	width: 100%;
	padding: 0.6rem;
	color: var(--color-ink);
	background: var(--color-surface);
	border: 1px solid var(--color-border);
	border-radius: 0.5rem;
}
.starter-results {
	display: grid;
	gap: 0.5rem;
	padding: 0;
	list-style: none;
}
.starter-results small {
	color: var(--color-muted);
	font-weight: 400;
}
.starter-results button {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: 0.3rem;
	text-align: left;
	width: 100%;
	padding: 0.75rem;
	background: var(--color-surface);
	color: var(--color-ink);
	border: 1px solid var(--color-border);
	border-radius: 0.5rem;
}
</style>
