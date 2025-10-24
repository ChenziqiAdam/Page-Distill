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
- Smooth animations and responsive layout
- Dark/light theme support through system preferences

## 📋 Requirements

- **Google Chrome**: Version 128 or higher
- **AI Features Enabled**: Device must support Chrome's built-in AI features
- **Modern Hardware**: Sufficient processing power for on-device AI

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

## 📖 How to Use

### Extract Mode (Default)
1. Navigate to any web page with substantial text content
2. Click the AI Summarizer extension icon
3. Select your preferred summary length and format
4. Click "Extract [length] [format]"
5. View the generated summary in the popup
6. Copy to clipboard or save as a text file

### Replace Mode
1. Navigate to a web page you want to shorten
2. Click the extension icon and select "Replace Content" mode
3. Configure your summary preferences
4. Click "Replace with [length] [format]"
5. Watch as long text sections are intelligently replaced with summaries
6. Use the "Restore" button to revert all changes

### Advanced Features
- **Smart Content Detection**: Automatically identifies main content areas
- **Visual Indicators**: Replaced content is highlighted with subtle borders
- **Batch Processing**: Handles multiple text sections simultaneously
- **Error Recovery**: Graceful handling of processing failures

## 🔧 Technical Details

### AI Technology
- **Summarizer API**: Uses Chrome's native `Summarizer` API (Chrome 128+)
- **On-Device Processing**: All summarization happens locally on your device
- **Model Types**: Supports both `key-points` and `tldr` summary types
- **Multiple Formats**: Markdown and plain-text output formats

### Content Detection
The extension intelligently identifies summarizable content using:
- Semantic HTML selectors (`article`, `main`, `section`)
- Content-specific class names (`.content`, `.post`, `.article`)
- Length-based filtering (minimum 100-200 characters)
- Navigation/UI element exclusion

### Data Handling
- **Temporary Storage**: Original content stored in browser memory during session
- **No Persistence**: No data saved to disk or transmitted externally
- **Clean Restoration**: Complete reversal of all page modifications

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
- Ensure Chrome version 128 or higher
- Check system compatibility for AI features
- Restart Chrome if features recently enabled

### Summarization Fails
- Page may not have enough content (minimum ~150 characters)
- Try different content - some sites may have complex layouts
- Check browser console for detailed error messages

### Performance Issues
- Large pages may take longer to process
- Consider using shorter summary lengths
- Close unnecessary tabs to free system resources

## 🚦 Browser Compatibility

| Feature | Chrome 128+ | Other Browsers |
|---------|-------------|----------------|
| Core Functionality | ✅ Full Support | ❌ Not Supported |
| On-Device AI | ✅ Native | ❌ API Unavailable |
| Extension APIs | ✅ Manifest V3 | ❌ Different Standards |

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request. For major changes, please open an issue first to discuss what you would like to change.

## 🔗 Links

- [Chrome Extension Documentation](https://developer.chrome.com/docs/extensions/)
- [Summarizer API Reference](https://developer.chrome.com/docs/ai/summarizer-api)
- [Report Issues](../../issues)

## 📊 Changelog

### v1.0.1 (Current)
- ✨ Added dual-mode operation (Extract/Replace)
- 🎨 Modern UI with visual mode selection
- 🔧 Improved content detection algorithms
- 🛠️ Enhanced error handling and user feedback
- 📱 Responsive design improvements

### v1.0.0
- 🚀 Initial release with basic summarization
- 📝 Support for different lengths and formats
- 🔒 Privacy-focused on-device processing

---

Made with ❤️ using Chrome's built-in AI
