# Removed pages (November 16, 2026)

Dr. Prince asked for these pages to be taken down because Vasceptor is not
FDA-approved and the site cannot promote it.

- pages/directions-for-use.md: video embed, transcript and applicator steps
- pages/patient-instruction-sheet.md: web version of the patient PDF
- images/patient-guide/: photos used by the patient sheet
- captions/: YouTube caption file for the Directions for Use video

To restore them, move the files back to src/content/pages, src/content/images
and the repo root, re-add the footer link in src/data/navigation.ts, and
undo the redirects in public/_redirects. Git tag archive/patient-pages-2026-11-16
holds the full site as it was before the removal.
