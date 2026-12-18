# Design

Planets has one static entry point, [index.html](../src/index.html). Relative paths let the same files work from disk or a project subdirectory. The browser loads a local stylesheet and two ordered scripts. The app uses system fonts and draws the wheel with SVG.

## Chart model

[chart.js](../src/chart.js) holds an invented chart and a pure placement function. Longitude is an integer number of arcminutes from 0 through 21599, starting at Aries. Sign indices run from 0 through 11. Dividing longitude by 1800 and taking the integer part gives the sign. The remainder gives degrees and minutes within the sign.

The rising sign fills house 1. Count forward from it, wrapping at twelve signs. The wheel starts the first house at the left and counts counterclockwise. For example, a Sun at 12° 24′ Leo appears in house 4 when Taurus rises.

[app.js](../src/app.js) draws the wheel and list from the same placements. Only trusted, bundled constants enter the SVG and list markup. Keep user input out of markup strings. The reflection prompts belong to this sample.

## Calculation scope

The sample does not describe a real instant. It makes no choice of zodiac reference, ayanamsa or astronomical model. A birth chart calculator will need explicit conventions, historical time-zone handling, location coordinates, tested planetary positions and an ascendant calculation. Document precision and valid date ranges before presenting computed results. Handle overlapping markers before accepting arbitrary charts.
