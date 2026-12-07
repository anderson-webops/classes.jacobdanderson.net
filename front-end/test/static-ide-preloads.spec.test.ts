import { describe, expect, it } from "vitest";
import { renderStaticRouteHead } from "../scripts/static-route-policy.mts";

describe("static IDE preloads", () => {
	it("defers the Java worker on the shared IDE route", () => {
		const worker =
			'<link rel="modulepreload" crossorigin="" href="/assets/javaIde.worker-Ab_123.js">';
		const workspace =
			'<link rel="modulepreload" href="/assets/AccountCodeIdeWorkspace-Ab123.js">';
		const javaWorkerReference =
			'<script src="/assets/example.js" data-worker="/assets/javaIde.worker-Ab_123.js"></script>';
		const document = `<head>${workspace}${worker}${javaWorkerReference}</head>`;

		for (const route of ["/ide", "/ide/"]) {
			expect(renderStaticRouteHead(route, document)).toBe(
				`<head>${workspace}${javaWorkerReference}</head>`
			);
		}
		expect(renderStaticRouteHead("/courses", document)).toBe(document);
	});
});
