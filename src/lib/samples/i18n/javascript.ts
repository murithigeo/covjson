import { I18N } from '@murithigeo/covjson/core';

// When the argument is a string, the lang tag is assumed to be "en"
let i18n = new I18N('Green Grass');
// You can also pass an explicit pair
i18n = new I18N({ en: 'Hotness', sw: 'Joto' });

let tag = 'en-KE';

/**
 * The .getPrimaryTag splits the tag around the `-` character
 * @returns {"en"}
 */
tag = i18n.getPrimaryTag(tag);
/**
 * @description A function that allows you to remain aware of what you wanted and what you got
 * @default {navigator.language} https://developer.mozilla.org/en-US/docs/Web/API/Navigator/language
 * @returns {undefined} if the I18N object holds no values
 * @returns {Record<"tag"|"value",string>} If after having exhausted fallbacks, there is at least one value in the object
 */
let value = i18n.query()?.value;

/**
 * You can also use other `Map` methods such as `get` etc
 */
value = i18n.get(tag);

export { i18n };
