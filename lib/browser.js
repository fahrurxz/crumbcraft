// Browser detection and compatibility utilities
export class BrowserDetector {
  
  constructor() {
    this.browserInfo = this.detectBrowser();
  }

  // Detect current browser
  detectBrowser() {
    const userAgent = navigator.userAgent;
    const isChrome = /Chrome/.test(userAgent) && /Google Inc/.test(navigator.vendor);
    const isFirefox = /Firefox/.test(userAgent);
    const isEdge = /Edg/.test(userAgent);
    const isOpera = /OPR/.test(userAgent) || /Opera/.test(userAgent);
    const isSafari = /Safari/.test(userAgent) && /Apple Computer/.test(navigator.vendor);

    let browser = 'unknown';
    if (isChrome && !isEdge && !isOpera) browser = 'chrome';
    else if (isFirefox) browser = 'firefox';
    else if (isEdge) browser = 'edge';
    else if (isOpera) browser = 'opera';
    else if (isSafari) browser = 'safari';

    return {
      name: browser,
      isChrome: browser === 'chrome',
      isFirefox: browser === 'firefox',
      isEdge: browser === 'edge',
      isOpera: browser === 'opera',
      isSafari: browser === 'safari',
      version: this.getBrowserVersion(userAgent),
      supportsManifestV3: browser === 'chrome' || browser === 'edge'
    };
  }

  // Get browser version
  getBrowserVersion(userAgent) {
    let version = 'unknown';
    
    if (this.browserInfo?.name === 'chrome') {
      const match = userAgent.match(/Chrome\/(\d+)/);
      if (match) version = match[1];
    } else if (this.browserInfo?.name === 'firefox') {
      const match = userAgent.match(/Firefox\/(\d+)/);
      if (match) version = match[1];
    } else if (this.browserInfo?.name === 'edge') {
      const match = userAgent.match(/Edg\/(\d+)/);
      if (match) version = match[1];
    } else if (this.browserInfo?.name === 'opera') {
      const match = userAgent.match(/OPR\/(\d+)/);
      if (match) version = match[1];
    } else if (this.browserInfo?.name === 'safari') {
      const match = userAgent.match(/Version\/(\d+)/);
      if (match) version = match[1];
    }
    
    return version;
  }

  // Check if browser supports specific API
  supportsAPI(apiName) {
    const apis = {
      'cookies': !!chrome?.cookies,
      'storage': !!chrome?.storage,
      'tabs': !!chrome?.tabs,
      'notifications': !!chrome?.notifications,
      'contextMenus': !!chrome?.contextMenus,
      'webRequest': !!chrome?.webRequest,
      'permissions': !!chrome?.permissions,
      'clipboardWrite': !!navigator?.clipboard?.writeText,
      'serviceWorker': this.browserInfo.supportsManifestV3
    };

    return apis[apiName] || false;
  }

  // Get appropriate manifest version
  getManifestVersion() {
    return this.browserInfo.supportsManifestV3 ? 3 : 2;
  }

  // Get browser-specific action API
  getActionAPI() {
    if (this.browserInfo.supportsManifestV3) {
      return chrome.action;
    } else {
      return chrome.browserAction;
    }
  }

  // Check if running in extension context
  isExtensionContext() {
    return !!(chrome && chrome.runtime && chrome.runtime.id);
  }

  // Check if running in popup
  isPopupContext() {
    return window.location.protocol === 'chrome-extension:' || 
           window.location.protocol === 'moz-extension:';
  }

  // Get extension URL
  getExtensionURL(path = '') {
    if (chrome.runtime && chrome.runtime.getURL) {
      return chrome.runtime.getURL(path);
    }
    return path;
  }

  // Check if URL is accessible (not restricted)
  isAccessibleURL(url) {
    const restrictedPatterns = [
      /^chrome:\/\//,
      /^chrome-extension:\/\//,
      /^moz-extension:\/\//,
      /^about:/,
      /^edge:\/\//,
      /^opera:\/\//,
      /^safari-extension:\/\//
    ];

    return !restrictedPatterns.some(pattern => pattern.test(url));
  }

  // Get compatible storage API
  getStorageAPI() {
    if (chrome.storage) {
      return chrome.storage.local || chrome.storage.sync;
    }
    return null;
  }

  // Browser-specific cookie handling
  getCookieAPI() {
    return chrome.cookies;
  }

  // Get platform information
  getPlatformInfo() {
    return new Promise((resolve) => {
      if (chrome.runtime && chrome.runtime.getPlatformInfo) {
        chrome.runtime.getPlatformInfo(resolve);
      } else {
        // Fallback detection
        const platform = navigator.platform.toLowerCase();
        let os = 'unknown';
        
        if (platform.includes('win')) os = 'win';
        else if (platform.includes('mac')) os = 'mac';
        else if (platform.includes('linux')) os = 'linux';
        else if (platform.includes('android')) os = 'android';
        else if (platform.includes('iphone') || platform.includes('ipad')) os = 'ios';

        resolve({
          os: os,
          arch: navigator.platform.includes('64') ? 'x86-64' : 'x86-32',
          nacl_arch: 'x86-64'
        });
      }
    });
  }

  // Feature detection
  getFeatureSupport() {
    return {
      // Cookie features
      sameSiteCookie: this.browserInfo.name !== 'safari' || parseInt(this.browserInfo.version) >= 13,
      partitionedCookies: this.browserInfo.isChrome && parseInt(this.browserInfo.version) >= 118,
      
      // Storage features
      storageArea: this.supportsAPI('storage'),
      unlimitedStorage: this.browserInfo.isFirefox,
      
      // UI features
      browserAction: !this.browserInfo.supportsManifestV3,
      action: this.browserInfo.supportsManifestV3,
      contextMenus: this.supportsAPI('contextMenus'),
      notifications: this.supportsAPI('notifications'),
      
      // Security features
      csp: true,
      cors: true,
      
      // Modern APIs
      clipboardAPI: this.supportsAPI('clipboardWrite'),
      webComponents: 'customElements' in window,
      modules: 'noModule' in HTMLScriptElement.prototype
    };
  }

  // Get browser info for debugging
  getDebugInfo() {
    return {
      browser: this.browserInfo,
      features: this.getFeatureSupport(),
      userAgent: navigator.userAgent,
      language: navigator.language,
      platform: navigator.platform,
      cookieEnabled: navigator.cookieEnabled,
      extensionId: chrome?.runtime?.id,
      manifestVersion: this.getManifestVersion()
    };
  }
}