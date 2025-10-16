// Storage management utilities
export class StorageManager {
  
  constructor() {
    this.storageArea = chrome.storage.local || chrome.storage.sync;
  }

  // Get data from storage
  async get(key) {
    return new Promise((resolve) => {
      this.storageArea.get(key, (result) => {
        resolve(result[key]);
      });
    });
  }

  // Set data in storage
  async set(key, value) {
    return new Promise((resolve) => {
      this.storageArea.set({ [key]: value }, () => {
        resolve();
      });
    });
  }

  // Remove data from storage
  async remove(key) {
    return new Promise((resolve) => {
      this.storageArea.remove(key, () => {
        resolve();
      });
    });
  }

  // Clear all storage
  async clear() {
    return new Promise((resolve) => {
      this.storageArea.clear(() => {
        resolve();
      });
    });
  }

  // Get multiple keys at once
  async getMultiple(keys) {
    return new Promise((resolve) => {
      this.storageArea.get(keys, (result) => {
        resolve(result);
      });
    });
  }

  // Set multiple key-value pairs at once
  async setMultiple(items) {
    return new Promise((resolve) => {
      this.storageArea.set(items, () => {
        resolve();
      });
    });
  }

  // Get all stored data
  async getAll() {
    return new Promise((resolve) => {
      this.storageArea.get(null, (result) => {
        resolve(result);
      });
    });
  }

  // Check if a key exists in storage
  async has(key) {
    const result = await this.get(key);
    return result !== undefined;
  }

  // Get storage usage information
  async getUsage() {
    return new Promise((resolve) => {
      if (chrome.storage.local.getBytesInUse) {
        chrome.storage.local.getBytesInUse(null, (bytesInUse) => {
          resolve({
            bytesInUse,
            maxBytes: chrome.storage.local.QUOTA_BYTES || 5242880 // 5MB default
          });
        });
      } else {
        resolve({ bytesInUse: 0, maxBytes: 0 });
      }
    });
  }

  // Export all settings to JSON
  async exportSettings() {
    const allData = await this.getAll();
    return JSON.stringify(allData, null, 2);
  }

  // Import settings from JSON
  async importSettings(jsonString) {
    try {
      const data = JSON.parse(jsonString);
      await this.setMultiple(data);
      return true;
    } catch (error) {
      console.error('Failed to import settings:', error);
      return false;
    }
  }

  // Store cookie backup
  async backupCookies(domain, cookies) {
    const backupKey = `backup_${domain}_${Date.now()}`;
    await this.set(backupKey, {
      domain,
      cookies,
      timestamp: Date.now(),
      count: cookies.length
    });
    return backupKey;
  }

  // Get cookie backups for a domain
  async getCookieBackups(domain) {
    const allData = await this.getAll();
    const backups = [];
    
    for (const [key, value] of Object.entries(allData)) {
      if (key.startsWith('backup_') && value.domain === domain) {
        backups.push({
          key,
          ...value
        });
      }
    }
    
    // Sort by timestamp, newest first
    return backups.sort((a, b) => b.timestamp - a.timestamp);
  }

  // Restore cookies from backup
  async restoreCookieBackup(backupKey) {
    const backup = await this.get(backupKey);
    return backup ? backup.cookies : null;
  }

  // Clean old backups (keep only the latest 5 per domain)
  async cleanOldBackups() {
    const allData = await this.getAll();
    const backupsByDomain = {};
    
    // Group backups by domain
    for (const [key, value] of Object.entries(allData)) {
      if (key.startsWith('backup_') && value.domain) {
        if (!backupsByDomain[value.domain]) {
          backupsByDomain[value.domain] = [];
        }
        backupsByDomain[value.domain].push({ key, timestamp: value.timestamp });
      }
    }
    
    // Remove old backups for each domain
    for (const domain in backupsByDomain) {
      const backups = backupsByDomain[domain].sort((a, b) => b.timestamp - a.timestamp);
      const toRemove = backups.slice(5); // Keep only latest 5
      
      for (const backup of toRemove) {
        await this.remove(backup.key);
      }
    }
  }

  // Get default settings
  getDefaultSettings() {
    return {
      theme: 'light',
      autoBackup: true,
      confirmDelete: true,
      exportFormat: 'json',
      maxBackups: 5,
      showAdvanced: false,
      notifications: true
    };
  }

  // Initialize settings with defaults if they don't exist
  async initializeSettings() {
    const existingSettings = await this.get('settings');
    if (!existingSettings) {
      await this.set('settings', this.getDefaultSettings());
    }
  }

  // Update a specific setting
  async updateSetting(key, value) {
    const settings = await this.get('settings') || this.getDefaultSettings();
    settings[key] = value;
    await this.set('settings', settings);
  }

  // Get a specific setting value
  async getSetting(key) {
    const settings = await this.get('settings') || this.getDefaultSettings();
    return settings[key];
  }
}