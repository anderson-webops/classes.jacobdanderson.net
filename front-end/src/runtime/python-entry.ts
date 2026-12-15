import { createApp, h, nextTick } from "vue";
import { sandboxPointerRelease, sandboxRun } from "../modules/pythonSandbox";
import PythonRuntimeSurface from "./PythonRuntimeSurface.vue";

const { channel, parentOrigin } = document.body.dataset;
if (
	window.parent === window ||
	window.origin !== "null" ||
	!channel ||
	!parentOrigin
) {
	throw new Error("An opaque Python frame is required.");
}
const host = window.parent;
const destinationOrigin = parentOrigin;
function send(message: Record<string, unknown>) {
	return host.postMessage({ ...message, channel }, destinationOrigin);
}
let component: InstanceType<typeof PythonRuntimeSurface> | null = null;
let used = false;
const app = createApp({
	render: () =>
		h(PythonRuntimeSurface, {
			ref: instance => {
				component = instance as InstanceType<
					typeof PythonRuntimeSurface
				>;
			},
			onRuntimeMessage: send
		})
});
app.mount("#python-runtime-root");
window.addEventListener("message", async event => {
	if (event.source !== host || event.origin !== parentOrigin) return;
	const message = event.data;
	if (!message || message.channel !== channel) return;
	if (
		used &&
		message.type === "focus-canvas" &&
		Object.keys(message).length === 2
	) {
		component?.focusCanvas();
		return;
	}
	if (
		!used &&
		message.type === "prepare" &&
		Object.keys(message).length === 2
	) {
		void import("../modules/pythonIdeRuntime")
			.then(runtime => {
				if (!used) runtime.preparePlainPythonWorker();
			})
			.catch(() => {});
		return;
	}
	const release = used ? sandboxPointerRelease(message, channel) : null;
	if (release) {
		component?.releaseIsolatedPointer(
			release.button,
			release.clientX,
			release.clientY
		);
		return;
	}
	if (used || message.type !== "run") return;
	const run = sandboxRun(message.run);
	if (!run) return;
	used = true;
	await nextTick();
	try {
		await component?.runIsolated(run);
	} catch {
		send({
			type: "error",
			message: "The isolated runtime could not run this project."
		});
	}
});
send({ type: "ready" });
