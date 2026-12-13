import { flushPromises, mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createMemoryHistory, createRouter, RouterView } from "vue-router";
import { api } from "@/api";
import { fetchAdminRecipients } from "@/modules/adminRecipients";
import { retainNoteSendIntent } from "@/modules/sessionNoteSendIntent";
import MdMail from "@/pages/admin/mdmail.vue";

vi.mock("@/api", () => ({ api: { get: vi.fn(), post: vi.fn() } }));
vi.mock("@/modules/adminRecipients", () => ({
	fetchAdminRecipients: vi
		.fn()
		.mockResolvedValue([
			{ name: "Synthetic Student", emails: ["student@example.invalid"] }
		])
}));
vi.mock("@/modules/sessionNoteSendIntent", () => ({
	retainNoteSendIntent: vi.fn()
}));

const studentId = "a".repeat(24);
const noteId = "c".repeat(24);
const savedNote = { _id: noteId, studentId };
const accepted = {
	ok: true,
	operationId: "synthetic-operation",
	evidenceStatus: "smtp_accepted",
	archivalStatus: "archived"
};
let wrapper: ReturnType<typeof mount>;

beforeEach(() => {
	setActivePinia(createPinia());
	vi.clearAllMocks();
	vi.mocked(api.get).mockReset();
	vi.mocked(api.post).mockReset();
	vi.mocked(retainNoteSendIntent).mockReset();
	vi.mocked(fetchAdminRecipients).mockResolvedValue([
		{ name: "Synthetic Student", emails: ["student@example.invalid"] }
	]);
	vi.mocked(api.get).mockImplementation(async (path: string) => {
		if (path === "/admin-mail/session-notes/sending-status") {
			return { data: { sendingPaused: false } };
		}
		if (path === "/admin-mail/session-notes/identities") {
			return {
				data: {
					students: [
						{
							studentId,
							name: "Synthetic Student",
							recipientName: "Synthetic Student"
						}
					]
				}
			};
		}
		if (path === `/users/${studentId}/session-notes/recent`) {
			return { data: { sessionNotes: [] } };
		}
		if (path === "/session-notes/drafting/settings") {
			return {
				data: {
					siteAvailable: false,
					allowed: false,
					ready: false,
					tutorsEnabled: false
				}
			};
		}
		throw new Error(`Unexpected GET path: ${path}`);
	});
	vi.mocked(api.post).mockImplementation(async (path: string, body) => ({
		data: path.endsWith("/session-notes")
			? { sessionNote: { ...savedNote, studentId: body.studentId } }
			: accepted
	}));
	vi.mocked(retainNoteSendIntent).mockImplementation(
		async (signature, saveDraft) => ({
			signature,
			key: "synthetic-send-idempotency-key",
			noteId: await saveDraft()
		})
	);
});
afterEach(() => wrapper?.unmount());

async function compose(selectStudent = true) {
	wrapper = mount(MdMail, { attachTo: document.body });
	await flushPromises();
	if (selectStudent) {
		await wrapper.get("#recipient-select").setValue(studentId);
		await flushPromises();
	}
	await wrapper.get("#subject-date-input").setValue("2026-09-30");
	await wrapper.get("#markdown-input").setValue("Synthetic note body");
}

function expectClearedComposer() {
	for (const field of [
		"#subject-date-input",
		"#subject-input",
		"#markdown-input"
	]) {
		expect(wrapper.get<HTMLInputElement>(field).element.value).toBe("");
	}
	expect(wrapper.find('[data-testid="live-preview"]').exists()).toBe(false);
	expect(
		wrapper.get<HTMLSelectElement>("#recipient-select").element.value
	).toBe(studentId);
}

describe("save without email", () => {
	it("leaves only after the selected student's profile confirms the save", async () => {
		const router = createRouter({
			history: createMemoryHistory(),
			routes: [
				{ path: "/admin/mdmail", component: MdMail },
				{
					path: "/admin/people",
					component: { template: "<p>People</p>" }
				}
			]
		});
		await router.push("/admin/mdmail");
		wrapper = mount(RouterView, {
			attachTo: document.body,
			global: { plugins: [router], stubs: { teleport: true } }
		});
		await flushPromises();
		await wrapper.get("#recipient-select").setValue(studentId);
		await wrapper.get("#subject-date-input").setValue("2026-09-30");
		await wrapper.get("#markdown-input").setValue("Synthetic class");
		const saveAndLeave = async () => {
			const navigation = router.push("/admin/people");
			await flushPromises();
			const button = wrapper
				.findAll("button")
				.find(item => item.text() === "Save without email and leave");
			expect(button).toBeDefined();
			await button!.trigger("click");
			await navigation;
		};
		vi.mocked(api.post).mockResolvedValueOnce({ data: {} });
		await saveAndLeave();
		expect(router.currentRoute.value.path).toBe("/admin/mdmail");
		expect(
			wrapper.get<HTMLTextAreaElement>("#markdown-input").element.value
		).toBe("Synthetic class");
		await saveAndLeave();
		expect(router.currentRoute.value.path).toBe("/admin/people");
		expect(vi.mocked(api.post).mock.calls.map(([path]) => path)).toEqual([
			`/users/${studentId}/session-notes`,
			`/users/${studentId}/session-notes`
		]);
	});

	it("saves to the original profile before clearing the recipient", async () => {
		await compose();
		await wrapper.get(".clear-recipient").trigger("click");
		const button = wrapper
			.findAll("button")
			.find(item => item.text() === "Save without email and switch");
		await button!.trigger("click");
		await flushPromises();
		expect(api.post).toHaveBeenCalledExactlyOnceWith(
			`/users/${studentId}/session-notes`,
			expect.objectContaining({
				studentId,
				markdown: "Synthetic note body"
			})
		);
		expect(
			wrapper.get<HTMLSelectElement>("#recipient-select").element.value
		).toBe("");
	});

	it("protects unsaved work through validation and releases the guard after a confirmed save", async () => {
		await compose();
		function permitsExit() {
			return window.dispatchEvent(
				new Event("beforeunload", { cancelable: true })
			);
		}
		expect(permitsExit()).toBe(false);
		await wrapper.get("#subject-date-input").setValue("");
		await wrapper.get(".save-note-btn").trigger("click");
		await flushPromises();
		expect(document.activeElement?.id).toBe("subject-date-input");
		expect(wrapper.get("#send-validation").text()).toMatch(/class date/i);
		expect(api.post).not.toHaveBeenCalled();
		await wrapper.get("#subject-date-input").setValue("2026-09-30");
		await wrapper.get(".save-note-btn").trigger("click");
		await flushPromises();
		expectClearedComposer();
		expect(permitsExit()).toBe(true);
	});
	it("saves to the selected profile even without an email mapping", async () => {
		vi.mocked(fetchAdminRecipients).mockResolvedValue([]);
		await compose();
		await wrapper.get('[data-testid="preview-toggle"]').trigger("click");
		vi.mocked(api.get).mockResolvedValueOnce({
			data: {
				sessionNotes: [
					{
						...savedNote,
						subject: "Session Notes (09/30)",
						sessionDate: "2026-09-30T12:00:00Z",
						createdAt: "2026-11-26T12:00:00Z",
						primaryEmail: "student@example.invalid",
						ccEmails: [],
						markdown: "Synthetic note body"
					}
				]
			}
		});
		await wrapper.get(".save-note-btn").trigger("click");
		await flushPromises();
		expect(api.post).toHaveBeenCalledTimes(1);
		expect(api.post).toHaveBeenCalledWith(
			`/users/${studentId}/session-notes`,
			{
				studentId,
				scheduledSessionId: undefined,
				unlinked: true,
				sessionDate: "2026-09-30",
				subject: "Session Notes (09/30)",
				markdown: "Synthetic note body"
			}
		);
		expect(retainNoteSendIntent).not.toHaveBeenCalled();
		expectClearedComposer();
		expect(wrapper.get(".result").text()).toBe(
			"Session note saved to the profile."
		);
		expect(wrapper.get(".result").attributes("role")).toBe("status");
		expect(wrapper.get(".history-note__body").text()).toBe(
			"Synthetic note body"
		);
	});

	it.each([
		undefined,
		{ sessionNote: { ...savedNote, studentId: "b".repeat(24) } }
	])("preserves the note when saving is unconfirmed (%j)", async response => {
		await compose();
		if (response) {
			vi.mocked(api.post).mockResolvedValueOnce({ data: response });
		} else {
			vi.mocked(api.post).mockRejectedValueOnce(
				new Error("Synthetic timeout")
			);
		}
		await wrapper.get(".save-note-btn").trigger("click");
		await flushPromises();
		expect(
			wrapper.get<HTMLTextAreaElement>("#markdown-input").element.value
		).toBe("Synthetic note body");
		expect(wrapper.get(".result").text()).toBe(
			"Saving could not be confirmed. Your draft is still here."
		);
		expect(api.post).toHaveBeenCalledTimes(1);
	});

	it("keeps the draft intact while waiting for confirmation of a save", async () => {
		await compose();
		let confirmSave!: (response: {
			data: { sessionNote: typeof savedNote };
		}) => void;
		vi.mocked(api.post).mockImplementationOnce(
			() =>
				new Promise(resolve => {
					confirmSave = resolve;
				})
		);
		await wrapper.get(".save-note-btn").trigger("click");
		expect(wrapper.get(".send-btn").attributes("disabled")).toBeDefined();
		expect(
			wrapper.get<HTMLTextAreaElement>("#markdown-input").element.value
		).toBe("Synthetic note body");
		expect(wrapper.find(".result").exists()).toBe(false);
		confirmSave({ data: { sessionNote: savedNote } });
		await flushPromises();
		expectClearedComposer();
		expect(api.post).toHaveBeenCalledTimes(1);
	});
});

describe("direct, safely validated session-note sending", () => {
	it("keeps only recipient, date and notes instead of workflow controls", async () => {
		await compose();
		for (const removed of [
			"Message type",
			"Internal message",
			"Compose Message",
			"Student identity",
			"Actual session",
			"Saved note version",
			"Save this draft before sending",
			"Unlinked note;"
		])
			expect(wrapper.text()).not.toContain(removed);
		expect(wrapper.findAll("select")).toHaveLength(1);
		expect(wrapper.find('[role="tablist"]').exists()).toBe(false);
		for (const selector of [
			"#note-student",
			"#note-session",
			"#note-unlinked",
			"#saved-note"
		])
			expect(wrapper.find(selector).exists()).toBe(false);
	});
	it.each(["Compose", "Preview"])(
		"sends a complete unlinked note from %s with one click",
		async view => {
			await compose();
			if (view === "Preview") {
				await wrapper
					.get('[data-testid="preview-toggle"]')
					.trigger("click");
			}
			expect(wrapper.get(".send-btn").text()).toBe("Send");
			expect(
				wrapper.get(".send-btn").attributes("disabled")
			).toBeUndefined();
			await wrapper.get(".send-btn").trigger("click");
			await flushPromises();
			expect(api.post).toHaveBeenCalledTimes(2);
			expect(api.post).toHaveBeenLastCalledWith(
				"/admin-mail/send",
				expect.objectContaining({
					studentId,
					noteId,
					unlinked: true,
					scheduledSessionId: undefined,
					idempotencyKey: "synthetic-send-idempotency-key",
					subject: "Session Notes (09/30)"
				}),
				{ withCredentials: true }
			);
			expectClearedComposer();
			expect(wrapper.get(".result").text()).toBe("Session note sent.");
		}
	);
	it("shows operator activation for a paused queued note without repeating the send", async () => {
		const originalGet = vi.mocked(api.get).getMockImplementation()!;
		vi.mocked(api.get).mockImplementation(
			async (path: string, ...args: any[]) => {
				if (path === "/admin-mail/session-notes/sending-status")
					return { data: { sendingPaused: true } };
				if (
					path ===
					"/admin-mail/session-notes/operations/synthetic-operation"
				) {
					return {
						data: {
							operationId: "synthetic-operation",
							evidenceStatus: "queued",
							sendingPaused: true,
							ok: false
						}
					};
				}
				return originalGet(path, ...args);
			}
		);
		vi.mocked(api.post).mockImplementation(async path => ({
			data: path.endsWith("/session-notes")
				? { sessionNote: savedNote }
				: {
						operationId: "synthetic-operation",
						evidenceStatus: "queued",
						sendingPaused: true,
						ok: false
					}
		}));
		await compose();
		expect(wrapper.text()).toContain("Sending is paused");
		expect(wrapper.get(".send-btn").text()).toBe("Queue email");
		await wrapper.get(".send-btn").trigger("click");
		await flushPromises();
		expect(wrapper.get(".result").text()).toContain(
			"No SMTP acceptance is recorded"
		);
		expect(wrapper.get(".result").text()).toContain("Do not submit again");
		expect(api.post).toHaveBeenCalledTimes(2);
		await wrapper
			.findAll("button")
			.find(button => button.text() === "Check send status")!
			.trigger("click");
		await flushPromises();
		expect(api.get).toHaveBeenCalledWith(
			"/admin-mail/session-notes/operations/synthetic-operation"
		);
		expect(api.post).toHaveBeenCalledTimes(2);
		expect(retainNoteSendIntent).toHaveBeenCalledTimes(1);
		expect(
			wrapper.get<HTMLTextAreaElement>("#markdown-input").element.value
		).toBe("Synthetic note body");
	});
	it.each([false, true])(
		"only clears the submitted draft when a later status check confirms SMTP acceptance (edited: %s)",
		async edited => {
			const originalGet = vi.mocked(api.get).getMockImplementation()!;
			vi.mocked(api.get).mockImplementation(async (path, ...args) =>
				path ===
				"/admin-mail/session-notes/operations/synthetic-operation"
					? { data: accepted }
					: originalGet(path, ...args)
			);
			vi.mocked(api.post).mockResolvedValueOnce({
				data: { sessionNote: savedNote }
			});
			vi.mocked(api.post).mockResolvedValueOnce({
				data: { ...accepted, ok: false, evidenceStatus: "queued" }
			});
			await compose();
			await wrapper.get(".send-btn").trigger("click");
			await flushPromises();
			expect(
				wrapper.get<HTMLTextAreaElement>("#markdown-input").element
					.value
			).toBe("Synthetic note body");
			if (edited)
				await wrapper.get("#markdown-input").setValue("A new draft");
			await wrapper
				.findAll("button")
				.find(button => button.text() === "Check send status")!
				.trigger("click");
			await flushPromises();
			expect(wrapper.get(".result").text()).toBe("Session note sent.");
			if (edited) {
				expect(
					wrapper.get<HTMLTextAreaElement>("#markdown-input").element
						.value
				).toBe("A new draft");
			} else {
				expectClearedComposer();
			}
			expect(api.post).toHaveBeenCalledTimes(2);
		}
	);
	it("does not imply delivery when the pause check is unavailable", async () => {
		const originalGet = vi.mocked(api.get).getMockImplementation()!;
		vi.mocked(api.get).mockImplementation(
			async (path: string, ...args: any[]) => {
				if (path === "/admin-mail/session-notes/sending-status")
					throw new Error("Synthetic status outage");
				return originalGet(path, ...args);
			}
		);
		await compose();
		expect(wrapper.text()).toContain("Sending status is unavailable");
		expect(wrapper.get(".send-btn").text()).toBe("Submit note");
		expect(api.post).not.toHaveBeenCalled();
	});
	it("keeps SMTP acceptance distinct from later Sent-copy archival review", async () => {
		vi.mocked(api.post).mockImplementation(async path => ({
			data: path.endsWith("/session-notes")
				? { sessionNote: savedNote }
				: {
						operationId: "synthetic-operation",
						evidenceStatus: "smtp_accepted",
						archivalStatus: "review_required",
						ok: true
					}
		}));
		await compose();
		await wrapper.get(".send-btn").trigger("click");
		await flushPromises();
		expect(wrapper.get(".result").text()).toBe(
			"Session note sent. The Sent copy needs review. Reference: synthetic-operation."
		);
		expectClearedComposer();
	});
	it("describes an accepted submission and confirmed Sent copy without claiming inbox delivery", async () => {
		vi.mocked(api.post).mockImplementation(async path => ({
			data: path.endsWith("/session-notes")
				? { sessionNote: savedNote }
				: {
						operationId: "synthetic-operation",
						evidenceStatus: "smtp_accepted",
						archivalStatus: "archived",
						ok: true
					}
		}));
		await compose();
		await wrapper.get(".send-btn").trigger("click");
		await flushPromises();
		expect(wrapper.get(".result").text()).toBe("Session note sent.");
		expect(wrapper.get(".result").text()).not.toContain("delivered");
	});
	it("never guesses a scheduled session from the selected subject date", async () => {
		await compose();
		await wrapper.get(".send-btn").trigger("click");
		await flushPromises();
		expect(api.post).toHaveBeenLastCalledWith(
			"/admin-mail/send",
			expect.objectContaining({
				studentId,
				scheduledSessionId: undefined,
				unlinked: true
			}),
			{ withCredentials: true }
		);
		expect(api.get).not.toHaveBeenCalledWith(
			`/users/${studentId}/schedule`
		);
		expect(
			JSON.parse(vi.mocked(retainNoteSendIntent).mock.calls[0][0])
		).toMatchObject({ studentId, unlinked: true, selectedSavedNoteId: "" });
	});
	it("requires the single recipient choice without guessing a student from the date", async () => {
		await compose(false);
		await wrapper.get(".send-btn").trigger("click");
		expect(wrapper.get("#send-validation").text()).toContain(
			"Select a recipient"
		);
		expect(document.activeElement?.id).toBe("recipient-select");
		expect(api.post).not.toHaveBeenCalled();
	});
	it("retains an existing draft when its student is selected for the first time", async () => {
		await compose(false);
		await wrapper.get("#recipient-select").setValue(studentId);
		await flushPromises();
		expect(
			wrapper.get<HTMLTextAreaElement>("#markdown-input").element.value
		).toBe("Synthetic note body");
		expect(
			wrapper.get<HTMLInputElement>("#subject-input").element.value
		).toBe("Session Notes (09/30)");
		expect(wrapper.find(".student-context-confirmation").exists()).toBe(
			false
		);
	});
	it("keeps Preview optional and never sends from its compact toggle", async () => {
		await compose();
		await wrapper.get('[data-testid="preview-toggle"]').trigger("click");
		expect(wrapper.get('[data-testid="live-preview"]').exists()).toBe(true);
		expect(api.post).not.toHaveBeenCalled();
	});
	it("rejects a whitespace-only body with visible feedback", async () => {
		await compose();
		await wrapper.get("#markdown-input").setValue("  \n ");
		await wrapper.get(".send-btn").trigger("click");
		expect(wrapper.get("#send-validation").text()).toContain(
			"Write the note"
		);
		expect(api.post).not.toHaveBeenCalled();
	});
	it("reuses the saved note and send key after a request failure", async () => {
		await compose();
		vi.mocked(api.post).mockImplementation(async path => {
			if (path === "/admin-mail/send")
				throw new Error("Synthetic network interruption");
			return { data: { sessionNote: savedNote } };
		});
		await wrapper.get(".send-btn").trigger("click");
		await flushPromises();
		await wrapper.get(".send-btn").trigger("click");
		await flushPromises();
		expect(retainNoteSendIntent).toHaveBeenCalledTimes(1);
		expect(
			vi
				.mocked(api.post)
				.mock.calls.filter(([path]) => path.endsWith("/session-notes"))
		).toHaveLength(1);
		const posts = vi.mocked(api.post).mock.calls;
		const attempts = posts.filter(([path]) => path === "/admin-mail/send");
		expect(attempts).toHaveLength(2);
		expect(attempts[0][1]).toEqual(attempts[1][1]);
	});
	it("exposes student-list errors and offers a safe retry", async () => {
		const original = vi.mocked(api.get).getMockImplementation()!;
		let failIdentities = true;
		vi.mocked(api.get).mockImplementation(
			(path: string, ...args: any[]) => {
				if (path.endsWith("/identities") && failIdentities) {
					failIdentities = false;
					return Promise.reject(
						new Error("Synthetic identity load failure")
					);
				}
				return original(path, ...args);
			}
		);
		wrapper = mount(MdMail);
		await flushPromises();
		expect(wrapper.text()).toContain("Unable to load recipients");
		await wrapper
			.findAll("button")
			.find(button => button.text() === "Retry recipients")!
			.trigger("click");
		await flushPromises();
		expect(
			wrapper
				.find(`#recipient-select option[value='${studentId}']`)
				.exists()
		).toBe(true);
	});
	it("fails closed when a student's recipient mapping is unavailable", async () => {
		vi.mocked(fetchAdminRecipients).mockResolvedValue([]);
		await compose();
		await wrapper.get(".send-btn").trigger("click");
		expect(wrapper.get("#send-validation").text()).toContain(
			"No saved recipient address"
		);
		expect(api.post).not.toHaveBeenCalled();
	});
	it("does not dispatch when saving the note fails", async () => {
		await compose();
		vi.mocked(api.post).mockRejectedValue(
			new Error("Synthetic draft-save failure")
		);
		await wrapper.get(".send-btn").trigger("click");
		await flushPromises();
		expect(api.post).toHaveBeenCalledTimes(1);
		expect(vi.mocked(api.post).mock.calls[0][0]).toBe(
			`/users/${studentId}/session-notes`
		);
		expect(wrapper.get(".result").text()).toContain(
			"Sending could not be confirmed"
		);
	});
	it("keeps sibling identity explicit inside the single recipient choice", async () => {
		const siblingId = "d".repeat(24);
		vi.mocked(fetchAdminRecipients).mockResolvedValue([
			{ name: "Synthetic Family", emails: ["family@example.invalid"] }
		]);
		vi.mocked(api.get).mockResolvedValue({
			data: {
				students: [
					{
						studentId,
						name: "First child",
						recipientName: "Synthetic Family"
					},
					{
						studentId: siblingId,
						name: "Second child",
						recipientName: "Synthetic Family"
					}
				],
				sessionNotes: []
			}
		});
		await compose(false);
		await wrapper.get("#recipient-select").setValue(siblingId);
		await wrapper.get(".send-btn").trigger("click");
		await flushPromises();
		expect(api.post).toHaveBeenLastCalledWith(
			"/admin-mail/send",
			expect.objectContaining({
				studentId: siblingId,
				recipientName: "Synthetic Family",
				to: "family@example.invalid",
				unlinked: true
			}),
			{ withCredentials: true }
		);
		expect(
			wrapper
				.findAll("#recipient-select option")
				.map(option => option.text())
		).toEqual(["Select a person", "First child", "Second child"]);
	});
	it("does not dispatch concurrent double clicks twice", async () => {
		await compose();
		let finishSave!: (value: {
			data: { sessionNote: typeof savedNote };
		}) => void;
		vi.mocked(api.post).mockImplementation(async path => {
			if (path.endsWith("/session-notes")) {
				return new Promise(resolve => {
					finishSave = resolve;
				});
			}
			return {
				data: {
					ok: true,
					operationId: "synthetic-operation",
					evidenceStatus: "smtp_accepted"
				}
			};
		});
		await wrapper.get(".send-btn").trigger("click");
		expect(
			wrapper.get(".save-note-btn").attributes("disabled")
		).toBeDefined();
		expect(
			wrapper.get<HTMLTextAreaElement>("#markdown-input").element.value
		).toBe("Synthetic note body");
		await wrapper.get(".save-note-btn").trigger("click");
		await wrapper.get(".send-btn").trigger("click");
		finishSave({ data: { sessionNote: savedNote } });
		await flushPromises();
		expect(api.post).toHaveBeenCalledTimes(2);
		expect(retainNoteSendIntent).toHaveBeenCalledTimes(1);
	});
});
