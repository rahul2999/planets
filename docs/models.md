# Planetary models

Open Explore → Ephemeris. Loading the Drik chart requests one static 20 MB data file covering the entire date range. No chart details or dates leave the browser. This comparison view does not change the saved chart or other tools.

## Drik Siddhanta

The manual build verifies the DE440s download by SHA-256, selects the required Type 2 Chebyshev records and includes a margin around 1900–2100. Planets evaluates them at an approximation to TDB from TT. Earth and the Moon are reconstructed relative to the Earth–Moon barycentre. Mercury and Venus use their system centres. Mars, Jupiter and Saturn use system barycentres.

Apparent positions include three light-time iterations and first-order annual aberration. Geometric mode skips both. Observer displacement, ecliptic-of-date rotation and zodiac follow the chart. The comparison does not model relativistic light bending, individual satellites or diurnal aberration. Ascendant and lunar nodes are shared with the main chart.

The regression examples use JPL Horizons observer quantity 31, geocentric 500@399, targets 10, 301, 4, 1, 5, 2 and 6 at 12:00 UTC on 1 and 2 January 2000. The one-arcsecond tolerance applies to these examples only. Errors may differ near solar conjunctions, in topocentric mode and at other dates.

Sources include Park et al., The JPL Planetary and Lunar Ephemerides DE440 and DE441 (2021), the NAIF SPK Required Reading chapter on Type 2, and JPL Horizons observer tables. See [data credits](../CITY_DATA.txt).
