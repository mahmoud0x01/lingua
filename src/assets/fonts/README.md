# Roboto (static TTFs)

Font: **Roboto** Regular + Bold, version 2.137 (2017) — upstream Google Fonts commit `724bf98e9f5cb98a1d3d5044f45a2e286b817401` ("roboto: v2.137 added").
Licence: Apache License, Version 2.0 (https://www.apache.org/licenses/LICENSE-2.0).

- `Roboto-Regular.ttf` ← https://raw.githubusercontent.com/google/fonts/724bf98e9f5cb98a1d3d5044f45a2e286b817401/apache/roboto/Roboto-Regular.ttf
- `Roboto-Bold.ttf` ← https://raw.githubusercontent.com/google/fonts/724bf98e9f5cb98a1d3d5044f45a2e286b817401/apache/roboto/Roboto-Bold.ttf

Retrieved: 2026-12-20 (UTC).

These files must stay **static TrueType** (first bytes `00 01 00 00`, glyf outlines). jsPDF cannot embed CFF/OTF (`OTTO`) or variable fonts, so do not replace them with `Roboto[wdth,wght].ttf` or `.otf` builds.
