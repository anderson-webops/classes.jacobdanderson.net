<script setup lang="ts">
import type { CourseStatusMap } from "@/modules/courseAccess";
import type { CourseSummary } from "@/stores/courses/types";
import { computed } from "vue";
import StaffCourseEditor from "@/components/StaffCourseEditor.vue";
import { groupCoursesByLearnerStatus } from "@/modules/courseAccess";

const props = defineProps<{
	courses: CourseSummary[];
	selected: string[];
	statuses: CourseStatusMap;
	studentName: string;
	studentId: string;
	editable?: boolean;
	disabled?: boolean;
	allowed?: Set<string>;
}>();
const emit = defineEmits<{
	toggle: [courseId: string, checked: boolean];
	status: [courseId: string, value: string];
}>();
const groups = computed(() =>
	groupCoursesByLearnerStatus(
		props.courses,
		{
			courseAccess: props.selected,
			courseStatus: props.statuses
		},
		{ includeOther: false }
	)
);
</script>

<template>
	<StaffCourseEditor
		v-if="editable"
		class="learner-course-access"
		:courses="courses"
		:person="studentName"
		:statuses="statuses"
		:selected="selected"
		:allowed="allowed"
		:disabled="disabled"
		@toggle="(id, value) => emit('toggle', id, value)"
		@status="(id, value) => emit('status', id, value)"
	/>
	<div v-else class="learner-course-access">
		<p v-if="!groups.length">No courses assigned.</p>
		<section v-for="group in groups" :key="group.key">
			<h3>{{ group.label }}</h3>
			<ul>
				<li v-for="course in group.courses" :key="course.id">
					<RouterLink
						:to="{
							path: '/courses',
							query: { learner: studentId },
							hash: `#${course.id}`
						}"
						>{{ course.name }}</RouterLink
					>
				</li>
			</ul>
		</section>
	</div>
</template>

<style scoped>
.learner-course-access {
	display: grid;
	gap: 1rem;
	min-width: 0;
}
.learner-course-access section {
	margin: 0;
}
.learner-course-access h3 {
	font-size: 1rem;
	font-weight: 600;
	margin: 0 0 0.5rem;
	color: var(--color-ink-soft);
}
.learner-course-access ul {
	list-style: none;
	display: grid;
	gap: 0.25rem;
	padding: 0;
	margin: 0;
}
.learner-course-access li {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 0.5rem 1rem;
	padding: 0.45rem 0;
	border-bottom: 1px solid var(--color-border);
}

.learner-course-access a,
.learner-course-access span {
	overflow-wrap: anywhere;
}
</style>
