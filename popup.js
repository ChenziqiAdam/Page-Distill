document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const summarizeBtn = document.getElementById('summarize-btn');
  const summaryResult = document.getElementById('summary-result');
  const copyBtn = document.getElementById('copy-btn');
  const exportBtn = document.getElementById('export-btn');
  const summaryLength = document.getElementById('summary-length');
  const summaryFormat = document.getElementById('summary-format');
  const loading = document.getElementById('loading');
  const actionsContainer = document.getElementById('actions');
  const notification = document.getElementById('notification');

  // Event Listeners
  summarizeBtn.addEventListener('click', generateSummary);
  copyBtn.addEventListener('click', copyToClipboard);
  exportBtn.addEventListener('click', exportSummary);
  
  // Main function to generate summary
  async function generateSummary() {
    // Show loading state
    summaryResult.classList.add('hidden');
    loading.classList.remove('hidden');
    actionsContainer.classList.add('hidden');
    
    try {
      // Get current tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (!tab) {
        throw new Error('Could not access the current tab');
      }
      
      // Get user preferences
      const length = summaryLength.value;
      const format = summaryFormat.value;
      
      // Execute script in the context of the tab
      const injectionResults = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: summarizePage,
        args: [length, format]
      });
      
      // Process results
      const result = injectionResults[0].result;
      
      // Hide loading state
      loading.classList.add('hidden');
      summaryResult.classList.remove('hidden');
      
      if (result.startsWith('Error:')) {
        // Show error message
        summaryResult.innerHTML = `<div class="error">${result}</div>`;
      } else {
        // Show summary and action buttons
        if (format === 'key-points') {
          // Convert markdown bullet points to HTML
          summaryResult.innerHTML = formatBulletPoints(result);
        } else {
          summaryResult.textContent = result;
        }
        actionsContainer.classList.remove('hidden');
      }
    } catch (error) {
      console.error('Error generating summary:', error);
      loading.classList.add('hidden');
      summaryResult.classList.remove('hidden');
      summaryResult.innerHTML = `<div class="error">Error: ${error.message || 'Failed to generate summary'}</div>`;
    }
  }
  
  // Format bullet points from markdown to HTML
  function formatBulletPoints(text) {
    // Basic markdown formatting for bullet points
    return text.replace(/^- (.+)$/gm, '<li>$1</li>')
               .replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>')
               .replace(/\n\n/g, '<br>')
               .replace(/(^|\n)# (.+)($|\n)/g, '$1<h3>$2</h3>$3');
  }
  
  // Copy summary to clipboard
  async function copyToClipboard() {
    try {
      const text = summaryResult.innerText;
      await navigator.clipboard.writeText(text);
      showNotification('Summary copied to clipboard');
    } catch (err) {
      console.error('Failed to copy text:', err);
      showNotification('Failed to copy text', true);
    }
  }
  
  // Export summary as text file
  function exportSummary() {
    try {
      const text = summaryResult.innerText;
      const blob = new Blob([text], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      
      chrome.tabs.query({active: true, currentWindow: true}, tabs => {
        const pageTitle = tabs[0]?.title || 'summary';
        const filename = `${pageTitle.substring(0, 30).replace(/[^\w\s]/gi, '_')}_summary.txt`;
        
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        
        URL.revokeObjectURL(url);
        showNotification('Summary saved');
      });
    } catch (err) {
      console.error('Failed to export summary:', err);
      showNotification('Failed to save summary', true);
    }
  }
  
  // Show notification
  function showNotification(message, isError = false) {
    notification.textContent = message;
    notification.className = `notification ${isError ? 'error' : ''} show`;
    
    setTimeout(() => {
      notification.classList.remove('show');
    }, 3000);
  }
});

/**
 * Function to be injected into the page to extract and summarize content
 * @param {string} length - Summary length preference (short, medium, long)
 * @param {string} format - Summary format preference (paragraph, key-points)
 * @returns {string} - The generated summary or error message
 */
async function summarizePage(length = 'medium', format = 'key-points') {
  // Check if the Summarizer API is available
  if (!('Summarizer' in self)) {
    return 'Error: The Summarizer API is not supported in this browser. Please use Chrome 108+ with AI features enabled.';
  }
  
  // Extract meaningful content from the page
  function extractPageContent() {
    // Try to identify the main content container
    const possibleContentElements = [
      document.querySelector('article'),
      document.querySelector('main'),
      document.querySelector('[role="main"]'),
      document.querySelector('.content'),
      document.querySelector('.post'),
      document.querySelector('.article'),
      document.body // Fallback to body if no better container found
    ];
    
    // Use the first non-null element
    const contentElement = possibleContentElements.find(el => el !== null);
    
    // Create a clone to manipulate without affecting the original page
    const clone = contentElement.cloneNode(true);
    
    // Remove elements that typically don't contain useful text
    const elementsToRemove = clone.querySelectorAll(
      'script, style, noscript, iframe, img, svg, nav, header, footer, ' +
      '[role="navigation"], [role="banner"], [role="complementary"], ' +
      '.nav, .navbar, .menu, .header, .footer, .sidebar, .comment, ' +
      '.ad, .ads, .advertisement, .promo'
    );
    
    elementsToRemove.forEach(el => el.remove());
    
    // Get the text content, removing excess whitespace
    return clone.innerText
      .replace(/\s+/g, ' ')
      .trim();
  }
  
  const pageText = extractPageContent();
  
  // Verify we have enough text to summarize
  if (!pageText || pageText.length < 150) {
    return 'Error: Not enough content found on this page to generate a summary.';
  }
  
  try {
    // Map user preferences to API parameters
    const apiFormatMap = {
      'paragraph': 'paragraph',
      'key-points': 'key-points'
    };
    
    // Create a summarizer instance with appropriate settings
    const summarizer = await Summarizer.create({
      type: apiFormatMap[format] || 'key-points',
      format: format === 'key-points' ? 'markdown' : 'text',
      length: length
    });
    
    // Generate the summary
    let summary = await summarizer.summarize(pageText);
    
    // Add metadata to the summary
    const pageTitle = document.title;
    const pageUrl = window.location.href;
    
    if (format === 'key-points') {
      // For bullet points format
      summary = `# Summary of "${pageTitle}"\n\n${summary}\n\nSource: ${pageUrl}`;
    } else {
      // For paragraph format
      summary = `Summary of "${pageTitle}"\n\n${summary}\n\nSource: ${pageUrl}`;
    }
    
    return summary;
    
  } catch (error) {
    console.error('Summarization failed:', error);
    return `Error: ${error.message}. This might be due to hardware limitations or the page content type.`;
  }
}