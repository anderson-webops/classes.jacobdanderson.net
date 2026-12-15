<script lang="ts" setup>
import WorkspaceDisclosure from "@/components/WorkspaceDisclosure.vue";
import { serializeJsonLd } from "@/modules/serializeJsonLd";
import { useContentStore } from "@/stores/content";

defineOptions({ name: "AboutPage" });
const content = useContentStore();
useHead(() => ({
	script: [
		{
			type: "application/ld+json",
			key: "classes-about-faq",
			innerHTML: serializeJsonLd({
				"@context": "https://schema.org",
				"@type": "FAQPage",
				mainEntity: content.faqs.map(faq => ({
					"@type": "Question",
					name: faq.question,
					acceptedAnswer: { "@type": "Answer", text: faq.answer }
				}))
			})
		}
	]
}));
</script>

<template>
	<section class="page-shell about-page">
		<section aria-labelledby="intro-title" class="about-intro">
			<div class="copy">
				<h1 id="intro-title" class="page-title">About Jacob</h1>
				<p class="page-copy">
					I taught hundreds of students through Juni Learning before
					moving into private instruction. We work one-on-one on
					coursework, coding, math and science, or follow a course
					path built around your goals.
				</p>
				<a
					class="text-link"
					href="https://www.linkedin.com/in/jacoba1100254352/"
					target="_blank"
					rel="noopener noreferrer"
					>LinkedIn<span class="sr-only">
						(opens in a new tab)</span
					></a
				>
			</div>
			<figure class="image-wrapper">
				<img
					alt="Jacob Anderson"
					height="192"
					width="144"
					loading="lazy"
					src="../assets/portrait-144.webp"
					srcset="
						../assets/portrait-144.webp 144w,
						../assets/portrait-288.webp 288w,
						../assets/portrait-432.webp 432w
					"
					sizes="(max-width:700px) 5rem, 8rem"
				/>
			</figure>
		</section>

		<section aria-labelledby="faq-title" class="about-faq">
			<h2 id="faq-title" class="section-title">FAQ</h2>
			<WorkspaceDisclosure
				v-for="faq in content.faqs"
				:key="faq.question"
			>
				<template #label>{{ faq.question }}</template>
				<p>{{ faq.answer }}</p>
			</WorkspaceDisclosure>
		</section>

		<section aria-label="About page actions" class="site-action-row">
			<RouterLink class="text-link" to="/pathways">
				View Course Pathways
			</RouterLink>
		</section>
	</section>
</template>

<style scoped>
.about-page {
	max-width: 58rem;
	gap: 1.75rem;
}
.about-intro {
	display: grid;
	grid-template-columns: minmax(0, 1fr) 8rem;
	align-items: start;
	gap: 2rem;
}
.image-wrapper {
	margin: 0;
	overflow: hidden;
	border-radius: 8px;
}
.image-wrapper img {
	width: 100%;
	height: auto;
}
.copy {
	display: grid;
	gap: 0.75rem;
}
.copy .page-copy {
	font-size: 1rem;
}
.about-faq {
	border-top: 1px solid var(--color-border);
	padding-top: 1.25rem;
}
.about-faq h2 {
	margin-bottom: 0.75rem;
}
.about-faq .workspace-disclosure {
	border-bottom: 1px solid var(--color-border);
}
.about-faq :deep(.workspace-disclosure__trigger) {
	padding: 0.6rem 0;
	cursor: pointer;
	font-size: 0.95rem;
	font-weight: 600;
	color: var(--color-ink);
}
.about-faq p {
	padding: 0 0 0.75rem 1rem;
	margin: 0;
	font-size: 0.95rem;
	line-height: 1.65;
	color: var(--color-ink-soft);
}
@media (max-width: 700px) {
	.about-intro {
		grid-template-columns: minmax(0, 1fr) 5rem;
		gap: 1rem;
	}
}
</style>

<route lang="yaml">
meta:
    layout: default
</route>
