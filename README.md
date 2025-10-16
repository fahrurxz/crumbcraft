# CrumbCraft - Advanced Cookie Manager

The ultimate cookie management tool for developers. Craft, edit, and control cookies with precision using this powerful browser extension built with modern web technologies.

**Author:** Fahrurxz

## Features

- 🍪 **Advanced Cookie Management**: Create, edit, and delete cookies with professional precision
- 📱 **Modern UI**: Clean, responsive interface with dark/light theme support  
- 📥 **Import/Export**: Support for JSON, Netscape, and Header String formats
- 🔒 **Privacy Focused**: No data collection - everything stays local
- 🌐 **Cross-Browser**: Compatible with Chrome, Firefox, Edge, and Opera
- ⚡ **Fast & Lightweight**: Optimized for performance
- 🛠️ **Developer Friendly**: Perfect for web development and testing
- 🎯 **Precision Control**: Full control over cookie attributes and expiration

## What Makes CrumbCraft Unique?

CrumbCraft isn't just another cookie editor - it's a professional-grade tool designed for developers who need precise control over web cookies:

- **Intelligent UI**: Expandable cookie cards with detailed attribute views
- **Smart Defaults**: Auto-detects domain and sets sensible defaults
- **Batch Operations**: Import/export entire cookie sets
- **Theme Aware**: Beautiful dark and light themes
- **Error Resilient**: Robust error handling and user feedback
- **Cross-Platform**: Works seamlessly across all major browsers

## Installation

### Chrome/Edge
1. Open Chrome/Edge and go to `chrome://extensions/` or `edge://extensions/`
2. Enable "Developer Mode"
3. Click "Load unpacked" and select the extension folder
4. The CrumbCraft icon should appear in your toolbar

### Firefox  
1. Open Firefox and go to `about:debugging`
2. Click "This Firefox"
3. Click "Load Temporary Add-on"
4. Select the `manifest-firefox.json` file
5. The extension will be loaded temporarily

## Usage

1. **View Cookies**: Click the CrumbCraft icon to see all cookies for the current page
2. **Add Cookie**: Click the "➕ Add Cookie" button and fill in the details
3. **Edit Cookie**: Click the edit button (✏️) next to any cookie
4. **Delete Cookie**: Click the delete button (🗑️) next to any cookie
5. **Delete All**: Use the "Delete All" button to remove all cookies for the current domain
6. **Import/Export**: Use the import/export buttons to backup or restore cookies
7. **Theme Toggle**: Switch between light and dark themes with the moon/sun button

## File Structure

```
crumbcraft/
├── manifest.json              # Chrome manifest
├── manifest-firefox.json      # Firefox manifest
├── background/
│   └── background.js          # Background script
├── popup/
│   ├── popup.html            # Main UI
│   ├── popup.css             # Styles
│   └── popup.js              # Main logic
├── lib/
│   ├── browser.js            # Browser detection
│   ├── formatter.js          # Import/export formatting
│   └── storage.js            # Storage utilities
└── icons/
    ├── icon16.svg            # Extension icons
    ├── icon32.svg
    ├── icon48.svg
    └── icon128.svg
```

## Development

### Prerequisites
- A Chromium-based browser (Chrome, Edge, Opera) or Firefox
- Basic knowledge of JavaScript and web extensions

### Getting Started
1. Clone or download this repository
2. Load the extension in your browser (see Installation above)
3. Make changes to the code
4. Refresh the extension in the browser's extension manager
5. Test your changes

### Key Components

- **Background Script**: Handles browser API calls and cookie operations
- **Popup Interface**: Main user interface for the extension
- **Utility Libraries**: Helper functions for formatting, storage, and browser detection

## Browser Compatibility

| Browser | Manifest Version | Status |
|---------|------------------|--------|
| Chrome  | V3               | ✅ Supported |
| Firefox | V2               | ✅ Supported |
| Edge    | V3               | ✅ Supported |
| Opera   | V3               | ✅ Supported |
| Safari  | V2               | 🚧 Untested |

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Security

CrumbCraft:
- Only accesses cookies for the current tab
- Stores settings locally in your browser
- Does not send any data to external servers
- Requires minimal permissions

## Author

**Fahrurxz** - Creator and Developer of CrumbCraft

## Support

If you encounter any issues or have feature requests, please open an issue on the project repository.

## Changelog

### v1.0.0
- Initial release of CrumbCraft
- Advanced cookie CRUD operations
- Multi-format import/export functionality
- Professional dark/light theme support
- Cross-browser compatibility
- Intelligent UI with expandable cookie details