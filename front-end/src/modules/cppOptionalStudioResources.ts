const studioSource =
	/^https:\/\/github\.com\/instruction-material\/Data-Structures-and-Algorithms-in-CPP\/tree\/[a-f0-9]{40}\/DSA-0[1-7]-cpp-algorithm-lab-(1[1-7])\/(starter|solution)$/;

export function cppOptionalStudioProjectKey(sourceUrl: string) {
	const match = studioSource.exec(sourceUrl);
	if (!match) return;
	const [, lab, role] = match;
	const version = role === "starter" ? "current-v1" : "reference-v1";
	return `data-structures-and-algorithms-in-cpp:optional-studio-${lab}:${version}`;
}
