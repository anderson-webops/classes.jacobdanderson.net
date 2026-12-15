import type { useAppStore } from "@/stores/app";

export function codeIdeOwner(app: ReturnType<typeof useAppStore>) {
	if (app.currentAdmin?._id) return `admin:${app.currentAdmin._id}`;
	if (app.currentTutor?._id) return `tutor:${app.currentTutor._id}`;
	if (app.currentUser?._id) return app.currentUser._id;
	if (app.currentCourseLearner?._id)
		return `courseCodeLearner:${app.currentCourseLearner._id}`;
	return null;
}
export interface CodeIdeAccountScope {
	readonly ownerKey: string | null;
	readonly signal: AbortSignal;
}

export function codeIdeAccountRequest(
	scope?: CodeIdeAccountScope,
	signal?: AbortSignal
) {
	if (!scope) return signal ? { signal } : {};
	scope.signal.throwIfAborted();
	if (!scope.ownerKey) throw new Error("Sign in to sync this workspace.");
	return {
		headers: { "X-Code-IDE-Owner": scope.ownerKey },
		signal: signal ? AbortSignal.any([scope.signal, signal]) : scope.signal
	};
}
