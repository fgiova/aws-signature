import { test } from "tap";

const credentials = {
	accessKeyId: "foo",
	secretAccessKey: "bar",
};

import { generateKey, signRequest } from "../src/sign_worker.ts";

test("Sign Request", async (t) => {
	t.beforeEach(async (t) => {
		const requestData = {
			method: "POST",
			path: "/",
			headers: {
				host: "foo.us-bar-1.amazonaws.com",
			},
		};
		t.context = {
			requestData,
		};
	});

	await t.test("should sign request without body", async (t) => {
		const date = new Date("2000-01-01T00:00:00.000Z");
		const key = generateKey({
			service: "foo",
			credentials: {
				...credentials,
				region: "us-bar-1",
			},
			date,
		});
		const signedHeaders = signRequest({
			request: t.context.requestData,
			service: "foo",
			credentials: {
				...credentials,
				region: "us-bar-1",
			},
			key,
			date,
		});

		t.same(
			signedHeaders.Authorization,
			"AWS4-HMAC-SHA256 Credential=foo/20000101/us-bar-1/foo/aws4_request, SignedHeaders=host;x-amz-content-sha256;x-amz-date, Signature=1e3b24fcfd7655c0c245d99ba7b6b5ca6174eab903ebfbda09ce457af062ad30",
		);
	});

	await t.test("should sign requests with string bodies", async (t) => {
		const date = new Date("2000-01-01T00:00:00.000Z");
		const key = generateKey({
			service: "foo",
			credentials: {
				...credentials,
				region: "us-bar-1",
			},
			date,
		});
		const signedHeaders = signRequest({
			request: {
				...t.context.requestData,
				body: "It was the best of times, it was the worst of times",
			},
			service: "foo",
			credentials: {
				...credentials,
				region: "us-bar-1",
			},
			key,
			date,
		});

		t.same(
			signedHeaders.Authorization,
			"AWS4-HMAC-SHA256 Credential=foo/20000101/us-bar-1/foo/aws4_request, SignedHeaders=host;x-amz-content-sha256;x-amz-date, Signature=cf22a0befff359388f136b158f0b1b43db7b18d2ca65ce4112bc88a16815c4b6",
		);
	});

	await t.test("should sign request without headers", async (t) => {
		const date = new Date("2000-01-01T00:00:00.000Z");
		const key = generateKey({
			service: "foo",
			credentials: {
				...credentials,
				region: "us-bar-1",
			},
			date,
		});
		const signedHeaders = signRequest({
			request: {
				method: "POST",
				path: "/",
			},
			service: "foo",
			credentials: {
				...credentials,
				region: "us-bar-1",
			},
			key,
			date,
		});

		t.match(signedHeaders.Authorization, /^AWS4-HMAC-SHA256 Credential=foo\//);
		t.equal(signedHeaders["x-amz-date"], "20000101T000000Z");
	});
});
