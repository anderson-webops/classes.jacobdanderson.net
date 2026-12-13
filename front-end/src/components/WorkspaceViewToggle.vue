<script setup lang="ts">
import { useId } from "vue";

defineProps<{
	disabled?: boolean;
	label: string;
	options: { value: string; label: string }[];
}>();
const model = defineModel<string>({ required: true });
const groupName = useId();
</script>

<template>
	<fieldset :disabled="disabled" class="workspace-view-toggle">
		<legend class="sr-only">{{ label }}</legend>
		<label v-for="option in options" :key="option.value">
			<input
				v-model="model"
				:name="groupName"
				type="radio"
				:value="option.value"
			/>
			<span>{{ option.label }}</span>
		</label>
	</fieldset>
</template>

<style scoped>
.workspace-view-toggle {
	display: flex;
	flex-wrap: wrap;
	gap: 0.25rem;
	min-width: 0;
	margin: 0;
	padding: 0;
	border: 0;
}
.workspace-view-toggle label {
	position: relative;
	margin: 0;
	cursor: pointer;
}
.workspace-view-toggle input {
	position: absolute;
	width: 1px;
	height: 1px;
	opacity: 0;
}
.workspace-view-toggle span {
	display: block;
	padding: 0.5rem clamp(0.4rem, 1.2vw, 0.85rem);
	border-radius: var(--radius-sm);
	font-size: 0.95rem;
	color: var(--color-ink-soft);
}
.workspace-view-toggle:enabled label:hover span {
	color: var(--color-ink);
}
.workspace-view-toggle input:checked + span {
	background: var(--color-accent-soft);
	color: var(--color-accent-strong);
	box-shadow: inset 0 0 0 1px var(--color-border-strong);
	font-weight: 600;
}
.workspace-view-toggle:disabled label {
	cursor: default;
	opacity: 0.75;
}
.workspace-view-toggle input:focus-visible + span {
	outline: 2px solid var(--color-accent);
	outline-offset: 2px;
}
</style>
