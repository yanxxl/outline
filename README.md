# HTML Outline Generator Firefox Extension

This Firefox extension generates a navigable outline from HTML headings (h1-h6) on any webpage, making it easier to browse and navigate through long articles or documentation.

## Features

- Automatically extracts all headings (h1-h6) from the current page
- Displays a structured outline in a sidebar panel on the right side of the page
- Click any heading in the outline to smoothly scroll to that section
- Highlights the current section in the outline as you scroll through the page
- Toggle the sidebar visibility with the toolbar button
- Clean, responsive design that works with any website

## Installation

1. Open Firefox and navigate to `about:debugging`
2. Click on "This Firefox" in the left sidebar
3. Click "Load Temporary Add-on..."
4. Navigate to the directory containing this extension
5. Select the `manifest.json` file
6. The extension will now be loaded and available in your browser toolbar

## Usage

1. Navigate to any webpage with HTML headings
2. Click the HTML Outline icon in the Firefox toolbar to toggle the sidebar
3. View the generated outline in the sidebar panel on the right side of the page
4. Click any heading in the outline to jump to that section of the page
5. As you scroll through the page, the corresponding heading in the outline will be highlighted
6. Click the close button (×) in the sidebar header or the toolbar icon again to hide the sidebar

## Testing

To test the extension:

1. Load the extension as described above
2. Open the `test.html` file included in this repository
3. Click the extension icon to toggle the sidebar
4. Click on different headings in the outline to navigate
5. Scroll through the page to see the outline highlighting update

## Troubleshooting

If the outline is not showing:

1. Make sure the extension is properly loaded in `about:debugging`
2. Check the browser console for any error messages (Ctrl+Shift+J or Cmd+Option+J)
3. Refresh the page after loading the extension
4. Ensure the page has HTML headings (h1-h6 elements)
5. Try clicking the extension icon twice to toggle the sidebar off and on again
6. Check that the content script is being injected by looking for "HTML Outline" in the page source

## Development

### Project Structure

```
├── manifest.json          # Extension manifest file
├── background/
│   └── background.js      # Background script for handling toolbar button clicks
├── content/
│   ├── content.js         # Content script for extracting headings and managing sidebar
│   └── sidebar.css        # Styles for the sidebar
└── icons/
    ├── icon.svg           # Source icon
    └── README.md          # Icon creation instructions
```

### Customization

You can customize the appearance of the outline by modifying the CSS in `popup/popup.html`.

## Limitations

- This is a temporary addon and will be removed when Firefox restarts
- For permanent installation, the extension needs to be signed by Mozilla

## Contributing

Feel free to fork this repository and submit pull requests with improvements or bug fixes.