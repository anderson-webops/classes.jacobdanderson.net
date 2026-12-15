<script lang="ts" setup>
import LessonRates from "@/components/LessonRates.vue";

defineOptions({ name: "PaymentPage" });
useHead({
	title: "Payment",
	meta: [
		{
			name: "description",
			content: "Payment methods for private classes with Jacob Anderson."
		}
	],
	link: [
		{
			rel: "canonical",
			href: "https://classes.jacobdanderson.net/payment"
		}
	]
});
</script>

<template>
	<section class="page-shell payment-page">
		<div class="payment-hero">
			<h1 class="page-title">Payment</h1>
			<LessonRates />
		</div>
		<section
			aria-labelledby="payment-title"
			class="payment-section site-surface site-surface--soft"
		>
			<h2 id="payment-title" class="section-title">How to Pay</h2>
			<div class="site-action-row">
				<a
					class="site-button site-button--primary"
					href="https://www.venmo.com/u/jacoba1100254352-classes"
					rel="noopener noreferrer"
					target="_blank"
				>
					Open Venmo<span class="sr-only"> (opens in a new tab)</span>
				</a>
				<RouterLink
					class="site-button site-button--secondary"
					to="/zelle"
				>
					Pay with Zelle
				</RouterLink>
			</div>
			<p class="payment-alternative">
				Need another option?
				<a class="text-link" href="mailto:classes@jacobdanderson.net">
					Email Jacob</a
				>.
			</p>
		</section>
	</section>
</template>

<style scoped>
.payment-page {
	gap: 1.5rem;
}
.payment-hero {
	display: grid;
	gap: 1rem;
}
.payment-section {
	display: grid;
	gap: 1rem;
	padding: clamp(1rem, 3vw, 1.5rem);
}
.payment-alternative {
	color: var(--color-ink-soft);
	margin: 0;
}
</style>

<route lang="yaml">
meta:
    layout: default
</route>
