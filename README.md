# Simple Image Tools for Obsidian

A simple yet powerful Obsidian plugin that adds a floating toolbar to images, allowing you to quickly resize, align, and add borders to your images directly from the editor (Live Preview and Reading View).

## Features

*   **Resize**: Zoom in/out buttons to adjust image size in 100px increments.
*   **Align**: Quickly align images Left, Center, or Right.
*   **Borders**:
    *   Toggle borders on/off.
    *   Adjust border thickness (Thin, Medium, Thick).
    *   Change border color (Black, White, Red, Green, Blue, Yellow, Purple, Orange).
*   **Non-destructive**: Modifies the Markdown link parameters (e.g., `![[image.png|300]]`, `![[image.png|center|border]]`), keeping your original files untouched.

## Usage

1.  Hover over any image in your note.
2.  A toolbar will appear at the top-left of the image.
3.  **Resize**: Click the `+` or `-` magnifying glass icons.
4.  **Align**: Click the Left, Center, or Right alignment icons.
5.  **Border**: Click the Square icon to open the border menu (Toggle, Thickness).
6.  **Color**: Click the Palette icon to choose a border color.

## Installation

1.  Clone this repository into your vault's `.obsidian/plugins/` directory.
2.  Run `npm install` and `npm run build`.
    *   The compiled plugin code will be output to the `dist/` folder.
3.  Enable "Simple Image Tools" in Obsidian Settings > Community Plugins.

## Development

*   `npm run dev`: Start development build in watch mode (outputs to `dist/main.js`).
*   `npm run build`: Build for production (outputs to `dist/main.js`).

## License

MIT
