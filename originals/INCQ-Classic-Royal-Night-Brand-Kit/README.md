# INCQ Classic Royal – Night Brand Kit

Selected source: the top-left “Classic Royal – Night” logo in the approved nine-concept sheet.

## Contents
- `master/`: cropped, transparent-background master at the original available resolution.
- `web/`: header logos, mobile logo, footer, icons and favicon.
- `email/`: email signature and email banner.
- `social/`: square profile, social post, wide cover.
- `print/`: 300 dpi tagged PNGs in practical layouts.
- `reference/`: crop of the original concept sheet for comparison.

## Important production notes
The original selected logo was presented as a **raster image inside a comparison sheet**, not as an editable vector logo. These assets are faithfully extracted and resized from that artwork. Enlarged print files have 300 dpi metadata, but their *true detail* is limited by the original image resolution. For large signs, professional offset printing, embroidery, or exact typography, commission or reconstruct a vector master (SVG/PDF/AI) from the selected design. This package does not pretend to include a vector original.

Transparent PNG edges are background-separated automatically and should be inspected against dark and light backgrounds before production.

## Recommended usage
- Website header: `web/header-transparent.png` or `web/header-navy.png`
- Email signature: `email/email-signature.png` (visually larger than necessary; set CSS/display width around 220–300 px)
- Favicon: `web/favicon.ico` (detailed logo may be hard to read at 16 px)
- Social avatar: `social/profile-square.png`
- Print: `print/print-6in-wide-transparent.png` for moderate-size use

## Example HTML
```html
<link rel="icon" href="/assets/favicon.ico" sizes="any">
<img src="/assets/header-transparent.png" alt="INCQ" width="300">
```

The design is a concept illustration. Before adopting it as a permanent corporate identity, consider checking trademark distinctiveness and ensuring any castle imagery is sufficiently original.
