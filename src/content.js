// content.js: Handles DOM interaction, selection, and color extraction.

// Clear any stale selection data when the script is first injected into a page.
chrome.storage.local.remove('selectionData');

/**
 * Debounces a function to limit the rate at which it gets called.
 * @param {Function} func - The function to debounce.
 * @param {number} wait - The delay in milliseconds.
 * @returns {Function} The debounced function.
 */
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Recursively finds the active selection, traversing through nested Shadow DOMs.
 * @param {Document|ShadowRoot} root - The starting document or shadow root.
 * @returns {Selection|null} The active selection object or null.
 */
function getActiveSelection(root = document) {
  console.log('getActiveSelection: Searching for selection in root:', root);
  const activeElement = root.activeElement;
  if (!activeElement) {
    const selection = root.getSelection();
    console.log('getActiveSelection: No active element, returning root selection:', selection);
    return selection;
  }

  // Check if the active element is a text input.
  if (activeElement instanceof HTMLInputElement || activeElement instanceof HTMLTextAreaElement) {
    // Standard selections in inputs/textareas are not handled by the general selection API.
    // The specific handlers for inputs/textareas will deal with these.
    console.log('getActiveSelection: Active element is an input/textarea, returning null.');
    return null;
  }

  if (activeElement.shadowRoot) {
    console.log('getActiveSelection: Traversing into Shadow DOM of:', activeElement);
    return getActiveSelection(activeElement.shadowRoot);
  } else {
    const selection = root.getSelection();
    console.log('getActiveSelection: Found active selection:', selection);
    return selection;
  }
}

/**
 * Traverses up the DOM from a given element to find the first non-transparent background color.
 * @param {HTMLElement} element - The element to start searching from.
 * @returns {string} The computed background color.
 */
function findBackgroundColor(element) {
  let current = element;
  console.log('findBackgroundColor: Starting search from element:', element);
  while (current) {
    const style = window.getComputedStyle(current);
    const bgColor = style.backgroundColor;

    if (bgColor && bgColor !== 'rgba(0, 0, 0, 0)' && bgColor !== 'transparent') {
      console.log('findBackgroundColor: Found color', bgColor, 'on element:', current);
      return bgColor;
    }

    if (current === document.body) {
      // If we reach the body and it's transparent, default to a sensible color.
      console.log('findBackgroundColor: Reached body, defaulting to white.');
      return 'rgb(255, 255, 255)';
    }

    current = current.parentElement;
  }

  console.log('findBackgroundColor: No background color found, defaulting to white.');
  return 'rgb(255, 255, 255)'; // Default to white as a fallback.
}

/**
 * Handles selection within input and textarea elements.
 */
function handleInputElementSelection() {
  console.log('handleInputElementSelection: Starting....');
  const activeElement = document.activeElement;

  if (activeElement instanceof HTMLInputElement || activeElement instanceof HTMLTextAreaElement) {
    if (activeElement.selectionStart !== activeElement.selectionEnd) {
      const selectedText = activeElement.value.substring(
        activeElement.selectionStart,
        activeElement.selectionEnd
      ).trim();

      if (selectedText) {
        console.log('handleInputElementSelection: Found selection in input/textarea:', selectedText);
        const style = window.getComputedStyle(activeElement);
        const textColor = style.color;
        const backgroundColor = findBackgroundColor(activeElement);

        const selectionData = {
          textColor,
          backgroundColor,
          selectedText,
          isFromInput: true, // Flag to differentiate from standard selection
        };

        console.log('handleInputElementSelection: Storing selection data:', selectionData);
        chrome.storage.local.set({ selectionData });
        return;
      }
    }
  }

  // If we reach here, there's no active input selection, so we clear the data.
  // This is a direct check rather than relying on handleSelectionChange.
  chrome.storage.local.get('selectionData', (result) => {
    if (result.selectionData && result.selectionData.isFromInput) {
      console.log('handleInputElementSelection: Clearing stale input selection data.');
      chrome.storage.local.remove('selectionData');
    }
  });
}

/**
 * Handles standard text selection on the page, including in Shadow DOMs.
 */
function handleStandardSelection() {
  console.log('handleStandardSelection: Starting....');

  const activeElement = document.activeElement;
  if (activeElement instanceof HTMLInputElement || activeElement instanceof HTMLTextAreaElement) {
    console.log('ALready handles in handleInputElementSelection, returning');
    return;
  }

  const selection = getActiveSelection();
  if (selection && !selection.isCollapsed && selection.toString().trim() !== '') {
    console.log('handleStandardSelection: Detected selection:', selection.toString().trim());
    try {
      const range = selection.getRangeAt(0);
      const walker = document.createTreeWalker(
        range.commonAncestorContainer,
        NodeFilter.SHOW_TEXT,
        {
          acceptNode: (n) => {
            return range.intersectsNode(n)
              ? NodeFilter.FILTER_ACCEPT
              : NodeFilter.FILTER_REJECT;
          },
        }
      );

      const node = walker.nextNode() || range.startContainer;
      const parentElement =
        node.nodeType === Node.TEXT_NODE
          ? node.parentElement
          : node instanceof Element
          ? node
          : null;

      if (parentElement) {
        const style = window.getComputedStyle(parentElement);
        const textColor = style.color;
        const backgroundColor = findBackgroundColor(parentElement);

        const selectionData = {
          textColor,
          backgroundColor,
          selectedText: selection.toString().trim(),
        };

        console.log('handleStandardSelection: Storing selection data:', selectionData);
        chrome.storage.local.set({ selectionData });
        return;
      }
    } catch (e) {
      console.error('Error handling standard selection:', e);
      // Fallback or exit if range is invalid
    }
  } else {
    console.log('handleStandardSelection: No active selection or selection is empty.');
  }

  // If the selection is empty or cleared, and it's not from a debounced input handler
  // about to save data, clear the selection data.
  chrome.storage.local.get(['isPopupOpening', 'selectionData'], (result) => {
    if (result.isPopupOpening) {
      console.log('handleStandardSelection: Popup is opening, preserving selection data for now.');
      chrome.storage.local.remove('isPopupOpening');
    } else if (result.selectionData && !result.selectionData.isFromInput) {
      // Only clear if it's a standard selection, to avoid race conditions with input handler.
      console.log('handleStandardSelection: Clearing stale standard selection data.');
      chrome.storage.local.remove('selectionData');
    }
  });
}

// Attach event listeners for selection changes.
// The debounce time is crucial for performance and stability.
const debouncedHandleStandardSelection = debounce(handleStandardSelection, 200);
const debouncedHandleInputElementSelection = debounce(handleInputElementSelection, 200);

document.addEventListener('selectionchange', debouncedHandleStandardSelection);
document.addEventListener('mouseup', debouncedHandleInputElementSelection);
document.addEventListener('keyup', debouncedHandleInputElementSelection);

// Listen for messages from the popup to get selection data.
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('onMessage: Received message:', message);
  if (!chrome.runtime?.id) {
    console.log('onMessage: Extension context invalidated, ignoring message.');
    return; // Exit if the extension context is invalidated.
  }

  if (message.action === 'getSelectionData') {
    console.log('onMessage: Action is getSelectionData. Retrieving from storage.');
    chrome.storage.local.get('selectionData', (result) => {
      if (chrome.runtime.lastError) {
        console.error('onMessage: Error retrieving selection data:', chrome.runtime.lastError.message);
        sendResponse({ status: 'error', message: 'Failed to retrieve data.' });
      } else if (result.selectionData) {
        console.log('onMessage: Found selection data, sending success response:', result.selectionData);
        sendResponse({ status: 'success', data: result.selectionData });
      } else {
        console.log('onMessage: No selection data found, sending no_selection response.');
        sendResponse({ status: 'no_selection' });
      }
    });
    return true; // Indicates an asynchronous response.
  }
});
