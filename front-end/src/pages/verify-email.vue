<script setup lang="ts">
import { onMounted, ref } from "vue";
import { api } from "@/api";
import { useAppStore } from "@/stores/app";

const app = useAppStore();
const token = ref("");
const status = ref("");
const error = ref("");
const busy = ref(false);
onMounted(() => {
	const value = window.location.hash.slice(1);
	if (/^[a-f\d]{64}$/i.test(value)) token.value = value;
	window.history.replaceState(
		window.history.state,
		"",
		window.location.pathname + window.location.search
	);
});
async function verify() {
	if (busy.value || !token.value) return;
	error.value = "";
	busy.value = true;
	try {
		const { data } = await api.post("/accounts/email-change/confirm", {
			token: token.value
		});
		status.value = data.message;
		token.value = "";
		if (app.currentAdmin) await app.refreshCurrentAdmin();
		else if (app.currentTutor) await app.refreshCurrentTutor();
		else await app.refreshCurrentUser();
	} catch (cause: any) {
		if ([400, 409].includes(cause.response?.status)) token.value = "";
		error.value =
			cause.response?.data?.message ??
			"Unable to verify this email change.";
	} finally {
		busy.value = false;
	}
}
</script>

<template>
	<section class="page-shell page-shell--narrow">
		<h1>Verify email change</h1>
		<p v-if="status" role="status">{{ status }}</p>
		<div v-else-if="!token" role="alert">
			<p>{{ error || "Open the verification link in your email." }}</p>
			<RouterLink to="/profile"
				>Request a new link in Account Settings</RouterLink
			>
		</div>
		<template v-else>
			<p>
				Confirm this change while signed in to the account that
				requested it.
			</p>
			<p v-if="error" role="alert">{{ error }}</p>
			<button
				v-if="app.isLoggedIn"
				class="site-button site-button--primary"
				type="button"
				:disabled="busy || !token"
				@click="verify"
			>
				{{ busy ? "Verifying…" : "Verify new email" }}
			</button>
			<button
				v-else
				class="site-button"
				type="button"
				@click="app.setLoginBlock(true)"
			>
				Sign in to verify
			</button>
		</template>
		<RouterLink v-if="status || token" to="/profile"
			>Account Settings</RouterLink
		>
	</section>
</template>
