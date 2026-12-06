// You can omit this import if this app is not SSRed
import type { Handle } from '@sveltejs/kit/hooks';
import '@murithigeo/covjson/plugin-ui/range/ssr';

export const handle: Handle = ({ resolve, event }) => resolve(event);
