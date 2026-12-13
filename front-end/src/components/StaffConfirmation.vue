<script setup lang="ts">
import { onBeforeUnmount, ref, useId } from "vue";
import AccessibleDialog from "@/components/AccessibleDialog.vue";

const id = useId();
const request = ref<{
	title: string;
	description: string;
	label: string;
	resolve: (confirmed: boolean | Promise<boolean>) => void;
} | null>(null);
function respond(confirmed: boolean | Promise<boolean>) {
	request.value?.resolve(confirmed);
	request.value = null;
}
function ask(title: string, description: string, label: string) {
	if (request.value) return Promise.resolve(false);
	return new Promise<boolean>(resolve => {
		request.value = { title, description, label, resolve };
	});
}
onBeforeUnmount(() => respond(false));
defineExpose({ ask });
</script>

<template>
	<AccessibleDialog
		:dialog-id="id"
		:open="!!request"
		:title="request?.title ?? ''"
		:description="request?.description"
		@close="respond(false)"
	>
		<template #footer>
			<button
				class="btn-secondary keep-editing btn"
				type="button"
				@click="respond(false)"
			>
				Keep editing
			</button>
			<slot :respond="respond" />
			<button
				class="btn-danger confirm-replace btn"
				type="button"
				@click="respond(true)"
			>
				{{ request?.label }}
			</button>
		</template>
	</AccessibleDialog>
</template>

<style scoped>
@media (max-width: 520px) {
	.confirm-replace {
		order: -1;
	}
}
</style>
