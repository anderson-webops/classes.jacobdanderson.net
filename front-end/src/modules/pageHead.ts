const SITE_TITLE = "Classes with Jacob";

const ROUTE_TITLES: Array<[RegExp, string]> = [
	[/^\/$/, SITE_TITLE],
	[/^\/bluej(?:\/|$)/, "IDE"],
	[/^\/coding_standard(?:\/|$)/, "Coding Standard"],
	[/^\/courses(?:\/|$)/, "Courses"],
	[/^\/pathways(?:\/|$)/, "Pathways"],
	[/^\/course-resource(?:\/|$)/, "Course Resource"],
	[/^\/tesla-retriever(?:\/|$)/, "Tesla-Retriever Experiment"],
	[/^\/graph-sketcher(?:\/|$)/, "Graph Sketcher"],
	[/^\/ide(?:\/|$)/, "IDE"],
	[/^\/python-ide(?:\/|$)/, "IDE"],
	[/^\/zoom(?:\/|$)/, "Zoom"],
	[/^\/signup(?:\/|$)/, "Schedule Class"],
	[/^\/payment(?:\/|$)/, "Payment"],
	[/^\/zelle(?:\/|$)/, "Zelle"],
	[/^\/about(?:\/|$)/, "About"],
	[/^\/privacy(?:\/|$)/, "Privacy"],
	[/^\/profile(?:\/|$)/, "Account"],
	[/^\/reset-password(?:\/|$)/, "Reset Password"],
	[/^\/admin\/student-management(?:\/|$)/, "Student Management"],
	[/^\/admin\/mdmail(?:\/|$)/, "Session notes"],
	[/^\/admin\/people(?:\/|$)/, "People"],
	[/^\/verify-email(?:\/|$)/, "Verify email change"],
	[/^\/admin\/ide-reports(?:\/|$)/, "IDE reports"],
	[/^\/admin\/session-note-recovery(?:\/|$)/, "Session note recovery"],
	[/^\/admin(?:\/|$)/, "Admin"],
	[/^\/teaching(?:\/|$)/, "Teaching"],
	[/^\/wheel(?:\/|$)/, "Wheel"]
];

function normalizePath(path: string) {
	const normalized = path.trim().split(/[?#]/, 1)[0] || "/";
	if (normalized === "/") return normalized;
	return normalized.replace(/\/+$/g, "");
}

export function pageTitleForPath(path: string) {
	const normalized = normalizePath(path);
	const matchedTitle =
		ROUTE_TITLES.find(([pattern]) => pattern.test(normalized))?.[1] ??
		"Page Not Found";

	if (matchedTitle === SITE_TITLE) return SITE_TITLE;
	return `${matchedTitle} | ${SITE_TITLE}`;
}
