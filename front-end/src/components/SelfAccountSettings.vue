<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from "vue";
import { api } from "@/api";
import AccountSecurity from "@/components/AccountSecurity.vue";

import { useAppStore } from "@/stores/app";

const props = defineProps<{
	entity: { _id: string; name: string; email: string };
	role: "admin" | "tutor" | "user";
}>();
const app = useAppStore();
const name = ref(props.entity.name);
const editing = ref(false);
const nameInput = ref<HTMLInputElement>();
const nameButton = ref<HTMLButtonElement>();
watch(editing, active => (active ? nameInput : nameButton).value?.focus(), {
	flush: "post"
});
const securityField = ref<false | "email" | "password">(false);
const securityBusy = ref(false);
const status = ref("");
const error = ref("");
const busy = ref(false);
let nameRequest: AbortController | null = null;
watch(
	() => props.entity.name,
	value => {
		if (!editing.value) name.value = value;
	}
);
watch(
	() => [props.entity._id, props.role],
	() => {
		nameRequest?.abort();
		nameRequest = null;
		securityField.value = false;
		busy.value = editing.value = securityBusy.value = false;
		name.value = props.entity.name;
		status.value = error.value = "";
	},
	{ flush: "sync" }
);
onBeforeUnmount(() => nameRequest?.abort());
function toggleEditing() {
	if (busy.value || securityBusy.value) return;
	name.value = props.entity.name;
	status.value = error.value = "";
	editing.value = !editing.value;
}
async function saveName() {
	if (busy.value || securityBusy.value) return;
	status.value = error.value = "";
	busy.value = true;
	const request = new AbortController();
	nameRequest = request;
	const accountId = props.entity._id;
	const role = props.role;
	try {
		const path =
			role === "user"
				? "/users/user/"
				: role === "tutor"
					? "/tutors/"
					: "/admins/";
		await api.put(
			path + accountId,
			{ name: name.value.trim() },
			{
				signal: request.signal,
				timeout: 30_000
			}
		);
		if (nameRequest !== request) return;
		if (role === "admin") await app.refreshCurrentAdmin();
		else if (role === "tutor") await app.refreshCurrentTutor();
		else await app.refreshCurrentUser();
		if (nameRequest !== request) return;
		editing.value = false;
		status.value = "Name updated.";
	} catch (cause: any) {
		if (nameRequest !== request) return;
		error.value =
			cause.response?.data?.message ?? "Unable to update your name.";
	} finally {
		if (nameRequest === request) {
			nameRequest = null;
			busy.value = false;
		}
	}
}
</script>

<template>
	<section class="self-account-settings">
		<h2 v-if="role !== 'user'">Profile</h2>
		<dl v-if="!editing" class="account-values">
			<div>
				<dt>Name</dt>
				<dd>{{ entity.name }}</dd>
				<dd>
					<button
						ref="nameButton"
						aria-label="Edit name"
						type="button"
						class="btn-secondary btn"
						:disabled="!!securityField || securityBusy"
						@click="toggleEditing"
					>
						Edit
					</button>
				</dd>
			</div>
		</dl>
		<form v-else class="profile-name-form" @submit.prevent="saveName">
			<label>
				<span>Name</span>
				<input
					ref="nameInput"
					v-model="name"
					name="profile-name"
					autocomplete="name"
					required
					maxlength="160"
					:disabled="busy || securityBusy"
				/>
			</label>
			<div class="name-actions">
				<button
					class="btn-secondary btn"
					type="submit"
					:disabled="
						busy || securityBusy || name.trim() === entity.name
					"
				>
					{{ busy ? "Saving…" : "Update name" }}</button><button
					type="button"
					class="btn-secondary btn"
					aria-label="Cancel name change"
					:disabled="busy"
					@click="toggleEditing"
				>
					Cancel
				</button>
			</div>
		</form>
		<p v-if="status" role="status">{{ status }}</p>
		<p v-if="error" role="alert">{{ error }}</p>
		<AccountSecurity
			v-model:editing="securityField"
			:disabled="editing"
			:entity-id="entity._id"
			:email="entity.email"
			:role="role"
			@busy="securityBusy = $event"
		>
			<template #advanced><slot name="advanced" /></template>
		</AccountSecurity>
	</section>
</template>

<style scoped>
.self-account-settings {
	display: grid;
	gap: 0.5rem;
	min-width: 0;
}
.self-account-settings h2 {
	font: 600 1.1rem/1.4 var(--font-sans);
	margin: 0 0 0.25rem;
}
.name-actions {
	display: flex;
	gap: 0.5rem;
	flex-wrap: wrap;
}
.profile-name-form {
	display: grid;
	gap: 0.65rem;
}
.profile-name-form label {
	flex: 1 1 15rem;
	display: grid;
	gap: 0.35rem;
	font-size: 0.9rem;
}
.profile-name-form button {
	margin: 0;
	justify-self: start;
}
</style>
