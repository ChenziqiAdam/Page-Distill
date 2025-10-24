# AI Summarizer Chrome Extension

A modern Chrome extension that leverages Chrome's built-in Summarizer API to intelligently summarize web pages. This extension works entirely on-device, ensuring your data stays private while providing powerful AI-powered content summarization.

## ✨ Features

### 🎯 Two Operation Modes
- **Extract Summary**: Generate a comprehensive summary of the page in the popup
- **Replace Content**: Intelligently replace long text sections on the page with their summaries

### 🎛️ Customizable Options
- **Length Control**: Choose between short, medium, or long summaries
- **Format Options**: Get summaries as paragraphs or bullet points
- **Smart Detection**: Automatically identifies and processes suitable text content

### 🔒 Privacy-First
- **100% On-Device Processing**: Uses Chrome's built-in AI - no data sent to external servers
- **Local Storage**: Original content is stored locally for easy restoration
- **No Tracking**: No analytics, cookies, or data collection

### 🎨 Modern Interface
- Clean, intuitive design with visual mode selection
- Real-time AI availability status indicator
- Automatic model download detection
- Smooth animations and responsive layout

## 📋 Requirements

- **Google Chrome**: Version 138 or higher (Stable release)
- **Hardware Requirements**:
  - **Storage**: At least 22 GB free space (for AI model download)
  - **GPU**: VRAM > 4 GB (recommended) OR
  - **CPU**: 16 GB+ RAM and 4+ CPU cores
- **Network**: Unlimited/unmetered connection for initial model download
- **Operating System**: 
  - Windows 10/11
  - macOS 13+ (Ventura or later)
  - Linux
  - ChromeOS (platform 16389.0.0+) on Chromebook Plus devices

## 🚀 Installation

### From Chrome Web Store
(Coming soon - extension under review)

### Manual Installation (Developer Mode)
1. Download or clone this repository:
   ```bash
   git clone [your-repo-url]
   cd summarier
   ```

2. Open Chrome and navigate to `chrome://extensions/`

3. Enable "Developer mode" (toggle in the top-right corner)

4. Click "Load unpacked" and select the extension directory

5. The AI Summarizer icon should appear in your toolbar

### First-Time Setup
When you first use the extension, Chrome may need to download the AI model (Gemini Nano):
- The download is automatic and happens in the background
- Model size is approximately 22 GB
- Download progress is logged in browser console
- Extension will show "downloadable" status until model is ready

## 📖 How to Use

### Extract Mode (Default)
1. Navigate to any web page with substantial text content
2. Click the AI Summarizer extension icon
3. Check the status indicator (green = ready, yellow = downloading, red = unavailable)
4. Select your preferred summary length and format
5. Click "Extract [length] [format]"
6. View the generated summary in the popup
7. Copy to clipboard or save as a text file

### Replace Mode
1. Navigate to a web page you want to shorten
2. Click the extension icon and select "Replace Content" mode
3. Ensure AI status shows as available (green dot)
4. Configure your summary preferences
5. Click "Replace with [length] [format]"
6. Watch as long text sections are intelligently replaced with summaries
7. Use the "Restore" button to revert all changes

### Status Indicators
- 🟢 **Green**: AI model ready
- 🟡 **Yellow**: AI model downloading
- 🔴 **Red**: AI unavailable or unsupported

## 🔧 Technical Details

### AI Technology
- **Summarizer API**: Uses Chrome's native `Summarizer` API (Chrome 138+)
- **Model**: Gemini Nano (downloaded automatically)
- **On-Device Processing**: All summarization happens locally on your device
- **Model Types**: Supports `key-points`, `tldr`, `teaser`, and `headline`
- **Multiple Formats**: Markdown and plain-text output formats

### Model Download
- **Automatic Detection**: Extension checks model availability on startup
- **Download Monitoring**: Progress tracking for model downloads
- **Storage Management**: Model removed if free space drops below 10 GB
- **Network Requirements**: Requires unmetered connection for download

### Content Detection
The extension intelligently identifies summarizable content using:
- Semantic HTML selectors (`article`, `main`, `section`)
- Content-specific class names (`.content`, `.post`, `.article`)
- Length-based filtering (minimum 100-200 characters)
- Navigation/UI element exclusion

## 🛠️ Development

### Project Structure
```
summarier/
├── manifest.json          # Extension configuration
├── popup.html            # Main UI interface
├── popup.js              # Core functionality and content scripts
├── styles.css            # Modern UI styling
├── icons/                # Extension icons
└── README.md            # This file
```

### Key Technologies
- **Manifest V3**: Latest Chrome extension standard
- **Modern CSS**: Custom properties, flexbox, grid layouts
- **Vanilla JavaScript**: No external dependencies
- **Content Scripts**: Dynamic injection for page manipulation

### API Usage
```javascript
// Create summarizer instance
const summarizer = await Summarizer.create({
  type: 'key-points',    // or 'tldr'
  format: 'markdown',    // or 'plain-text'
  length: 'medium'       // short, medium, long
});

// Generate summary
const summary = await summarizer.summarize(text);
```

## 🐛 Troubleshooting

### AI Not Available
- **Update Chrome**: Ensure version 138 or higher
- **Check Hardware**: Verify system meets minimum requirements (22GB storage, adequate RAM/GPU)
- **Network Connection**: Ensure unmetered connection for model download
- **Wait for Download**: Initial model download may take time
- **Restart Chrome**: Try restarting browser after updates

### Model Download Issues
- **Storage Space**: Ensure at least 22 GB free space
- **Network**: Use Wi-Fi or ethernet (not mobile data)
- **Check Status**: Visit `chrome://on-device-internals` for model status
- **Clear Cache**: Try clearing Chrome cache if download fails

### Summarization Fails
- **Content Length**: Page must have minimum ~150 characters of text
- **Complex Layouts**: Some sites may have difficult-to-parse content
- **Model Status**: Ensure model shows as "available" not "downloading"
- **Console Logs**: Check browser console for detailed error messages

## 🚦 Browser Compatibility

| Feature | Chrome 138+ | Other Browsers |
|---------|-------------|----------------|
| Core Functionality | ✅ Full Support | ❌ Not Supported |
| On-Device AI | ✅ Gemini Nano | ❌ API Unavailable |
| Extension APIs | ✅ Manifest V3 | ❌ Different Standards |
| Model Download | ✅ Automatic | ❌ Not Available |

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request. For major changes, please open an issue first to discuss what you would like to change.

## 🔗 Links

- [Chrome Extension Documentation](https://developer.chrome.com/docs/extensions/)
- [Summarizer API Reference](https://developer.chrome.com/docs/ai/summarizer-api)
- [Chrome AI Internals](chrome://on-device-internals)
- [Report Issues](../../issues)

## 📊 Changelog

### v1.0.1 (Current)
- ✨ Added dual-mode operation (Extract/Replace)
- 🎨 Modern UI with visual mode selection
- 🔧 Improved content detection algorithms
- 🛠️ Enhanced error handling and user feedback
- 📱 Responsive design improvements
- 🤖 Added model availability checking and download monitoring
- 📋 Updated Chrome version requirement to 138+

### v1.0.0
- 🚀 Initial release with basic summarization
- 📝 Support for different lengths and formats
- 🔒 Privacy-focused on-device processing

---

Made with ❤️ using Chrome's built-in AI
