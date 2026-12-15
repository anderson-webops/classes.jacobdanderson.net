import { createHead } from "@unhead/vue/server";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import PaymentPage from "@/pages/payment.vue";

describe("paymentPage", () => {
	it("keeps pricing and payment methods without duplicate FAQs or scheduling", () => {
		const wrapper = mount(PaymentPage, {
			global: {
				plugins: [createHead()],
				stubs: {
					RouterLink: {
						props: ["to"],
						template: '<a :href="to"><slot /></a>'
					}
				}
			}
		});
		expect(wrapper.get("h1").text()).toBe("Payment");
		const rates = wrapper.findAll('[aria-label="Lesson rates"] li');
		expect(rates).toHaveLength(2);
		expect(rates[0].get("strong").text()).toBe("30-minute booking · $20");
		expect(rates[0].get("span").text()).toBe("25 minutes of instruction");
		expect(rates[1].get("strong").text()).toBe("60-minute booking · $40");
		expect(rates[1].get("span").text()).toBe("50 minutes of instruction");
		expect(wrapper.text()).toContain(
			"Pay after class, only for lessons taught."
		);
		expect(wrapper.text()).toContain("Need another option?");
		expect(wrapper.get('a[href="/zelle"]').text()).toBe("Pay with Zelle");
		expect(wrapper.get('a[target="_blank"]').attributes("href")).toContain(
			"venmo.com/"
		);
		expect(wrapper.text()).not.toMatch(
			/Private one-on-one sessions are|Tuition|Common Questions|One learner at a time|Use Venmo|Book one-time/
		);
		expect(wrapper.find("details").exists()).toBe(false);
		expect(wrapper.find('a[href="/signup"]').exists()).toBe(false);
		wrapper.unmount();
	});
});
