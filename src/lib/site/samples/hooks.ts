import type { Handle } from '@sveltejs/kit/hooks';

/**
 * Omit as needed
 */
import '@murithigeo/covjson/plugin-ui/parameter/ssr';
import '@murithigeo/covjson/plugin-ui/coverage-collection/ssr';
import '@murithigeo/covjson/plugin-ui/i18n/ssr';
import '@murithigeo/covjson/plugin-ui/coverage/ssr';
import '@murithigeo/covjson/plugin-ui/parameter/ssr';
import '@murithigeo/covjson/plugin-ui/parameter-group/ssr';

export const handle: Handle = (e) => e.resolve(e.event);
