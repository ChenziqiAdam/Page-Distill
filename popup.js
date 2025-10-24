document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const summarizeBtn = document.getElementById('summarize-btn');
  const summaryResult = document.getElementById('summary-result');
  const copyBtn = document.getElementById('copy-btn');
  const exportBtn = document.getElementById('export-btn');
  const restoreBtn = document.getElementById('restore-btn');
  const summaryLength = document.getElementById('summary-length');
  const summaryFormat = document.getElementById('summary-format');
  const operationMode = document.getElementById('operation-mode');
  const loading = document.getElementById('loading');
  const actionsContainer = document.getElementById('actions');
  const notification = document.getElementById('notification');
  const statusIndicator = document.getElementById('status-indicator');
  const modeCards = document.querySelectorAll('.mode-card');
  const progressContainer = document.getElementById('progress-container');
  const progressFill = document.getElementById('progress-fill');
  const progressText = document.getElementById('progress-text');

  // Initialize UI
  initializeUI();

  // Event Listeners
  summarizeBtn.addEventListener('click', generateSummary);
  copyBtn.addEventListener('click', copyToClipboard);
  exportBtn.addEventListener('click', exportSummary);
  restoreBtn.addEventListener('click', restoreOriginalContent);
  
  // Mode card selection
  modeCards.forEach(card => {
    card.addEventListener('click', () => {
      const mode = card.dataset.mode;
      selectMode(mode);
    });
  });

  // Options change handlers
  summaryLength.addEventListener('change', updateButtonText);
  summaryFormat.addEventListener('change', updateButtonText);
  
  // Initialize UI state
  function initializeUI() {
    // Check AI availability
    checkAIAvailability();
    
    // Set default mode
    selectMode('extract');
  }

  // Check if AI is available
  async function checkAIAvailability() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: async () => {
          if (!('Summarizer' in self)) {
            return { available: false, status: 'unsupported' };
          }
          
          try {
            const availability = await Summarizer.availability();
            return {
              available: availability === 'available',
              status: availability
            };
          } catch (error) {
            return { available: false, status: 'error', error: error.message };
          }
        }
      });
      
      const result = results[0].result;
      updateStatusIndicator(result.available, result.status);
    } catch (error) {
      updateStatusIndicator(false, 'error');
    }
  }

  // Update status indicator
  function updateStatusIndicator(isAvailable, status) {
    const statusDot = statusIndicator.querySelector('.status-dot');
    
    if (isAvailable) {
      statusDot.className = 'status-dot available';
      statusIndicator.title = 'AI Ready';
    } else {
      statusDot.className = 'status-dot unavailable';
      
      switch (status) {
        case 'unsupported':
          statusIndicator.title = 'AI Unavailable - Update Chrome to version 138+';
          break;
        case 'downloadable':
          statusDot.className = 'status-dot downloadable';
          statusIndicator.title = 'AI Model needs to be downloaded';
          break;
        case 'downloading':
          statusDot.className = 'status-dot downloading';
          statusIndicator.title = 'AI Model downloading...';
          break;
        default:
          statusIndicator.title = 'AI Unavailable - Check system requirements';
      }
    }
  }

  // Handle mode selection
  function selectMode(mode) {
    // Update visual selection
    modeCards.forEach(card => {
      card.classList.toggle('selected', card.dataset.mode === mode);
    });
    
    // Update hidden select
    operationMode.value = mode;
    
    // Update button text
    updateButtonText();
    
    // Hide restore button if switching modes
    if (mode === 'extract') {
      restoreBtn.classList.add('hidden');
    }
  }

  // Update button text based on current settings
  function updateButtonText() {
    const mode = operationMode.value;
    const format = summaryFormat.value;
    const length = summaryLength.value;
    
    const btnText = document.querySelector('.btn-text');
    const formatText = format === 'key-points' ? 'bullet points' : 'paragraphs';
    
    if (mode === 'replace') {
      btnText.textContent = `Replace with ${length} ${formatText}`;
    } else {
      btnText.textContent = `Extract ${length} ${formatText}`;
    }
  }
  
  // Main function to generate summary
  async function generateSummary() {
    const mode = operationMode.value;
    const isReplaceMode = mode === 'replace';
    
    // Show loading state with progress for replace mode
    showLoading(isReplaceMode);
    
    try {
      // Get current tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (!tab) {
        throw new Error('Could not access the current tab');
      }
      
      // Get user preferences
      const length = summaryLength.value;
      const format = summaryFormat.value;
      
      if (isReplaceMode) {
        // For replace mode, we need to handle progress updates
        const injectionResults = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: replacePageContentWithProgress,
          args: [length, format]
        });
        
        const result = injectionResults[0].result;
        
        // Simulate progress updates for demo (in real implementation, this would come from content script)
        if (result.progress) {
          for (let i = 0; i <= result.progress.total; i++) {
            await new Promise(resolve => setTimeout(resolve, 200)); // Simulate processing time
            const percentage = result.progress.total > 0 ? (i / result.progress.total) * 100 : 100;
            updateProgress(i, result.progress.total, percentage);
          }
        }
        
        // Hide loading state
        hideLoading();
        
        if (result.message.startsWith('Error:')) {
          showError(result.message);
        } else {
          showSuccess(result.message, mode, format);
        }
      } else {
        // For extract mode, use original function
        const injectionResults = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: summarizePage,
          args: [length, format]
        });
        
        const result = injectionResults[0].result;
        
        // Hide loading state
        hideLoading();
        
        if (result.startsWith('Error:')) {
          showError(result);
        } else {
          showSuccess(result, mode, format);
        }
      }
    } catch (error) {
      console.error('Error generating summary:', error);
      hideLoading();
      showError(`Error: ${error.message || 'Failed to generate summary'}`);
    }
  }

  // Show loading state
  function showLoading(showProgress = false) {
    summaryResult.classList.add('hidden');
    loading.classList.remove('hidden');
    actionsContainer.classList.add('hidden');
    summarizeBtn.disabled = true;
    summarizeBtn.classList.add('loading');
    
    if (showProgress) {
      progressContainer.classList.remove('hidden');
      updateProgress(0, 0, 0);
    } else {
      progressContainer.classList.add('hidden');
    }
  }

  // Hide loading state
  function hideLoading() {
    loading.classList.add('hidden');
    progressContainer.classList.add('hidden');
    summaryResult.classList.remove('hidden');
    summarizeBtn.disabled = false;
    summarizeBtn.classList.remove('loading');
  }

  // Update progress indicator
  function updateProgress(processed, total, percentage) {
    if (total > 0) {
      progressFill.style.width = `${percentage}%`;
      progressText.textContent = `Processing ${processed} of ${total} sections...`;
    } else {
      progressFill.style.width = '0%';
      progressText.textContent = 'Initializing...';
    }
  }

  // Show error message
  function showError(message) {
    summaryResult.innerHTML = `
      <div class="error-state">
        <div class="error-icon">✕</div>
        <div class="error-content">
          <h4>Something went wrong</h4>
          <p class="error-message">${message.replace('Error: ', '')}</p>
        </div>
      </div>
    `;
  }

  // Show success result
  function showSuccess(result, mode, format) {
    if (mode === 'replace') {
      summaryResult.innerHTML = `
        <div class="success-state">
          <div class="success-icon">✓</div>
          <div class="success-content">
            <h4>Content replaced successfully!</h4>
            <p>${result}</p>
            <p class="success-tip">Use "Restore" to revert changes.</p>
          </div>
        </div>
      `;
      restoreBtn.classList.remove('hidden');
    } else {
      if (format === 'key-points') {
        summaryResult.innerHTML = `<div class="summary-text">${formatBulletPoints(result)}</div>`;
      } else {
        summaryResult.innerHTML = `<div class="summary-text">${result}</div>`;
      }
    }
    actionsContainer.classList.remove('hidden');
  }
  
  // Restore original content
  async function restoreOriginalContent() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: restoreOriginalPageContent
      });
      
      restoreBtn.classList.add('hidden');
      showNotification('Original content restored', '✓', false);
      
      // Reset to success state
      summaryResult.innerHTML = `
        <div class="success-state">
          <div class="success-icon">↺</div>
          <div class="success-content">
            <h4>Content restored!</h4>
            <p>The original page content has been restored.</p>
          </div>
        </div>
      `;
    } catch (error) {
      console.error('Error restoring content:', error);
      showNotification('Failed to restore content', '✕', true);
    }
  }
  
  // Format bullet points from markdown to HTML
  function formatBulletPoints(text) {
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
      showNotification('Summary copied to clipboard', '✓', false);
    } catch (err) {
      console.error('Failed to copy text:', err);
      showNotification('Failed to copy text', '✕', true);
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
        showNotification('Summary saved', '✓', false);
      });
    } catch (err) {
      console.error('Failed to export summary:', err);
      showNotification('Failed to save summary', '✕', true);
    }
  }
  
  // Enhanced notification system
  function showNotification(message, icon = '✓', isError = false) {
    const notificationIcon = notification.querySelector('.notification-icon');
    const notificationText = notification.querySelector('.notification-text');
    
    notificationIcon.textContent = icon;
    notificationText.textContent = message;
    notification.className = `notification ${isError ? 'error' : 'success'} show`;
    
    setTimeout(() => {
      notification.classList.remove('show');
    }, 3000);
  }
});

/**
 * Restore original page content
 */
function restoreOriginalPageContent() {
  if (!window.originalContent) {
    return;
  }
  
  // Find all elements with original content
  const modifiedElements = document.querySelectorAll('[data-original-id]');
  
  modifiedElements.forEach(element => {
    const elementId = element.getAttribute('data-original-id');
    const originalText = window.originalContent.get(elementId);
    
    if (originalText) {
      // Restore original content
      element.textContent = originalText;
      
      // Remove visual indicators
      element.style.border = '';
      element.style.borderRadius = '';
      element.style.padding = '';
      element.style.backgroundColor = '';
      
      // Remove data attribute
      element.removeAttribute('data-original-id');
    }
  });
  
  // Clear stored content
  window.originalContent.clear();
}

/**
 * Function to replace page content with summaries
 * @param {string} length - Summary length preference
 * @param {string} format - Summary format preference
 * @returns {string} - Success message or error
 */
async function replacePageContent(length = 'medium', format = 'key-points') {
  // Check if the Summarizer API is available
  if (!('Summarizer' in self)) {
    return 'Error: The Summarizer API is not supported in this browser.';
  }
  
  // Check model availability and download if needed
  try {
    const availability = await Summarizer.availability();
    
    if (availability === 'downloadable') {
      return 'Error: AI model needs to be downloaded. Please wait and try again.';
    }
    
    if (availability !== 'available') {
      return `Error: AI model is not available. Status: ${availability}`;
    }
  } catch (error) {
    return `Error: Failed to check AI availability: ${error.message}`;
  }

  // Find text elements suitable for summarization
  function findTextElements() {
    const textElements = [];
    
    // Common selectors for text content
    const selectors = [
      'p', 'div', 'article', 'section', 'main',
      '.content', '.post', '.article-content',
      '[class*="text"]', '[class*="content"]'
    ];
    
    selectors.forEach(selector => {
      const elements = document.querySelectorAll(selector);
      elements.forEach(element => {
        // Skip if element contains other block elements
        const hasBlockChildren = element.querySelector('p, div, section, article, h1, h2, h3, h4, h5, h6');
        
        // Skip navigation, header, footer elements
        const isNavigation = element.closest('nav, header, footer, .nav, .navbar, .menu, .header, .footer');
        
        if (!hasBlockChildren && !isNavigation && element.textContent.trim().length > 100) {
          textElements.push(element);
        }
      });
    });
    
    // Remove duplicates and nested elements
    return textElements.filter((element, index, array) => {
      return !array.some((otherElement, otherIndex) => {
        return otherIndex !== index && otherElement.contains(element);
      });
    });
  }
  
  // Store original content for restoration
  if (!window.originalContent) {
    window.originalContent = new Map();
  }
  
  try {
    // Find all text elements on the page
    const textElements = findTextElements();
    
    if (textElements.length === 0) {
      return 'Error: No suitable text elements found on this page.';
    }
    
    // Create summarizer with download monitoring
    const summarizer = await Summarizer.create({
      type: format === 'key-points' ? 'key-points' : 'tldr',
      format: format === 'key-points' ? 'markdown' : 'plain-text',
      length: length,
      monitor(m) {
        m.addEventListener('downloadprogress', (e) => {
          console.log(`Model download progress: ${Math.round(e.loaded * 100)}%`);
        });
      }
    });
    
    let processedCount = 0;
    
    // Process each text element
    for (const element of textElements) {
      const originalText = element.textContent.trim();
      
      // Only process elements with substantial text
      if (originalText.length > 200) {
        try {
          // Store original content
          const elementId = `element_${Date.now()}_${Math.random()}`;
          element.setAttribute('data-original-id', elementId);
          window.originalContent.set(elementId, originalText);
          
          // Generate summary
          const summary = await summarizer.summarize(originalText);
          
          // Replace content
          if (format === 'key-points') {
            // Convert markdown bullet points to HTML
            const htmlSummary = summary.replace(/^- (.+)$/gm, '• $1');
            element.innerHTML = `<div class="ai-summary">${htmlSummary}</div>`;
          } else {
            element.innerHTML = `<div class="ai-summary">${summary}</div>`;
          }
          
          // Add visual indicator
          element.style.border = '1px solid #4285f4';
          element.style.borderRadius = '4px';
          element.style.padding = '8px';
          element.style.backgroundColor = 'rgba(66, 133, 244, 0.05)';
          
          processedCount++;
        } catch (error) {
          console.warn('Failed to summarize element:', error);
        }
      }
    }
    
    return `Successfully processed ${processedCount} text sections.`;
    
  } catch (error) {
    console.error('Content replacement failed:', error);
    return `Error: ${error.message}`;
  }
}

/**
 * Enhanced function to replace page content with progress tracking
 * @param {string} length - Summary length preference
 * @param {string} format - Summary format preference
 * @returns {object} - Result with progress information
 */
async function replacePageContentWithProgress(length = 'medium', format = 'key-points') {
  // Check if the Summarizer API is available
  if (!('Summarizer' in self)) {
    return { message: 'Error: The Summarizer API is not supported in this browser.' };
  }
  
  // Check model availability and download if needed
  try {
    const availability = await Summarizer.availability();
    
    if (availability === 'downloadable') {
      return { message: 'Error: AI model needs to be downloaded. Please wait and try again.' };
    }
    
    if (availability !== 'available') {
      return { message: `Error: AI model is not available. Status: ${availability}` };
    }
  } catch (error) {
    return { message: `Error: Failed to check AI availability: ${error.message}` };
  }

  // Find text elements suitable for summarization
  function findTextElements() {
    const textElements = [];
    
    // Common selectors for text content
    const selectors = [
      'p', 'div', 'article', 'section', 'main',
      '.content', '.post', '.article-content',
      '[class*="text"]', '[class*="content"]'
    ];
    
    selectors.forEach(selector => {
      const elements = document.querySelectorAll(selector);
      elements.forEach(element => {
        // Skip if element contains other block elements
        const hasBlockChildren = element.querySelector('p, div, section, article, h1, h2, h3, h4, h5, h6');
        
        // Skip navigation, header, footer elements
        const isNavigation = element.closest('nav, header, footer, .nav, .navbar, .menu, .header, .footer');
        
        if (!hasBlockChildren && !isNavigation && element.textContent.trim().length > 100) {
          textElements.push(element);
        }
      });
    });
    
    // Remove duplicates and nested elements
    return textElements.filter((element, index, array) => {
      return !array.some((otherElement, otherIndex) => {
        return otherIndex !== index && otherElement.contains(element);
      });
    });
  }
  
  // Store original content for restoration
  if (!window.originalContent) {
    window.originalContent = new Map();
  }
  
  try {
    // Find all text elements on the page
    const textElements = findTextElements();
    
    if (textElements.length === 0) {
      return { message: 'Error: No suitable text elements found on this page.' };
    }
    
    // Filter elements with substantial text
    const substantialElements = textElements.filter(element => 
      element.textContent.trim().length > 200
    );
    
    if (substantialElements.length === 0) {
      return { message: 'Error: No elements with substantial text found for summarization.' };
    }
    
    // Create summarizer with download monitoring
    const summarizer = await Summarizer.create({
      type: format === 'key-points' ? 'key-points' : 'tldr',
      format: format === 'key-points' ? 'markdown' : 'plain-text',
      length: length,
      monitor(m) {
        m.addEventListener('downloadprogress', (e) => {
          console.log(`Model download progress: ${Math.round(e.loaded * 100)}%`);
        });
      }
    });
    
    let processedCount = 0;
    const totalElements = substantialElements.length;
    
    // Process each text element
    for (let i = 0; i < substantialElements.length; i++) {
      const element = substantialElements[i];
      const originalText = element.textContent.trim();
      
      try {
        // Store original content
        const elementId = `element_${Date.now()}_${Math.random()}`;
        element.setAttribute('data-original-id', elementId);
        window.originalContent.set(elementId, originalText);
        
        // Generate summary
        const summary = await summarizer.summarize(originalText);
        
        // Replace content
        if (format === 'key-points') {
          // Convert markdown bullet points to HTML
          const htmlSummary = summary.replace(/^- (.+)$/gm, '• $1');
          element.innerHTML = `<div class="ai-summary">${htmlSummary}</div>`;
        } else {
          element.innerHTML = `<div class="ai-summary">${summary}</div>`;
        }
        
        // Add visual indicator
        element.style.border = '1px solid #4285f4';
        element.style.borderRadius = '4px';
        element.style.padding = '8px';
        element.style.backgroundColor = 'rgba(66, 133, 244, 0.05)';
        
        processedCount++;
        
        // Add a small delay to show progress
        if (i < substantialElements.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      } catch (error) {
        console.warn('Failed to summarize element:', error);
      }
    }
    
    return { 
      message: `Successfully processed ${processedCount} text sections.`,
      progress: {
        processed: processedCount,
        total: totalElements
      }
    };
    
  } catch (error) {
    console.error('Content replacement failed:', error);
    return { message: `Error: ${error.message}` };
  }
}

/**
 * Function to be injected into the page to extract and summarize content
 * @param {string} length - Summary length preference (short, medium, long)
 * @param {string} format - Summary format preference (paragraph, key-points)
 * @returns {string} - The generated summary or error message
 */
async function summarizePage(length = 'medium', format = 'key-points') {
  // Check if the Summarizer API is available
  if (!('Summarizer' in self)) {
    return 'Error: The Summarizer API is not supported in this browser. Please use Chrome 138+ with AI features enabled.';
  }
  
  // Check model availability and download if needed
  try {
    const availability = await Summarizer.availability();
    
    if (availability === 'downloadable') {
      return 'Error: AI model needs to be downloaded. This may take a few minutes depending on your connection. Please wait and try again.';
    }
    
    if (availability !== 'available') {
      return `Error: AI model is not available. Status: ${availability}. Please check your system requirements.`;
    }
  } catch (error) {
    return `Error: Failed to check AI availability: ${error.message}`;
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
    // Create a summarizer instance with download monitoring
    const summarizer = await Summarizer.create({
      type: format === 'key-points' ? 'key-points' : 'tldr',
      format: format === 'key-points' ? 'markdown' : 'plain-text',
      length: length,
      monitor(m) {
        m.addEventListener('downloadprogress', (e) => {
          console.log(`Model download progress: ${Math.round(e.loaded * 100)}%`);
        });
      }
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