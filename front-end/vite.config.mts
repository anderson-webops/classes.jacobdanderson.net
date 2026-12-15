// vite.config.ts
import { execFileSync } from "node:child_process";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { unheadVueComposablesImports } from "@unhead/vue";
import Vue from "@vitejs/plugin-vue";

import Unocss from "unocss/vite";
import AutoImport from "unplugin-auto-import/vite";
import Components from "unplugin-vue-components/vite";
import { defineConfig } from "vite";
import Layouts from "vite-plugin-vue-layouts-next";
import generateSitemap from "vite-ssg-sitemap";
import { VueRouterAutoImports } from "vue-router/unplugin";
import VueRouter from "vue-router/vite";
import { courseCatalogPlugin } from "./scripts/course-catalog-plugin.mts";
import { pythonRuntimePlugin } from "./scripts/python-runtime-plugin.mts";
import { scratchEditorPlugin } from "./scripts/scratch/plugin.mts";
import { generateProductionSitemap } from "./scripts/sitemap.mts";
import {
	includedStaticRoutes,
	renderStaticRouteHead
} from "./scripts/static-route-policy.mts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pythonIdePreloadChunkRE = /(?:^|\/)python-ide-runtime-[^/]+\.js$/;

// Build-time identity only: no public release API and no runtime subprocess.
function buildIdentity() {
	const git = (args: string[]) => {
		try {
			return execFileSync("git", args, {
				cwd: __dirname,
				encoding: "utf8",
				stdio: ["ignore", "pipe", "ignore"],
				timeout: 2000
			}).trim();
		} catch {
			return "";
		}
	};
	const revision =
		process.env.CLASSES_BUILD_REVISION || git(["rev-parse", "HEAD"]);
	const release =
		process.env.CLASSES_BUILD_RELEASE ||
		(git(["status", "--porcelain", "--untracked-files=no"])
			? "unreleased"
			: git(["describe", "--exact-match", "--tags", "HEAD"]));
	return {
		revision: /^[a-f0-9]{40}$/.test(revision) ? revision : "unknown",
		release: /^v2\.\d+\.\d+$/.test(release) ? release : "unreleased"
	};
}

export default defineConfig(({ command }) => ({
	define: { __CLASSES_BUILD__: JSON.stringify(buildIdentity()) },
	resolve: {
		alias: {
			"~": `${path.resolve(__dirname, "src")}/`,
			"@": `${path.resolve(__dirname, "src")}/`
		}
	},

	plugins: [
		courseCatalogPlugin(__dirname),
		pythonRuntimePlugin(),
		scratchEditorPlugin(),
		/* 1️⃣  Router (must run before macros/layouts) */
		VueRouter({
			extensions: [".vue"],
			dts: "src/route-map.d.ts",
			watch: command === "serve" && !process.env.VITEST
		}),

		/* 2️⃣  Vue */
		Vue(),

		/* 3️⃣  Layouts */
		Layouts(),

		/* 4️⃣  Auto-import globals */
		AutoImport({
			include: [/\.[jt]sx?$/, /\.vue$/, /\.vue\?vue/, /\.md$/],
			// ⚠️ remove @vueuse/head to avoid duplicate helpers
			imports: [
				"vue",
				"vue-i18n",
				"@vueuse/core",
				unheadVueComposablesImports, // supplies useHead / useSeoMeta
				VueRouterAutoImports,
				{ "vue-router/auto": ["useLink"] }
			],
			eslintrc: {
				enabled: true,
				filepath: ".eslintrc-auto-import.json",
				globalsPropValue: true // all the auto-imports become readonly globals
			},
			dts: "src/auto-imports.d.ts",
			dirs: ["src/composables", "src/stores"],
			vueTemplate: true
		}),

		/* 5️⃣  Auto-register components */
		Components({
			extensions: ["vue"],
			include: [/\.vue$/, /\.vue\?vue/, /\.md$/],
			dts: "src/components.d.ts"
		}),

		/* 6️⃣  CSS / Markdown / Misc */
		Unocss()
	],

	/* vitest */
	// https://github.com/vitest-dev/vitest
	test: {
		include: ["test/**/*.test.ts"],
		environment: "jsdom",
		setupFiles: ["test/setupBrowserStorage.ts"],
		testTimeout: 60000
	},

	/* vite-ssg */
	// https://github.com/antfu/vite-ssg
	ssgOptions: {
		script: "defer",
		formatting: "minify",
		includedRoutes: includedStaticRoutes,
		onPageRendered: renderStaticRouteHead,
		beastiesOptions: {
			reduceInlineStyles: false
		},
		onFinished() {
			generateProductionSitemap(generateSitemap);
		}
	},

	ssr: {
		// TODO: workaround until they support native ESM
		noExternal: ["workbox-window", /vue-i18n/]
	},

	build: {
		modulePreload: {
			resolveDependencies(_filename, deps, context) {
				if (context.hostType !== "html") return deps;

				return deps.filter(dep => !pythonIdePreloadChunkRE.test(dep));
			}
		},
		rolldownOptions: {
			output: {
				codeSplitting: {
					includeDependenciesRecursively: false,
					groups: [
						{
							name: "python-ide-runtime",
							test: /src\/modules\/pythonIdeRuntime\.ts$/
						}
					]
				}
			}
		}
	},

	server: {
		proxy: {
			"/api": {
				target:
					process.env.VITE_API_PROXY_TARGET ||
					"http://localhost:3008",
				changeOrigin: true,
				rewrite: p => p.replace(/^\/api/, "") // strip /api
			}
		}
	}
}));
