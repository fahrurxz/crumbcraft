// CrumbCraft - Advanced Cookie Manager Popup Script
import { CookieFormatter } from '../lib/formatter.js';
import { StorageManager } from '../lib/storage.js';

class CrumbCraft {
  constructor() {
    this.currentTab = null;
    this.cookies = [];
    this.isEditing = false;
    this.editingCookie = null;
    this.storage = new StorageManager();
    this.formatter = new CookieFormatter();
    
    // Initialize the app
    this.init();
  }

  async init() {
    try {
      // Load settings and theme
      await this.loadSettings();
      
      // Get current tab
      await this.getCurrentTab();
      
      // Load cookies
      await this.loadCookies();
      
      // Setup event listeners
      this.setupEventListeners();
      
      // Hide loading state
      document.getElementById('loading').style.display = 'none';
      
    } catch (error) {
      console.error('Failed to initialize CrumbCraft:', error);
      this.showToast('Failed to initialize CrumbCraft', 'error');
    }
  }

  async loadSettings() {
    const settings = await this.storage.get('settings');
    if (settings?.theme) {
      document.body.setAttribute('data-theme', settings.theme);
      this.updateThemeButton(settings.theme);
    }
  }

  async getCurrentTab() {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage({ type: 'getCurrentTab' }, (response) => {
        if (response.success) {
          this.currentTab = response.tab;
          this.updateDomainDisplay();
          resolve();
        } else {
          console.error('Failed to get current tab:', response.error);
          resolve();
        }
      });
    });
  }

  updateDomainDisplay() {
    const domainEl = document.getElementById('current-domain');
    if (this.currentTab) {
      const url = new URL(this.currentTab.url);
      domainEl.textContent = url.hostname;
    } else {
      domainEl.textContent = 'Unknown domain';
    }
  }

  async loadCookies() {
    if (!this.currentTab) return;

    return new Promise((resolve) => {
      chrome.runtime.sendMessage({ 
        type: 'getCookies', 
        url: this.currentTab.url 
      }, (response) => {
        if (response.success) {
          this.cookies = response.cookies;
          this.renderCookieList();
        } else {
          console.error('Failed to load cookies:', response.error);
          this.showToast('Failed to load cookies', 'error');
        }
        resolve();
      });
    });
  }

  renderCookieList() {
    const listContainer = document.getElementById('cookie-list');
    const noDataContainer = document.getElementById('no-cookies');
    
    if (this.cookies.length === 0) {
      listContainer.innerHTML = '';
      noDataContainer.style.display = 'block';
      return;
    }

    noDataContainer.style.display = 'none';
    
    listContainer.innerHTML = this.cookies.map((cookie, index) => `
      <div class="cookie-item" data-index="${index}">
        <div class="cookie-header">
          <div class="cookie-expand">▶</div>
          <div class="cookie-info">
            <div class="cookie-name">${this.escapeHtml(cookie.name)}</div>
            <div class="cookie-value">${this.escapeHtml(this.truncateValue(cookie.value))}</div>
          </div>
          <div class="cookie-actions">
            <button class="cookie-btn edit" title="Edit" data-action="edit">✏️</button>
            <button class="cookie-btn delete" title="Delete" data-action="delete">🗑️</button>
          </div>
        </div>
        <div class="cookie-details">
          <div class="cookie-detail-grid">
            <div class="cookie-detail">
              <div class="cookie-detail-label">Domain</div>
              <div class="cookie-detail-value">${this.escapeHtml(cookie.domain)}</div>
            </div>
            <div class="cookie-detail">
              <div class="cookie-detail-label">Path</div>
              <div class="cookie-detail-value">${this.escapeHtml(cookie.path)}</div>
            </div>
            <div class="cookie-detail">
              <div class="cookie-detail-label">Expires</div>
              <div class="cookie-detail-value">${this.formatExpiration(cookie.expirationDate)}</div>
            </div>
            <div class="cookie-detail">
              <div class="cookie-detail-label">SameSite</div>
              <div class="cookie-detail-value">${cookie.sameSite || 'None'}</div>
            </div>
          </div>
          <div class="cookie-flags">
            ${cookie.secure ? '<span class="cookie-flag secure">Secure</span>' : ''}
            ${cookie.httpOnly ? '<span class="cookie-flag httponly">HttpOnly</span>' : ''}
            ${cookie.session ? '<span class="cookie-flag">Session</span>' : ''}
          </div>
          <div class="cookie-detail" style="margin-top: 12px;">
            <div class="cookie-detail-label">Full Value</div>
            <div class="cookie-detail-value" style="word-break: break-all;">${this.escapeHtml(cookie.value)}</div>
          </div>
        </div>
      </div>
    `).join('');
  }

  setupEventListeners() {
    // Theme toggle
    document.getElementById('theme-toggle').addEventListener('click', () => {
      this.toggleTheme();
    });

    // Add cookie button
    document.getElementById('add-cookie-btn').addEventListener('click', () => {
      this.showCookieModal();
    });

    document.getElementById('add-first-cookie').addEventListener('click', () => {
      this.showCookieModal();
    });

    // Import/Export buttons
    document.getElementById('import-btn').addEventListener('click', () => {
      this.showImportModal();
    });

    document.getElementById('export-btn').addEventListener('click', () => {
      this.showExportModal();
    });

    // Delete all button
    document.getElementById('delete-all-btn').addEventListener('click', () => {
      this.deleteAllCookies();
    });

    // Cookie list interactions
    document.getElementById('cookie-list').addEventListener('click', (e) => {
      const cookieItem = e.target.closest('.cookie-item');
      if (!cookieItem) return;

      const index = parseInt(cookieItem.dataset.index);
      const action = e.target.dataset.action;

      if (action === 'edit') {
        this.editCookie(index);
      } else if (action === 'delete') {
        this.deleteCookie(index);
      } else if (e.target.closest('.cookie-header') && !e.target.closest('.cookie-actions')) {
        this.toggleCookieExpansion(cookieItem);
      }
    });

    // Modal event listeners
    this.setupModalEventListeners();
  }

  setupModalEventListeners() {
    // Cookie modal
    const cookieModal = document.getElementById('cookie-modal');
    const closeModal = document.getElementById('close-modal');
    const cancelBtn = document.getElementById('cancel-btn');
    const cookieForm = document.getElementById('cookie-form');

    closeModal.addEventListener('click', () => this.hideCookieModal());
    cancelBtn.addEventListener('click', () => this.hideCookieModal());
    cookieForm.addEventListener('submit', (e) => this.handleCookieSubmit(e));

    // Import/Export modal
    const ieModal = document.getElementById('import-export-modal');
    const closeIEModal = document.getElementById('close-ie-modal');
    const cancelImport = document.getElementById('cancel-import');
    const doImport = document.getElementById('do-import');
    const closeExport = document.getElementById('close-export');
    const copyExport = document.getElementById('copy-export');

    closeIEModal.addEventListener('click', () => this.hideImportExportModal());
    cancelImport.addEventListener('click', () => this.hideImportExportModal());
    closeExport.addEventListener('click', () => this.hideImportExportModal());
    doImport.addEventListener('click', () => this.handleImport());
    copyExport.addEventListener('click', () => this.copyExportData());

    // Click outside to close modals
    cookieModal.addEventListener('click', (e) => {
      if (e.target === cookieModal) this.hideCookieModal();
    });

    ieModal.addEventListener('click', (e) => {
      if (e.target === ieModal) this.hideImportExportModal();
    });
  }

  async toggleTheme() {
    const currentTheme = document.body.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    document.body.setAttribute('data-theme', newTheme);
    this.updateThemeButton(newTheme);
    
    // Save theme preference
    await this.storage.set('settings', { theme: newTheme });
  }

  updateThemeButton(theme) {
    const themeBtn = document.getElementById('theme-toggle');
    themeBtn.textContent = theme === 'light' ? '🌙' : '☀️';
  }

  showCookieModal(cookie = null) {
    this.isEditing = !!cookie;
    this.editingCookie = cookie;

    const modal = document.getElementById('cookie-modal');
    const title = document.getElementById('modal-title');
    const form = document.getElementById('cookie-form');

    title.textContent = this.isEditing ? 'Edit Cookie' : 'Add Cookie';
    
    // Fill form with cookie data or defaults
    this.fillCookieForm(cookie);
    
    modal.style.display = 'flex';
    document.getElementById('cookie-name').focus();
  }

  fillCookieForm(cookie) {
    const form = document.getElementById('cookie-form');
    
    if (cookie) {
      form.name.value = cookie.name;
      form.value.value = cookie.value;
      form.domain.value = cookie.domain;
      form.path.value = cookie.path;
      form.secure.checked = cookie.secure;
      form.httpOnly.checked = cookie.httpOnly;
      form.sameSite.value = cookie.sameSite || 'lax';
      
      if (cookie.expirationDate) {
        const date = new Date(cookie.expirationDate * 1000);
        form.expires.value = date.toISOString().slice(0, 16);
      }
    } else {
      form.reset();
      form.path.value = '/';
      form.sameSite.value = 'lax';
      
      // Auto-fill domain from current tab
      if (this.currentTab) {
        const url = new URL(this.currentTab.url);
        form.domain.value = url.hostname;
      }
    }
  }

  hideCookieModal() {
    document.getElementById('cookie-modal').style.display = 'none';
    this.isEditing = false;
    this.editingCookie = null;
  }

  async handleCookieSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    
    const cookieData = {
      name: formData.get('name').trim(),
      value: formData.get('value') || '',
      domain: formData.get('domain').trim(),
      path: formData.get('path').trim() || '/',
      secure: formData.has('secure'),
      httpOnly: formData.has('httpOnly'),
      sameSite: formData.get('sameSite')
    };

    // Handle expiration date
    const expires = formData.get('expires');
    if (expires) {
      cookieData.expirationDate = Math.floor(new Date(expires).getTime() / 1000);
    }

    // Validate required fields
    if (!cookieData.name) {
      this.showToast('Cookie name is required', 'error');
      return;
    }

    try {
      await this.saveCookie(cookieData);
      this.hideCookieModal();
      this.showToast(this.isEditing ? 'Cookie updated' : 'Cookie created', 'success');
      await this.loadCookies();
    } catch (error) {
      console.error('Failed to save cookie:', error);
      this.showToast('Failed to save cookie', 'error');
    }
  }

  async saveCookie(cookieData) {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({
        type: 'setCookie',
        url: this.currentTab.url,
        cookie: cookieData
      }, (response) => {
        if (response.success) {
          resolve(response.cookie);
        } else {
          reject(new Error(response.error));
        }
      });
    });
  }

  editCookie(index) {
    const cookie = this.cookies[index];
    this.showCookieModal(cookie);
  }

  async deleteCookie(index) {
    const cookie = this.cookies[index];
    
    if (!confirm(`Delete cookie "${cookie.name}"?`)) {
      return;
    }

    try {
      await new Promise((resolve, reject) => {
        chrome.runtime.sendMessage({
          type: 'deleteCookie',
          url: this.currentTab.url,
          name: cookie.name,
          storeId: cookie.storeId
        }, (response) => {
          if (response.success) {
            resolve();
          } else {
            reject(new Error(response.error));
          }
        });
      });

      this.showToast('Cookie deleted', 'success');
      await this.loadCookies();
    } catch (error) {
      console.error('Failed to delete cookie:', error);
      this.showToast('Failed to delete cookie', 'error');
    }
  }

  async deleteAllCookies() {
    if (this.cookies.length === 0) {
      this.showToast('No cookies to delete', 'warning');
      return;
    }

    if (!confirm(`Delete all ${this.cookies.length} cookies for this domain?`)) {
      return;
    }

    try {
      await new Promise((resolve, reject) => {
        chrome.runtime.sendMessage({
          type: 'deleteAllCookies',
          url: this.currentTab.url
        }, (response) => {
          if (response.success) {
            resolve();
          } else {
            reject(new Error(response.error));
          }
        });
      });

      this.showToast('All cookies deleted', 'success');
      await this.loadCookies();
    } catch (error) {
      console.error('Failed to delete all cookies:', error);
      this.showToast('Failed to delete cookies', 'error');
    }
  }

  toggleCookieExpansion(cookieItem) {
    cookieItem.classList.toggle('expanded');
  }

  showImportModal() {
    const modal = document.getElementById('import-export-modal');
    const title = document.getElementById('ie-modal-title');
    const importSection = document.getElementById('import-section');
    const exportSection = document.getElementById('export-section');

    title.textContent = 'Import Cookies';
    importSection.style.display = 'block';
    exportSection.style.display = 'none';
    
    document.getElementById('import-data').value = '';
    modal.style.display = 'flex';
  }

  showExportModal() {
    const modal = document.getElementById('import-export-modal');
    const title = document.getElementById('ie-modal-title');
    const importSection = document.getElementById('import-section');
    const exportSection = document.getElementById('export-section');

    title.textContent = 'Export Cookies';
    importSection.style.display = 'none';
    exportSection.style.display = 'block';
    
    this.updateExportData();
    modal.style.display = 'flex';
  }

  hideImportExportModal() {
    document.getElementById('import-export-modal').style.display = 'none';
  }

  updateExportData() {
    const format = document.getElementById('export-format').value;
    const exportData = document.getElementById('export-data');
    
    try {
      let formattedData;
      switch (format) {
        case 'json':
          formattedData = this.formatter.toJson(this.cookies);
          break;
        case 'netscape':
          formattedData = this.formatter.toNetscape(this.cookies);
          break;
        case 'headerstring':
          formattedData = this.formatter.toHeaderString(this.cookies);
          break;
        default:
          formattedData = JSON.stringify(this.cookies, null, 2);
      }
      exportData.value = formattedData;
    } catch (error) {
      console.error('Export formatting error:', error);
      exportData.value = 'Error formatting cookies';
    }
  }

  async handleImport() {
    const format = document.getElementById('import-format').value;
    const importData = document.getElementById('import-data').value.trim();
    
    if (!importData) {
      this.showToast('Please enter cookie data to import', 'warning');
      return;
    }

    try {
      let cookies;
      switch (format) {
        case 'json':
          cookies = this.formatter.fromJson(importData);
          break;
        case 'netscape':
          cookies = this.formatter.fromNetscape(importData);
          break;
        case 'headerstring':
          cookies = this.formatter.fromHeaderString(importData);
          break;
        default:
          throw new Error('Unknown import format');
      }

      // Import each cookie
      let imported = 0;
      for (const cookie of cookies) {
        try {
          await this.saveCookie(cookie);
          imported++;
        } catch (error) {
          console.warn('Failed to import cookie:', cookie.name, error);
        }
      }

      this.showToast(`Imported ${imported} cookies`, 'success');
      this.hideImportExportModal();
      await this.loadCookies();
    } catch (error) {
      console.error('Import error:', error);
      this.showToast('Failed to import cookies: ' + error.message, 'error');
    }
  }

  async copyExportData() {
    const exportData = document.getElementById('export-data');
    try {
      await navigator.clipboard.writeText(exportData.value);
      this.showToast('Copied to clipboard', 'success');
    } catch (error) {
      // Fallback for older browsers
      exportData.select();
      document.execCommand('copy');
      this.showToast('Copied to clipboard', 'success');
    }
  }

  // Utility methods
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  truncateValue(value, maxLength = 50) {
    if (value.length <= maxLength) return value;
    return value.substring(0, maxLength) + '...';
  }

  formatExpiration(timestamp) {
    if (!timestamp) return 'Session';
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  }

  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    container.appendChild(toast);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 3000);
  }
}

// Export format changes
document.addEventListener('DOMContentLoaded', () => {
  const exportFormat = document.getElementById('export-format');
  if (exportFormat) {
    exportFormat.addEventListener('change', () => {
      if (window.crumbCraft) {
        window.crumbCraft.updateExportData();
      }
    });
  }
});

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.crumbCraft = new CrumbCraft();
});