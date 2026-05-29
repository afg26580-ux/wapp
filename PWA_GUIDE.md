# PWA (Progressive Web App) Implementation

## Overview
This project has been configured as a Progressive Web App (PWA) that supports offline functionality and can be installed on desktop and mobile devices.

## Features Implemented

### 1. **Service Worker** (`public/sw.js`)
- Registers automatically when the app loads
- Implements network-first caching strategy
- Handles offline functionality
- Excludes Firebase requests from caching (always fresh data when online)
- Falls back to cached content when offline

### 2. **Web App Manifest** (`public/manifest.json`)
- Defines app metadata (name, description, icons)
- Specifies app display mode (standalone - no browser UI)
- Sets theme colors (purple #a78bfa)
- Includes app shortcuts for quick access
- Supports both narrow (mobile) and wide (desktop) screenshots

### 3. **PWA Meta Tags** (`index.html`)
- `manifest.json` link
- Theme color configuration
- Apple iOS app support
- Status bar styling
- Mobile web app capable flags

### 4. **Install Prompt Component** (`src/components/PWAInstallPrompt.vue`)
- Beautiful, localized (Arabic) install prompt
- Automatically shows after 2 seconds
- Respects user dismissal (won't show for 7 days)
- Detects device type (Android, iOS, Desktop, Mac)
- Shows app benefits and features
- Smooth animations and dark theme styling

### 5. **PWA Manager** (`src/pwaInstallPrompt.js`)
- Centralized PWA functionality management
- Service Worker registration
- Install prompt handling
- Event subscriptions for PWA state changes
- Offline status detection
- Share API support (if available on device)

---

## How to Install the App

### **Android (Chrome/Edge)**
1. Open the app in Chrome or Edge
2. Wait 2 seconds, an install prompt will appear at the bottom
3. Click "تثبيت الآن" (Install Now)
4. Confirm installation
5. The app will appear on your home screen

**Alternative:** Tap menu (⋮) → Install app → Confirm

### **Desktop (Windows/Mac/Linux)**
1. Open the app in Chrome, Edge, or similar Chromium browser
2. Wait for the install prompt to appear
3. Click "تثبيت الآن" (Install Now)
4. The app will be installed and appear in your applications

**Alternative:** Click the install icon in the address bar → Install

### **iOS/Safari**
PWA support on iOS is limited but you can:
1. Open in Safari
2. Tap Share → Add to Home Screen
3. Name it and add to home screen
4. The app will open in standalone mode

---

## Offline Functionality

The service worker caches:
- HTML, CSS, JavaScript files
- Static assets
- Already loaded pages

**Note:** Firebase data will require internet connection, but the UI and previously loaded data remain accessible.

---

## Development

### Install Dependencies
```bash
npm install
```

### Run Development Server
```bash
npm run dev
```

### Build for Production
```bash
npm run build
```

The service worker and manifest files are automatically served from the `public/` directory.

---

## Testing PWA Features

### 1. **Check Service Worker**
1. Open Chrome DevTools (F12)
2. Go to Application → Service Workers
3. You should see the registered service worker

### 2. **Test Offline Mode**
1. DevTools → Network tab
2. Check "Offline" checkbox
3. Navigate the app (previously loaded pages should work)

### 3. **Inspect Manifest**
1. DevTools → Application → Manifest
2. Verify all metadata is correct

### 4. **Test Install Prompt**
1. Clear site data: DevTools → Application → Storage → Clear site data
2. Reload the page
3. After 2 seconds, install prompt should appear

---

## Browser Support

| Browser | Desktop | Mobile |
|---------|---------|--------|
| Chrome | ✅ Full | ✅ Full |
| Edge | ✅ Full | ✅ Full |
| Firefox | ⚠️ Limited | ✅ Good |
| Safari | ⚠️ Limited | ⚠️ Limited |
| Opera | ✅ Full | ✅ Full |

---

## Configuration Files

### Service Worker Location
- **File:** `public/sw.js`
- **Strategies:**
  - Network-first for API calls
  - Cache-first for static assets
  - Falls back to offline page if needed

### Manifest Location
- **File:** `public/manifest.json`
- **Update:**
  - App name: Modify `"name"` field
  - Colors: Change `"theme_color"` and `"background_color"`
  - Icons: Update SVG content in `"icons"` array

### Meta Tags Location
- **File:** `index.html` - `<head>` section
- **Customizable:**
  - `theme-color` meta tag
  - Apple-specific tags for iOS

---

## Deployment Notes

For PWA to work properly, your deployment must:
1. **HTTPS Only** - PWA requires secure HTTPS connection
2. **Valid Manifest** - Must be accessible at `/manifest.json`
3. **Service Worker** - Must be accessible at `/sw.js`
4. **Proper MIME Types** - Ensure correct content-type headers

### Firebase Deployment
The app is configured for Firebase hosting. When deployed:
```bash
firebase deploy
```

Ensure `firebase.json` includes proper cache headers:
```json
{
  "hosting": {
    "public": "dist",
    "ignore": ["firebase.json", ".firebaserc", ".git", ".gitignore"],
    "headers": [
      {
        "source": "**/*.@(js|css|woff2)",
        "headers": [{"key": "Cache-Control", "value": "public, max-age=31536000"}]
      },
      {
        "source": "/sw.js",
        "headers": [{"key": "Cache-Control", "value": "public, max-age=3600"}]
      }
    ]
  }
}
```

---

## User Experience Flow

1. **First Visit**
   - Service Worker starts registering
   - App loads normally

2. **After 2 Seconds**
   - Install prompt appears (if on compatible browser)
   - Shows app benefits in Arabic

3. **User Clicks Install**
   - Native installation flow
   - App shortcut created on home screen/app menu

4. **App Launched**
   - Opens in standalone mode (full screen, no browser UI)
   - Service Worker loads cached content
   - Data syncs with Firebase when online

5. **Offline Access**
   - Previously loaded data remains accessible
   - Forms and UI fully functional
   - Firebase data requires internet

---

## Customization

### Change App Name
Edit `public/manifest.json`:
```json
"name": "Your App Name",
"short_name": "Short Name"
```

### Change Theme Colors
Edit `public/manifest.json` and `index.html`:
```json
"theme_color": "#yourcolor",
"background_color": "#yourcolor"
```

### Update Install Prompt Text
Edit `src/components/PWAInstallPrompt.vue` - all Arabic text can be customized

### Modify Caching Strategy
Edit `public/sw.js` - adjust `CACHE_NAME` and `urlsToCache` array

---

## Troubleshooting

### Install Prompt Not Showing
- Ensure HTTPS is enabled
- Clear browser cache and site data
- Reload the page after 2 seconds
- Check browser console for errors
- Ensure manifest.json is valid

### Service Worker Not Registering
- Check browser console for errors
- Ensure `/sw.js` is accessible
- Check DevTools → Application → Service Workers
- Verify HTTPS is enabled

### Offline Features Not Working
- Verify Service Worker is active (green status in DevTools)
- Check that resources are being cached
- Test offline mode in Network tab

### App Not Installing on Mobile
- Use Chrome or Edge on Android
- Ensure you visit over HTTPS
- Wait for install prompt to appear
- Some devices may require different installation method

---

## Resources

- [Web.dev PWA Guide](https://web.dev/progressive-web-apps/)
- [MDN Service Workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [Web App Manifest](https://developer.mozilla.org/en-US/docs/Web/Manifest)
- [Firebase Hosting Guide](https://firebase.google.com/docs/hosting)

---

## Support

For issues or questions about PWA implementation, refer to the browser console for error messages and check the DevTools Application panel for detailed information about service worker status and manifest validity.
