# Indesign_PDFswitcher

An Adobe InDesign ExtendScript panel for browsing pages of embedded multi-page PDFs.

## Features

- Opens only when a frame containing an embedded PDF is selected
- Displays the filename and current page number
- ◀ / ▶ buttons to navigate pages
- Close with ESC
- Detects last page automatically

## Installation

Copy `PDFswitcher_panel.jsx` to your InDesign Scripts Panel folder:

```
~/Library/Preferences/Adobe InDesign/Version XX.0/<locale>/Scripts/Scripts Panel/
```

## Usage

1. Select a frame containing a multi-page embedded PDF
2. Run the script (double-click in Scripts Panel or assign a keyboard shortcut)
3. Use ◀ / ▶ to browse pages
4. Close with ESC

## Notes

- Based on original concept by JR Boulay (2010) — http://abracadabraPDF.net
- Requires InDesign CS6 or later
- Uses `Window("dialog")` — InDesign does not support persistent non-modal ScriptUI palettes from scripts

## License

MIT
