import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import { api } from "@/api";
import VerifyEmailPage from "@/pages/verify-email.vue";

const refreshCurrentUser = vi.hoisted(() => vi.fn());
vi.mock("@/api", () => ({ api: { post: vi.fn() } }));
vi.mock("@/stores/app", () => ({
	useAppStore: () => ({ isLoggedIn: true, refreshCurrentUser })
}));

const token = "b".repeat(64);
async function openVerification(fragment: string) {
	window.history.replaceState(null, "", `/verify-email${fragment}`);
	const wrapper = mount(VerifyEmailPage, {
		global: {
			stubs: {
				RouterLink: { template: "<a><slot /></a>" }
			}
		}
	});
	await flushPromises();
	expect(window.location.hash).toBe("");
	return wrapper;
}
describe("verify email change", () => {
	afterEach(() => {
		window.history.replaceState(null, "", "/");
		vi.clearAllMocks();
	});

	it.each(["", "#invalid"])("offers another link for %s", async fragment => {
		const wrapper = await openVerification(fragment);
		expect(wrapper.get("a").text()).toContain("Request a new link");
		expect(wrapper.find("button").exists()).toBe(false);
		expect(api.post).not.toHaveBeenCalled();
		wrapper.unmount();
	});

	it.each([400, 409])(
		"retires expired or consumed links (%i)",
		async status => {
			const wrapper = await openVerification(`#${token}`);
			const message = "This verification link is no longer valid.";
			vi.mocked(api.post).mockRejectedValueOnce({
				response: { status, data: { message } }
			});
			await wrapper.get("button").trigger("click");
			await flushPromises();
			expect(wrapper.get('[role="alert"]').text()).toContain(message);
			expect(wrapper.get("a").text()).toContain("Request a new link");
			expect(wrapper.find("button").exists()).toBe(false);
			wrapper.unmount();
		}
	);

	it("keeps a captured link for explicit confirmation", async () => {
		const wrapper = await openVerification(`#${token}`);
		expect(api.post).not.toHaveBeenCalled();
		vi.mocked(api.post).mockResolvedValueOnce({
			data: { message: "Verified." }
		});
		await wrapper.get("button").trigger("click");
		await flushPromises();
		expect(api.post).toHaveBeenCalledWith(
			"/accounts/email-change/confirm",
			{ token }
		);
		expect(refreshCurrentUser).toHaveBeenCalledOnce();
		expect(wrapper.get('[role="status"]').text()).toBe("Verified.");
		expect(wrapper.find("button").exists()).toBe(false);
		wrapper.unmount();
	});
});
