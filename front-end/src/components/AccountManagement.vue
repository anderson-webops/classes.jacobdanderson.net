<!-- src/components/AccountManagement.vue -->
<script lang="ts" setup>
import type { AxiosError } from "axios";
import { faApple, faGoogle } from "@fortawesome/free-brands-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
import { storeToRefs } from "pinia";
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { api } from "@/api";
import AccessibleDialog from "@/components/AccessibleDialog.vue";
import AccessModeToggle from "@/components/AccessModeToggle.vue";
import CourseCodeAccessForm from "@/components/CourseCodeAccessForm.vue";
import { hasCourseCodeEntry } from "@/modules/authEntryPolicy";
import {
	emptyOAuthProviderAvailability,
	fetchOAuthProviderAvailability,
	oauthErrorMessages,
	oauthLoginHref
} from "@/modules/oauthLogin";
import { useAppStore } from "@/stores/app";

const app = useAppStore();

// ─── LOGIN STATE & METHODS ──────────────────────────────────────────
const { loginBlock, signupBlock, currentCourseLearner } = storeToRefs(app);
watch(currentCourseLearner, learner => {
	if (learner && loginBlock.value) changeLoginView(false);
	if (learner && signupBlock.value) changeSignupView(false);
});

const loginEmail = ref("");
const loginPassword = ref("");
const rememberMe = ref(false);
const errorLogin = ref("");
const loginView = ref<"login" | "password-reset">("login");
const loginMode = ref<"account" | "course-code">("account");
const signupMode = ref<"account" | "course-code">("account");
const courseCodeEntryEnabled = ref(false);
const resetEmail = ref("");
const resetMessage = ref("");
const resetError = ref("");
const resetSubmitting = ref(false);
const oauthProviders = ref({ ...emptyOAuthProviderAvailability });
const oauthProvidersLoaded = ref(false);
const hasOAuthProviders = computed(
	() => oauthProviders.value.apple || oauthProviders.value.google
);
const loginDialogTitle = computed(() =>
	loginView.value === "login" ? "Log in" : "Reset your password"
);
const loginDialogDescription = computed(() =>
	loginView.value === "password-reset"
		? "Request a one-time password reset link for your classes account."
		: ""
);

async function loadOAuthProviders() {
	if (oauthProvidersLoaded.value) return;
	oauthProvidersLoaded.value = true;
	try {
		oauthProviders.value = await fetchOAuthProviderAvailability();
	} catch {
		oauthProviders.value = { ...emptyOAuthProviderAvailability };
	}
}

watch(
	loginBlock,
	show => {
		if (show) {
			loginMode.value = "account";
			void loadOAuthProviders();
		}
	},
	{ immediate: true }
);

onMounted(() => {
	courseCodeEntryEnabled.value = hasCourseCodeEntry(window.location.origin);
	const current = new URL(window.location.href);
	const oauthError = current.searchParams.get("oauthError");
	const hasOAuthResult =
		oauthError !== null || current.searchParams.has("oauthStatus");
	if (!hasOAuthResult) return;

	if (oauthError) {
		errorLogin.value =
			oauthErrorMessages[oauthError] ?? oauthErrorMessages.provider_error;
		app.setLoginBlock(true);
	}
	current.searchParams.delete("oauthError");
	current.searchParams.delete("oauthStatus");
	window.history.replaceState(
		window.history.state,
		"",
		`${current.pathname}${current.search}${current.hash}`
	);
});

function changeLoginView(show: boolean) {
	if (!show) {
		loginView.value = "login";
		resetMessage.value = "";
		resetError.value = "";
	}
	app.setLoginBlock(show);
}

function openSignupFromLogin() {
	changeLoginView(false);
	changeSignupView(true);
}

function openPasswordReset() {
	resetEmail.value = loginEmail.value;
	resetMessage.value = "";
	resetError.value = "";
	loginView.value = "password-reset";
	void nextTick(() => document.getElementById("reset-email")?.focus());
}

function returnToLogin() {
	resetMessage.value = "";
	resetError.value = "";
	loginView.value = "login";
	void nextTick(() => document.getElementById("uname")?.focus());
}

async function requestPasswordReset() {
	resetMessage.value = "";
	resetError.value = "";
	resetSubmitting.value = true;

	try {
		const { data } = await api.post(
			"/accounts/password-reset/request",
			{ email: resetEmail.value },
			{ withCredentials: true }
		);
		resetMessage.value =
			data.message ??
			"If an account uses that email, a password reset link is on its way.";
	} catch (err: unknown) {
		const e = err as AxiosError<{ message?: string }>;
		resetError.value =
			e.response?.data?.message ??
			e.message ??
			"Unable to request a password reset.";
	} finally {
		resetSubmitting.value = false;
	}
}

async function loginTutor() {
	errorLogin.value = "";
	if (!loginEmail.value || !loginPassword.value) return;
	try {
		const { data } = await api.post(
			"/accounts/login",
			{
				email: loginEmail.value,
				password: loginPassword.value,
				remember: rememberMe.value
			},
			{ withCredentials: true }
		);
		app.setCurrentAdmin(null);
		app.setCurrentTutor(null);
		app.setCurrentUser(null);
		app.setCurrentCourseLearner(null);
		if (data.currentTutor) app.setCurrentTutor(data.currentTutor);
		if (data.currentUser) app.setCurrentUser(data.currentUser);
		if (data.currentAdmin) app.setCurrentAdmin(data.currentAdmin);
		changeLoginView(false);
		rememberMe.value = false;
	} catch (err: unknown) {
		const e = err as AxiosError<{ message?: string }>;
		errorLogin.value = `Login failed: ${e.response?.data?.message ?? e.message ?? "Unknown error"}`;
	}
}

// form state (new signups default to users)
const name = ref("");
const age = ref("");
const state = ref("");
const email = ref("");
const password = ref("");
const passwordRepeat = ref("");
const error = ref("");

// simple password‐match guard
const passwordMatch = computed(() => password.value === passwordRepeat.value);

// close / open (comes from your store)
function changeSignupView(show: boolean) {
	if (!show) signupMode.value = "account";
	app.setSignupBlock(show);
}

// reset inputs after submission
function resetData() {
	name.value =
		age.value =
		state.value =
		email.value =
		password.value =
		passwordRepeat.value =
			"";
	error.value = "";
}

// on submit, dispatch to the right endpoint
async function addSignup() {
	error.value = "";
	if (!passwordMatch.value) return;

	try {
		// every self-serve signup creates a user account
		const res = await api.post(
			"/users",
			{
				name: name.value,
				age: age.value,
				state: state.value,
				email: email.value,
				password: password.value
			},
			{ withCredentials: true }
		);

		// immediately stash the newly-created user/tutor into Pinia
		app.setCurrentAdmin(null);
		app.setCurrentTutor(null);
		app.setCurrentUser(null);
		app.setCurrentCourseLearner(null);
		if (res.data.currentTutor) {
			app.setCurrentTutor(res.data.currentTutor);
		} else if (res.data.currentUser) {
			app.setCurrentUser(res.data.currentUser);
		}

		resetData();
		changeSignupView(false);
	} catch (err: unknown) {
		const e = err as AxiosError<{ message?: string }>;
		error.value = `Error: ${e.response?.data?.message ?? e.message ?? "Unknown error"}`;
	}
}
</script>

<template>
	<div>
		<AccessibleDialog
			close-label="Close login dialog"
			compact
			:description="loginDialogDescription"
			dialog-id="login-dialog"
			:open="loginBlock"
			:title="loginDialogTitle"
			@close="changeLoginView(false)"
		>
			<template v-if="loginView === 'login'">
				<AccessModeToggle
					v-if="courseCodeEntryEnabled"
					v-model="loginMode"
					label="Sign-in method"
				/>
				<form
					v-show="loginMode === 'account'"
					class="auth-form loginForm"
					@submit.prevent="loginTutor"
				>
					<div v-if="hasOAuthProviders" class="oauth-actions">
						<a
							v-if="oauthProviders.google"
							class="oauth-button google"
							:href="oauthLoginHref('google', rememberMe)"
						>
							<FontAwesomeIcon
								:icon="faGoogle"
								aria-hidden="true"
							/>
							Continue with Google
						</a>
						<a
							v-if="oauthProviders.apple"
							class="oauth-button apple"
							:href="oauthLoginHref('apple', rememberMe)"
						>
							<FontAwesomeIcon
								:icon="faApple"
								aria-hidden="true"
							/>
							Continue with Apple
						</a>
					</div>

					<div v-if="hasOAuthProviders" class="auth-separator">
						<span>or use email and password</span>
					</div>

					<label for="uname">Email</label>
					<input
						id="uname"
						v-model="loginEmail"
						autocomplete="email"
						placeholder="Enter Email"
						required
						type="email"
					/>

					<label for="psw1">Password</label>
					<input
						id="psw1"
						v-model="loginPassword"
						autocomplete="current-password"
						placeholder="Enter Password"
						required
						type="password"
					/>

					<div class="login-options">
						<label class="remember">
							<input
								v-model="rememberMe"
								name="remember"
								type="checkbox"
							/>
							Remember me
						</label>
						<button
							class="text-button password-reset-link"
							type="button"
							@click="openPasswordReset"
						>
							Forgot Password?
						</button>
					</div>

					<p
						v-if="errorLogin"
						id="login-error"
						class="error"
						role="alert"
					>
						{{ errorLogin }}
					</p>

					<div class="auth-actions">
						<button class="button" type="submit">Login</button>
						<button
							class="button secondary"
							type="button"
							@click="changeLoginView(false)"
						>
							Cancel
						</button>
					</div>

					<p class="auth-switch">
						New?
						<button
							class="text-button"
							type="button"
							@click="openSignupFromLogin"
						>
							Sign up
						</button>
					</p>
				</form>

				<div
					v-if="courseCodeEntryEnabled"
					v-show="loginMode === 'course-code'"
					class="auth-code-view"
				>
					<CourseCodeAccessForm embedded />
				</div>
			</template>
			<form
				v-if="loginView !== 'login'"
				class="auth-form password-reset-form"
				@submit.prevent="requestPasswordReset"
			>
				<p class="auth-help">
					Enter your account email. If it matches an account, you will
					receive a one-time link that expires in 30 minutes.
				</p>

				<label for="reset-email">Email</label>
				<input
					id="reset-email"
					v-model="resetEmail"
					autocomplete="email"
					placeholder="Enter Email"
					required
					type="email"
				/>

				<p v-if="resetMessage" class="success" role="status">
					{{ resetMessage }}
				</p>
				<p v-if="resetError" class="error" role="alert">
					{{ resetError }}
				</p>

				<div class="auth-actions">
					<button
						class="button"
						:disabled="resetSubmitting"
						type="submit"
					>
						{{ resetSubmitting ? "Sending…" : "Send reset link" }}
					</button>
					<button
						class="button secondary"
						type="button"
						@click="returnToLogin"
					>
						Back to login
					</button>
				</div>
			</form>
		</AccessibleDialog>

		<AccessibleDialog
			close-label="Close sign up dialog"
			compact
			dialog-id="signup-dialog"
			:open="signupBlock"
			title="Sign up"
			@close="changeSignupView(false)"
		>
			<AccessModeToggle
				v-if="courseCodeEntryEnabled"
				v-model="signupMode"
				label="Sign-up method"
			/>
			<div
				v-if="courseCodeEntryEnabled"
				v-show="signupMode === 'course-code'"
				class="auth-code-view"
			>
				<CourseCodeAccessForm embedded initial-entry="new" />
			</div>
			<form
				v-show="signupMode === 'account'"
				class="auth-form signupForm"
				@submit.prevent="addSignup"
			>
				<label for="name">Name</label>
				<input
					id="name"
					v-model="name"
					autocomplete="name"
					placeholder="Enter Name"
					required
					type="text"
				/>

				<label for="age">Age</label>
				<input
					id="age"
					v-model="age"
					inputmode="numeric"
					placeholder="Enter Age"
					required
					type="text"
				/>

				<label for="state">State</label>
				<input
					id="state"
					v-model="state"
					autocomplete="address-level1"
					placeholder="Enter State"
					required
					type="text"
				/>

				<label for="email">Email</label>
				<input
					id="email"
					v-model="email"
					autocomplete="email"
					placeholder="Enter Email"
					required
					type="email"
				/>

				<label for="psw2">Password</label>
				<input
					id="psw2"
					v-model="password"
					autocomplete="new-password"
					placeholder="Enter Password"
					required
					type="password"
				/>

				<label for="psw-repeat">Repeat Password</label>
				<input
					id="psw-repeat"
					v-model="passwordRepeat"
					autocomplete="new-password"
					placeholder="Repeat Password"
					required
					type="password"
				/>

				<p
					v-if="!passwordMatch"
					class="passwordMatchError"
					role="alert"
				>
					Passwords do not match.
				</p>
				<p v-if="error" class="error" role="alert">
					{{ error }}
				</p>

				<div class="auth-actions">
					<button class="button" type="submit">Create Account</button>
					<button
						class="button secondary"
						type="button"
						@click="changeSignupView(false)"
					>
						Cancel
					</button>
				</div>
			</form>
		</AccessibleDialog>
	</div>
</template>

<style scoped>
.auth-form {
	display: grid;
	gap: 0.8rem;
}

.oauth-actions {
	display: grid;
	gap: 0.65rem;
}

.oauth-button {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 0.7rem;
	min-height: 3rem;
	border: 1px solid var(--color-border, rgba(148, 163, 184, 0.45));
	border-radius: 999px;
	padding: 0.7rem 1rem;
	font-weight: 800;
	text-decoration: none;
}

.oauth-button.google {
	background: #fff;
	color: #1f2937;
}

.oauth-button.apple {
	border-color: #000;
	background: #000;
	color: #fff;
}

.auth-separator {
	display: flex;
	align-items: center;
	gap: 0.75rem;
	color: var(--color-ink-soft, #526779);
	font-size: 0.86rem;
	text-align: center;
}

.auth-separator::before,
.auth-separator::after {
	content: "";
	flex: 1;
	border-top: 1px solid var(--color-border, rgba(148, 163, 184, 0.45));
}

.auth-separator span {
	flex: 0 0 auto;
}

.auth-form label {
	display: grid;
	gap: 0.35rem;
	margin: 0;
	color: var(--color-ink, #10263a);
	font-weight: 800;
}

.auth-form input[type="email"],
.auth-form input[type="password"],
.auth-form input[type="text"] {
	width: 100%;
	box-sizing: border-box;
	min-height: 2.75rem;
	padding: 0.65rem 0.8rem;
	border: 1px solid var(--color-border, rgba(148, 163, 184, 0.45));
	border-radius: 14px;
	background: var(--color-surface-strong, #fff);
	color: var(--color-ink, #10263a);
	font: inherit;
}

.login-options {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 0.75rem;
}

.login-options .password-reset-link {
	text-align: right;
}

.remember {
	display: flex !important;
	grid-template-columns: none !important;
	flex-direction: row;
	align-items: center;
	gap: 0.55rem !important;
	font-weight: 600 !important;
}

.remember input {
	width: auto;
}

.auth-actions {
	display: flex;
	flex-wrap: wrap;
	gap: 0.75rem;
	margin-top: 0.35rem;
}

.button {
	flex: 1 1 12rem;
	border: 1px solid #2563eb;
	border-radius: 999px;
	background: linear-gradient(135deg, #2563eb, #1d4ed8);
	color: #fff;
	padding: 0.85rem 1.1rem;
	cursor: pointer;
	font-weight: 650;
}

.button.secondary {
	border-color: var(--color-border, rgba(148, 163, 184, 0.45));
	background: var(--color-surface-soft, #f8fafc);
	color: var(--color-ink, #10263a);
}

.text-button {
	border: none;
	background: transparent;
	color: var(--color-link);
	padding: 0;
	font: inherit;
	font-weight: 800;
	text-decoration: underline;
	cursor: pointer;
}

.auth-switch,
.auth-help,
.error,
.success,
.passwordMatchError {
	margin: 0;
	line-height: 1.55;
}

.auth-switch,
.auth-help {
	color: var(--color-ink-soft, #526779);
}

.auth-switch {
	margin-top: 0.25rem;
	padding-top: 0.9rem;
	border-top: 1px solid var(--color-border, rgba(148, 163, 184, 0.45));
	text-align: center;
}

.auth-help a {
	color: var(--color-link);
	font-weight: bold;
}

.error,
.passwordMatchError {
	color: var(--color-error-text);
	font-weight: 800;
}

.success {
	color: var(--color-success-text);
	font-weight: 800;
}

.button:disabled {
	cursor: wait;
	opacity: 0.7;
}

.button:hover,
.oauth-button:hover,
.text-button:hover {
	filter: brightness(0.96);
}

html.dark .text-button:hover {
	color: #dbeafe;
	filter: none;
}

@media (max-width: 520px) {
	.login-options {
		gap: 0.5rem;
		font-size: 0.875rem;
	}

	.auth-actions {
		flex-direction: column;
	}

	.button {
		width: 100%;
		flex-basis: auto;
	}
}
</style>
