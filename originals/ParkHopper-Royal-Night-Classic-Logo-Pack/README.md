# ParkHopper — Royal Night Classic logo pack

Based on the **Royal Night Classic** concept (top-left design) from the selected six-concept comparison sheet.

## Contents
- `master/`: selected emblem with navy background and an automatically extracted transparent-background PNG.
- `splash/`: 800×600 startup splash and 1600×1200 high-resolution counterpart, both with a dark royal-night backdrop.
- `web/`: transparent, navy and white website headers, mobile logo, favicon and icons.
- `email/`: transparent signature and navy banner.
- `print/`: 3600×2700 transparent and white-backed PNGs with 300-DPI metadata.
- `social/`: square avatar/post and wide cover.

## Usage
- Raspberry Pi splash: copy `splash/parkhopper-splash-800x600.png` to the image location expected by your Plymouth theme or installer (for example `images/splashScreen.png`), then update the initramfs if your boot setup embeds the image.
- Website: use `web/website-header-transparent.png` on a dark navy header; `web/favicon.ico` as the favicon.
- Email: use `email/email-signature.png` in your email signature, keeping display width around 250–350 CSS pixels.
- Print: use `print/print-logo-white-300dpi.png` for white stock, or transparent for design placement. 300-DPI metadata alone does not make raster art vector-quality.

## Important production notes
The selected design originated as **one cell of a multi-logo concept image**, not an independent vector master. The pack is cropped from that design. The transparent variant uses automated background segmentation and may show edge halos or omit tiny fireworks/stars on certain backgrounds. Inspect before production use. Large files are raster upscales, **not true vector artwork**. For professional signage, trademark registration, or large-format printing, redraw as vector artwork and review originality/third-party rights.
