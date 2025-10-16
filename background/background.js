// Background script for CrumbCraft - Advanced Cookie Manager
console.log('CrumbCraft background script loaded');

// Handle installation
chrome.runtime.onInstalled.addListener((details) => {
  console.log('CrumbCraft installed/updated:', details.reason);
});

// Handle messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Background received message:', request.type);
  
  switch (request.type) {
    case 'getCookies':
      handleGetCookies(request, sendResponse);
      return true; // Keep message channel open for async response
      
    case 'setCookie':
      handleSetCookie(request, sendResponse);
      return true;
      
    case 'deleteCookie':
      handleDeleteCookie(request, sendResponse);
      return true;
      
    case 'deleteAllCookies':
      handleDeleteAllCookies(request, sendResponse);
      return true;
      
    case 'getCurrentTab':
      handleGetCurrentTab(sendResponse);
      return true;
      
    default:
      console.warn('Unknown message type:', request.type);
      sendResponse({ error: 'Unknown message type' });
  }
});

// Get all cookies for the current tab
async function handleGetCookies(request, sendResponse) {
  try {
    const cookies = await chrome.cookies.getAll({ url: request.url });
    sendResponse({ success: true, cookies });
  } catch (error) {
    console.error('Error getting cookies:', error);
    sendResponse({ error: error.message });
  }
}

// Set/update a cookie
async function handleSetCookie(request, sendResponse) {
  try {
    const cookieDetails = {
      url: request.url,
      name: request.cookie.name,
      value: request.cookie.value,
      domain: request.cookie.domain,
      path: request.cookie.path || '/',
      secure: request.cookie.secure || false,
      httpOnly: request.cookie.httpOnly || false,
      sameSite: request.cookie.sameSite || 'lax'
    };
    
    // Add expiration if provided
    if (request.cookie.expirationDate) {
      cookieDetails.expirationDate = request.cookie.expirationDate;
    }
    
    const result = await chrome.cookies.set(cookieDetails);
    sendResponse({ success: true, cookie: result });
  } catch (error) {
    console.error('Error setting cookie:', error);
    sendResponse({ error: error.message });
  }
}

// Delete a specific cookie
async function handleDeleteCookie(request, sendResponse) {
  try {
    const deleteDetails = {
      url: request.url,
      name: request.name
    };
    
    if (request.storeId) {
      deleteDetails.storeId = request.storeId;
    }
    
    const result = await chrome.cookies.remove(deleteDetails);
    sendResponse({ success: true, result });
  } catch (error) {
    console.error('Error deleting cookie:', error);
    sendResponse({ error: error.message });
  }
}

// Delete all cookies for the current tab
async function handleDeleteAllCookies(request, sendResponse) {
  try {
    const cookies = await chrome.cookies.getAll({ url: request.url });
    const deletionPromises = cookies.map(cookie => 
      chrome.cookies.remove({
        url: request.url,
        name: cookie.name,
        storeId: cookie.storeId
      })
    );
    
    await Promise.all(deletionPromises);
    sendResponse({ success: true, deletedCount: cookies.length });
  } catch (error) {
    console.error('Error deleting all cookies:', error);
    sendResponse({ error: error.message });
  }
}

// Get current active tab
async function handleGetCurrentTab(sendResponse) {
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tabs.length > 0) {
      sendResponse({ success: true, tab: tabs[0] });
    } else {
      sendResponse({ error: 'No active tab found' });
    }
  } catch (error) {
    console.error('Error getting current tab:', error);
    sendResponse({ error: error.message });
  }
}

// Handle browser action clicks (for browsers without popup support)
chrome.action?.onClicked?.addListener((tab) => {
  console.log('Extension icon clicked on tab:', tab.url);
});