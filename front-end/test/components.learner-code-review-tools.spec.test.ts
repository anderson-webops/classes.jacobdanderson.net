import { flushPromises, mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import LearnerCodeReviewTools from "@/components/LearnerCodeReviewTools.vue";

const moduleMocks = vi.hoisted(() => ({
	createReview: vi.fn(),
	fetchProject: vi.fn(),
	fetchProjects: vi.fn(),
	updateReview: vi.fn()
}));

vi.mock("@/modules/pythonIde", () => ({
	createPythonIdeProjectReview: moduleMocks.createReview,
	fetchManagedPythonIdeProject: moduleMocks.fetchProject,
	fetchManagedPythonIdeProjects: moduleMocks.fetchProjects,
	isPythonIdeBinaryAssetFile: (file: { encoding?: string }) =>
		file.encoding === "base64",
	updatePythonIdeProjectReview: moduleMocks.updateReview
}));

const project = {
	_id: "project-1",
	title: "Loops practice",
	mode: "python",
	files: [
		{
			name: "main.py",
			content: "print('student')\n",
			encoding: "text"
		}
	],
	activeFileName: "main.py",
	courseID: "python-level-2",
	courseProjectTitle: "Loops practice",
	createdAt: "2026-06-20T12:00:00.000Z",
	updatedAt: "2026-06-20T12:00:00.000Z"
};

const review = {
	revision: 5,
	_id: "review-1",
	sourceProject: "project-1",
	title: "Loops practice",
	mode: "python",
	files: [
		{
			name: "main.py",
			content: "# Try a loop here.\nprint('review')\n",
			encoding: "text"
		}
	],
	activeFileName: "main.py",
	courseID: "python-level-2",
	courseProjectTitle: "Loops practice",
	reviewerRole: "admin",
	reviewerName: "Admin",
	lastEditedByRole: "admin",
	lastEditedByName: "Admin",
	visibleToStudent: false,
	note: "",
	sourceUpdatedAt: "2026-06-20T12:00:00.000Z",
	createdAt: "2026-06-20T12:05:00.000Z",
	updatedAt: "2026-06-20T12:05:00.000Z"
};

const staleProject = {
	...project,
	files: [
		{
			name: "main.py",
			content: "print('student latest')\n",
			encoding: "text"
		}
	],
	updatedAt: "2026-06-20T12:30:00.000Z"
};

const refreshedReview = {
	...review,
	files: staleProject.files,
	sourceUpdatedAt: staleProject.updatedAt,
	updatedAt: "2026-06-20T12:31:00.000Z"
};

function metadataRecord(record: {
	project: typeof project;
	review: typeof review | null;
}) {
	const { files: _projectFiles, ...projectMetadata } = record.project;
	const reviewMetadata = record.review
		? (({ files: _reviewFiles, ...metadata }) => metadata)(record.review)
		: null;
	return { project: projectMetadata, review: reviewMetadata };
}

function mountTools() {
	return mount(LearnerCodeReviewTools, {
		props: {
			userEmail: "student@example.com",
			userId: "student-1",
			userName: "Student One"
		}
	});
}

async function openTools(wrapper: ReturnType<typeof mountTools>) {
	await wrapper
		.get(".code-review-tools > .workspace-disclosure__trigger")
		.trigger("click");
	await flushPromises();
}

describe("learnerCodeReviewTools", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		moduleMocks.fetchProjects.mockResolvedValue([
			metadataRecord({ project, review: null })
		]);
		moduleMocks.fetchProject.mockResolvedValue({ project, review: null });
		moduleMocks.createReview.mockResolvedValue({ project, review });
		moduleMocks.updateReview.mockResolvedValue({ project, review });
	});

	it("loads learner projects on demand and creates a separate staff copy", async () => {
		const wrapper = mountTools();
		await openTools(wrapper);

		expect(moduleMocks.fetchProjects).toHaveBeenCalledWith("student-1");
		expect(wrapper.text()).toContain("Student current");
		expect(wrapper.text()).toContain("print('student')");
		expect(wrapper.text()).toContain("Create staff copy");

		await wrapper.find("button.btn-primary").trigger("click");
		await flushPromises();

		expect(moduleMocks.createReview).toHaveBeenCalledWith(
			"student-1",
			"project-1"
		);
		expect(
			(
				wrapper.find("textarea[aria-label='Edit staff review copy']")
					.element as HTMLTextAreaElement
			).value
		).toContain("Try a loop here");
	});

	it("uses Code IDE copy when learner projects fail to load", async () => {
		moduleMocks.fetchProjects.mockRejectedValue({});
		const wrapper = mountTools();
		await openTools(wrapper);

		expect(wrapper.text()).toContain(
			"Unable to load saved Code IDE projects."
		);
		expect(wrapper.text()).not.toContain(
			"Unable to load saved Python projects."
		);
	});

	it("saves edits, notes, and learner visibility only to the review copy", async () => {
		moduleMocks.fetchProjects.mockResolvedValue([
			metadataRecord({ project, review })
		]);
		moduleMocks.fetchProject.mockResolvedValue({ project, review });
		const wrapper = mountTools();
		await openTools(wrapper);

		await wrapper
			.find("textarea[aria-label='Edit staff review copy']")
			.setValue("# Reviewed version\nprint('reviewed')\n");
		await wrapper
			.find(".review-options textarea")
			.setValue("Review before next class.");
		await wrapper.find(".visibility-toggle input").setValue(true);
		await wrapper.get('[aria-label="Save review copy"]').trigger("click");
		await flushPromises();

		expect(moduleMocks.updateReview).toHaveBeenCalledWith(
			"student-1",
			"project-1",
			"review-1",
			expect.objectContaining({
				activeFileName: "main.py",
				expectedRevision: 5,
				note: "Review before next class.",
				visibleToStudent: true,
				files: [
					expect.objectContaining({
						name: "main.py",
						content: "# Reviewed version\nprint('reviewed')\n"
					})
				]
			})
		);
	});

	it("retains edits per file and protects feedback and visibility across project changes", async () => {
		const extra = { name: "level.py", content: "pass", encoding: "text" };
		const copy = { ...review, files: [...review.files, extra] };
		moduleMocks.fetchProjects.mockResolvedValue([
			metadataRecord({ project, review: copy }),
			metadataRecord({
				project: { ...project, _id: "project-2" },
				review: null
			})
		]);
		moduleMocks.fetchProject.mockResolvedValue({ project, review: copy });
		const wrapper = mountTools();
		await openTools(wrapper);
		const file = wrapper.get(".file-select select");
		const code = () =>
			wrapper.get<HTMLTextAreaElement>(
				'textarea[aria-label="Edit staff review copy"]'
			);
		await code().setValue("first");
		await wrapper.get(".review-options textarea").setValue("Feedback");
		await wrapper.get(".visibility-toggle input").setValue(true);
		await file.setValue("level.py");
		await code().setValue("second");
		await file.setValue("main.py");
		expect(code().element.value).toBe("first");
		expect(
			wrapper.get<HTMLInputElement>(".visibility-toggle input").element
				.checked
		).toBe(true);
		await wrapper.get(".review-controls select").setValue("project-2");
		await flushPromises();
		expect(moduleMocks.fetchProject).toHaveBeenCalledTimes(1);
		const keep = Array.from(document.querySelectorAll("button")).find(
			button => button.textContent?.trim() === "Keep editing"
		);
		expect(keep).toBeTruthy();
		keep!.click();
		await flushPromises();
		await wrapper.get('[aria-label="Save review copy"]').trigger("click");
		await flushPromises();
		expect(moduleMocks.updateReview).toHaveBeenCalledWith(
			"student-1",
			"project-1",
			"review-1",
			expect.objectContaining({
				note: "Feedback",
				visibleToStudent: true,
				files: [
					expect.objectContaining({
						name: "main.py",
						content: "first"
					}),
					expect.objectContaining({
						name: "level.py",
						content: "second"
					})
				]
			})
		);
		wrapper.unmount();
	});
	it("warns when the student project changed and refreshes the whole review copy", async () => {
		moduleMocks.fetchProjects.mockResolvedValue([
			metadataRecord({ project: staleProject, review })
		]);
		moduleMocks.fetchProject.mockResolvedValue({
			project: staleProject,
			review
		});
		moduleMocks.updateReview.mockResolvedValue({
			project: staleProject,
			review: refreshedReview
		});
		const wrapper = mountTools();
		await openTools(wrapper);

		expect(wrapper.text()).toContain(
			"Student code changed after this review copy was created"
		);

		await wrapper
			.findAll("button")
			.find(button => button.text().includes("Restore from student"))!
			.trigger("click");
		const refreshButton = wrapper
			.findAll("button")
			.find(button => button.text() === "Restore entire copy");
		expect(refreshButton).toBeTruthy();

		await refreshButton!.trigger("click");
		document.querySelector<HTMLButtonElement>(".keep-editing")!.click();
		await flushPromises();
		expect(moduleMocks.updateReview).not.toHaveBeenCalled();
		await refreshButton!.trigger("click");
		document.querySelector<HTMLButtonElement>(".confirm-replace")!.click();
		await flushPromises();

		expect(moduleMocks.updateReview).toHaveBeenCalledWith(
			"student-1",
			"project-1",
			"review-1",
			expect.objectContaining({
				note: "",
				expectedRevision: 5,
				refreshFromSource: true,
				visibleToStudent: false
			})
		);
		expect(
			(
				wrapper.find("textarea[aria-label='Edit staff review copy']")
					.element as HTMLTextAreaElement
			).value
		).toContain("student latest");
	});
});
