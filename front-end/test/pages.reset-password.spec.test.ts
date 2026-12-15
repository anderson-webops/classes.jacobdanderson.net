import { flushPromises, mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createMemoryHistory, createRouter } from "vue-router";
import { api } from "@/api";
import ResetPasswordPage from "@/pages/reset-password.vue";

vi.mock("@/api", () => ({
	api: {
		post: vi.fn()
	}
}));

describe("reset password page", () => {
	beforeEach(() => {
		setActivePinia(createPinia());
		vi.clearAllMocks();
	});

	async function openReset(query = "") {
		const router = createRouter({
			history: createMemoryHistory(),
			routes: [
				{ path: "/", component: { template: "<div>Home</div>" } },
				{ path: "/reset-password", component: ResetPasswordPage }
			]
		});
		await router.push(`/reset-password${query}`);
		await router.isReady();
		const wrapper = mount(ResetPasswordPage, {
			global: { plugins: [router] }
		});
		await flushPromises();
		expect(router.currentRoute.value.query).toEqual({});
		return wrapper;
	}

	it.each(["", "?token=invalid"])(
		"offers a new request for unusable links: %s",
		async query => {
			const wrapper = await openReset(query);
			expect(wrapper.find("form").exists()).toBe(false);
			expect(wrapper.get('[role="alert"]').text()).toContain(
				"Forgot Password"
			);
			expect(api.post).not.toHaveBeenCalled();
			wrapper.unmount();
		}
	);

	it("retires an expired or already consumed token", async () => {
		const wrapper = await openReset(`?token=${"d".repeat(64)}`);
		const message = "This password reset link is invalid or expired.";
		vi.mocked(api.post).mockRejectedValueOnce({
			response: { status: 400, data: { message } }
		});
		await wrapper.get("#new-password").setValue("new-password-123");
		await wrapper.get("#repeat-new-password").setValue("new-password-123");
		await wrapper.get("form").trigger("submit");
		await flushPromises();
		expect(wrapper.get('[role="alert"]').text()).toBe(message);
		expect(wrapper.find("form").exists()).toBe(false);
		wrapper.unmount();
	});

	it("removes the emailed token before submitting it once", async () => {
		const rawToken = "c".repeat(64);
		const wrapper = await openReset(`?token=${rawToken}`);
		vi.mocked(api.post).mockResolvedValueOnce({
			data: {
				message:
					"Password updated. You can now log in with your new password."
			}
		} as any);
		await wrapper.get("#new-password").setValue("new-password-123");
		await wrapper.get("#repeat-new-password").setValue("new-password-123");
		await wrapper.get("form").trigger("submit.prevent");

		expect(api.post).toHaveBeenCalledWith(
			"/accounts/password-reset/confirm",
			{ token: rawToken, newPassword: "new-password-123" },
			{ withCredentials: true }
		);
		await vi.waitFor(() => {
			expect(wrapper.text()).toContain(
				"Password updated. You can now log in with your new password."
			);
		});
		expect(wrapper.find("form").exists()).toBe(false);
		wrapper.unmount();
	});
});
