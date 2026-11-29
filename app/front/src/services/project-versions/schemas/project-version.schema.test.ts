import { describe, expect, it } from "vitest";

import { memorialVerificationSchema } from "./project-version.schema";

const verified = {
	verified: true,
	documentType: "SUBMISSION_MEMORIAL",
	protocol: "2026-0481",
	version: 1,
	submittedAt: "2026-08-22T17:30:00Z",
	approvedAt: null,
	issuedAt: "2026-08-22T17:30:00Z",
	signature: "VALID",
	verificationCode: "7F3A-91C2-04BD-2E77",
	project: {
		id: "42",
		name: "Edifício Mirante",
		owner: "Carla Projetista",
		municipality: "Recife",
		status: "UNDER_REVIEW",
	},
};

describe("memorialVerificationSchema", () => {
	it("parses a verified memorial with its project", () => {
		expect(memorialVerificationSchema.parse(verified)).toEqual(verified);
	});

	it("takes the project id as the string the API sends", () => {
		expect(() =>
			memorialVerificationSchema.parse({
				...verified,
				project: { ...verified.project, id: 42 },
			}),
		).toThrow();
	});

	it("parses a refusal that carries only the signature", () => {
		expect(
			memorialVerificationSchema.parse({
				verified: false,
				documentType: null,
				protocol: null,
				version: null,
				submittedAt: null,
				approvedAt: null,
				issuedAt: null,
				signature: "INVALID",
				verificationCode: null,
				project: null,
			}),
		).toMatchObject({ verified: false, signature: "INVALID" });
	});

	it("still parses an API that predates the document type and the signature", () => {
		expect(
			memorialVerificationSchema.parse({
				verified: true,
				protocol: "2026-0481",
				version: 1,
				submittedAt: "2026-08-22T17:30:00Z",
				approvedAt: null,
			}),
		).toMatchObject({ verified: true, version: 1 });
	});

	it("refuses a signature status it does not know", () => {
		expect(() =>
			memorialVerificationSchema.parse({ ...verified, signature: "EXPIRED" }),
		).toThrow();
	});
});
