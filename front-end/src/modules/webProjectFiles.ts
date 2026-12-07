// Keep this policy in parity with back-end/src/utils/webProjectFiles.ts.
export function isWebProjectTextPath(value: string) {
	return /\.(?:html?|css|[cm]?js|ts|json|md|txt)$/i.test(value);
}

export function isWebProjectSourcePath(value: string) {
	return /\.(?:html?|[cm]?js|ts)$/i.test(value);
}
