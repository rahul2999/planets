#!/bin/sh
# Public factual data only. No database or API key is needed at runtime.
set -eu
work=$(mktemp -d)
trap 'rm -f "$work/allCountries.zip" "$work/admin.txt" "$work/de440s.bsp"; rmdir "$work"' EXIT
download() {
  curl --fail --silent --show-error --location --proto '=https' --retry 3 "$1" -o "$2"
}
base=https://download.geonames.org/export/dump
download "$base/allCountries.zip" "$work/allCountries.zip"
download "$base/admin1CodesASCII.txt" "$work/admin.txt"
python3 scripts/places.py "$work/allCountries.zip" "$work/admin.txt"
download https://ssd.jpl.nasa.gov/ftp/eph/planets/bsp/de440s.bsp "$work/de440s.bsp"
python3 scripts/ephemeris.py "$work/de440s.bsp"
