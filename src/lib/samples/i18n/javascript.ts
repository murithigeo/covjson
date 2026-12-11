import { I18N } from '@murithigeo/covjson/core';
import example from './example.json5';

/**
 * Implemented in multiple properties in the Coverage, Parameter, Referencing objects
 * @extends {Map<string,string>}
 */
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
 * Will return undefined if no keys are present otherwise, it WILL return a value
 */
let result = i18n.query(tag);
if (result) ({ value } = result);

/**
 * You can also use other `Map` methods such as `get` etc
 */
value = i18n.get(tag);
