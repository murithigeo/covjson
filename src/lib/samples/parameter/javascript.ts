import { Parameter } from '@murithigeo/covjson/core';
import param from './parameter.json5';

const parameter = new Parameter(param, 'FOO');

//!Binning!//

/**
 * @method bin Allows you to count values in each category if the parameter is categorical
 */
const bins = parameter.bin([20, null]);
