import type { RuntimeArtifact } from "@/modules/pythonIdeRuntime";
import { ref } from "vue";

interface RuntimeArtifactView {
	id: number;
	title: string;
	mimeType: string;
	audioUrl?: string;
	dataUrl?: string;
	srcdoc?: string;
	text?: string;
}

const maxRuntimeArtifacts = 12;
const maxRuntimeArtifactTextLength = 500000;
const maxRuntimeArtifactBase64Length = 1500000;
export function formatPythonRuntimeError(error: unknown) {
	const message =
		error instanceof Error ? error.message : "Python run failed.";
	const loopGuardMessage = message.match(
		/RuntimeError: Stopped a long-running (?:for|while) loop[^\n]*/
	);

	return loopGuardMessage?.[0] ?? message;
}

export function usePythonArtifacts(
	appendOutput: (kind: "system", text: string) => void,
	audio?: (title: string, data: string) => void
) {
	const runtimeArtifacts = ref<RuntimeArtifactView[]>([]);
	const artifactCounter = ref(0);
	function appendArtifact(artifact: RuntimeArtifact) {
		if (runtimeArtifacts.value.length >= maxRuntimeArtifacts) {
			appendOutput(
				"system",
				`Skipped ${artifact.title}; this run already rendered ${maxRuntimeArtifacts} artifacts.`
			);
			return;
		}
		if (
			artifact.mimeType.startsWith("audio/") &&
			artifact.data.length > maxRuntimeArtifactBase64Length
		) {
			appendOutput(
				"system",
				`Skipped ${artifact.title}; audio artifacts must be under ${maxRuntimeArtifactBase64Length / 1000000} MB.`
			);
			return;
		}
		if (
			!artifact.mimeType.startsWith("audio/") &&
			artifact.data.length > maxRuntimeArtifactTextLength
		) {
			appendOutput(
				"system",
				`Skipped ${artifact.title}; rendered artifacts must be under ${maxRuntimeArtifactTextLength / 1000} kB.`
			);
			return;
		}

		const view: RuntimeArtifactView = {
			id: artifactCounter.value++,
			title: artifact.title,
			mimeType: artifact.mimeType
		};

		if (artifact.mimeType === "image/svg+xml") {
			view.dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(artifact.data)}`;
		} else if (artifact.mimeType.startsWith("audio/")) {
			view.audioUrl = `data:${artifact.mimeType};base64,${artifact.data}`;
		} else if (artifact.mimeType === "text/html") {
			view.srcdoc = artifact.data;
		} else {
			view.text = artifact.data;
		}

		runtimeArtifacts.value.push(view);
		if (artifact.mimeType === "audio/wav")
			audio?.(artifact.title, artifact.data);
	}
	return { appendArtifact, runtimeArtifacts };
}
