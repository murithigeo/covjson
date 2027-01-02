# Core

The core modules used by other plugins within this project

## API

To get Coverage, Domain or CoverageCollection classes, do:

```javascript
import {Coverage,getDomain,Grid} from "@murithigeo/covjson/core"

let dom={type:"Domain",axes:{x:{values:[10,20]},y:{values:[20,21]}}}

// This infers the domainType and returns the correct class.
let domain=getDomain(dom)

// You can also get the domain directly
domain=new Grid(dom)

// All classes implement a .toJSON method to serialize everything to a plain object
domain.toJSON() // {type:"Domain",axes:{...}}

// The Coverage, Domain, CoverageCollection  implement the .clone method to return a "disconnected" copy of the class
let domainCopy=domain.clone()

// Use the Coverage.load method if you are unsure if the .domain is a string or object
let cov=await Coverage.load({type:"Coverage",domain:"...",ranges:{}}) // Also resolves ranges which are URLs

// Or instantiate a new class directly
cov=new Coverage({...,ranges:{...}}); // If any of the ranges are strings, they are loaded when data is first queried.

let coveragecollection=CoverageCollection.load({...}); // Similar to Coverage.load
```

There are two ways to query data

```typescript
// Use a 2D or 3D point
let data=await getData([36, 1, 1000],options);

// a datetime string
data=await getData("2021",options);

// or an elevation
data=await getData(1000)

// Where the options are:
let options={
    cb: (rangeId,range)=>{}// Callback that is executed when a value in a TiledNdArray has been freshly loaded
    ranges: Array<string>() // Only fetch data from these ranges
    axisNames:{} // For which indices is the data fetched?
}

// And where the data is
type DataRow={
    [x: axisName]: number // Just an index
    [x:string]: null|string|number // The value itself
}
```

You can also reproject your domain, coverage, coveragecollection

```ts
// Use another .referencing array or use an object
dom.reproject({
	crs: {
		id: 'EPSG:327237'
	},
	vrs: {
		id: 'EPSG:5714',
		fn: (v) => v // Provide a custom converter function or it will be inferred from the .id property and data loaded by @murithigeo/uriproj
	},
	trs: {
		calendar: '',
		timeScale: ''
	}
});
```

And if you can ensure the axes of your Coverage,Domain,Collection objects are
Regular Spaced or Irregular Spaced using:

```ts
// These methods modify everything in place so use .clone whenever that is undesired

// Convert to {values:[...]} whenever possible
dom.denormalize();
// Convert axes to the RegularSpacedAxis whenever possible
dom.normalize();
```
