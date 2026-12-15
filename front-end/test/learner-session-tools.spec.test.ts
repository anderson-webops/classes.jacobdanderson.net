import { flushPromises, mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/api";
import LearnerSessionTools from "@/components/LearnerSessionTools.vue";

vi.mock("@/api", () => ({ api: { get: vi.fn(), post: vi.fn() } }));
const schedule = {
	data: {
		scheduledSessions: [
			{
				_id: "class1",
				title: "Sample class",
				startAt: "2026-03-01T15:00:00Z",
				endAt: "2026-03-01T16:00:00Z",
				timezone: "UTC",
				status: "scheduled"
			}
		]
	}
};
const notes = {
	data: {
		sessionNotes: [
			{
				_id: "note1",
				studentId: "one",
				subject: "Saved example",
				scheduledSessionId: "class1",
				sessionDate: "2026-03-01",
				markdown: "Example"
			}
		]
	}
};
function open() {
	return mount(LearnerSessionTools, {
		props: {
			userId: "one",
			userName: "Sample",
			userEmail: "sample@example.test",
			embedded: true
		},
		global: {
			stubs: { SessionNoteGenerate: true, StaffConfirmation: true }
		}
	});
}
describe("independent learner schedule and recent notes", () => {
	beforeEach(() => vi.resetAllMocks());
	it("retains the schedule and draft through a history failure and retry", async () => {
		const get = vi
			.mocked(api.get)
			.mockResolvedValueOnce(schedule)
			.mockRejectedValueOnce(new Error("503"))
			.mockResolvedValueOnce(notes);
		const wrapper = open();
		await flushPromises();
		expect(wrapper.text()).toContain("Sample class");
		expect(wrapper.text()).not.toContain("503");
		expect(wrapper.text()).not.toContain("No schedule items");
		await wrapper
			.findAll("button")
			.find(button => button.text() === "Add note")!
			.trigger("click");
		await wrapper.get("textarea").setValue("Unsaved");
		await wrapper
			.findAll("button")
			.find(button => button.text() === "Retry notes")!
			.trigger("click");
		await flushPromises();
		expect(get.mock.calls.map(([url]) => url)).toEqual([
			"/users/one/schedule",
			"/users/one/session-notes/recent",
			"/users/one/session-notes/recent"
		]);
		expect(wrapper.text()).toContain("Saved example");
		expect(wrapper.get("textarea").element.value).toBe("Unsaved");
		expect(wrapper.get("select[id^=note-session]").element.value).toBe(
			"class1"
		);
	});
	it("keeps linked history while the schedule is unknown and retries only the schedule", async () => {
		vi.mocked(api.get)
			.mockRejectedValueOnce(new Error("Offline"))
			.mockResolvedValueOnce(notes)
			.mockResolvedValueOnce({ data: { scheduledSessions: [] } });
		const wrapper = open();
		await flushPromises();
		expect(wrapper.text()).toContain("Saved example");
		expect(wrapper.text()).not.toContain("No schedule items");
		expect(wrapper.text()).not.toContain("Add class");
		await wrapper
			.findAll("button")
			.find(button => button.text() === "Retry schedule")!
			.trigger("click");
		await flushPromises();
		expect(wrapper.text()).toContain("No schedule items");
		expect(api.get).toHaveBeenCalledTimes(3);
	});
	it("does not apply a late retry to another student", async () => {
		const pending = Promise.withResolvers<typeof notes>();
		vi.mocked(api.get)
			.mockRejectedValueOnce(new Error("Offline"))
			.mockRejectedValueOnce(new Error("Offline"))
			.mockReturnValueOnce(pending.promise as ReturnType<typeof api.get>)
			.mockResolvedValueOnce({ data: { scheduledSessions: [] } })
			.mockResolvedValueOnce({ data: { sessionNotes: [] } });
		const wrapper = open();
		await flushPromises();
		expect(wrapper.findAll('[role="alert"]')).toHaveLength(2);
		await wrapper
			.findAll("button")
			.find(button => button.text() === "Retry notes")!
			.trigger("click");
		await wrapper.setProps({ userId: "two" });
		await flushPromises();
		pending.resolve(notes);
		await flushPromises();
		expect(wrapper.text()).not.toContain("Saved example");
		expect(wrapper.text()).toContain("No schedule items");
	});
});
