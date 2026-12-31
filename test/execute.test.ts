import { describe, expect, it } from 'vitest';
import { NodeApiError, type IExecuteFunctions, type INode, type JsonObject } from 'n8n-workflow';

import { PolyDoc } from '../nodes/PolyDoc/PolyDoc.node';

const NODE: INode = {
	id: 'test-node',
	name: 'PolyDoc',
	type: 'n8n-nodes-polydoc.polyDoc',
	typeVersion: 1,
	position: [0, 0],
	parameters: {},
};

const HTML_TO_PDF = {
	operation: 'pdf',
	sourceType: 'html',
	html: '<h1>Minutes</h1>',
	deliveryMode: 'download',
	binaryPropertyName: 'data',
};

type Answer = Error | { body: unknown; headers?: Record<string, string> };

/** Stands in for n8n's execution context and records the body of every API call. */
function context(parameters: Record<string, unknown>, answers: Answer[], continueOnFail = false) {
	const sent: Array<Record<string, unknown>> = [];
	const ctx = {
		getInputData: () => answers.map(() => ({ json: {} })),
		getNodeParameter: (name: string, _index: number, fallback?: unknown) =>
			name in parameters ? parameters[name] : fallback,
		getNode: () => NODE,
		getCredentials: async () => ({ apiKey: 'test', sandbox: true }),
		continueOnFail: () => continueOnFail,
		helpers: {
			httpRequestWithAuthentication: async (_type: string, options: { body: unknown }) => {
				const answer = answers[sent.length];
				sent.push(
					typeof options.body === 'string'
						? (JSON.parse(options.body) as Record<string, unknown>)
						: (options.body as Record<string, unknown>),
				);
				if (answer instanceof Error) throw answer;
				return { statusCode: 200, headers: {}, ...answer };
			},
			prepareBinaryData: async (data: Buffer, fileName: string, mimeType: string) => ({
				data: data.toString('base64'),
				fileName,
				mimeType,
			}),
		},
	} as unknown as IExecuteFunctions;
	return { ctx, sent };
}

const PDF: Answer = { body: Buffer.from('%PDF-'), headers: { 'content-type': 'application/pdf' } };

/** What n8n's request helper throws: its own NodeApiError around the axios error. */
function refusal(status: number, envelope: object, asBytes: boolean): NodeApiError {
	const axiosError = Object.assign(new Error(`Request failed with status code ${status}`), {
		response: {
			status,
			headers: {},
			data: asBytes ? Buffer.from(JSON.stringify(envelope)) : envelope,
		},
	});
	return new NodeApiError(NODE, axiosError as unknown as JsonObject);
}

const PDFUA_FAILURE = {
	success: false,
	message: 'The PDF is not compliant with PDF/UA-1.',
	error: 'Unprocessable Entity',
	code: 'PDFUA_VERIFICATION_FAILED',
	pdfua: {
		failures: ['Links shall be tagged', 'Content shall be marked as Artifact'],
		failedRules: 2,
		failedChecks: 9,
	},
};
const PDFUA_MESSAGE =
	'The PDF is not compliant with PDF/UA-1. Failed rules: (1) Links shall be tagged (2) Content shall be marked as Artifact';

describe('execute, PDF/A and PDF/UA fields', () => {
	it('sends neither option for a workflow saved before the fields existed', async () => {
		const { ctx, sent } = context(HTML_TO_PDF, [PDF]);
		await new PolyDoc().execute.call(ctx);
		expect(sent).toEqual([{ source: '<h1>Minutes</h1>' }]);
	});

	it('sends the chosen level, PDF/UA and both checks', async () => {
		const { ctx, sent } = context(
			{ ...HTML_TO_PDF, pdfaLevel: '2b', pdfaVerify: true, pdfua: true, pdfuaVerify: true },
			[PDF],
		);
		await new PolyDoc().execute.call(ctx);
		expect(sent[0].pdf).toEqual({
			pdfa: { level: '2b', verify: true },
			pdfua: { verify: true },
		});
	});

	// n8n keeps the values of fields that a later choice hides.
	it('ignores PDF/A values left over from another operation', async () => {
		const { ctx, sent } = context(
			{
				...HTML_TO_PDF,
				operation: 'einvoice',
				eInvoiceStandard: 'facturx',
				eInvoiceProfile: 'en16931',
				invoice: {},
				pdfaLevel: '1b',
				pdfua: true,
			},
			[PDF],
		);
		await new PolyDoc().execute.call(ctx);
		expect(sent[0].pdf).toEqual({ pdfua: { verify: false } });
	});
});

describe('execute, the API refuses a request', () => {
	it.each([
		['bytes (Download)', 'download', true],
		['parsed JSON (Webhook)', 'webhook', false],
	])('fails with the API message, the failed rules and the item, from %s', async (_name, deliveryMode, asBytes) => {
		const { ctx } = context({ ...HTML_TO_PDF, deliveryMode, webhookUrl: 'https://example.com' }, [
			PDF,
			refusal(422, PDFUA_FAILURE, asBytes),
		]);
		const error = await new PolyDoc().execute.call(ctx).then(
			() => undefined,
			(e: unknown) => e as NodeApiError,
		);
		expect(error).toBeInstanceOf(NodeApiError);
		expect(error?.message).toBe(PDFUA_MESSAGE);
		expect(error?.context.itemIndex).toBe(1);
	});

	it('puts the same text on the item when the node continues on fail', async () => {
		const { ctx } = context(HTML_TO_PDF, [refusal(422, PDFUA_FAILURE, true)], true);
		const [output] = await new PolyDoc().execute.call(ctx);
		expect(output).toEqual([{ json: { error: PDFUA_MESSAGE }, pairedItem: { item: 0 } }]);
	});
});
