// PWA Install Prompt Manager
export class PWAInstallManager {
  constructor() {
    this.deferredPrompt = null;
    this.isInstalled = false;
    this.listeners = [];
    
    this.init();
  }

  init() {
    // Register service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          console.log('✅ Service Worker registered:', registration);
        })
        .catch((error) => {
          console.error('❌ Service Worker registration failed:', error);
        });
    }

    // Check if app is already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      this.isInstalled = true;
    }

    // Capture the beforeinstallprompt event
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredPrompt = e;
      this.notifyListeners('prompt-available');
      console.log('✅ Install prompt available');
    });

    // Detect when app is installed
    window.addEventListener('appinstalled', () => {
      this.isInstalled = true;
      this.deferredPrompt = null;
      this.notifyListeners('app-installed');
      console.log('✅ App installed');
    });

    // Handle display mode changes
    window.matchMedia('(display-mode: standalone)').addEventListener('change', (e) => {
      this.isInstalled = e.matches;
      this.notifyListeners('display-mode-changed', { standalone: e.matches });
    });
  }

  async promptInstall() {
    if (!this.deferredPrompt) {
      console.warn('Install prompt not available');
      return false;
    }

    try {
      this.deferredPrompt.prompt();
      const { outcome } = await this.deferredPrompt.userChoice;
      
      if (outcome === 'accepted') {
        this.notifyListeners('install-accepted');
      } else {
        this.notifyListeners('install-dismissed');
      }
      
      this.deferredPrompt = null;
      return outcome === 'accepted';
    } catch (error) {
      console.error('Error showing install prompt:', error);
      return false;
    }
  }

  canInstall() {
    return !!this.deferredPrompt && !this.isInstalled;
  }

  isInstalledAsApp() {
    return this.isInstalled;
  }

  isStandaloneMode() {
    return window.matchMedia('(display-mode: standalone)').matches;
  }

  subscribe(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  notifyListeners(event, data = {}) {
    this.listeners.forEach(callback => {
      callback(event, data);
    });
  }

  // Share API support check
  canShare() {
    return !!navigator.share;
  }

  async share(data) {
    if (!this.canShare()) {
      console.warn('Share API not supported');
      return false;
    }
    try {
      await navigator.share(data);
      return true;
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.error('Share failed:', error);
      }
      return false;
    }
  }
}

export const pwaManager = new PWAInstallManager();
