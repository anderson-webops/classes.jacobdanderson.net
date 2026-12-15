import type { ErrorRequestHandler } from "express";
import express from "express";
import { Types } from "mongoose";
import { z } from "zod";
import { validAdmin } from "../middleware/auth.js";
import { createIdeReportLimiter } from "../middleware/rateLimiters.js";
import { IdeProblemReport } from "../models/schemas/IdeProblemReport.js";
import {
	ideReportRetentionSeconds,
	ideReportSchema
} from "../utils/ideDiagnostics.js";

export const ideReportRoutes = express.Router();
ideReportRoutes.use((_req, res, next) => {
	res.set("Cache-Control", "no-store");
	next();
});

// Mounted before the general body parser. Reporting also works without login.
ideReportRoutes.post(
	"/",
	createIdeReportLimiter(),
	express.json({ limit: "12kb", inflate: false }),
	async (req, res) => {
		const parsed = ideReportSchema.safeParse(req.body);
		if (!parsed.success) {
			return res
				.status(400)
				.json({
					message:
						"Review the diagnostics before submitting a valid report."
				});
		}
		const { diagnostics, description } = parsed.data;
		try {
			await IdeProblemReport.create({
				referenceID: diagnostics.referenceID,
				diagnostics,
				description
			});
		}
		catch (error) {
			// A retry of the same reviewed snapshot is safe and never overwrites it.
			if (!(
				error
				&& typeof error === "object"
				&& "code" in error
				&& error.code === 11000
			)) {
				return res
					.status(503)
					.json({
						message:
							"Report could not be saved. Copy diagnostics and retry later."
					});
			}
		}
		return res.status(201).json({ referenceID: diagnostics.referenceID });
	}
);

ideReportRoutes.get("/", validAdmin, async (req, res) => {
	const triage = req.query.order === "triage" && !req.query.referenceID;
	const cursor = req.query.before;
	const parsedReference = z
		.uuid()
		.optional()
		.safeParse(req.query.referenceID);
	if (!parsedReference.success)
		return res.status(400).json({ message: "Invalid reference ID" });
	const referenceID = parsedReference.data;

	const cursorPattern = /^(?:(open|closed):)?([a-f0-9]{24})$/;
	const position
		= typeof cursor === "string" ? cursorPattern.exec(cursor) : null;
	if (
		cursor !== undefined
		&& (!position || Boolean(position[1]) !== triage)
	) {
		return res.status(400).json({ message: "Invalid report cursor" });
	}
	try {
		const cutoff = new Date(Date.now() - ideReportRetentionSeconds * 1000);
		const readPage = (
			group: string,
			before: string | undefined,
			limit: number
		) =>
			IdeProblemReport.find({
				...(referenceID ? { referenceID } : {}),
				createdAt: { $gt: cutoff },
				...(group === "closed"
					? { status: "resolved" }
					: group === "open"
						? { status: { $in: ["new", "reviewed"] } }
						: {}),
				...(before ? { _id: { $lt: new Types.ObjectId(before) } } : {})
			})
				.sort({ _id: -1 })
				.limit(limit)
				.lean();

		const group = position?.[1] ?? (triage ? "open" : "");
		const reports = await readPage(group, position?.[2], 26);
		if (group === "open" && reports.length < 26 && !referenceID) {
			reports.push(
				...(await readPage("closed", undefined, 26 - reports.length))
			);
		}
		const page = reports.slice(0, 25);
		const last = page.at(-1);
		const prefix = triage
			? last?.status === "resolved"
				? "closed:"
				: "open:"
			: "";
		return res.json({
			reports: page,
			nextCursor:
				reports.length > 25 && last ? prefix + String(last._id) : null
		});
	}
	catch {
		return res
			.status(503)
			.json({ message: "Reports are temporarily unavailable" });
	}
});

ideReportRoutes.patch(
	"/:referenceID",
	validAdmin,
	express.json({ limit: "1kb", inflate: false }),
	async (req, res) => {
		const referenceID = z.uuid().safeParse(req.params.referenceID);
		const body = z
			.object({ status: z.enum(["new", "reviewed", "resolved"]) })
			.strict()
			.safeParse(req.body);
		if (!referenceID.success || !body.success)
			return res.status(400).json({ message: "Invalid report update" });
		try {
			const result = await IdeProblemReport.updateOne(
				{ referenceID: referenceID.data },
				{ $set: body.data }
			);
			return result.matchedCount
				? res.json({ status: body.data.status })
				: res.status(404).json({ message: "Report not found" });
		}
		catch {
			return res
				.status(503)
				.json({ message: "Report could not be updated" });
		}
	}
);

// Parser errors must not echo payloads or enter outage/email logging paths.
const parserError: ErrorRequestHandler = (error, _req, res, _next) => {
	const status = [400, 413, 415].includes(error.status) ? error.status : 500;
	res.status(status).json({
		message: "Report request could not be accepted"
	});
};
ideReportRoutes.use(parserError);
