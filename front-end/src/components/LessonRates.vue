<template>
	<div class="lesson-rates">
		<ul aria-label="Lesson rates">
			<li>
				<strong>30-minute booking · $20</strong
				><span>25 minutes of instruction</span>
			</li>
			<li>
				<strong>60-minute booking · $40</strong
				><span>50 minutes of instruction</span>
			</li>
		</ul>
		<p>
			Pay after class, only for lessons taught. The remaining time is
			available for wrap-up.
		</p>
	</div>
</template>

<style scoped>
.lesson-rates {
	margin: 0 0 1rem;
}
.lesson-rates ul {
	display: flex;
	flex-wrap: wrap;
	gap: 0.75rem 3rem;
	list-style: none;
	padding: 0;
	margin: 0;
}
.lesson-rates li {
	display: grid;
	gap: 0.1rem;
}
.lesson-rates span,
.lesson-rates p {
	color: var(--color-ink-soft);
	font-size: 0.95rem;
}
.lesson-rates p {
	margin: 0.5rem 0 0;
}
</style>
