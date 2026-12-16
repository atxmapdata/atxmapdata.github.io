# Africa in Austin

GitHub Pages serves [Africa in Austin](https://africainaustin.com/) from the root of `main`. The site includes a concept store, the Business Exchange and a sourced charity directory.

## Run locally

Serve this directory with any HTTP static server and open its root. ES modules require HTTP. All routes use URL fragments for GitHub Pages deep links.

## West and Central Africa charity directory

Start a local server from the repository root with `python3 -m http.server 8000 --bind 127.0.0.1`. On Windows with Miniforge, the PowerShell equivalent is `& "$HOME\miniforge3\python.exe" -m http.server 8000 --bind 127.0.0.1`.

- [Explore the Map](http://127.0.0.1:8000/#/charities) opens by default and shows country totals with a keyboard-accessible list.
- [Find a Charity](http://127.0.0.1:8000/#/charities/directory) supports search, filters and links to individual listings.
- [Coordination Opportunities](http://127.0.0.1:8000/#/charities/coordination) compares services and lists shared areas. Use **Copy summary** for one case or group. **Copy report** and **Print report** include all matching rows, even when collapsed.
- [Austin Connections](http://127.0.0.1:8000/#/charities/austin) keeps introduction drafts in memory while the page is open. Copying a draft is a local action. The site never sends it.

No build or API key is required. Use Back and Forward to revisit filters, pages and country selections.

### Update the directory

Replace `charities/data/West_Central_Africa_Directory.json` with a UTF-8 file using the same fields. Update `as_of` and `scope`. Keep entry IDs stable for shared links and preserve case numbers as strings with leading zeros. Use direct, public HTTP(S) sources. Check for personal information before publishing. Keep the supplied case participants and order distinct from groups of entries with the same country, area and sector. Recheck the group method and Austin connections when updating. Listings describe reported activity and may be historical.

Run the Python check below from the repository root. In PowerShell, paste the code between a line containing `@'` and a line containing `'@ | & "$HOME\miniforge3\python.exe" -X utf8 -`. It checks unique IDs, references, area groups and country boundaries. Then reload the site and check filters, the map and print preview against the new edition's expected totals. Exercise deep links such as `#/charities?id=SL-03` and `#/charities/coordination?case=01`.

```python
import json
from pathlib import Path
from collections import defaultdict

root = Path("charities")
data = json.loads((root / "data/West_Central_Africa_Directory.json").read_bytes())
paths = json.loads((root / "countries.json").read_bytes())
entries = {e["id"]: e for e in data["entries"]}
assert len(entries) == len(data["entries"])
countries, groups = {}, defaultdict(set)
def key(e):
    return e["country"], e["area"], e["sector"]
for code, entry in entries.items():
    iso, number = code.split("-")
    assert len(iso) == 2 and iso.isupper() and iso in paths and paths[iso] and number.isdigit(), code
    assert countries.setdefault(iso, entry["country"]) == entry["country"], code
    if entry["area"] not in ("National", "Unspecified"):
        groups[key(entry)].add(code)
assert len(countries) == len(set(countries.values()))
assert len(data["area_groups"]) == len({key(g) for g in data["area_groups"]})
assert {key(g): set(g["entries"]) for g in data["area_groups"]} == {
    k: ids for k, ids in groups.items() if len(ids) > 1
}
case_ids = [c["case"] for c in data["comparisons"]]
assert len(set(case_ids)) == len(case_ids)
assert all(isinstance(case, str) and case.isdigit() for case in case_ids)
for row in data["area_groups"] + data["comparisons"]:
    ids = row["entries"]
    assert len(ids) == len(set(ids)) and set(ids) <= entries.keys(), row
print(len(entries), "listings", len(countries), "countries", len(case_ids), "cases")
print(sorted(countries.items()))
```

Confirm each printed country matches its ISO alpha-2 prefix, especially CD/CG, NE/NG and GN/GW/GQ. For a new country, add its boundary to `charities/countries.json` and its label to `charities/map.js`. Country counts include national and unspecified areas. The map shows no program locations.

Boundary source is [Natural Earth, 1:50m Admin 0 countries](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_50m_admin_0_countries.geojson), public domain. The local paths use a 960 × 780 equirectangular view with x = 432 + 16 × longitude and y = 464 − 16 × latitude. Shared boundaries were simplified at 0.23 view units and rounded to tenths. Retain islands and disconnected areas such as Cabinda.

## Update the demonstration

- Edit `catalog.js` for the brand configuration, products, display prices, proposed sources, specifications, bundle components and image paths.
- The original illustrative photography is in `assets/images/`. Local font licenses are in `assets/fonts/`.
- `home.js` and `pages.js` contain the storefront and partner-facing copy. Inquiry fields live in `contact.js`.
- The bag stores only product IDs and quantities in local storage. Forms preview requests in memory. Copy and download are local browser actions. There is no checkout or submission endpoint.

Before any commercial launch, replace the illustrative specifications, origins, images and prices with verified inventory and supplier information. Confirm component-level ingredients and allergens, commercial terms, customer contact details, policies and appropriate commerce hosting. The existing civic database scripts are historical and excluded from the Pages build.
