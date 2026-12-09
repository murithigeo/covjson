// Skip this if your app does not SSR
import type { Handle } from '@sveltejs/kit/hooks';
import '@murithigeo/covjson/plugin-ui/<>/ssr';

export const handle: Handle = ({ event, resolve }) => resolve(event);
