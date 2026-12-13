import { mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it, vi } from "vitest";
import MdMail from "@/pages/admin/mdmail.vue";

vi.mock("@/api", () => ({
	api: {
		get: vi.fn().mockResolvedValue({ data: { students: [] } }),
		post: vi.fn()
	}
}));
vi.mock("@/modules/adminRecipients", () => ({
	fetchAdminRecipients: vi.fn().mockResolvedValue([])
}));

beforeEach(() => setActivePinia(createPinia()));

describe("admin mail subject line", () => {
	it("allows manual editing of the subject", async () => {
		const wrapper = mount(MdMail);
		const subjectInput = wrapper.find("#subject-input");

		await subjectInput.setValue("Custom Subject line");
		expect((subjectInput.element as HTMLInputElement).value).toBe(
			"Custom Subject line"
		);
	});

	it("auto-fills the subject when a date is selected", async () => {
		const wrapper = mount(MdMail);
		const dateInput = wrapper.find("#subject-date-input");
		const subjectInput = wrapper.find("#subject-input");

		// 2024-03-30
		await dateInput.setValue("2024-03-30");
		await dateInput.trigger("change");

		expect((subjectInput.element as HTMLInputElement).value).toBe(
			"Session Notes (03/30)"
		);
		await dateInput.setValue("2024-03-31");
		expect((subjectInput.element as HTMLInputElement).value).toBe(
			"Session Notes (03/31)"
		);
	});

	it("keeps a custom subject when the author corrects the class date", async () => {
		const wrapper = mount(MdMail);
		const dateInput = wrapper.find("#subject-date-input");
		const subjectInput = wrapper.find("#subject-input");

		// 1. Pick a date
		await dateInput.setValue("2024-03-30");
		await dateInput.trigger("change");
		expect((subjectInput.element as HTMLInputElement).value).toBe(
			"Session Notes (03/30)"
		);

		// 2. Manually edit
		await subjectInput.setValue("Session Notes (03/30) - Special Class");
		expect((subjectInput.element as HTMLInputElement).value).toBe(
			"Session Notes (03/30) - Special Class"
		);

		await dateInput.setValue("2024-03-31");
		await dateInput.trigger("change");
		expect((subjectInput.element as HTMLInputElement).value).toBe(
			"Session Notes (03/30) - Special Class"
		);
	});
});
