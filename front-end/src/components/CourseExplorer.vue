<script lang="ts" setup>
import type { CodePreviewResource } from "@/modules/codePreview";
import type { CourseCodeLearner } from "@/modules/courseAccessCodes";
import type { CourseAssetResource } from "@/modules/courseAssetPreview";
import type { LessonView } from "@/modules/courseLessonPresentation";
import type { HistoricalProgressEntry } from "@/modules/courseProgressHistory";
import type { CourseProgress, User } from "@/stores/app";
import type {
	CourseDefinition,
	CourseModule,
	CourseModuleItem
} from "@/stores/courses";
import { storeToRefs } from "pinia";
import {
	computed,
	inject,
	nextTick,
	onBeforeUnmount,
	onMounted,
	ref,
	shallowRef,
	watch
} from "vue";
import { routeLocationKey, routerKey } from "vue-router";
import { api } from "@/api";
import { apComputerScienceAProjectKey } from "@/modules/apComputerScienceAResources";
import { assemblyCourseProjectKey } from "@/modules/assemblyProjectResources";
import { c17CourseProjectKey } from "@/modules/c17ProjectResources";
import { codeIdeOwner } from "@/modules/codeIdeAccountScope";
import {
	groupCoursesByLearnerStatus,
	orderedCoursesByLearnerStatus
} from "@/modules/courseAccess";
import { courseAssetViewerUrl } from "@/modules/courseAssetPreview";
import {
	isKnownCourseWorksheetResource,
	pythonIdeModeForCourseId,
	pythonIdeModeForCourseResource
} from "@/modules/courseIdeModes";
import {
	isLessonLearningItem,
	lessonContentSections
} from "@/modules/courseLessonPresentation";
import { groupByPathway } from "@/modules/coursePathwayMaps";
import { unmatchedCourseProgress } from "@/modules/courseProgressHistory";
import { visibleCourseModules } from "@/modules/courseVisibility";
import { cppOptionalStudioProjectKey } from "@/modules/cppOptionalStudioResources";
import { dataScienceChartProjectKey } from "@/modules/dataScienceChartResources";
import { dataScienceCleaningProjectKey } from "@/modules/dataScienceCleaningResources";
import { dataScienceCsvProjectKey } from "@/modules/dataScienceCsvResources";
import { dataScienceDashboardProjectKey } from "@/modules/dataScienceDashboardResources";
import { dataScienceFoundationsProjectKey } from "@/modules/dataScienceFoundationsResources";
import { dataScienceGroupedProjectKey } from "@/modules/dataScienceGroupedResources";
import { dataScienceReportProjectKey } from "@/modules/dataScienceReportResources";
import { dataScienceStatisticsStorytellingProjectKey } from "@/modules/dataScienceStatisticsStorytellingResources";
import { javaRefactoringProjectKey } from "@/modules/javaRefactoringResources";
import {
	javascriptCourseProjectKey,
	javascriptCourseResource
} from "@/modules/javascriptCourseResources";
import { javaCourseProjectKey } from "@/modules/javaSearchResources";
import { javaStudioProjectKey } from "@/modules/javaStudioResources";
import { linuxCourseProjectKey } from "@/modules/linuxProjectResources";
import { machineLearningLibraryProjectKey } from "@/modules/machineLearningNativeInstructions";
import { fetchManagedLearners } from "@/modules/managedLearners";
import { networkCourseProjectKey } from "@/modules/networkProjectResources";
import { pyGamesCourseProjectKey } from "@/modules/pyGamesProjectResources";
import {
	externalDatasetResourceLabel,
	externalMediaResourceLabel,
	isGitHubRepositoryUrl,
	isScratchProjectUrl
} from "@/modules/resourceUrls";
import { rustCourseProjectKey } from "@/modules/rustProjectResources";
import { scratchBootcampReferenceHref } from "@/modules/scratch/bootcamp";
import {
	hasRevisedLevel1Reference,
	scratchOriginalResource
} from "@/modules/scratch/originals";
import {
	swiftCourseProjectKey,
	swiftCourseResource,
	swiftCourseResourceUrl
} from "@/modules/swiftProjectResources";
import { bronzeRequiredProjectKey } from "@/modules/usacoBronzeRequiredPacks";
import {
	goldHistoricalLegacyItemId,
	goldHistoricalProjectKey
} from "@/modules/usacoHistoricalPacks";
import {
	silverJavaLegacyItemId,
	silverJavaProjectKey
} from "@/modules/usacoSilverJavaPacks";
import { goldSpanningIntervalLegacyItemId } from "@/modules/usacoSpanningIntervalPacks";
import {
	webCourseProjectKey,
	webCourseResourceUrl
} from "@/modules/webProjectResources";
import { useAppStore } from "@/stores/app";
import { useCoursesStore } from "@/stores/courses";
import { isListedCourse } from "@/stores/courses/index";
import {
	hasPendingStaticMediaNotice,
	isKnownPendingStaticMediaUrl,
	isStaticMediaUrl,
	staticMediaFilename
} from "@/stores/courses/staticMedia";
import CodePreview from "./CodePreview.vue";
import CourseAssetPreview from "./CourseAssetPreview.vue";
import CourseAssignmentContent from "./CourseAssignmentContent.vue";
import HistoricalCourseProgress from "./HistoricalCourseProgress.vue";
import LazyMarkdownContent from "./LazyMarkdownContent.vue";

const props = withDefaults(
	defineProps<{
		publicCatalog?: boolean;
		browseAll?: boolean;
	}>(),
	{
		publicCatalog: false,
		browseAll: false
	}
);

interface VisibleModule extends CourseModule {
	position: number;
	totalItemCount: number;
	visibleItemCount: number;
	isFiltered: boolean;
}

interface ResourceLink {
	host: string;
	kind: "project" | "solution" | "dataset" | "asset" | "media" | "reference";
	label: string;
	url: string;
}

interface PlayableSolution {
	publisherDemo: boolean;
	embedUrl: string;
	title: string;
}

const IMAGE_FILE_RE = /\.(?:avif|gif|jpe?g|png|svg|webp)(?:\?|$)/i;
const VIDEO_FILE_RE = /\.(?:mp4|webm|ogg)(?:\?|$)/i;
const WHITESPACE_RE = /\s+/g;
const WWW_PREFIX_RE = /^www\./;
const REFERENCE_TITLE_RE = /\breference\b/i;
const STARTER_RE = /starter/i;
const CAPSTONE_TITLE_RE = /capstone|master project/i;
const SOURCE_REPOSITORY_ROOT_RE =
	/^https:\/\/github\.com\/instruction-material\/[^/]+\/tree\/main$/i;
const REPOSITORY_ARCHIVE_RE =
	/\b(?:reference archive|full repo|repo bank|problem bank|workspace archive|source archive)\b/i;
const LEARNER_SELECTION_STORAGE_KEY =
	"classes:course-explorer:selected-learner";
const ALL_LEARNERS_CONTEXT_ID = "__all__";
const COURSE_SELECTION_STORAGE_KEY = "classes:course-explorer:selected-course";
const MODULE_SELECTION_STORAGE_KEY_PREFIX =
	"classes:course-explorer:active-module:";

const coursesStore = useCoursesStore();
const { courses } = storeToRefs(coursesStore);

const appStore = useAppStore();
const navigationRoute = inject(routeLocationKey, null);
const navigationRouter = inject(routerKey, null);
const initialLearnerRequest = ref(
	typeof window === "undefined"
		? ""
		: (new URLSearchParams(window.location.search).get("learner") ?? "")
);
const learnerRequest = computed(() =>
	navigationRoute
		? typeof navigationRoute.query.learner === "string"
			? navigationRoute.query.learner
			: ""
		: initialLearnerRequest.value
);
const courseRequest = computed(() => {
	const value = navigationRoute
		? navigationRoute.query.course
		: typeof window === "undefined"
			? ""
			: new URLSearchParams(window.location.search).get("course");
	return typeof value === "string" ? value : "";
});
function clearLearnerRequest() {
	if (navigationRouter && navigationRoute) {
		const query = { ...navigationRoute.query };
		delete query.learner;
		void navigationRouter.replace({ query, hash: navigationRoute.hash });
	} else {
		initialLearnerRequest.value = "";
	}
}

const { currentTutor, currentAdmin, currentCourseLearner, currentUser, users } =
	storeToRefs(appStore);

const searchQuery = ref("");
const outlineOpen = ref(false);
const lessonView = ref<LessonView>("projects");
const lessonViews: { id: LessonView; label: string }[] = [
	{ id: "projects", label: "Projects" },
	{ id: "supplemental", label: "Supplemental Projects" },
	{ id: "learn", label: "Learn" }
];
const selectedCourseId = ref("");
const selectedLearnerId = ref("");
const activeModuleId = ref("");
const selectedCourse = shallowRef<CourseDefinition | null>(null);
const courseLoadError = ref("");
const isCourseLoading = ref(false);
const unavailableStaticMediaUrls = ref<string[]>([]);
const managedLearnersLoading = ref(false);
const managedLearnersError = ref("");
const progressSaveStatus = ref<
	"idle" | "unsaved" | "saving" | "saved" | "error"
>("idle");
const progressSaveError = ref("");
const progressDrafts = ref<Record<string, CourseProgress>>({});
const isStorageReady = ref(false);
const hasRestoredStoredLearner = ref(false);
const currentHashAnchor = ref(readCurrentHashAnchor());
const prefersReducedMotion = ref(false);
const scratchSolutionDialog = ref<HTMLDialogElement | null>(null);
const activePlayableSolution = ref<PlayableSolution | null>(null);
let reducedMotionQuery: MediaQueryList | null = null;
let playableSolutionTrigger: HTMLElement | null = null;
let progressSaveTimer: ReturnType<typeof setTimeout> | null = null;
let progressSaveInFlight: Promise<void> | null = null;
let pendingProgressSave: {
	courseId: string;
	progress: CourseProgress;
	userID: string;
} | null = null;

const allCourses = computed(() => courses.value ?? []);

const canViewSolutions = computed(() => {
	if (props.publicCatalog) return false;
	if (currentAdmin.value) return true;
	return (
		currentTutor.value?.coursePermissions?.includes(
			selectedCourseId.value
		) ?? false
	);
});

const isStaffContext = computed(
	() => !props.publicCatalog && (!!currentTutor.value || !!currentAdmin.value)
);

const canUseAllLearnersContext = computed(
	() => isStaffContext.value && !!currentAdmin.value
);

const isAllLearnersContext = computed(
	() =>
		canUseAllLearnersContext.value &&
		selectedLearnerId.value === ALL_LEARNERS_CONTEXT_ID
);

const managedLearners = computed(() =>
	isStaffContext.value ? users.value : []
);

const hasLearnerContextOptions = computed(
	() => canUseAllLearnersContext.value || managedLearners.value.length > 0
);

const selectedLearner = computed(
	() =>
		managedLearners.value.find(
			user => user._id === selectedLearnerId.value
		) ?? null
);

const progressLearnerLabel = computed(() => {
	const learner = selectedLearner.value;
	return isStaffContext.value && learner
		? learnerOptionLabel(learner, managedLearners.value.indexOf(learner))
		: "";
});

const progressOwner = computed<User | null>(() => {
	if (isStaffContext.value) {
		if (isAllLearnersContext.value) return null;
		return selectedLearner.value;
	}
	return currentUser.value;
});

const permittedCourseIds = computed(() => {
	if (isStaffContext.value) {
		if (isAllLearnersContext.value) {
			return allCourses.value.map(course => course.id);
		}
		const learnerCourses = selectedLearner.value?.courseAccess ?? [];
		if (currentAdmin.value) return learnerCourses;
		const tutorCourses = new Set(
			currentTutor.value?.coursePermissions ?? []
		);
		return learnerCourses.filter(courseId => tutorCourses.has(courseId));
	}
	if (currentTutor.value) return currentTutor.value.coursePermissions ?? [];
	if (currentUser.value) return currentUser.value.courseAccess ?? [];
	if (currentCourseLearner.value) {
		return currentCourseLearner.value.courseAccess;
	}
	return [];
});

const courseGroupingOwner = computed<
	Pick<User, "courseAccess" | "courseStatus"> | CourseCodeLearner | null
>(() => {
	if (isAllLearnersContext.value) return null;
	if (isStaffContext.value) return selectedLearner.value;
	return currentUser.value ?? currentCourseLearner.value;
});

const courseList = computed(() => {
	const listedCourses = allCourses.value.filter(course =>
		isListedCourse(course.id)
	);
	if (props.publicCatalog) return listedCourses;
	if (isAllLearnersContext.value) return listedCourses;
	const allowed = new Set(permittedCourseIds.value);
	return orderedCoursesByLearnerStatus(
		props.browseAll
			? allCourses.value.filter(
					course =>
						isListedCourse(course.id) || allowed.has(course.id)
				)
			: allCourses.value.filter(course => allowed.has(course.id)),
		courseGroupingOwner.value,
		{ includeOther: props.browseAll }
	);
});

const courseGroups = computed(() => {
	if (props.publicCatalog || isAllLearnersContext.value)
		return groupByPathway(courseList.value);

	return groupCoursesByLearnerStatus(
		courseList.value,
		courseGroupingOwner.value,
		{ includeOther: props.browseAll }
	);
});

const hasCourseAccess = computed(() => {
	if (props.publicCatalog) return courseList.value.length > 0;
	return isStaffContext.value || courseList.value.length > 0;
});

const emptyTitle = computed(() =>
	props.publicCatalog
		? "No courses are available right now."
		: isStaffContext.value
			? "Choose a learner to open their courses."
			: "You don't have any courses assigned yet."
);
const ideCourseMode = computed(() =>
	pythonIdeModeForCourseId(selectedCourse.value?.id)
);
const ideCourseHref = computed(() => {
	if (!selectedCourse.value || !ideCourseMode.value) return "";
	const params = new URLSearchParams({
		course: selectedCourse.value.id,
		mode: ideCourseMode.value
	});
	if (["pygames", "pygames-classroom"].includes(selectedCourse.value.id)) {
		params.set("starter", "course");
		params.set("projectKey", `${selectedCourse.value.id}:course`);
		params.set("starterTitle", `${selectedCourse.value.name} Starter`);
		params.set("starterLabel", "Course starter");
	}
	return `/ide?${params.toString()}`;
});

const emptyHint = computed(() =>
	props.publicCatalog
		? "Check back soon for updates to the course library."
		: isStaffContext.value
			? "If a learner has no courses, update their access from Admin > People and access."
			: "Email if access should already be enabled."
);

const canEditProgress = computed(() => {
	const learner = selectedLearner.value;
	const courseId = selectedCourseId.value;
	const course = selectedCourse.value;
	return (
		isStaffContext.value &&
		!!learner &&
		!!courseId &&
		!!course &&
		course.id === courseId &&
		permittedCourseIds.value.includes(courseId) &&
		learnerCanAccessCourse(learner, courseId)
	);
});

const progressSaveStatusText = computed(() => {
	switch (progressSaveStatus.value) {
		case "unsaved":
			return "Unsaved changes";
		case "saving":
			return "Saving...";
		case "saved":
			return "Saved";
		case "error":
			return progressSaveError.value || "Couldn't save progress";
		default:
			if (isAllLearnersContext.value) return "Viewing all courses";
			return selectedLearner.value
				? "Progress ready"
				: "Select a learner";
	}
});

const normalizedQuery = computed(() => normalizeSearch(searchQuery.value));
watch(normalizedQuery, query => {
	if (query) outlineOpen.value = true;
});

watch(
	[
		isStaffContext,
		() => currentAdmin.value?._id,
		() => currentTutor.value?._id
	],
	async ([staffContext]) => {
		if (!staffContext) {
			selectedLearnerId.value = "";
			managedLearnersError.value = "";
			return;
		}

		await loadManagedLearners();
	},
	{ immediate: true }
);

watch(
	[
		managedLearners,
		isStorageReady,
		currentHashAnchor,
		learnerRequest,
		courseRequest
	],
	([value, storageReady]) => {
		if (!isStaffContext.value) return;

		if (value.length === 0) {
			if (!storageReady || managedLearnersLoading.value) return;
			if (learnerRequest.value) {
				selectedLearnerId.value = "";
				managedLearnersError.value =
					"This learner is unavailable in your teaching scope.";
				return;
			}
			selectedLearnerId.value = canUseAllLearnersContext.value
				? ALL_LEARNERS_CONTEXT_ID
				: "";
			return;
		}

		if (!storageReady) return;
		const requestedLearner = learnerRequest.value;
		if (
			requestedLearner &&
			!value.some(user => String(user._id) === requestedLearner)
		) {
			selectedLearnerId.value = "";
			managedLearnersError.value =
				"This learner is unavailable in your teaching scope.";
			return;
		}
		if (requestedLearner) {
			hasRestoredStoredLearner.value = true;
			managedLearnersError.value = "";
			const verified = value.find(
				user => String(user._id) === requestedLearner
			);
			selectedLearnerId.value = verified?._id ?? "";
			if (!verified) {
				managedLearnersError.value =
					"This learner is unavailable in your teaching scope.";
			}
			return;
		}

		const selectedStillValid = isSelectableLearnerContextId(
			selectedLearnerId.value,
			value
		);
		const requestedCourseId = courseIdFromLocation(
			allCourses.value.map(course => course.id)
		);
		const learnerForCourse = preferredLearnerIdForCourse(
			value,
			requestedCourseId
		);
		const storedLearnerId = readStoredValue(LEARNER_SELECTION_STORAGE_KEY);
		const storedLearner = value.find(user => user._id === storedLearnerId);
		const storedAllLearners = isAllLearnersSelection(storedLearnerId);

		if (!hasRestoredStoredLearner.value) {
			hasRestoredStoredLearner.value = true;

			if (storedAllLearners) {
				selectedLearnerId.value = ALL_LEARNERS_CONTEXT_ID;
				return;
			}

			if (
				storedLearner &&
				(!requestedCourseId ||
					learnerCanAccessCourse(storedLearner, requestedCourseId))
			) {
				selectedLearnerId.value = storedLearner._id;
				return;
			}

			if (learnerForCourse) {
				selectedLearnerId.value = learnerForCourse;
				return;
			}

			if (storedLearner) {
				selectedLearnerId.value = storedLearner._id;
				return;
			}
		}

		if (
			selectedStillValid &&
			(!requestedCourseId ||
				isAllLearnersContext.value ||
				learnerCanAccessCourse(
					selectedLearner.value,
					requestedCourseId
				))
		) {
			return;
		}

		if (learnerForCourse) {
			selectedLearnerId.value = learnerForCourse;
			return;
		}

		if (!selectedStillValid) {
			selectedLearnerId.value = defaultLearnerContextId(value);
		}
	},
	{ immediate: true }
);

watch([selectedLearnerId, selectedCourseId], () => {
	void flushPendingProgressSave();
});

watch(
	[courseList, isStorageReady, currentHashAnchor, courseRequest],
	([availableCourses, storageReady]) => {
		if (availableCourses.length === 0) {
			selectedCourseId.value = "";
			return;
		}

		if (!storageReady) return;

		const availableCourseIds = availableCourses.map(course => course.id);
		const requestedCourseId = courseIdFromLocation(availableCourseIds);
		const storedCourseId = readStoredValue(COURSE_SELECTION_STORAGE_KEY);

		if (requestedCourseId) {
			selectedCourseId.value = requestedCourseId;
			return;
		}

		if (storedCourseId && availableCourseIds.includes(storedCourseId)) {
			selectedCourseId.value = storedCourseId;
			return;
		}

		if (availableCourseIds.includes(selectedCourseId.value)) {
			return;
		}

		selectedCourseId.value = availableCourses[0].id;
	},
	{ immediate: true }
);

watch(
	[selectedCourseId, canViewSolutions],
	async ([courseId], _previousValue, onCleanup) => {
		if (!courseId) {
			selectedCourse.value = null;
			courseLoadError.value = "";
			isCourseLoading.value = false;
			return;
		}

		let cancelled = false;
		onCleanup(() => {
			cancelled = true;
		});

		isCourseLoading.value = true;
		courseLoadError.value = "";
		selectedCourse.value = null;

		const course = await coursesStore
			.loadCourseById(courseId)
			.catch(() => null);

		if (cancelled) {
			return;
		}

		selectedCourse.value = course;
		courseLoadError.value = course
			? ""
			: "Unable to load this course right now.";
		isCourseLoading.value = false;
	},
	{ immediate: true }
);

const selectedCourseProgress = computed(() => {
	const courseId = selectedCourseId.value;
	const owner = progressOwner.value;
	if (!courseId || !owner) return null;
	return progressFor(owner, courseId);
});

const hasProgressTracking = computed(
	() =>
		!props.publicCatalog &&
		!!progressOwner.value &&
		permittedCourseIds.value.includes(selectedCourseId.value)
);

const completedModuleIdSet = computed(
	() => new Set(selectedCourseProgress.value?.completedModuleIds ?? [])
);

const completedItemIdSet = computed(
	() => new Set(selectedCourseProgress.value?.completedItemIds ?? [])
);

const courseModules = computed(() =>
	visibleCourseModules(selectedCourse.value?.modules ?? [])
);
const coreCourseModules = computed(() =>
	courseModules.value.filter(isCoreModule)
);
const transitionCourseModules = computed(() =>
	courseModules.value.filter(isTransitionModule)
);
const appendixCourseModules = computed(() =>
	courseModules.value.filter(isAppendixModule)
);

const visibleCoreModules = computed<VisibleModule[]>(() =>
	visibleModuleList(coreCourseModules.value, normalizedQuery.value)
);

const visibleTransitionModules = computed<VisibleModule[]>(() =>
	visibleModuleList(transitionCourseModules.value, normalizedQuery.value)
);

const visibleAppendixModules = computed<VisibleModule[]>(() =>
	visibleModuleList(appendixCourseModules.value, normalizedQuery.value)
);

const visibleOutlineGroups = computed(() => {
	const bridgeCourse =
		selectedCourseId.value === "python-to-java-and-cpp-bridge";
	const capstoneId = bridgeCourse
		? coreCourseModules.value.at(-1)?.id
		: undefined;
	return [
		{
			key: "modules",
			label: "Modules",
			modules: visibleCoreModules.value.filter(
				module => module.id !== capstoneId
			)
		},
		{
			key: "next-steps",
			label: bridgeCourse ? "Java or C++" : "Next Steps",
			modules: visibleTransitionModules.value
		},
		{
			key: "capstone",
			label: "Capstone",
			modules: visibleCoreModules.value.filter(
				module => module.id === capstoneId
			)
		},
		{
			key: "references",
			label: "References",
			modules: visibleAppendixModules.value
		}
	].filter(group => group.modules.length > 0);
});

const visibleModules = computed(() =>
	visibleOutlineGroups.value.flatMap(group => group.modules)
);

function visibleModuleList(modules: CourseModule[], query: string) {
	const course = selectedCourse.value;
	if (!course) return [];

	return modules
		.map((module, index) => {
			const totalItemCount =
				module.curriculum.length + module.supplementalProjects.length;

			if (!query) {
				return {
					...module,
					position: index + 1,
					totalItemCount,
					visibleItemCount: totalItemCount,
					isFiltered: false
				};
			}

			const moduleMatches = matchesSearch(module.title, query);
			const curriculum = moduleMatches
				? module.curriculum
				: module.curriculum.filter(item => itemMatches(item, query));
			const supplementalProjects = moduleMatches
				? module.supplementalProjects
				: module.supplementalProjects.filter(item =>
						itemMatches(item, query)
					);

			const visibleItemCount =
				curriculum.length + supplementalProjects.length;

			if (!moduleMatches && visibleItemCount === 0) return null;

			return {
				...module,
				position: index + 1,
				curriculum,
				supplementalProjects,
				totalItemCount,
				visibleItemCount,
				isFiltered: visibleItemCount < totalItemCount
			};
		})
		.filter((module): module is VisibleModule => module !== null);
}

let priorLesson:
	{ courseId: string; moduleId: string; view: LessonView } | undefined;
watch(
	normalizedQuery,
	(query, previous) => {
		if (query && !previous) {
			priorLesson = {
				courseId: selectedCourseId.value,
				moduleId: activeModuleId.value,
				view: lessonView.value
			};
		}
	},
	{ flush: "sync" }
);
watch(
	[visibleModules, selectedCourseId, isStorageReady, currentHashAnchor],
	([modules, courseId, storageReady]) => {
		if (modules.length === 0 || !courseId) {
			activeModuleId.value = "";
			return;
		}

		if (!storageReady) return;

		if (!normalizedQuery.value && priorLesson) {
			const prior = priorLesson;
			priorLesson = undefined;
			if (
				prior.courseId === courseId &&
				modules.some(lesson => lesson.id === prior.moduleId)
			) {
				activeModuleId.value = prior.moduleId;
				void nextTick(() => {
					if (
						activeModuleId.value === prior.moduleId &&
						selectedCourseId.value === courseId &&
						!normalizedQuery.value
					) {
						lessonView.value = prior.view;
					}
				});
				return;
			}
		}
		const hashModuleId = moduleIdFromHash(modules);

		if (hashModuleId) {
			activeModuleId.value = hashModuleId;
			return;
		}

		const storedModuleId = readStoredValue(
			moduleSelectionStorageKey(courseId)
		);

		if (
			storedModuleId &&
			modules.some(module => module.id === storedModuleId)
		) {
			activeModuleId.value = storedModuleId;
			return;
		}

		if (modules.some(module => module.id === activeModuleId.value)) {
			return;
		}

		activeModuleId.value = modules[0].id;
	},
	{ immediate: true }
);

const activeModule = computed(
	() =>
		visibleModules.value.find(
			module => module.id === activeModuleId.value
		) ?? null
);

const canEditActiveModuleProgress = computed(
	() =>
		canEditProgress.value &&
		!!activeModule.value &&
		isCoreModule(activeModule.value)
);
const isUnityCourse = computed(
	() => selectedCourse.value?.id === "unity-game-development"
);

const lessonItemsByView = computed(() => {
	const module = activeModule.value;
	const curriculum = module?.curriculum ?? [];
	const practice = module?.supplementalProjects ?? [];
	// Unity's required practice keeps its published supplemental item IDs.
	const requiredPractice = (item: CourseModuleItem) =>
		isUnityCourse.value &&
		item.learningPath === "core" &&
		!isLessonLearningItem(item);
	return {
		projects: [
			...curriculum.filter(item => !isLessonLearningItem(item)),
			...practice.filter(requiredPractice)
		],
		supplemental: practice.filter(
			item => !isLessonLearningItem(item) && !requiredPractice(item)
		),
		learn: [...curriculum, ...practice].filter(isLessonLearningItem)
	};
});
const activeLessonItems = computed(
	() => lessonItemsByView.value[lessonView.value]
);
const learningTopics = computed(() =>
	[
		...lessonItemsByView.value.projects,
		...lessonItemsByView.value.supplemental
	]
		.map(item => ({
			item,
			sections: lessonContentSections(
				item.content,
				item.contentKind ?? "assignment"
			).filter(section => section.kind === "learn")
		}))
		.filter(topic => topic.sections.length)
);
const hasLearningMaterial = computed(
	() =>
		lessonItemsByView.value.learn.length > 0 ||
		learningTopics.value.length > 0
);
const availableLessonViews = computed(() =>
	lessonViews.filter(view =>
		view.id === "learn"
			? hasLearningMaterial.value
			: !isUnityCourse.value ||
				lessonItemsByView.value[view.id].length > 0
	)
);
const lessonViewLabel = computed(
	() =>
		lessonViews.find(view => view.id === lessonView.value)?.label ??
		"Projects"
);

watch(
	[
		activeModule,
		selectedCourseId,
		currentHashAnchor,
		normalizedQuery,
		availableLessonViews
	],
	([module, courseId, anchor, query], previous) => {
		const moduleChanged =
			module?.id !== previous?.[0]?.id || courseId !== previous?.[1];
		if (moduleChanged) {
			lessonView.value =
				lessonItemsByView.value.learn.length &&
				(isUnityCourse.value ||
					!lessonItemsByView.value.projects.length)
					? "learn"
					: "projects";
		}
		if (module && (moduleChanged || anchor !== previous?.[2])) {
			const legacyItemId =
				silverJavaLegacyItemId(anchor) ??
				goldHistoricalLegacyItemId(anchor) ??
				goldSpanningIntervalLegacyItemId(anchor);
			const matchingView = lessonViews.find(view =>
				lessonItemsByView.value[view.id].some(item =>
					progressIds(item).some(
						id =>
							itemAnchorId(module.id, id) === anchor ||
							legacyItemId === id
					)
				)
			);
			if (matchingView) lessonView.value = matchingView.id;
		}
		if (
			!availableLessonViews.value.some(
				view => view.id === lessonView.value
			)
		) {
			lessonView.value = "projects";
		}
		if (query && !activeLessonItems.value.length) {
			const matchingView = lessonViews.find(
				view => lessonItemsByView.value[view.id].length
			);
			if (matchingView) lessonView.value = matchingView.id;
		}
	},
	{ immediate: true }
);

const courseReaderStatus = computed(() => {
	if (!selectedCourse.value || !activeModule.value) return "";
	const searchContext = normalizedQuery.value
		? `${visibleModules.value.length} matching section${
				visibleModules.value.length === 1 ? "" : "s"
			}. `
		: "";
	const activeKind = moduleKindLabel(activeModule.value).toLowerCase();
	return `${searchContext}Showing ${activeKind} ${activeModule.value.position}: ${activeModule.value.title}.`;
});

function moduleKindLabel(module: Pick<CourseModule, "kind">) {
	if (module.kind === "appendix") return "Appendix";
	if (module.kind === "transition") return "Next step";
	return "Module";
}

function isAppendixModule(module: Pick<CourseModule, "kind">) {
	return module.kind === "appendix";
}

function isTransitionModule(module: Pick<CourseModule, "kind">) {
	return module.kind === "transition";
}

function isCoreModule(module: Pick<CourseModule, "kind">) {
	return !isAppendixModule(module) && !isTransitionModule(module);
}

function itemLearningPath(
	item: Pick<CourseModuleItem, "learningPath">,
	fallback: "core" | "choice"
) {
	return item.learningPath ?? fallback;
}

function normalizeSearch(value: string) {
	return value.toLowerCase().replace(WHITESPACE_RE, " ").trim();
}

function readCurrentHashAnchor() {
	if (typeof window === "undefined") return "";

	const rawHash = window.location.hash.replace(/^#/, "").trim();
	if (!rawHash) return "";

	try {
		return decodeURIComponent(rawHash);
	} catch {
		return rawHash;
	}
}

function syncHashAnchor() {
	currentHashAnchor.value = readCurrentHashAnchor();
}

function courseIdFromLocation(courseIds: string[]) {
	if (courseIds.includes(courseRequest.value)) return courseRequest.value;

	const anchor = currentHashAnchor.value;
	if (!anchor) return "";

	return (
		[...courseIds]
			.sort((left, right) => right.length - left.length)
			.find(
				courseId =>
					anchor === courseId || anchor.startsWith(`${courseId}-`)
			) ?? ""
	);
}

function learnerCanAccessCourse(
	learner: Pick<User, "courseAccess"> | null | undefined,
	courseId: string
) {
	return !!learner && (learner.courseAccess ?? []).includes(courseId);
}

function isAllLearnersSelection(value: string | null | undefined) {
	return value === ALL_LEARNERS_CONTEXT_ID && canUseAllLearnersContext.value;
}

function isSelectableLearnerContextId(value: string, learners: User[]) {
	return (
		isAllLearnersSelection(value) ||
		learners.some(learner => learner._id === value)
	);
}

function defaultLearnerContextId(learners: User[]) {
	if (canUseAllLearnersContext.value) return ALL_LEARNERS_CONTEXT_ID;
	return learners[0]?._id ?? "";
}

function preferredLearnerIdForCourse(learners: User[], courseId: string) {
	if (!courseId) return "";
	return (
		learners.find(learner => learnerCanAccessCourse(learner, courseId))
			?._id ?? ""
	);
}

function learnerOptionLabel(learner: User, index: number) {
	const name = learner.name?.trim() || `Learner ${index + 1}`;
	const first = name.split(/\s+/)[0];
	const matches = managedLearners.value.filter(
		person =>
			person.name?.trim().split(/\s+/)[0]?.toLowerCase() ===
			first.toLowerCase()
	);
	if (matches.length < 2 && first.toLowerCase() !== "all") return first;
	return matches.filter(
		person => person.name?.trim().toLowerCase() === name.toLowerCase()
	).length > 1 || name.toLowerCase() === "all"
		? `${name} · ${learner._id.slice(-6)}`
		: name;
}

function moduleIdFromHash(modules: VisibleModule[]) {
	const anchor = currentHashAnchor.value;
	if (!anchor) return "";
	const legacyItemId =
		silverJavaLegacyItemId(anchor) ??
		goldHistoricalLegacyItemId(anchor) ??
		goldSpanningIntervalLegacyItemId(anchor);

	for (const module of modules) {
		const allItems = [...module.curriculum, ...module.supplementalProjects];
		if (
			allItems.some(
				item =>
					itemAnchorId(module.id, item.id) === anchor ||
					legacyItemId === item.id
			)
		) {
			return module.id;
		}
	}

	const matchingModule = [...modules]
		.sort((left, right) => right.id.length - left.id.length)
		.find(
			module => anchor === module.id || anchor.startsWith(`${module.id}-`)
		);

	return matchingModule?.id ?? "";
}

function matchesSearch(value: string, query: string) {
	return normalizeSearch(value).includes(query);
}

function itemMatches(item: CourseModuleItem, query: string) {
	return (
		matchesSearch(item.title, query) || matchesSearch(item.content, query)
	);
}

function progressIds(
	entity: { aliases?: string[]; id: string },
	courseId?: string
) {
	return [
		entity.id,
		...(entity.aliases ?? []).filter(
			alias => !courseId || alias.startsWith(`${courseId}-`)
		)
	];
}

function isModuleComplete(module: CourseModule) {
	return progressIds(module, selectedCourseId.value).some(id =>
		completedModuleIdSet.value.has(id)
	);
}

function isItemComplete(item: CourseModuleItem) {
	return progressIds(item, selectedCourseId.value).some(id =>
		completedItemIdSet.value.has(id)
	);
}

function selectCourse(id: string) {
	selectedCourseId.value = id;
}

async function selectModule(id: string) {
	activeModuleId.value = id;
	const wasOpen = outlineOpen.value;
	outlineOpen.value = false;
	await nextTick();
	const reader = document.getElementById("course-reader-panel");
	if (!reader) return;
	if (wasOpen) reader.focus({ preventScroll: true });
	const top = reader.getBoundingClientRect().top;
	if (
		wasOpen ||
		top < Number.parseFloat(getComputedStyle(reader).scrollMarginTop) ||
		top >= window.innerHeight
	) {
		reader.scrollIntoView?.({ block: "start", behavior: "instant" });
	}
}

function clearSearch() {
	searchQuery.value = "";
}

async function loadManagedLearners() {
	if (!isStaffContext.value) return;

	managedLearnersLoading.value = true;
	managedLearnersError.value = "";

	try {
		if (currentAdmin.value) {
			await appStore.fetchUsers();
			return;
		}

		if (currentTutor.value) {
			const tutorId = currentTutor.value._id;
			const data = await fetchManagedLearners({ role: "tutor", tutorId });
			if (currentTutor.value?._id === tutorId && !currentAdmin.value)
				appStore.setUsers(data);
		}
	} catch (error: any) {
		managedLearnersError.value =
			error.response?.data?.message ??
			error.message ??
			"Unable to load learners.";
	} finally {
		managedLearnersLoading.value = false;
	}
}

function progressKey(userID: string, courseId: string) {
	return `${userID}:${courseId}`;
}

function cleanProgress(progress: CourseProgress): CourseProgress {
	return {
		courseId: progress.courseId,
		completedModuleIds: unique(progress.completedModuleIds ?? []),
		completedItemIds: unique(progress.completedItemIds ?? []),
		...(progress.updatedAt ? { updatedAt: progress.updatedAt } : {}),
		...(progress.updatedBy ? { updatedBy: progress.updatedBy } : {}),
		...(progress.updatedByRole
			? { updatedByRole: progress.updatedByRole }
			: {})
	};
}

function progressFor(owner: User, courseId: string): CourseProgress {
	const key = progressKey(owner._id, courseId);
	const draft = progressDrafts.value[key];
	if (draft) return draft;

	const saved = owner.courseProgress?.find(
		progress => progress.courseId === courseId
	);

	return cleanProgress(
		saved ?? {
			courseId,
			completedModuleIds: [],
			completedItemIds: []
		}
	);
}

function updateProgressDraft(
	userID: string,
	courseId: string,
	updater: (progress: CourseProgress) => CourseProgress
) {
	const owner = progressOwner.value;
	if (!owner || owner._id !== userID) return;

	const next = cleanProgress(updater(progressFor(owner, courseId)));
	progressDrafts.value = {
		...progressDrafts.value,
		[progressKey(userID, courseId)]: next
	};
	queueProgressSave(userID, courseId, next);
}

function toggleModuleProgress(module: CourseModule, checked: boolean) {
	const learner = selectedLearner.value;
	const courseId = selectedCourseId.value;
	if (!canEditProgress.value || !learner || !courseId) return;

	updateProgressDraft(learner._id, courseId, progress => ({
		...progress,
		completedModuleIds: checked
			? unique([...progress.completedModuleIds, module.id])
			: progress.completedModuleIds.filter(
					id => !progressIds(module, courseId).includes(id)
				)
	}));
}

function toggleItemProgress(item: CourseModuleItem, checked: boolean) {
	const learner = selectedLearner.value;
	const courseId = selectedCourseId.value;
	if (!canEditProgress.value || !learner || !courseId) return;

	updateProgressDraft(learner._id, courseId, progress => ({
		...progress,
		completedItemIds: checked
			? unique([...progress.completedItemIds, item.id])
			: progress.completedItemIds.filter(
					id => !progressIds(item, courseId).includes(id)
				)
	}));
}

function removeHistoricalProgress(entry: HistoricalProgressEntry) {
	const learner = selectedLearner.value;
	const courseId = selectedCourseId.value;
	const course = selectedCourse.value;
	const progress = selectedCourseProgress.value;
	if (!canEditProgress.value || !learner || !courseId || !progress) return;
	if (
		!unmatchedCourseProgress(course, progress).some(
			candidate =>
				candidate.id === entry.id && candidate.kind === entry.kind
		)
	) {
		return;
	}

	updateProgressDraft(learner._id, courseId, current => ({
		...current,
		...(entry.kind === "module"
			? {
					completedModuleIds: current.completedModuleIds.filter(
						id => id !== entry.id
					)
				}
			: {
					completedItemIds: current.completedItemIds.filter(
						id => id !== entry.id
					)
				})
	}));
}

function unique(values: string[]) {
	return [...new Set(values.map(value => value.trim()).filter(Boolean))];
}

function queueProgressSave(
	userID: string,
	courseId: string,
	progress: CourseProgress
) {
	if (progressSaveTimer) clearTimeout(progressSaveTimer);

	pendingProgressSave = {
		userID,
		courseId,
		progress: cleanProgress(progress)
	};
	progressSaveStatus.value = "unsaved";
	progressSaveError.value = "";

	progressSaveTimer = setTimeout(() => {
		void flushPendingProgressSave();
	}, 700);
}

async function flushPendingProgressSave() {
	if (progressSaveTimer) {
		clearTimeout(progressSaveTimer);
		progressSaveTimer = null;
	}
	if (progressSaveInFlight) {
		try {
			await progressSaveInFlight;
		} catch {
			// The flush that owns the request updates the visible error state.
		}
		if (pendingProgressSave) await flushPendingProgressSave();
		return;
	}
	if (!pendingProgressSave) return;

	const pending = pendingProgressSave;
	pendingProgressSave = null;
	progressSaveStatus.value = "saving";
	progressSaveError.value = "";

	const saveRequest = (async () => {
		await api.put(`/users/${pending.userID}/course-progress`, {
			courseId: pending.courseId,
			completedModuleIds: pending.progress.completedModuleIds,
			completedItemIds: pending.progress.completedItemIds
		});

		updateStoredUserProgress(
			pending.userID,
			cleanProgress(pending.progress)
		);
		progressSaveStatus.value = pendingProgressSave ? "unsaved" : "saved";
	})();

	progressSaveInFlight = saveRequest;
	try {
		await saveRequest;
	} catch (error: any) {
		if (!pendingProgressSave) pendingProgressSave = pending;
		progressSaveStatus.value = "error";
		progressSaveError.value =
			error.response?.data?.message ??
			error.message ??
			"Couldn't save progress.";
	} finally {
		if (progressSaveInFlight === saveRequest) progressSaveInFlight = null;
	}
}

function retryProgressSave() {
	void flushPendingProgressSave();
}

function updateStoredUserProgress(userID: string, progress: CourseProgress) {
	const updateUser = (user: User): User => {
		if (user._id !== userID) return user;

		const existing = user.courseProgress ?? [];
		const nextProgress = [
			...existing.filter(item => item.courseId !== progress.courseId),
			progress
		];

		return {
			...user,
			courseProgress: nextProgress
		};
	};

	appStore.setUsers(users.value.map(updateUser));
	if (currentUser.value?._id === userID) {
		appStore.setCurrentUser(updateUser(currentUser.value));
	}
}

function itemAnchorId(moduleId: string, itemId: string) {
	return `${moduleId}-${itemId}`;
}

function isVideo(link: string) {
	return VIDEO_FILE_RE.test(link);
}

function isImage(link: string) {
	return IMAGE_FILE_RE.test(link);
}

function isEmbeddedMedia(link: string) {
	return isVideo(link) || isImage(link);
}

function staticAssetName(url: string) {
	return staticMediaFilename(url);
}

function isStaticMediaUnavailable(url: string) {
	return (
		isStaticMediaUrl(url) &&
		(isKnownPendingStaticMediaUrl(url) ||
			unavailableStaticMediaUrls.value.includes(
				canonicalResourceTarget(url)
			))
	);
}

function isItemStaticMediaUnavailable(item: CourseModuleItem) {
	const url = item.mediaLink?.trim();
	if (!url || !isStaticMediaUrl(url)) return false;

	return (
		isStaticMediaUnavailable(url) ||
		hasPendingStaticMediaNotice(item.content, staticMediaFilename(url))
	);
}

function markStaticMediaUnavailable(url: string) {
	if (!isStaticMediaUrl(url)) return;

	const target = canonicalResourceTarget(url);
	if (unavailableStaticMediaUrls.value.includes(target)) return;

	unavailableStaticMediaUrls.value = [
		...unavailableStaticMediaUrls.value,
		target
	];
}

function linkHost(url: string) {
	if (url.startsWith("/ide?")) return "Browser workspace";

	if (url.startsWith("/course-assets/")) {
		return "Course asset";
	}

	try {
		return new URL(url).hostname.replace(WWW_PREFIX_RE, "");
	} catch {
		return url;
	}
}

function canonicalResourceTarget(url: string) {
	const [base, fragment] = url.trim().split("#", 2);
	const canonicalBase = base.replace(/\/+$/, "");
	return fragment ? `${canonicalBase}#${fragment}` : canonicalBase;
}

function sameResourceTarget(left: string, right: string) {
	return canonicalResourceTarget(left) === canonicalResourceTarget(right);
}

function isSourceRepositoryRootLink(url: string) {
	const base = canonicalResourceTarget(url)
		.split("#", 1)[0]
		.replace(/\/+$/, "");
	return SOURCE_REPOSITORY_ROOT_RE.test(base);
}

function isRepositoryArchiveReference(item: CourseModuleItem) {
	return REPOSITORY_ARCHIVE_RE.test(`${item.title} ${item.content ?? ""}`);
}

function repositoryArchiveLabel(item: CourseModuleItem) {
	const combinedText = `${item.title} ${item.content ?? ""}`;

	if (/\b(?:repo bank|problem bank)\b/i.test(combinedText)) {
		return "Problem bank";
	}

	return "Source archive";
}

function isCppLevel1WorkedExample(item: CourseModuleItem) {
	return (
		selectedCourse.value?.id === "c-level-1" &&
		item.contentKind === "reading" &&
		item.ideImport === true
	);
}

function projectLabel(item: CourseModuleItem, url: string) {
	if (url.startsWith("/ide?")) return "Start in IDE";
	if (isCppLevel1WorkedExample(item)) return "Worked example";
	const normalizedTitle = item.title.toLowerCase();
	const normalizedUrl = url.toLowerCase();

	if (normalizedUrl.startsWith("/course-assets/")) {
		return datasetLabel(url);
	}

	if (
		selectedCourse.value?.id === "intro-to-swift-app-development" &&
		swiftCourseResource(url)?.role === "starter"
	) {
		return "Starter project";
	}

	if (REFERENCE_TITLE_RE.test(normalizedTitle)) {
		return "Reference";
	}

	if (STARTER_RE.test(normalizedTitle) || STARTER_RE.test(normalizedUrl)) {
		return "Starter project";
	}

	if (CAPSTONE_TITLE_RE.test(normalizedTitle)) {
		return "Capstone repo";
	}

	if (isScratchProjectUrl(url)) {
		return "Scratch project";
	}

	if (isGitHubRepositoryUrl(url)) {
		return "Project repo";
	}

	return "Project link";
}

function solutionLabel(url: string) {
	const normalizedUrl = url.toLowerCase();
	if (
		normalizedUrl.startsWith(
			"/course-assets/swift/intro-swift-verification-guide.md#"
		)
	) {
		return "Verification guide";
	}
	if (normalizedUrl.startsWith("/ide?")) return "Open reference in IDE";

	if (
		normalizedUrl.includes("answer-key") ||
		normalizedUrl.includes("rubric")
	) {
		return "Rubric / answer key";
	}

	if (hasRevisedLevel1Reference(url, selectedCourse.value?.id))
		return "Publisher original";
	if (isScratchProjectUrl(url)) {
		return "Scratch solution";
	}

	if (isGitHubRepositoryUrl(url)) {
		return "Solution repo";
	}

	return "Solution link";
}

function datasetLabel(url: string) {
	const normalizedUrl = url.toLowerCase();
	if (
		normalizedUrl.startsWith(
			"/course-assets/swift/intro-swift-practice-pack.md#"
		)
	) {
		return "Practice case";
	}

	if (normalizedUrl.includes("/course-assets/apcs/apcs-pacing-tracks.md")) {
		return "Track guide";
	}

	if (
		normalizedUrl.includes(
			"/course-assets/python/turtle-project-reference.md"
		)
	) {
		if (normalizedUrl.includes("game-template")) {
			return "Turtle game template";
		}
		if (normalizedUrl.includes("boundaries")) {
			return "Turtle boundary guide";
		}
		if (normalizedUrl.includes("score-turtle")) {
			return "Score turtle guide";
		}

		return "Turtle reference";
	}

	if (
		normalizedUrl.startsWith("/course-assets/") &&
		(normalizedUrl.includes("answer-key") ||
			normalizedUrl.includes("rubric"))
	) {
		return "Rubric / answer key";
	}

	if (normalizedUrl.includes("chemistry-materials-pack")) {
		if (normalizedUrl.includes("measurement")) {
			return "Measurement tables";
		}
		if (normalizedUrl.includes("model-comparison")) {
			return "Model cards";
		}
		if (
			normalizedUrl.includes("phenomena-case") ||
			normalizedUrl.includes("original-phenomena")
		) {
			return "Phenomena cases";
		}
		if (
			normalizedUrl.includes("project-reference") ||
			normalizedUrl.includes("original-project-source")
		) {
			return "Project reference map";
		}
		if (normalizedUrl.includes("matter-and-classification")) {
			return "Matter cards";
		}
		if (normalizedUrl.includes("physical-and-chemical-change")) {
			return "Change cards";
		}
		if (normalizedUrl.includes("isotope")) {
			return "Isotope table";
		}
		if (normalizedUrl.includes("atomic-structure-checkpoint")) {
			return "Atomic checkpoint";
		}
		if (normalizedUrl.includes("ion-and-formula")) {
			return "Ion cards";
		}
		if (normalizedUrl.includes("nomenclature")) {
			return "Naming cards";
		}
		if (normalizedUrl.includes("periodic-trend")) {
			return "Trend table";
		}
		if (normalizedUrl.includes("bonding-and-formula")) {
			return "Bonding cards";
		}
		if (normalizedUrl.includes("lewis-structure")) {
			return "Lewis practice";
		}
		if (normalizedUrl.includes("heating-curve")) {
			return "Heating curve data";
		}
		if (normalizedUrl.includes("phase-diagram")) {
			return "Phase diagram data";
		}
		if (normalizedUrl.includes("gas-law")) {
			return "Gas law scenarios";
		}
		if (normalizedUrl.includes("energy-phase-and-gas")) {
			return "Energy checkpoint";
		}
		if (normalizedUrl.includes("intermolecular")) {
			return "Property cards";
		}
		if (normalizedUrl.includes("reaction-type")) {
			return "Reaction cards";
		}
		if (normalizedUrl.includes("reaction-energy-and-rate")) {
			return "Energy and rate cases";
		}
		if (normalizedUrl.includes("equilibrium")) {
			return "Equilibrium cases";
		}
		if (normalizedUrl.includes("redox")) {
			return "Redox cases";
		}
		if (normalizedUrl.includes("concentration-and-ph")) {
			return "Solution tables";
		}
		if (normalizedUrl.includes("molar-mass")) {
			return "Mole practice set";
		}
		if (normalizedUrl.includes("water-formation-stoichiometry")) {
			return "Water stoichiometry case";
		}
		if (normalizedUrl.includes("quantitative-chemistry")) {
			return "Quantitative checkpoint";
		}
		if (normalizedUrl.includes("stoichiometry-error")) {
			return "Error cases";
		}
		if (normalizedUrl.includes("remote-investigation")) {
			return "Investigation checklist";
		}
		if (normalizedUrl.includes("capstone-evidence")) {
			return "Evidence seeds";
		}
		if (normalizedUrl.includes("capstone-defense")) {
			return "Capstone defense";
		}

		return "Chemistry materials";
	}

	if (normalizedUrl.startsWith("/course-assets/")) {
		return "Course asset";
	}

	const externalLabel = externalDatasetResourceLabel(url);
	if (externalLabel) return externalLabel;

	return "Dataset";
}

function mediaLabel(url: string) {
	return externalMediaResourceLabel(url) ?? "Media resource";
}

function resourceLinks(item: CourseModuleItem): ResourceLink[] {
	const links: ResourceLink[] = [];
	const projectUrl = item.projectLink?.trim();
	const solutionUrl = item.solutionLink?.trim();
	const datasetUrl = item.datasetLink?.trim();
	const mediaUrl = item.mediaLink?.trim();

	if (projectUrl && isSourceRepositoryRootLink(projectUrl)) {
		if (isRepositoryArchiveReference(item)) {
			links.push({
				kind: "reference",
				label: repositoryArchiveLabel(item),
				url: projectUrl,
				host: linkHost(projectUrl)
			});
		}
	} else if (projectUrl) {
		links.push({
			kind:
				projectUrl.startsWith("/course-assets/") &&
				!javascriptCourseResource(projectUrl)
					? "asset"
					: "project",
			label: isKnownCourseWorksheetResource(projectUrl)
				? "Worksheet"
				: projectLabel(item, projectUrl),
			url: projectUrl,
			host: linkHost(projectUrl)
		});
	}

	if (
		canViewSolutions.value &&
		solutionUrl &&
		!isSourceRepositoryRootLink(solutionUrl) &&
		(!projectUrl || !sameResourceTarget(solutionUrl, projectUrl))
	) {
		links.push({
			kind: "solution",
			label: isKnownCourseWorksheetResource(solutionUrl)
				? "Reference key"
				: solutionLabel(solutionUrl),
			url: solutionUrl,
			host: linkHost(solutionUrl)
		});
	}

	if (selectedCourse.value) {
		for (const match of item.content.matchAll(
			/https:\/\/scratch\.mit\.edu\/projects\/[1-9]\d{0,11}\/?/g
		)) {
			const original = scratchOriginalResource(
				match[0],
				selectedCourse.value.id
			);
			if (
				original?.bindings.some(
					binding =>
						binding.courseId === selectedCourse.value!.id &&
						binding.role === "capstone-direction"
				) &&
				!links.some(link => sameResourceTarget(link.url, original.url))
			) {
				links.push({
					kind: "project",
					label: original.name,
					url: original.url,
					host: "scratch.mit.edu"
				});
				const reference =
					selectedCourse.value.id === "scratch-level-1-bootcamp" &&
					canViewSolutions.value
						? scratchBootcampReferenceHref(original.id)
						: undefined;
				if (reference) {
					links.push({
						kind: "solution",
						label: `${original.name} reference`,
						url: reference,
						host: "Browser workspace"
					});
				}
			}
		}
	}
	if (datasetUrl) {
		links.push({
			kind: datasetUrl.startsWith("/course-assets/")
				? "asset"
				: "dataset",
			label: datasetLabel(datasetUrl),
			url: datasetUrl,
			host: linkHost(datasetUrl)
		});
	}

	if (mediaUrl && !isEmbeddedMedia(mediaUrl)) {
		links.push({
			kind: "media",
			label: mediaLabel(mediaUrl),
			url: mediaUrl,
			host: linkHost(mediaUrl)
		});
	}

	return links;
}

function codePreviewResources(item: CourseModuleItem): CodePreviewResource[] {
	return resourceLinks(item)
		.filter(
			(
				resource
			): resource is ResourceLink & {
				kind: "project" | "solution";
			} =>
				(resource.kind === "project" || resource.kind === "solution") &&
				resource.host === "github.com" &&
				!isKnownCourseWorksheetResource(resource.url)
		)
		.map(resource => ({
			kind: resource.kind,
			label: resource.label,
			url: resource.url,
			host: resource.host
		}));
}

function ideStarterHref(item: CourseModuleItem, resource: ResourceLink) {
	if (
		selectedCourse.value &&
		(resource.kind === "project" || resource.kind === "solution")
	) {
		const role = resource.kind === "solution" ? "reference" : "project";
		const original = scratchOriginalResource(
			resource.url,
			selectedCourse.value.id,
			role
		);
		if (original) {
			const params = new URLSearchParams({
				mode: "scratch",
				originalProject: original.id,

				course: selectedCourse.value.id,
				role,
				lesson: itemAnchorId(activeModuleId.value, item.id)
			});
			return `/ide?${params.toString()}`;
		}
	}
	const javascript = javascriptCourseResource(
		resource.url,
		selectedCourse.value?.id
	);
	const verifiedJavaScript =
		javascript?.courseId === selectedCourse.value?.id &&
		javascript?.role ===
			(resource.kind === "solution" ? "reference" : "starter");
	if (
		!selectedCourse.value ||
		(resource.kind !== "project" && resource.kind !== "solution") ||
		(resource.host !== "github.com" && !verifiedJavaScript) ||
		(resource.kind !== "solution" &&
			!verifiedJavaScript &&
			!item.ideImport &&
			!STARTER_RE.test(`${resource.label} ${resource.url}`))
	) {
		return "";
	}
	const mode = pythonIdeModeForCourseResource(
		selectedCourse.value.id,
		resource.url
	);
	if (!mode) return "";
	const workedExample =
		resource.kind === "project" && isCppLevel1WorkedExample(item);

	const javaCourse = ["java-level-2", "java-level-3"].includes(
		selectedCourse.value.id
	);
	const starterUrl =
		mode === "swift"
			? (swiftCourseResourceUrl(resource.url) ?? resource.url)
			: mode === "web"
				? (webCourseResourceUrl(resource.url) ?? resource.url)
				: resource.url;
	const params = new URLSearchParams({
		course: selectedCourse.value.id,
		mode,
		projectKey: (verifiedJavaScript
			? javascriptCourseProjectKey
			: selectedCourse.value.id === "machine-learning"
				? machineLearningLibraryProjectKey
				: mode === "swift"
					? swiftCourseProjectKey
					: mode === "web"
						? webCourseProjectKey
						: ["pygames", "pygames-classroom"].includes(
									selectedCourse.value.id
							  )
							? pyGamesCourseProjectKey
							: selectedCourse.value.id ===
								  "rust-systems-security"
								? rustCourseProjectKey
								: selectedCourse.value.id === "network-systems"
									? networkCourseProjectKey
									: selectedCourse.value.id ===
										  "linux-systems"
										? linuxCourseProjectKey
										: selectedCourse.value.id === "assembly"
											? assemblyCourseProjectKey
											: selectedCourse.value.id ===
												  "c-systems-engineering"
												? c17CourseProjectKey
												: javaCourse
													? javaCourseProjectKey
													: selectedCourse.value
																.id ===
														  "design-patterns-in-java"
														? javaStudioProjectKey
														: selectedCourse.value
																	.id ===
															  "design-patterns-in-java-part-2"
															? javaRefactoringProjectKey
															: selectedCourse
																		.value
																		.id ===
																		"usaco-bronze" ||
																  selectedCourse
																		.value
																		.id ===
																		"usaco-bronze-on-demand"
																? bronzeRequiredProjectKey
																: selectedCourse
																			.value
																			.id ===
																	  "usaco-silver"
																	? silverJavaProjectKey
																	: selectedCourse
																				.value
																				.id ===
																		  "ap-computer-science-a"
																		? apComputerScienceAProjectKey
																		: goldHistoricalProjectKey)(
			selectedCourse.value.id,
			item.id,
			resource.kind === "solution" || workedExample
				? "reference"
				: "starter",
			starterUrl
		),
		starterUrl,
		starterTitle: item.title,
		starterLabel: resource.label,
		lesson: itemAnchorId(activeModuleId.value, item.id)
	});
	if (selectedCourse.value.id === "data-structures-and-algorithms-in-cpp") {
		const studioKey = cppOptionalStudioProjectKey(starterUrl);
		if (studioKey) params.set("projectKey", studioKey);
	}
	if (selectedCourse.value.id === "java-level-1" && mode === "java") {
		// Keep saved Karel imports accessible when opening the corrected Java workspace.
		params.set("projectKey", `${params.get("projectKey")}:java`);
	}
	if (selectedCourse.value.id === "data-science-in-python") {
		params.set(
			"projectKey",
			dataScienceStatisticsStorytellingProjectKey(
				resource.kind === "solution" ? "reference" : "starter",
				starterUrl
			) ??
				dataScienceFoundationsProjectKey(
					resource.kind === "solution" ? "reference" : "starter",
					starterUrl
				) ??
				dataScienceDashboardProjectKey(
					selectedCourse.value.id,
					item.id,
					resource.kind === "solution" ? "reference" : "starter",
					starterUrl
				) ??
				dataScienceChartProjectKey(
					selectedCourse.value.id,
					item.id,
					resource.kind === "solution" ? "reference" : "starter",
					starterUrl
				) ??
				dataScienceReportProjectKey(
					selectedCourse.value.id,
					item.id,
					resource.kind === "solution" ? "reference" : "starter",
					starterUrl
				) ??
				dataScienceGroupedProjectKey(
					selectedCourse.value.id,
					item.id,
					resource.kind === "solution" ? "reference" : "starter",
					starterUrl
				) ??
				dataScienceCleaningProjectKey(
					selectedCourse.value.id,
					item.id,
					resource.kind === "solution" ? "reference" : "starter",
					starterUrl
				) ??
				dataScienceCsvProjectKey(
					selectedCourse.value.id,
					item.id,
					resource.kind === "solution" ? "reference" : "starter",
					starterUrl
				)
		);
	}
	return `/ide?${params.toString()}`;
}

const launches = computed(() => {
	const byItem = new Map<
		string,
		{
			href: string;
			resource: ResourceLink;
			key: string;
			keyboard: boolean;
		}[]
	>();
	for (const item of activeLessonItems.value) {
		const actions = resourceLinks(item).flatMap(resource => {
			if (resource.kind !== "project" || isCppLevel1WorkedExample(item))
				return [];
			const href = resource.url.startsWith("/ide?")
				? resourceOpenUrl(resource, item)
				: ideStarterHref(item, resource);
			if (!href) return [];
			const params = new URLSearchParams(href.slice(5));
			return [
				{
					href,
					resource,
					key: params.get("projectKey") ?? "",
					keyboard: ["picasso", "triangle-motion"].includes(
						params.get("template") ?? ""
					)
				}
			];
		});
		if (actions.length) byItem.set(item.id, actions);
	}
	return byItem;
});
const savedKeys = shallowRef(new Set<string>());
const hasKeyedLaunch = computed(() =>
	[...launches.value.values()].some(actions =>
		actions.some(action => action.key)
	)
);
watch(
	[
		() => codeIdeOwner(appStore),
		() => appStore.isSessionResolved,
		hasKeyedLaunch
	],
	async ([ownerKey, ready, hasLaunch], _previous, cleanup) => {
		savedKeys.value = new Set();
		if (!ready || !hasLaunch) return;
		const controller = new AbortController();
		cleanup(() => controller.abort());
		try {
			const { fetchPythonIdeProjects, loadLocalPythonProjectsAsync } =
				await import("@/modules/pythonIde");
			if (controller.signal.aborted) return;
			const projects = ownerKey
				? await fetchPythonIdeProjects({
						ownerKey,
						signal: controller.signal
					})
				: await loadLocalPythonProjectsAsync();
			if (
				!controller.signal.aborted &&
				ownerKey === codeIdeOwner(appStore)
			) {
				savedKeys.value = new Set(
					projects.flatMap(project =>
						project.courseProjectKey
							? [project.courseProjectKey]
							: []
					)
				);
			}
		} catch {
			if (!controller.signal.aborted) savedKeys.value = new Set();
		}
	},
	{ immediate: true }
);

function courseAssetPreviewResources(
	item: CourseModuleItem
): CourseAssetResource[] {
	return resourceLinks(item).filter(resource =>
		resource.url.startsWith("/course-assets/")
	);
}

function confirmScratchClassroomImport(
	event: MouseEvent,
	resource: ResourceLink
) {
	if (
		selectedCourse.value?.id !== "scratch-level-1-classroom" ||
		!resource.url.startsWith("/ide?")
	) {
		return;
	}
	const params = new URLSearchParams(resource.url.slice(5));
	if (params.get("mode") !== "scratch" || !params.has("starter")) return;
	const file =
		resource.kind === "solution" ? "instructor reference" : "starter";
	// eslint-disable-next-line no-alert -- Confirm the course import before opening its editor tab.
	if (!window.confirm(`Open this ${file} in the Scratch editor?`))
		event.preventDefault();
}

function resourceOpenUrl(resource: ResourceLink, item: CourseModuleItem) {
	if (resource.url.startsWith("/ide?") && selectedCourse.value) {
		const url = new URL(resource.url, "https://classes.local");
		url.searchParams.set("course", selectedCourse.value.id);
		url.searchParams.set(
			"lesson",
			itemAnchorId(activeModuleId.value, item.id)
		);
		return `${url.pathname}${url.search}`;
	}
	return courseAssetViewerUrl(resource.url, resource.label);
}

async function openPlayableSolution(item: CourseModuleItem, event: MouseEvent) {
	if (!item.playableSolutionEmbedUrl) return;

	playableSolutionTrigger =
		event.currentTarget instanceof HTMLElement ? event.currentTarget : null;
	activePlayableSolution.value = {
		publisherDemo: hasRevisedLevel1Reference(
			item.playableSolutionEmbedUrl,
			selectedCourse.value?.id
		),
		embedUrl: item.playableSolutionEmbedUrl,
		title: item.title
	};
	await nextTick();

	const dialog = scratchSolutionDialog.value;
	if (!dialog || dialog.open) return;
	if (typeof dialog.showModal === "function") {
		dialog.showModal();
	} else {
		dialog.setAttribute("open", "");
	}
}

function finishPlayableSolutionClose() {
	if (!activePlayableSolution.value && !playableSolutionTrigger) return;

	const trigger = playableSolutionTrigger;
	activePlayableSolution.value = null;
	playableSolutionTrigger = null;
	void nextTick(() => trigger?.focus({ preventScroll: true }));
}

function closePlayableSolution() {
	const dialog = scratchSolutionDialog.value;
	if (dialog?.open) {
		if (typeof dialog.close === "function") {
			dialog.close();
		} else {
			dialog.removeAttribute("open");
		}
	}
	finishPlayableSolutionClose();
}

function closePlayableSolutionFromBackdrop(event: MouseEvent) {
	if (event.target === event.currentTarget) closePlayableSolution();
}

watch(selectedCourseId, value => {
	if (activePlayableSolution.value) closePlayableSolution();
	if (!isStorageReady.value) return;
	writeStoredValue(COURSE_SELECTION_STORAGE_KEY, value);
});

watch(selectedLearnerId, value => {
	if (!isStorageReady.value || !isStaffContext.value) return;
	writeStoredValue(LEARNER_SELECTION_STORAGE_KEY, value);
});

watch([activeModuleId, selectedCourseId], ([moduleId, courseId]) => {
	if (
		!isStorageReady.value ||
		!courseId ||
		!moduleId ||
		normalizedQuery.value
	) {
		return;
	}
	writeStoredValue(moduleSelectionStorageKey(courseId), moduleId);
});

function syncReducedMotionPreference(event?: MediaQueryListEvent) {
	prefersReducedMotion.value =
		event?.matches ?? reducedMotionQuery?.matches ?? false;
}

onMounted(() => {
	syncHashAnchor();
	isStorageReady.value = true;
	if (
		typeof window !== "undefined" &&
		typeof window.matchMedia === "function"
	) {
		reducedMotionQuery = window.matchMedia(
			"(prefers-reduced-motion: reduce)"
		);
		syncReducedMotionPreference();
		reducedMotionQuery.addEventListener(
			"change",
			syncReducedMotionPreference
		);
	}

	if (typeof document !== "undefined") {
		document.addEventListener("visibilitychange", handleVisibilityChange);
	}

	if (typeof window !== "undefined") {
		window.addEventListener("hashchange", syncHashAnchor);
	}
});

onBeforeUnmount(() => {
	playableSolutionTrigger = null;
	activePlayableSolution.value = null;
	if (scratchSolutionDialog.value?.open) {
		scratchSolutionDialog.value.close();
	}
	if (progressSaveTimer) {
		clearTimeout(progressSaveTimer);
		progressSaveTimer = null;
	}
	void flushPendingProgressSave();
	reducedMotionQuery?.removeEventListener(
		"change",
		syncReducedMotionPreference
	);
	reducedMotionQuery = null;
	if (typeof document !== "undefined") {
		document.removeEventListener(
			"visibilitychange",
			handleVisibilityChange
		);
	}
	if (typeof window !== "undefined") {
		window.removeEventListener("hashchange", syncHashAnchor);
	}
});

function handleVisibilityChange() {
	if (document.visibilityState === "hidden") {
		void flushPendingProgressSave();
	}
}

function moduleSelectionStorageKey(courseId: string) {
	return `${MODULE_SELECTION_STORAGE_KEY_PREFIX}${courseId}`;
}

function readStoredValue(key: string) {
	if (typeof window === "undefined") return null;

	try {
		return window.localStorage.getItem(key);
	} catch {
		return null;
	}
}

function writeStoredValue(key: string, value: string) {
	if (typeof window === "undefined") return;

	try {
		if (value) {
			window.localStorage.setItem(key, value);
			return;
		}

		window.localStorage.removeItem(key);
	} catch {}
}
</script>

<template>
	<section class="course-explorer">
		<p class="sr-only" aria-live="polite">
			{{ courseReaderStatus }}
		</p>
		<div v-if="hasCourseAccess" class="course-shell">
			<div class="course-navigation-controls">
				<div
					class="course-toolbar"
					:class="{ 'has-learner': isStaffContext }"
				>
					<label
						v-if="isStaffContext"
						class="control-block learner-block"
						for="learner-select"
					>
						<span class="sr-only">Learner</span>
						<select
							id="learner-select"
							v-model="selectedLearnerId"
							class="course-select"
							:disabled="
								managedLearnersLoading ||
								!hasLearnerContextOptions
							"
							@change="clearLearnerRequest"
						>
							<option disabled value="">
								{{
									managedLearnersLoading
										? "Loading learners..."
										: "Select a learner"
								}}
							</option>
							<option
								v-if="canUseAllLearnersContext"
								:value="ALL_LEARNERS_CONTEXT_ID"
							>
								All
							</option>
							<option
								v-for="(learner, index) in managedLearners"
								:key="learner._id"
								:value="learner._id"
							>
								{{ learnerOptionLabel(learner, index) }}
							</option>
						</select>
					</label>
					<label class="control-block" for="course-select">
						<span class="sr-only">Course</span>
						<select
							id="course-select"
							v-model="selectedCourseId"
							class="course-select"
							:disabled="courseList.length === 0"
							@change="selectCourse(selectedCourseId)"
						>
							<option
								v-if="courseList.length === 0"
								disabled
								value=""
							>
								No assigned courses
							</option>
							<optgroup
								v-for="group in courseGroups"
								:key="group.key"
								:label="group.label"
							>
								<option
									v-for="course in group.courses"
									:key="course.id"
									:value="course.id"
								>
									{{ course.name }}
								</option>
							</optgroup>
						</select>
					</label>

					<label
						class="control-block search-block"
						for="course-search"
					>
						<span class="control-label">Search lessons</span>
						<div class="search-shell">
							<input
								id="course-search"
								v-model="searchQuery"
								class="course-search"
								name="course-search"
								placeholder="Search module titles, lessons, or keywords"
								type="search"
							/>
							<button
								v-if="searchQuery"
								class="clear-search"
								type="button"
								@click="clearSearch"
							>
								Clear
							</button>
						</div>
					</label>
				</div>
				<button
					class="outline-toggle site-button site-button--secondary"
					type="button"
					aria-controls="course-outline"
					:aria-expanded="outlineOpen"
					@click="outlineOpen = !outlineOpen"
				>
					{{ outlineOpen ? "Hide lessons" : "Lessons" }}
				</button>
			</div>

			<div
				v-if="
					isStaffContext &&
					(progressSaveStatus !== 'idle' || managedLearnersError)
				"
				class="staff-context-status"
			>
				<p
					v-if="progressSaveStatus !== 'idle'"
					class="progress-save-status"
					:class="`is-${progressSaveStatus}`"
					:role="progressSaveStatus === 'error' ? 'alert' : 'status'"
					aria-live="polite"
				>
					{{ progressSaveStatusText }}
				</p>
				<p
					v-if="managedLearnersError"
					class="progress-save-status is-error"
					role="alert"
				>
					{{ managedLearnersError }}
				</p>
				<button
					v-if="progressSaveStatus === 'error'"
					class="retry-save"
					type="button"
					@click="retryProgressSave"
				>
					Retry save
				</button>
			</div>
			<div
				v-if="selectedCourse"
				class="course-workspace"
				:class="{ 'no-results': normalizedQuery && !activeModule }"
			>
				<aside
					id="course-outline"
					class="course-outline"
					:class="{ 'is-open': outlineOpen }"
				>
					<div class="outline-header">
						<h3>Lessons</h3>
					</div>
					<a
						v-if="ideCourseHref"
						class="course-ide-link"
						:href="ideCourseHref"
						>Open workspace</a
					>

					<div v-if="visibleModules.length > 0" class="outline-list">
						<section
							v-for="group in visibleOutlineGroups"
							:key="group.key"
							class="outline-section"
						>
							<p class="outline-section-label">
								{{ group.label }}
							</p>
							<button
								v-for="module in group.modules"
								:key="module.id"
								aria-controls="course-reader-panel"
								:aria-current="
									activeModule?.id === module.id
										? 'true'
										: undefined
								"
								:aria-label="`Show ${moduleKindLabel(module).toLowerCase()} ${module.position}: ${module.title}`"
								class="outline-button"
								:class="{
									'is-complete':
										hasProgressTracking &&
										isCoreModule(module) &&
										isModuleComplete(module),
									'is-reference': isAppendixModule(module),
									'is-transition': isTransitionModule(module)
								}"
								type="button"
								@click="selectModule(module.id)"
							>
								<span class="outline-position">
									{{ module.position }}
								</span>
								<span class="outline-copy">
									<strong>{{ module.title }}</strong>
									<small
										v-if="
											hasProgressTracking &&
											isCoreModule(module) &&
											isModuleComplete(module)
										"
										class="complete-pill"
									>
										Complete
									</small>
								</span>
							</button>
						</section>
					</div>

					<HistoricalCourseProgress
						v-if="hasProgressTracking && selectedCourseProgress"
						:key="selectedCourseId"
						:course="selectedCourse"
						:progress="selectedCourseProgress"
						:editable="canEditProgress"
						@remove="removeHistoricalProgress"
					/>
				</aside>

				<div
					v-if="activeModule"
					id="course-reader-panel"
					tabindex="-1"
					class="course-reader"
				>
					<header class="reader-header">
						<div class="reader-copy">
							<p
								v-if="
									!/^Module \d+\b/i.test(activeModule.title)
								"
								class="reader-eyebrow"
							>
								{{ moduleKindLabel(activeModule) }}
								{{ activeModule.position }}
							</p>
							<h3>{{ activeModule.title }}</h3>
							<label
								v-if="canEditActiveModuleProgress"
								class="progress-toggle is-module"
							>
								<span
									v-if="progressLearnerLabel"
									class="staff-progress-name"
									>{{ progressLearnerLabel }}</span
								>
								<input
									:checked="isModuleComplete(activeModule)"
									type="checkbox"
									@change="
										toggleModuleProgress(
											activeModule,
											($event.target as HTMLInputElement)
												.checked
										)
									"
								/>
								<span>
									Mark
									{{
										moduleKindLabel(
											activeModule
										).toLowerCase()
									}}
									complete
								</span>
							</label>
							<p
								v-if="
									hasProgressTracking &&
									isCoreModule(activeModule) &&
									isModuleComplete(activeModule)
								"
								class="module-complete-note"
							>
								Completed
							</p>
						</div>
					</header>

					<div
						class="lesson-view-toggle"
						role="group"
						aria-label="Lesson view"
					>
						<button
							v-for="view in availableLessonViews"
							:key="view.id"
							type="button"
							:aria-pressed="lessonView === view.id"
							aria-controls="lesson-view-content"
							@click="lessonView = view.id"
						>
							{{ view.label }}
						</button>
					</div>

					<section
						id="lesson-view-content"
						class="reader-section"
						:aria-label="lessonViewLabel"
					>
						<div
							v-if="
								(lessonView === 'learn' ||
									!hasLearningMaterial) &&
								activeModule.keyBlocks?.length
							"
							class="learning-overview"
						>
							<section
								v-if="activeModule.keyBlocks?.length"
								class="key-blocks"
							>
								<h4>Key blocks</h4>
								<div class="key-block-list">
									<span
										v-for="block in activeModule.keyBlocks"
										:key="block"
										>{{ block }}</span
									>
								</div>
							</section>
						</div>

						<ol v-if="activeLessonItems.length" class="lesson-list">
							<li
								v-for="(item, index) in activeLessonItems"
								:id="itemAnchorId(activeModule.id, item.id)"
								:key="item.id"
								class="lesson-item"
							>
								<article
									class="lesson-card"
									:class="`is-${itemLearningPath(item, lessonView === 'supplemental' ? 'choice' : 'core')}`"
								>
									<header class="lesson-header">
										<span class="lesson-index">
											{{ index + 1 }}
										</span>
										<div class="lesson-title-group">
											<h5>{{ item.title }}</h5>
											<div
												v-for="action in launches.get(
													item.id
												)"
												:key="action.href"
												class="assignment-launch"
											>
												<a
													class="resource-link site-button--primary"
													:class="{
														'is-project':
															action.resource.url.startsWith(
																'/ide?'
															),
														'is-ide-starter':
															action.resource
																.url !==
															'/ide?mode=scratch'
													}"
													:href="action.href"
													:target="
														action.resource.url.startsWith(
															'/ide?'
														)
															? '_blank'
															: undefined
													"
													rel="noopener noreferrer"
													@click="
														confirmScratchClassroomImport(
															$event,
															action.resource
														)
													"
												>
													{{
														action.resource.url ===
														"/ide?mode=scratch"
															? "Open workspace"
															: savedKeys.has(
																		action.key
																  )
																? "Resume project"
																: action
																			.resource
																			.host ===
																	  "scratch.mit.edu"
																	? (launches.get(
																			item.id
																		)
																			?.length ??
																			0) >
																		1
																		? `Open ${action.resource.label} in IDE`
																		: "Open in IDE"
																	: "Start in IDE"
													}}
													<span
														v-if="
															action.resource.url.startsWith(
																'/ide?'
															)
														"
														class="sr-only"
													>
														(opens in a new
														tab)</span
													>
												</a>
												<small v-if="action.keyboard"
													>Keyboard required</small
												>
											</div>
										</div>
										<span
											v-if="
												hasProgressTracking &&
												isCoreModule(activeModule) &&
												isItemComplete(item)
											"
											class="item-complete-badge"
										>
											Done
										</span>
										<label
											v-if="canEditActiveModuleProgress"
											class="progress-toggle is-item"
										>
											<input
												:checked="isItemComplete(item)"
												:aria-label="
													progressLearnerLabel
														? `${item.title} done for ${progressLearnerLabel}`
														: undefined
												"
												type="checkbox"
												@change="
													toggleItemProgress(
														item,
														(
															$event.target as HTMLInputElement
														).checked
													)
												"
											/>
											<span>Done</span>
										</label>
									</header>

									<LazyMarkdownContent
										v-if="
											lessonView === 'learn' &&
											item.content
										"
										:content="item.content"
									/>
									<CourseAssignmentContent
										v-else-if="item.content"
										:sections="
											lessonContentSections(
												item.content,
												item.contentKind ?? 'assignment'
											)
										"
									/>

									<div
										v-if="
											resourceLinks(item).length > 0 ||
											item.playableSolutionEmbedUrl
										"
										class="resource-list"
									>
										<template
											v-for="resource in resourceLinks(
												item
											)"
											:key="`${resource.kind}-${resource.url}`"
										>
											<a
												v-if="
													resource.kind !==
														'project' ||
													!resource.url.startsWith(
														'/ide?'
													) ||
													isCppLevel1WorkedExample(
														item
													)
												"
												class="resource-link"
												:class="[`is-${resource.kind}`]"
												:href="
													resourceOpenUrl(
														resource,
														item
													)
												"
												rel="noopener noreferrer"
												target="_blank"
												@click="
													confirmScratchClassroomImport(
														$event,
														resource
													)
												"
											>
												<span
													class="resource-link-label"
												>
													{{ resource.label }}
													<span class="sr-only">
														(opens in a new tab)
													</span>
												</span>
												<small
													class="resource-link-host"
												>
													{{ resource.host }}
												</small>
											</a>
											<a
												v-if="
													(resource.kind !==
														'project' ||
														isCppLevel1WorkedExample(
															item
														)) &&
													ideStarterHref(
														item,
														resource
													)
												"
												class="resource-link is-ide-starter site-button--primary"
												:href="
													ideStarterHref(
														item,
														resource
													)
												"
											>
												<span
													class="resource-link-label"
												>
													{{
														resource.kind ===
															"solution" ||
														isCppLevel1WorkedExample(
															item
														)
															? "Open reference in IDE"
															: resource.host ===
																  "scratch.mit.edu"
																? "Open in IDE"
																: "Start in IDE"
													}}
												</span>
												<small
													class="resource-link-host"
												>
													Browser workspace
												</small>
											</a>
										</template>
										<button
											v-if="item.playableSolutionEmbedUrl"
											aria-controls="scratch-solution-dialog"
											aria-haspopup="dialog"
											class="resource-link is-playable-solution"
											type="button"
											@click="
												openPlayableSolution(
													item,
													$event
												)
											"
										>
											<span class="resource-link-label">
												{{
													hasRevisedLevel1Reference(
														item.playableSolutionEmbedUrl,
														selectedCourse?.id
													)
														? "Play publisher demo"
														: "Play solution"
												}}
											</span>
											<small class="resource-link-host">
												Opens the Scratch player here
											</small>
										</button>
									</div>

									<CourseAssetPreview
										v-if="
											courseAssetPreviewResources(item)
												.length > 0
										"
										:resources="
											courseAssetPreviewResources(item)
										"
									/>

									<CodePreview
										v-if="
											codePreviewResources(item).length >
											0
										"
										:resources="codePreviewResources(item)"
									/>

									<div
										v-if="
											item.mediaLink &&
											isEmbeddedMedia(item.mediaLink) &&
											!isItemStaticMediaUnavailable(item)
										"
										class="item-media"
									>
										<video
											v-if="isVideo(item.mediaLink)"
											class="item-media-video"
											:autoplay="!prefersReducedMotion"
											:controls="prefersReducedMotion"
											:loop="!prefersReducedMotion"
											muted
											playsinline
											:preload="
												prefersReducedMotion
													? 'metadata'
													: 'auto'
											"
											:aria-label="`Demo video for ${item.title}`"
											@error="
												markStaticMediaUnavailable(
													item.mediaLink
												)
											"
										>
											<source
												:src="item.mediaLink"
												@error="
													markStaticMediaUnavailable(
														item.mediaLink
													)
												"
											/>
										</video>
										<img
											v-else-if="isImage(item.mediaLink)"
											:src="item.mediaLink"
											:alt="`Project demo media for ${item.title}`"
											class="item-media-image"
											loading="lazy"
											@error="
												markStaticMediaUnavailable(
													item.mediaLink
												)
											"
										/>
									</div>
									<div
										v-else-if="
											item.mediaLink &&
											isEmbeddedMedia(item.mediaLink) &&
											isItemStaticMediaUnavailable(
												item
											) &&
											!hasPendingStaticMediaNotice(
												item.content,
												staticAssetName(item.mediaLink)
											)
										"
										class="item-media item-media-placeholder"
										role="note"
									>
										<p>
											Media unavailable:
											{{
												staticAssetName(item.mediaLink)
											}}.
										</p>
									</div>
								</article>
							</li>
						</ol>
						<div
							v-if="
								lessonView === 'learn' && learningTopics.length
							"
							class="learning-overview"
						>
							<article
								v-for="topic in learningTopics"
								:key="topic.item.id"
								class="learning-card"
							>
								<h5>{{ topic.item.title }}</h5>
								<section
									v-for="(section, index) in topic.sections"
									:key="index"
								>
									<h6>{{ section.label }}</h6>
									<LazyMarkdownContent
										:content="section.content"
									/>
								</section>
							</article>
						</div>
						<p
							v-if="
								!activeLessonItems.length &&
								(lessonView !== 'learn' ||
									(!learningTopics.length &&
										!activeModule.keyBlocks?.length))
							"
							class="lesson-view-empty"
						>
							{{
								lessonView === "supplemental"
									? "No supplemental projects for this lesson."
									: lessonView === "learn"
										? "No separate learning material for this lesson."
										: "No projects in this section. Check Learn for reference material."
							}}
						</p>
					</section>
				</div>

				<div
					v-else-if="normalizedQuery"
					class="reader-empty"
					role="status"
				>
					<h3>No matches yet</h3>
				</div>
				<div v-else class="reader-empty">
					<h3>No section selected</h3>
					<p>Choose a module or reference to open its summaries.</p>
				</div>
			</div>

			<div v-else-if="isCourseLoading" class="reader-empty">
				<h3>Loading course</h3>
				<p>Opening the selected course.</p>
			</div>

			<div v-else-if="courseLoadError" class="reader-empty">
				<h3>Unable to open this course</h3>
				<p>{{ courseLoadError }}</p>
			</div>

			<div v-else class="reader-empty">
				<h3>{{ emptyTitle }}</h3>
				<p>{{ emptyHint }}</p>
			</div>
		</div>

		<div v-else class="course-empty">
			<p>{{ emptyTitle }}</p>
			<p class="hint">
				{{ emptyHint }}
			</p>
		</div>

		<dialog
			id="scratch-solution-dialog"
			ref="scratchSolutionDialog"
			aria-describedby="scratch-solution-description"
			aria-labelledby="scratch-solution-title"
			class="scratch-solution-dialog"
			@cancel.prevent="closePlayableSolution"
			@click="closePlayableSolutionFromBackdrop"
			@close="finishPlayableSolutionClose"
		>
			<div v-if="activePlayableSolution" class="scratch-solution-panel">
				<header class="scratch-solution-header">
					<div>
						<p class="scratch-solution-eyebrow">
							{{
								activePlayableSolution.publisherDemo
									? "Publisher demo"
									: "Playable solution"
							}}
						</p>
						<h2 id="scratch-solution-title">
							{{ activePlayableSolution.title }}
						</h2>
					</div>
					<button
						autofocus
						class="scratch-solution-close"
						type="button"
						@click="closePlayableSolution"
					>
						Close
					</button>
				</header>
				<p
					id="scratch-solution-description"
					class="scratch-solution-description"
				>
					This player connects to MIT Scratch only after you choose
					{{
						activePlayableSolution.publisherDemo
							? "Play publisher demo"
							: "Play solution"
					}}. Scratch may load services it controls, including
					third-party services. Close it when you are finished.
				</p>
				<div class="scratch-solution-frame">
					<iframe
						:src="activePlayableSolution.embedUrl"
						:aria-label="`Scratch ${activePlayableSolution.publisherDemo ? 'demo' : 'solution'} player for ${activePlayableSolution.title}`"
						allow="fullscreen"
						allowfullscreen
						height="402"
						loading="lazy"
						referrerpolicy="no-referrer"
						sandbox="allow-scripts allow-same-origin"
						:title="
							activePlayableSolution.publisherDemo
								? 'Scratch publisher demo'
								: 'Scratch solution player'
						"
						width="485"
					/>
				</div>
				<p class="scratch-solution-exit-help">
					When keyboard focus is inside Scratch, press Tab until
					“Close player,” then activate it.
				</p>
				<button
					class="scratch-solution-close scratch-solution-close--footer"
					type="button"
					@click="closePlayableSolution"
				>
					Close player
				</button>
				<p class="scratch-solution-help">
					If the player does not load, close it and ask your teacher
					for help.
				</p>
			</div>
		</dialog>
	</section>
</template>

<style scoped>
.course-explorer {
	--course-border: rgba(15, 23, 42, 0.08);
	--course-border-strong: rgba(30, 41, 59, 0.12);
	--course-text: #0f172a;
	--course-text-soft: #475569;
	--course-muted: #64748b;
	--course-panel: #ffffff;
	--course-panel-soft: #f8fafc;
	--course-accent: #0f766e;
	--course-accent-soft: rgba(15, 118, 110, 0.12);
	--course-shadow: 0 20px 42px -32px rgba(15, 23, 42, 0.24);
	width: 100%;
	margin: 0;
	display: flex;
	flex-direction: column;
	gap: clamp(1.1rem, 2.5vw, 1.75rem);
	color: var(--course-text);
}

.course-explorer section {
	margin: 0;
}

.course-explorer p,
.course-explorer label,
.course-explorer select,
.course-explorer input,
.course-explorer button {
	font-family: inherit;
	text-align: left;
}

.course-shell {
	width: 100%;
	max-width: none;
	align-self: stretch;
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	gap: clamp(1rem, 2.2vw, 1.5rem);
	padding: 0;
	overflow: hidden;
}

.course-hero {
	width: 100%;
	box-sizing: border-box;
	display: grid;
	grid-template-columns: minmax(0, 1fr) minmax(24rem, 31rem);
	align-items: center;
	gap: 1rem 1.5rem;
	padding: 0.2rem 0.15rem 0.05rem;
}

.course-hero-copy {
	display: flex;
	flex-direction: column;
	gap: 0.55rem;
	flex: 1 1 34rem;
	min-width: 0;
}

.course-eyebrow,
.outline-eyebrow,
.reader-eyebrow,
.section-eyebrow,
.lesson-kicker {
	margin: 0;
	font-size: 0.76rem;
	font-weight: 700;
	letter-spacing: 0.14em;
	text-transform: uppercase;
	color: var(--course-accent);
}

.course-hero h2,
.reader-header h3,
.section-header h4,
.outline-header h3,
.reader-empty h3 {
	margin: 0;
}

.course-hero h2 {
	font-size: clamp(1.7rem, 3vw, 2.55rem);
	line-height: 1.08;
}

.course-description,
.outline-header p,
.reader-copy p,
.reader-empty p {
	margin: 0;
	line-height: 1.7;
	color: var(--course-text-soft);
}

.course-description {
	max-width: 46rem;
	font-size: 0.98rem;
}

.course-ide-action {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 0.6rem 0.85rem;
	margin-top: 0.15rem;
	color: var(--course-text-soft);
	font-size: 0.9rem;
	line-height: 1.5;
}

.course-ide-link {
	flex: 0 0 auto;
}

.course-toolbar {
	width: 100%;
	box-sizing: border-box;
	display: grid;
	grid-template-columns: minmax(14rem, 17rem) minmax(0, 1fr);
	gap: 1rem 1.25rem;
	align-items: end;
	padding: 1.1rem 1.15rem;
	border-radius: 20px;
	background: rgba(255, 255, 255, 0.72);
	border: 1px solid rgba(148, 163, 184, 0.18);
}

.staff-context-bar {
	width: 100%;
	box-sizing: border-box;
	display: grid;
	grid-template-columns: minmax(16rem, 25rem) minmax(0, 1fr);
	gap: 1rem 1.25rem;
	align-items: end;
	padding: 1.1rem 1.15rem;
	border-radius: 20px;
	background: rgba(236, 253, 245, 0.72);
	border: 1px solid rgba(15, 118, 110, 0.18);
}

.staff-context-status {
	display: flex;
	flex-wrap: wrap;
	justify-content: flex-end;
	align-items: center;
	gap: 0.65rem;
	min-width: 0;
}

.progress-save-status {
	margin: 0;
	padding: 0.65rem 0.85rem;
	border-radius: 999px;
	background: rgba(255, 255, 255, 0.76);
	color: #134e4a;
	font-weight: 800;
	line-height: 1.2;
}

.progress-save-status.is-error {
	background: rgba(254, 226, 226, 0.9);
	color: #991b1b;
}

.progress-save-status.is-saving,
.progress-save-status.is-unsaved {
	background: rgba(254, 243, 199, 0.9);
	color: #78350f;
}

.retry-save {
	border: 1px solid rgba(153, 27, 27, 0.22);
	border-radius: 999px;
	padding: 0.65rem 0.9rem;
	background: rgba(255, 255, 255, 0.84);
	color: #991b1b;
	font-weight: 800;
}

.control-block {
	display: flex;
	flex-direction: column;
	gap: 0.55rem;
	min-width: 0;
	align-self: stretch;
	justify-self: stretch;
}

.search-block {
	align-self: stretch;
}

.control-label {
	font-size: 0.82rem;
	font-weight: 700;
	letter-spacing: 0.08em;
	text-transform: uppercase;
	color: var(--course-text-soft);
}

.course-select,
.course-search {
	width: 100%;
	line-height: 1.35;
}

.search-shell {
	display: flex;
	align-items: stretch;
	gap: 0.65rem;
}

.course-search {
	min-width: 0;
}

.clear-search,
.outline-reset {
	border: none;
	border-radius: 14px;
	padding: 0.75rem 1rem;
	font-size: 0.9rem;
	font-weight: 700;
	background: rgba(15, 23, 42, 0.08);
	color: var(--course-text);
	white-space: nowrap;
	transition:
		background 0.2s ease,
		transform 0.2s ease;
}

.clear-search:hover,
.outline-reset:hover {
	background: rgba(15, 23, 42, 0.12);
	transform: translateY(-1px);
}

.course-select:focus-visible,
.course-search:focus-visible,
.clear-search:focus-visible,
.outline-reset:focus-visible,
.outline-button:focus-visible,
.resource-link:focus-visible,
.retry-save:focus-visible,
.progress-toggle:focus-within {
	outline: 2px solid var(--focus-ring-color);
	outline-offset: 3px;
}

.course-workspace {
	width: 100%;
	box-sizing: border-box;
	display: grid;
	grid-template-columns: minmax(18rem, 22rem) minmax(0, 1fr);
	gap: 0;
	align-items: stretch;
	min-height: min(72vh, 68rem);
	min-width: 0;
	border: 1px solid rgba(148, 163, 184, 0.2);
	border-radius: 24px;
	background: rgba(255, 255, 255, 0.92);
	box-shadow: 0 28px 56px -44px rgba(15, 23, 42, 0.28);
	overflow: hidden;
	overflow-inline: hidden;
}

.course-workspace.no-results {
	min-height: 0;
}

.course-workspace > * {
	min-width: 0;
	min-inline-size: 0;
}

.course-outline,
.course-reader,
.reader-empty {
	border: none;
	border-radius: 0;
	background: transparent;
	box-shadow: none;
}

.course-outline {
	position: sticky;
	top: 1rem;
	align-self: stretch;
	min-height: 0;
	padding: 1.5rem 1.15rem 1.25rem;
	display: flex;
	flex-direction: column;
	gap: 1rem;
	background:
		radial-gradient(
			circle at top left,
			rgba(125, 211, 252, 0.2),
			transparent 42%
		),
		linear-gradient(180deg, rgba(241, 245, 249, 0.96), #ffffff);
	border-right: 1px solid rgba(148, 163, 184, 0.18);
}

.outline-header {
	display: flex;
	flex-direction: column;
	gap: 0.55rem;
	padding: 0.35rem 0.25rem 0.1rem;
}

.outline-list {
	flex: 1 1 auto;
	min-height: 0;
	display: flex;
	flex-direction: column;
	gap: 0.85rem;
	max-height: none;
	overflow: auto;
	padding-right: 0.2rem;
}

.outline-section {
	display: flex;
	flex-direction: column;
	gap: 0.35rem;
}

.outline-section-label {
	margin: 0;
	padding: 0 0.25rem;
	color: var(--color-ink-muted);
	font-size: 0.72rem;
	font-weight: 800;
	letter-spacing: 0.14em;
	text-transform: uppercase;
}

.outline-button {
	display: grid;
	grid-template-columns: auto minmax(0, 1fr);
	gap: 0.9rem;
	align-items: start;
	padding: 0.9rem 0.95rem;
	border: 1px solid transparent;
	border-radius: 14px;
	background: transparent;
	color: var(--course-text);
	text-align: left;
	transition:
		background 0.2s ease,
		border-color 0.2s ease,
		transform 0.2s ease,
		box-shadow 0.2s ease;
}

.outline-button:hover {
	transform: translateY(-1px);
	background: rgba(15, 118, 110, 0.06);
}

.outline-button[aria-current="true"] {
	border-color: rgba(15, 118, 110, 0.12);
	background: linear-gradient(
		135deg,
		rgba(15, 118, 110, 0.09),
		rgba(14, 165, 233, 0.06)
	);
	box-shadow: 0 16px 28px -24px rgba(15, 118, 110, 0.22);
}

.outline-button.is-complete {
	border-color: rgba(22, 163, 74, 0.2);
	background: rgba(240, 253, 244, 0.78);
}

.outline-button.is-reference {
	border-color: rgba(100, 116, 139, 0.12);
	background: rgba(248, 250, 252, 0.62);
}

.outline-button.is-transition {
	border-color: rgba(124, 58, 237, 0.14);
	background: rgba(245, 243, 255, 0.62);
}

.outline-position,
.lesson-index {
	width: 2.5rem;
	height: 2.5rem;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	border-radius: 14px;
	font-weight: 700;
	font-size: 0.92rem;
	background: rgba(15, 23, 42, 0.06);
	color: var(--course-text);
	flex-shrink: 0;
}

.outline-button[aria-current="true"] .outline-position,
.lesson-index {
	background: var(--course-accent-soft);
	color: var(--course-accent);
}

.outline-button.is-reference .outline-position {
	background: rgba(100, 116, 139, 0.12);
	color: var(--course-muted);
}

.outline-button.is-reference[aria-current="true"] .outline-position {
	background: rgba(59, 130, 246, 0.14);
	color: #1d4ed8;
}

.outline-button.is-transition .outline-position {
	background: rgba(124, 58, 237, 0.12);
	color: #6d28d9;
}

.outline-button.is-transition[aria-current="true"] .outline-position {
	background: rgba(124, 58, 237, 0.18);
	color: #5b21b6;
}

.outline-copy {
	display: flex;
	flex-direction: column;
	gap: 0.25rem;
	min-width: 0;
}

.outline-copy strong {
	font-size: 0.98rem;
	line-height: 1.35;
}

.outline-copy small {
	display: flex;
	flex-wrap: wrap;
	gap: 0.35rem 0.5rem;
	align-items: center;
	color: var(--course-text-soft);
	line-height: 1.5;
}

.complete-pill,
.module-complete-note,
.item-complete-badge {
	display: inline-flex;
	align-items: center;
	width: fit-content;
	border-radius: 999px;
	background: rgba(22, 163, 74, 0.12);
	color: #166534;
	font-weight: 700;
}

.complete-pill {
	padding: 0.1rem 0.45rem;
	font-size: 0.72rem;
}

.module-complete-note {
	padding: 0.35rem 0.65rem;
	font-size: 0.82rem;
	line-height: 1.2;
}

.outline-empty,
.reader-empty {
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	gap: 0.85rem;
}

.outline-empty {
	padding: 0.45rem 0.25rem 0.25rem;
}

.outline-empty h4 {
	margin: 0;
	font-size: 1rem;
}

.outline-empty p {
	margin: 0;
	line-height: 1.6;
	color: var(--course-text-soft);
}

.course-reader,
.reader-empty {
	padding: clamp(1.4rem, 2.8vw, 2.4rem);
}

.course-reader {
	display: flex;
	flex-direction: column;
	gap: 1.85rem;
	width: 100%;
	inline-size: 100%;
	min-width: 0;
	min-inline-size: 0;
	max-width: 100%;
	max-inline-size: 100%;
	box-sizing: border-box;
	overflow-x: hidden;
	overflow-inline: hidden;
	background: linear-gradient(
		180deg,
		rgba(255, 255, 255, 0.96),
		rgba(248, 250, 252, 0.94)
	);
}

.reader-header {
	display: flex;
	flex-direction: column;
	gap: 1rem;
	padding-bottom: 1.35rem;
	border-bottom: 1px solid rgba(15, 23, 42, 0.08);
}

.reader-copy {
	display: flex;
	flex-direction: column;
	gap: 0.55rem;
	min-width: 0;
	max-width: 100%;
}

.key-block-list {
	display: flex;
	flex-wrap: wrap;
	gap: 0.35rem;
}

.key-block-list span {
	padding: 0.2rem 0.45rem;
	border-radius: 999px;
	background: var(--color-surface-muted);
	color: var(--color-ink);
	font-size: 0.8rem;
}

.resource-link {
	display: inline-flex;
	align-items: center;
	padding: 0.6rem 0.85rem;
	border: 1px solid rgba(15, 23, 42, 0.08);
	text-decoration: none;
	color: var(--course-text);
	transition:
		transform 0.2s ease,
		border-color 0.2s ease,
		background 0.2s ease;
}

button.resource-link {
	border: 1px solid transparent;
	cursor: pointer;
	font: inherit;
}

.resource-link:hover {
	transform: translateY(-1px);
	border-color: rgba(15, 118, 110, 0.22);
}

.reader-section {
	display: flex;
	flex-direction: column;
	gap: 0.9rem;
	width: 100%;
	inline-size: 100%;
	min-width: 0;
	min-inline-size: 0;
	max-width: 100%;
	max-inline-size: 100%;
	box-sizing: border-box;
}

.section-header {
	display: flex;
	align-items: end;
	justify-content: space-between;
	gap: 1rem;
}

.lesson-list {
	list-style: none;
	padding: 0;
	margin: 0;
	display: flex;
	flex-direction: column;
	gap: 1.25rem;
	width: 100%;
	inline-size: 100%;
	min-width: 0;
	min-inline-size: 0;
	max-width: 100%;
	max-inline-size: 100%;
	box-sizing: border-box;
}

.lesson-item {
	width: 100%;
	inline-size: 100%;
	min-width: 0;
	min-inline-size: 0;
	max-width: 100%;
	max-inline-size: 100%;
	box-sizing: border-box;
	overflow-x: hidden;
	overflow-inline: hidden;
}

.lesson-card {
	display: flex;
	flex-direction: column;
	gap: 1rem;
	width: 100%;
	inline-size: 100%;
	min-width: 0;
	min-inline-size: 0;
	max-width: 100%;
	max-inline-size: 100%;
	box-sizing: border-box;
	padding: clamp(1rem, 2.6vw, 1.5rem);
	border: 1px solid var(--color-border);
	border-radius: 10px;
	background: var(--color-surface);
	box-shadow: none;
}

.lesson-card > * {
	min-width: 0;
	min-inline-size: 0;
	max-width: 100%;
	max-inline-size: 100%;
}

.lesson-header {
	display: flex;
	align-items: flex-start;
	gap: 0.9rem;
	min-width: 0;
	max-width: 100%;
}

.item-complete-badge {
	margin-left: auto;
	padding: 0.4rem 0.65rem;
	font-size: 0.78rem;
	line-height: 1.2;
	flex: 0 0 auto;
}

.progress-toggle {
	display: inline-flex;
	align-items: center;
	gap: 0.45rem;
	width: fit-content;
	border: 1px solid rgba(15, 118, 110, 0.16);
	border-radius: 999px;
	background: rgba(236, 253, 245, 0.75);
	color: #134e4a;
	font-weight: 800;
	line-height: 1.2;
}

.progress-toggle.is-module {
	padding: 0.45rem 0.7rem;
	font-size: 0.86rem;
}

.progress-toggle.is-item {
	margin-left: auto;
	padding: 0.4rem 0.65rem;
	font-size: 0.78rem;
	flex: 0 0 auto;
}

.progress-toggle input {
	width: 1rem;
	height: 1rem;
	margin: 0;
	accent-color: var(--course-accent);
}

.lesson-index.is-supplemental {
	background: rgba(245, 158, 11, 0.14);
	color: #b45309;
}

.assignment-launch {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 0.5rem;
}
.assignment-launch .resource-link {
	padding: 0.45rem 0.8rem;
	display: inline-flex;
	min-height: 2.75rem;
	justify-content: center;
}
.resource-list:empty {
	display: none;
}
.lesson-title-group {
	display: flex;
	flex-direction: column;
	gap: 0.3rem;
	min-width: 0;
}

.lesson-title-group h5 {
	margin: 0;
	font-size: clamp(1.02rem, 2vw, 1.2rem);
	line-height: 1.35;
}

.resource-list {
	display: flex;
	flex-wrap: wrap;
	gap: 0.75rem;
	min-width: 0;
	max-width: 100%;
}

.resource-link {
	min-width: 0;
	flex-direction: column;
	align-items: flex-start;
	gap: 0.15rem;
	padding: 0.8rem 0.95rem;
	border-radius: 14px;
	background: var(--course-resource-bg, rgba(255, 255, 255, 0.94));
	color: var(--course-resource-text, var(--course-text));
	box-shadow: 0 12px 22px -22px rgba(15, 23, 42, 0.18);
}

.resource-link:hover {
	background: var(--course-resource-bg-hover, rgba(240, 253, 250, 0.96));
}

.resource-link-label {
	font-size: 0.92rem;
	font-weight: 700;
	line-height: 1.35;
}

.resource-link-host {
	font-size: 0.78rem;
	color: var(--course-resource-host, var(--course-text-soft));
	line-height: 1.35;
	word-break: break-word;
}

.resource-link.is-project {
	--course-resource-bg: var(
		--course-project-resource-bg,
		rgba(236, 253, 245, 0.92)
	);
	--course-resource-bg-hover: var(
		--course-project-resource-bg-hover,
		rgba(220, 252, 231, 0.96)
	);
	--course-resource-text: var(--course-project-resource-text, #134e4a);
	--course-resource-host: var(--course-project-resource-host, #47736d);
}

.resource-link.is-ide-starter {
	order: -1;
	font-weight: 700;
	border: 2px solid var(--color-accent);
	--course-resource-bg: rgba(220, 252, 231, 0.96);
	--course-resource-bg-hover: rgba(187, 247, 208, 0.98);
	--course-resource-text: #14532d;
	--course-resource-host: #3f6f50;
}

.resource-link.is-solution {
	--course-resource-bg: var(
		--course-solution-resource-bg,
		rgba(239, 246, 255, 0.94)
	);
	--course-resource-bg-hover: var(
		--course-solution-resource-bg-hover,
		rgba(219, 234, 254, 0.96)
	);
	--course-resource-text: var(--course-solution-resource-text, #1e3a8a);
	--course-resource-host: var(--course-solution-resource-host, #486a9c);
}

.resource-link.is-playable-solution {
	--course-resource-bg: rgba(238, 242, 255, 0.96);
	--course-resource-bg-hover: rgba(224, 231, 255, 0.98);
	--course-resource-text: #3730a3;
	--course-resource-host: #5b5aa7;
	border-color: rgba(79, 70, 229, 0.16);
}

.scratch-solution-dialog {
	width: min(94vw, 58rem);
	max-width: 58rem;
	max-height: calc(100dvh - 2rem);
	margin: auto;
	padding: 0;
	border: 1px solid rgba(148, 163, 184, 0.3);
	border-radius: 20px;
	background: var(--course-panel, #ffffff);
	color: var(--course-text, #0f172a);
	box-shadow: 0 30px 80px -30px rgba(15, 23, 42, 0.55);
	overflow: auto;
}

.scratch-solution-dialog::backdrop {
	background: rgba(15, 23, 42, 0.68);
}

.scratch-solution-panel {
	display: flex;
	flex-direction: column;
	gap: 1rem;
	padding: clamp(1rem, 2.5vw, 1.5rem);
}

.scratch-solution-header {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	gap: 1rem;
}

.scratch-solution-header h2,
.scratch-solution-description,
.scratch-solution-eyebrow,
.scratch-solution-help {
	margin: 0;
}

.scratch-solution-eyebrow {
	color: #4f46e5;
	font-size: 0.75rem;
	font-weight: 800;
	letter-spacing: 0.12em;
	text-transform: uppercase;
}

.scratch-solution-header h2 {
	margin-top: 0.3rem;
	font-size: clamp(1.2rem, 3vw, 1.7rem);
	line-height: 1.25;
}

.scratch-solution-close {
	min-width: 4.75rem;
	padding: 0.65rem 0.9rem;
	border: 1px solid rgba(71, 85, 105, 0.28);
	border-radius: 999px;
	background: #ffffff;
	color: #0f172a;
	cursor: pointer;
	font: inherit;
	font-weight: 800;
	text-align: center;
}

.scratch-solution-description,
.scratch-solution-exit-help,
.scratch-solution-help {
	color: var(--course-text-soft, #475569);
	font-size: 0.9rem;
	line-height: 1.55;
}

.scratch-solution-exit-help {
	text-align: center;
}

.scratch-solution-close--footer {
	align-self: center;
}

.scratch-solution-frame {
	width: 100%;
	aspect-ratio: 485 / 402;
	overflow: hidden;
	border-radius: 14px;
	background: #e2e8f0;
}

.scratch-solution-frame iframe {
	display: block;
	width: 100%;
	height: 100%;
	border: 0;
}

@media (max-width: 40rem) {
	.scratch-solution-dialog {
		width: calc(100vw - 1rem);
		max-height: calc(100dvh - 1rem);
		border-radius: 16px;
	}

	.scratch-solution-header {
		align-items: stretch;
		flex-direction: column;
	}

	.scratch-solution-close {
		align-self: flex-end;
	}
}

.resource-link.is-dataset {
	--course-resource-bg: var(
		--course-dataset-resource-bg,
		rgba(255, 247, 237, 0.94)
	);
	--course-resource-bg-hover: var(
		--course-dataset-resource-bg-hover,
		rgba(254, 235, 200, 0.96)
	);
	--course-resource-text: var(--course-dataset-resource-text, #7c2d12);
	--course-resource-host: var(--course-dataset-resource-host, #925f35);
}

.resource-link.is-asset {
	--course-resource-bg: var(
		--course-asset-resource-bg,
		rgba(240, 253, 250, 0.94)
	);
	--course-resource-bg-hover: var(
		--course-asset-resource-bg-hover,
		rgba(204, 251, 241, 0.96)
	);
	--course-resource-text: var(--course-asset-resource-text, #115e59);
	--course-resource-host: var(--course-asset-resource-host, #47736d);
}

.resource-link.is-reference {
	--course-resource-bg: var(
		--course-reference-resource-bg,
		rgba(248, 250, 252, 0.94)
	);
	--course-resource-bg-hover: var(
		--course-reference-resource-bg-hover,
		rgba(241, 245, 249, 0.96)
	);
	--course-resource-text: var(--course-reference-resource-text, #334155);
	--course-resource-host: var(--course-reference-resource-host, #64748b);
}

.item-media {
	width: 100%;
	max-width: 100%;
}

.item-media-video,
.item-media-image {
	display: block;
	width: 100%;
	max-width: 100%;
	height: auto;
	border-radius: 14px;
	background: #e2e8f0;
}

.item-media-placeholder {
	display: grid;
	gap: 0.75rem;
	min-height: 14rem;
	align-content: center;
	padding: 1.25rem;
	border: 1px dashed var(--course-border-strong, rgba(71, 85, 105, 0.42));
	border-radius: 14px;
	background: linear-gradient(
		135deg,
		var(--course-card-bg-soft, rgba(248, 250, 252, 0.88)),
		var(--course-card-bg, rgba(255, 255, 255, 0.94))
	);
	color: var(--course-text, #0f172a);
}

.item-media-placeholder p {
	margin: 0;
	max-width: 68ch;
}

.item-media-placeholder-label {
	font-family: var(--font-sans);
	font-size: 0.78rem;
	font-weight: 900;
	letter-spacing: 0.12em;
	text-transform: uppercase;
	color: var(--course-accent, #2563eb);
}

.item-media-placeholder a {
	overflow-wrap: anywhere;
	color: var(--course-link, #1d4ed8);
	font-weight: 800;
}

.course-empty {
	padding: 2rem;
	border-radius: 20px;
	background: linear-gradient(180deg, #f8fafc, #ffffff);
	border: 1px solid var(--course-border);
	text-align: center;
	box-shadow: var(--course-shadow);
}

.course-empty p {
	margin: 0;
}

.course-empty .hint {
	margin-top: 0.55rem;
	color: var(--course-text-soft);
}

@media (max-width: 1080px) {
	.course-workspace {
		grid-template-columns: 1fr;
	}

	.course-outline {
		position: static;
		min-height: 0;
		max-height: min(48vh, 30rem);
		border-right: none;
		border-bottom: 1px solid rgba(148, 163, 184, 0.16);
	}

	.outline-list {
		max-height: none;
	}
}

@media (max-width: 1500px) {
	.course-hero,
	.course-toolbar,
	.staff-context-bar {
		display: grid;
		grid-template-columns: 1fr;
	}

	.course-toolbar,
	.staff-context-bar {
		gap: 0.9rem;
	}
}

@media (max-width: 640px) {
	.course-shell {
		overflow: visible;
	}

	.search-shell,
	.lesson-header,
	.section-header,
	.staff-context-status {
		flex-direction: column;
		align-items: stretch;
	}

	.resource-link {
		width: 100%;
		justify-content: space-between;
	}

	.item-complete-badge {
		margin-left: 0;
	}

	.progress-toggle.is-item {
		margin-left: 0;
	}

	.outline-button {
		grid-template-columns: auto minmax(0, 1fr);
	}

	.course-outline,
	.course-reader,
	.reader-empty {
		padding-left: 1rem;
		padding-right: 1rem;
	}
}

/* Keep the lesson above the fold. Secondary navigation opens on demand. */
.course-shell {
	gap: 0.75rem;
	overflow: visible;
}
.course-hero {
	display: flex;
	flex-wrap: wrap;
	gap: 0.5rem 1rem;
	padding: 0;
}
.course-hero-copy {
	flex: 1 1 auto;
	flex-direction: row;
	align-items: center;
	gap: 0.75rem;
}
.course-hero h2 {
	font-size: 1.35rem;
}
.course-ide-action {
	margin: 0;
}
.course-navigation-controls {
	display: flex;
	align-items: flex-start;
	gap: 0.5rem;
}
.course-toolbar-disclosure {
	flex: 1;
	min-width: 0;
}
.course-toolbar-disclosure > summary {
	min-height: 2.75rem;
	align-content: center;
	cursor: pointer;
	color: var(--course-text-soft);
	font-size: 0.85rem;
}
.course-toolbar-disclosure[open] .course-toolbar {
	margin-top: 0.5rem;
}
.course-toolbar {
	display: grid;
	grid-template-columns: minmax(12rem, 1fr) minmax(12rem, 1fr);
	gap: 0.75rem;
	padding: 0;
	border: 0;
	border-radius: 0;
	background: transparent;
}
.course-toolbar.has-learner {
	grid-template-columns: minmax(12rem, 0.8fr) minmax(14rem, 1.2fr) minmax(
			12rem,
			1fr
		);
}
.control-block {
	gap: 0.25rem;
}
.control-label {
	font-size: 0.8rem;
	text-transform: none;
	letter-spacing: 0;
}
.staff-context-status {
	justify-content: flex-start;
	flex-direction: row;
}
.progress-save-status {
	padding: 0.25rem 0.5rem;
	font-size: 0.85rem;
	font-weight: 500;
}
.course-workspace {
	grid-template-columns: minmax(12rem, 15rem) minmax(0, 1fr);
	border-radius: 10px;
	box-shadow: none;
}
.course-outline {
	position: static;
	padding: 0.75rem;
	gap: 0.65rem;
	background: transparent;
	max-height: none;
}
.outline-header {
	padding: 0;
}
.outline-header h3 {
	font-family: inherit;
	font-size: 0.95rem;
}
.outline-button {
	padding: 0.5rem;
	gap: 0.5rem;
	border-radius: 6px;
}
.outline-copy strong {
	font-size: 0.85rem;
}
.outline-copy small {
	font-size: 0.75rem;
}
.outline-position {
	width: 1.5rem;
	height: 1.5rem;
	font-size: 0.75rem;
}
.course-reader {
	padding: 1rem 1.25rem;
	gap: 1rem;
}
.reader-header {
	display: flex;
	flex-wrap: wrap;
	align-items: flex-start;
	flex-direction: row;
	gap: 0.5rem 1rem;
	padding: 0 0 0.75rem;
}
.reader-copy {
	flex: 1 1 18rem;
	gap: 0.35rem;
}
.reader-header h3 {
	font-size: clamp(1.25rem, 2vw, 1.6rem);
}
.progress-toggle.is-module {
	margin-top: 0.35rem;
	font-size: 0.85rem;
}
.section-header {
	gap: 0.5rem;
}
.section-header > div {
	display: flex;
	flex-wrap: wrap;
	align-items: baseline;
	gap: 0.5rem;
}
.section-header .section-eyebrow {
	margin: 0;
}
.section-header h4 {
	font-size: 1.2rem;
}
.lesson-card {
	padding: clamp(1rem, 2.2vw, 1.5rem);
	border-radius: 10px;
	box-shadow: none;
}
.course-reader {
	scroll-margin-top: 4.5rem;
}
.lesson-view-toggle {
	display: flex;
	flex-wrap: wrap;
	gap: 0.4rem;
}
.lesson-view-toggle button {
	padding: 0.55rem 0.85rem;
	border: 1px solid var(--color-border);
	border-radius: 6px;
	background: transparent;
	color: var(--color-ink-soft);
	font: 500 0.95rem var(--font-sans);
	cursor: pointer;
}
.lesson-view-toggle button[aria-pressed="true"] {
	background: var(--color-accent-soft);
	border-color: var(--color-accent);
	color: var(--color-ink);
}
@media (max-width: 35rem) {
	.lesson-view-toggle {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		gap: 0.3rem;
		align-items: stretch;
	}
	.lesson-view-toggle button {
		padding: 0.4rem;
		line-height: 1.25;
		min-height: 2.65rem;
		overflow-wrap: anywhere;
	}
}
.lesson-view-toggle button:focus-visible {
	outline: 2px solid var(--color-accent);
	outline-offset: 3px;
}
.learning-overview {
	display: grid;
	gap: 1rem;
}
.learning-card {
	padding: 1.25rem;
	border: 1px solid var(--color-border);
	border-radius: 10px;
	background: var(--color-surface);
	min-width: 0;
}
.learning-card h5 {
	margin: 0 0 1rem;
	font-size: 1.2rem;
	color: var(--color-ink);
}
.learning-card h6,
.key-blocks h4 {
	margin: 0 0 0.6rem;
	font: 600 0.95rem var(--font-sans);
	color: var(--color-ink-soft);
}
.learning-card section + section {
	margin-top: 1rem;
}
.lesson-view-empty {
	margin: 0;
	color: var(--color-ink-soft);
}
.lesson-header {
	gap: 0.65rem;
}
.staff-progress-name {
	display: inline-block;
	margin-right: 0.75rem;
	font-weight: 700;
	color: var(--color-ink);
}
.outline-toggle {
	display: none;
}
@media (max-width: 800px) {
	.course-workspace {
		grid-template-columns: 1fr;
	}
	.course-toolbar.has-learner {
		grid-template-columns: 1fr 1fr;
	}
	.course-toolbar.has-learner .search-block {
		grid-column: 1 / -1;
	}
	.outline-toggle {
		display: inline-flex;
		align-self: flex-start;
	}
	.course-outline {
		display: none;
		border-right: 0;
	}
	.course-outline.is-open {
		display: flex;
		max-height: min(45vh, 24rem);
		overflow: auto;
	}
	.course-reader {
		padding: 0.85rem;
	}
	.course-hero-copy {
		flex-wrap: wrap;
	}
}
@media (max-width: 480px) {
	.course-toolbar,
	.course-toolbar.has-learner {
		grid-template-columns: 1fr;
	}
	.course-toolbar.has-learner .search-block {
		grid-column: auto;
	}
	.lesson-header {
		flex-direction: row;
		align-items: center;
	}
	.section-header {
		flex-direction: row;
		align-items: center;
	}
	.search-shell {
		flex-direction: row;
	}
}

.course-toolbar,
.course-toolbar.has-learner {
	display: grid;
	grid-template-columns: minmax(12rem, 22rem) minmax(12rem, 1fr);
	gap: 0.4rem 1.25rem;
	align-items: end;
	padding: 0;
	border: 0;
	background: transparent;
}
.course-toolbar .learner-block {
	grid-column: 1;
}
.course-toolbar .control-block:not(.learner-block):not(.search-block) {
	grid-column: 1;
}
.course-toolbar .search-block {
	grid-column: 2;
	grid-row: 1 / 3;
	align-self: center;
	justify-self: end;
	width: min(100%, 26rem);
}
@media (max-width: 640px) {
	.course-toolbar,
	.course-toolbar.has-learner {
		grid-template-columns: minmax(0, 1fr);
	}
	.course-toolbar .search-block {
		grid-column: 1;
		grid-row: auto;
	}
}
.progress-toggle.is-module {
	flex-wrap: wrap;
}
@media (max-width: 800px) {
	.course-toolbar.has-learner .search-block {
		grid-column: 1;
		grid-row: auto;
		width: 100%;
	}
}
</style>
