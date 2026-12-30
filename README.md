# parcel-tracker

Takes the scan events that come off the depot handhelds and works out where each
parcel is up to.

## Running it

    node src/cli.js data/scans.json
    node src/cli.js data/scans.json PT-10442

The first form prints one line per parcel. The second prints the scan history for
a single parcel.

A parcel that isn't delivered or returned and has had no scan for 5 days
(120 hours) shows as "Stalled", with the depot and time of its last scan.

## Input

A JSON array of `{ "parcel", "type", "depot", "at" }` objects. `type` is one of
`collected`, `arrived`, `departed`, `out_for_delivery`, `delivery_failed`,
`delivered` or `returned`. `at` is an ISO timestamp. Order does not matter.

## Tests

    npm test
