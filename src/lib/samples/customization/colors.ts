import type { Colors } from '#lib/plugin-ui/types.js';

// The Coverage, CoverageCollection will accept a 'colors' object to customize the colors of splines and points
const colors: Colors = {
	/**
	 * Each object must have a 'default' key which is both the default color and the fallback color for categories
	 */
	PSAL: {
		default: {
			light: 'black',
			dark: 'white'
		}
	},
	PTOM: {
		default: 'red' // Use one color for dark and light modes
	},
	LC: {
		default: 'white',
		'http://example.com/landcover/categories/rocks': {
			dark: 'yellow',
			light: 'red'
		}
	}
};
