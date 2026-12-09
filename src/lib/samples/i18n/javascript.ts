import { I18N } from '@murithigeo/covjson/core';
import example from './example.json5';

let i18n = new I18N(example);

// You can also pass an explicit pair

let tag = 'en-KE';

/**
 * The .getPrimaryTag splits the tag around the `-` character
 * @returns {"en"}
 */
tag = i18n.getPrimaryTag(tag);

let value: string | undefined;
/**
 * @description A function that allows you to remain aware of what you wanted and what you got
 * @default {navigator.language} https://developer.mozilla.org/en-US/docs/Web/API/Navigator/language
 * @returns {undefined} if the I18N object holds no values
 * @returns {Record<"tag"|"value",string>} If after having exhausted fallbacks, there is at least one value in the object
 */
let result = i18n.query();
if (result) ({ value } = result);

/**
 * You can also use other `Map` methods such as `get` etc
 */
value = i18n.get(tag);

/**
 * The
 */
export { i18n };
