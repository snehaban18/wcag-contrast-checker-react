chrome.runtime.onInstalled.addListener(() => {
  // Clear all storage to ensure a clean state on install/update.
  chrome.storage.local.clear();

  // Create the context menu item.
  chrome.contextMenus.create({
    id: "checkContrastMenuItem",
    title: "Check Color Contrast",
    contexts: ["selection"]
  });
});

/**
 * Handles the context menu click.
 * It preserves the selection because the focus does not leave the page.
 */
chrome.contextMenus.onClicked.addListener((info, _tab) => {
  if (info.menuItemId === "checkContrastMenuItem" && info.selectionText) {
    chrome.action.openPopup();
  }
});

/**
 * Handles the toolbar icon click, as clicking the icon clears the selection on the page.
 * To work around this, set a flag before opening the popup.
 * The content script will see this flag and know not to clear the selection data.
 */
chrome.action.onClicked.addListener((_tab) => {
  chrome.runtime.getViews({ type: 'popup' }, (views) => {
    if (views.length === 0) {
      // No popup is open, so set the flag and open it.
      chrome.storage.local.set({ isPopupOpening: true }, () => {
        chrome.action.openPopup();
      });
    }
  });
});
