import { defineEnvVars } from '@sveltejs/kit/env';

// Treats missing (undefined) and blank ('') env vars as undefined
function optional(value) {
	if (value === undefined || value === '') return undefined;
	if (!value) throw new Error('Must be a non-empty string');
	return validate(value);
}

export const variables = defineEnvVars({
	DATOCMS_TOKEN: {},
	DATOCMS_PREVIEW_TOKEN: {
		schema: optional
	},
	DATOCMS_SHOWDRAFTS: {
		public: true,
		schema: optional
	}
});
