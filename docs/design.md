# Design

Planets has one static entry point, [index.html](../index.html). Vite builds relative asset paths for hosting under a project subdirectory. Serve the bundle over HTTP. React renders the interface and strict TypeScript checks both the components and the calculation code. The app uses system fonts and draws the wheel with SVG.

## Chart model

[chart.ts](../src/chart.ts) holds an invented chart and a pure placement function. Longitude is an integer number of arcminutes from 0 through 21599, starting at Aries. Sign indices run from 0 through 11. Dividing longitude by 1800 and taking the integer part gives the sign. The remainder gives degrees and minutes within the sign.

The rising sign fills house 1. Count forward from it, wrapping at twelve signs. The wheel starts the first house at the left and counts counterclockwise. For example, a Sun at 12° 24′ Leo appears in house 4 when Taurus rises.

[Workspace](../src/Workspace.tsx) renders one ordered list of cards. [Layout data](../src/layout.ts) supplies fictional examples for the sixteen divisions and a Moon chart. These examples exercise the views independently. They are not derived from one astronomical instant. [Kundli](../src/Kundli.tsx), the [wheel and list](../src/Wheel.tsx) share each card's selection.

## Local state

[App](../src/App.tsx) keeps unsaved details in memory and routes with fixed fragments. [Library](../src/library.ts) stores records in IndexedDB on explicit save. Only validated version 1 birth inputs enter from JSON. Layouts and the chosen daily city use local storage separately. Storage is scoped to the browser origin. Other pages served on the same origin can access that storage.

[Day](../src/Day.tsx) uses a city time zone or, with permission, device coordinates and the device time zone. [Solar estimates](../src/places.ts) use fractional-year approximations for the equation of time and declination with a 90.833° zenith. There is no historical birth-time conversion or lunar calendar yet.

## Calculation scope

The sample does not describe a real instant. It makes no choice of zodiac reference, ayanamsa or astronomical model. A birth chart calculator will need explicit conventions, historical time-zone handling, location coordinates, tested planetary positions and an ascendant calculation. Document precision and valid date ranges before presenting computed results. Handle overlapping markers before accepting arbitrary charts.
