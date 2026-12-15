<script lang="ts" setup>
defineOptions({ name: "PrivacyPage" });

useHead({
	meta: [
		{
			content:
				"How Classes handles account information, student work, bookings, session notes, course players and IDE reports.",
			name: "description"
		}
	],
	title: "Privacy | Classes with Jacob"
});
</script>

<template>
	<section class="page-shell privacy-page">
		<header class="privacy-header">
			<h1 class="page-title">Privacy</h1>
			<nav aria-label="Privacy topics">
				<a href="#accounts">Accounts and projects</a>
				<a href="#bookings">Bookings and notes</a>
				<a href="#drafts">Zoom transcripts</a>
				<a href="#ide-report-privacy-title">IDE reports</a>
				<a href="#scratch-player-privacy-title">Scratch players</a>
			</nav>
		</header>
		<section class="privacy-card" aria-labelledby="accounts">
			<h2 id="accounts">Accounts and student work</h2>
			<p>
				Classes uses your name and email for your account and class
				communications. Classroom access uses a username and classroom
				code. Course progress and synced projects are linked to the
				signed-in account. Authorized teaching staff can review student
				work. Guest projects stay in the browser unless you choose to
				transfer or export them.
			</p>
		</section>
		<section class="privacy-card" aria-labelledby="bookings">
			<h2 id="bookings">Bookings and session notes</h2>
			<p>
				The booking calendar uses your contact details, selected time
				and booking notes to schedule classes and send updates.
				Instructors can save session notes to a student’s profile
				without email. Sending a note also shares it with the selected
				recipients, including anyone copied on the email.
			</p>
		</section>
		<section class="privacy-card" aria-labelledby="drafts">
			<h2 id="drafts">Optional Zoom transcript drafts</h2>
			<p>
				When an authorized instructor confirms a class and requests a
				draft, Classes retrieves the selected Zoom transcript and sends
				filtered transcript text to OpenAI. Filtering removes items such
				as email addresses and links, but spoken personal details can
				remain. Classes requests that OpenAI not store the response. The
				instructor reviews the draft and decides whether to save or send
				it.
			</p>
		</section>

		<section
			aria-labelledby="ide-report-privacy-title"
			class="privacy-card"
		>
			<h2 id="ide-report-privacy-title">
				IDE diagnostics and problem reports
			</h2>
			<p>
				Copy diagnostics copies a local snapshot. Report a problem sends
				information only after you preview and confirm it. The preview
				includes site/build identity, browser and runtime versions,
				execution stage, error classification, and optional sanitized
				stack locations. It excludes code, input, console output, file
				names, and raw tracebacks.
			</p>
			<p>
				You may add a description. Leave out student names, code,
				passwords, and private values. Submitted reports are available
				only to administrators and expire after 90 days. Reports do not
				contain account identifiers or request headers. Existing server
				access logs and rate limiting are separate from these reports.
			</p>
			<p>
				Ordinary programming errors are distinguished from possible IDE
				issues and do not generate outage alerts. There is no automatic
				error-report submission. Desktop BlueJ errors and versions
				cannot be read by the website.
			</p>
		</section>

		<section
			aria-labelledby="scratch-player-privacy-title"
			class="privacy-card"
		>
			<h2 id="scratch-player-privacy-title">Scratch solution players</h2>
			<p>
				Browsing a course does not contact MIT Scratch. If you choose
				<strong>Play solution</strong>, your browser connects to
				Scratch, which may load services it controls, including
				third-party services.
			</p>
			<p>
				Classes does not send your Classes account details, course
				progress, or saved browser projects to the player. Closing the
				player removes it from the page. Activity inside the player is
				handled by Scratch.
			</p>
		</section>
	</section>
</template>

<style scoped>
.privacy-page {
	gap: 1.5rem;
	max-width: 58rem;
}

.privacy-header {
	display: grid;
	gap: 0.85rem;
}

.privacy-header nav {
	display: flex;
	flex-wrap: wrap;
	gap: 0.5rem 1rem;
}
.privacy-card h2 {
	scroll-margin-top: 6rem;
}
.privacy-card {
	display: grid;
	gap: 1rem;
	padding: 0;
}

.privacy-card h2,
.privacy-card p {
	margin: 0;
}

.privacy-card p {
	color: var(--color-ink-soft);
	line-height: 1.7;
}
</style>

<route lang="yaml">
meta:
    layout: default
</route>
