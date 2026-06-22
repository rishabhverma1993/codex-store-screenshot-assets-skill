---
name: store-screenshot-assets
description: Create App Store and Play Store screenshot assets, feature graphics, and transparent device-frame mockups from app screenshots. Use when the user asks for app store, playstore, App Store Connect, Google Play Console, iPhone/iPad/Android framed screenshots, store listing images, exact store dimensions, or reusable phone-frame assets.
---

# Store Screenshot Assets

## Workflow

1. Confirm the target surface before rendering:
   - App Store iPhone screenshots: export accepted App Store sizes, not arbitrary design sizes.
   - App Store iPad screenshots: build a tablet-native layout; do not paste or stretch iPhone UI into an iPad frame.
   - Play Store screenshots: use Android/Pixel-style frames and Play Console dimensions.
   - Transparent phone-frame mockups: output the device only with alpha outside the device body.
2. Preserve prior outputs unless the user explicitly asks to replace them. Create a new dated or task-specific folder.
3. Use the user's supplied app screenshots as screen content. If source screenshots include Android/iOS system bars, crop them before compositing to avoid double status bars.
4. Match the requested device style consistently across the set. Use a supplied frame asset when the user requests a specific device frame; otherwise use a simple store-safe layout without inventing app UI.
5. Verify every final file with `identify` or `scripts/verify_images.mjs`.
6. Visually inspect final outputs with `view_image` or a contact sheet before responding. Check frame continuity, notch/island visibility, bottom border, text overlap, and whether screen content is clipped.
7. In the final response, show only the relevant image(s), list saved paths, and mention verified dimensions.

## Reusable Scripts

Use `scripts/render_iphone_transparent.mjs` for transparent iPhone-frame assets:

```bash
node scripts/render_iphone_transparent.mjs \
  --source "/path/to/app-screenshot.png" \
  --frame-source "/path/to/iphone-frame.png" \
  --output "/path/to/output.png"
```

Useful options:

- `--crop "WIDTHxHEIGHT+X+Y"` to override automatic crop.
- `--frame-source "/path/to/frame-reference.png"` to provide the transparent or rendered device frame asset.
- `--frame-crop "WIDTHxHEIGHT+X+Y"` and `--frame-size "WIDTHxHEIGHT!"` to adapt a frame source with extra canvas or padding.
- `--screen-geometry "WIDTHxHEIGHT+X+Y"` to place the screenshot inside a different frame.
- `--output-size "WIDTHxHEIGHT"` and `--mask-roundrect "X1,Y1 X2,Y2 RX,RY"` to change the transparent output canvas and device mask.
- `--screen-bg "#F7FAFC"` to set the screen padding color.
- `--chrome "/path/to/chrome-or-chromium"` to override browser discovery.

Use `scripts/verify_images.mjs` after rendering:

```bash
node scripts/verify_images.mjs /path/to/*.png
```

## Store Dimensions

Read `references/store-dimensions.md` when the task involves App Store Connect or Play Console upload requirements. If the store UI shows a different requirement, trust the current store UI and regenerate at that exact size.

## Quality Rules

- Do not hand off files that are only visually nice but dimensionally invalid.
- Do not use a CSS-drawn custom iPhone when the user asked for the actual/approved iPhone frame.
- Do not leave a white/pastel rectangle around transparent phone-frame assets.
- Do not change accepted device/frame style between screenshots in a set.
- Do not mix Play Store and App Store dimensions in the same final folder.
- Do not overwrite App Store-ready screenshots when creating transparent-frame variants.
