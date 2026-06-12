import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const fileNamePattern = /[^/]+$/;
export const protocollPattern = /^\w+:\/\//;

export function getCallerDirectory(boundaryFn = getCallerDirectory) {
	const _prepareStackTrace = Error.prepareStackTrace;
	Error.prepareStackTrace = (_, stack) => stack;
	const err = {};
	Error.captureStackTrace(err, boundaryFn);
	const stack = err.stack;
	Error.prepareStackTrace = _prepareStackTrace;

	const callsite = stack[0];

	if (callsite) {
		return path.dirname(fileURLToPath(callsite.getFileName()));
	}
	throw new Error('Could not find caller directory');
}
