# Store Screenshot Assets

A reusable Codex skill for creating and validating App Store and Google Play Store screenshot assets from real app screenshots.

Use it when you need store listing screenshots, feature graphics, device-framed mockups, exact store dimensions, or a quick verification pass before uploading assets to App Store Connect or Google Play Console.

## What It Helps With

- Create App Store and Play Store screenshot assets from supplied app screens.
- Keep App Store, Play Store, and transparent-frame outputs in separate folders.
- Crop source screenshots when system bars would create duplicated status bars.
- Build transparent device-frame mockups from a supplied frame image.
- Verify image dimensions and channels before handoff.
- Visually inspect final outputs before treating them as upload-ready.

## Install

Clone this repository into your Codex skills folder:

```bash
mkdir -p ~/.codex/skills
git clone https://github.com/rishabhverma1993/codex-store-screenshot-assets-skill.git \
  ~/.codex/skills/store-screenshot-assets
```

Then restart Codex or reload skills if your Codex surface requires it.

## Usage

In Codex, attach or point to your screenshots and ask:

```text
Use $store-screenshot-assets to create Play Store screenshots from these app screens, verify dimensions, and save outputs in a separate folder.
```

For App Store screenshots:

```text
Use $store-screenshot-assets to create App Store iPhone screenshots from these app screens. Keep the outputs upload-ready and verify the final dimensions.
```

For transparent device-frame mockups:

```text
Use $store-screenshot-assets to render transparent iPhone-frame mockups from these screenshots using this frame image.
```

## Included Files

```text
store-screenshot-assets/
├── SKILL.md
├── agents/
│   └── openai.yaml
├── references/
│   └── store-dimensions.md
└── scripts/
    ├── render_iphone_transparent.mjs
    └── verify_images.mjs
```

## Scripts

Verify image dimensions and channel data:

```bash
node scripts/verify_images.mjs /path/to/*.png
```

Render a transparent iPhone-frame mockup from a screenshot and a supplied frame image:

```bash
node scripts/render_iphone_transparent.mjs \
  --source "/path/to/app-screenshot.png" \
  --frame-source "/path/to/iphone-frame.png" \
  --output "/path/to/output.png"
```

Useful renderer options:

```bash
--crop "WIDTHxHEIGHT+X+Y"
--frame-crop "WIDTHxHEIGHT+X+Y"
--frame-size "WIDTHxHEIGHT!"
--screen-geometry "WIDTHxHEIGHT+X+Y"
--output-size "WIDTHxHEIGHT"
--mask-roundrect "X1,Y1 X2,Y2 RX,RY"
--screen-bg "#F7FAFC"
--chrome "/path/to/chrome-or-chromium"
```

## Dependencies

The skill instructions can still guide Codex without these scripts, but the included scripts expect:

- Node.js
- ImageMagick, including `magick` and `identify`
- Chrome or Chromium for transparent-frame rendering
- A supplied device frame image when rendering transparent framed mockups

## Notes

Store requirements can change. The skill includes baseline dimensions in `references/store-dimensions.md`, but Codex should verify against the current App Store Connect or Google Play Console UI when upload accuracy matters.

Do not use this skill to invent app UI. It should use supplied screenshots or screenshots captured from the actual app.
