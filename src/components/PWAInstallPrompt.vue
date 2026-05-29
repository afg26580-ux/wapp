<template>
  <div v-if="showPrompt" class="pwa-prompt-overlay">
    <div class="pwa-prompt-card">
      <button class="pwa-close" @click="dismiss">
        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
        </svg>
      </button>

      <div class="pwa-icon">
        <svg width="48" height="48" viewBox="0 0 192 192" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="192" height="192" fill="#a78bfa" rx="40"/>
          <text x="96" y="135" font-size="80" font-weight="bold" fill="white" text-anchor="middle" font-family="Playfair Display">CRM</text>
        </svg>
      </div>

      <h2 class="pwa-title">تثبيت التطبيق</h2>
      <p class="pwa-description">
        ثبّت التطبيق على {{ deviceType }} للوصول السريع والتشغيل بدون إنترنت
      </p>

      <ul class="pwa-features">
        <li>
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
          </svg>
          <span>وصول فوري من الشاشة الرئيسية</span>
        </li>
        <li>
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
          </svg>
          <span>يعمل بدون اتصال إنترنت</span>
        </li>
        <li>
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
          </svg>
          <span>تطبيق كامل بدون متجر</span>
        </li>
      </ul>

      <div class="pwa-actions">
        <button class="pwa-btn pwa-btn-primary" @click="install">
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
          </svg>
          تثبيت الآن
        </button>
        <button class="pwa-btn pwa-btn-secondary" @click="dismiss">
          ربما لاحقاً
        </button>
      </div>

      <p class="pwa-hint">يمكنك تثبيت التطبيق لاحقاً من قائمة المتصفح</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { pwaManager } from '../pwaInstallPrompt';

const showPrompt = ref(false);
const deviceType = ref('الجهاز');
let unsubscribe = null;

const detectDeviceType = () => {
  const userAgent = navigator.userAgent.toLowerCase();
  if (/android/.test(userAgent)) {
    deviceType.value = 'هاتفك الذكي';
  } else if (/iphone|ipad|ipod/.test(userAgent)) {
    deviceType.value = 'جهازك';
  } else if (/windows/.test(userAgent)) {
    deviceType.value = 'سطح المكتب';
  } else if (/mac/.test(userAgent)) {
    deviceType.value = 'جهازك';
  }
};

const install = async () => {
  const success = await pwaManager.promptInstall();
  if (success) {
    showPrompt.value = false;
  }
};

const dismiss = () => {
  showPrompt.value = false;
  // Don't show again for 7 days
  localStorage.setItem('pwa-prompt-dismissed', Date.now().toString());
};

const checkIfShouldShow = () => {
  if (!pwaManager.canInstall()) {
    showPrompt.value = false;
    return;
  }

  const dismissed = localStorage.getItem('pwa-prompt-dismissed');
  if (dismissed) {
    const daysSinceDismissed = (Date.now() - parseInt(dismissed)) / (1000 * 60 * 60 * 24);
    if (daysSinceDismissed < 7) {
      showPrompt.value = false;
      return;
    }
  }

  showPrompt.value = true;
};

onMounted(() => {
  detectDeviceType();
  
  // Check initially
  setTimeout(checkIfShouldShow, 2000);

  // Subscribe to PWA events
  unsubscribe = pwaManager.subscribe((event) => {
    if (event === 'prompt-available') {
      checkIfShouldShow();
    } else if (event === 'app-installed') {
      showPrompt.value = false;
      localStorage.removeItem('pwa-prompt-dismissed');
    }
  });
});

onUnmounted(() => {
  if (unsubscribe) {
    unsubscribe();
  }
});
</script>

<style scoped>
.pwa-prompt-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  z-index: 999;
  animation: slideUp 0.3s ease-out;
  padding: 16px;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(100px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.pwa-prompt-card {
  background: #1f1f2e;
  border: 1px solid #2d2d44;
  border-radius: 20px;
  padding: 24px;
  max-width: 400px;
  width: 100%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
  position: relative;
  animation: popIn 0.3s ease-out;
}

@keyframes popIn {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.pwa-close {
  position: absolute;
  top: 12px;
  left: 12px;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: transparent;
  border: 1px solid #2d2d44;
  color: #9a9aba;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s;
}

.pwa-close:hover {
  background: rgba(167, 139, 250, 0.1);
  border-color: #a78bfa;
  color: #a78bfa;
}

.pwa-icon {
  display: flex;
  justify-content: center;
  margin-bottom: 16px;
}

.pwa-title {
  font-size: 22px;
  font-weight: 700;
  color: #f5f5f5;
  text-align: center;
  margin: 0 0 8px;
  font-family: 'Playfair Display', serif;
}

.pwa-description {
  font-size: 14px;
  color: #9a9aba;
  text-align: center;
  margin: 0 0 20px;
  line-height: 1.5;
}

.pwa-features {
  list-style: none;
  margin: 0 0 24px;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.pwa-features li {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  color: #d0d0e8;
}

.pwa-features svg {
  flex-shrink: 0;
  stroke: #10b981;
}

.pwa-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 12px;
}

.pwa-btn {
  padding: 12px 16px;
  border: none;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-family: inherit;
}

.pwa-btn-primary {
  background: #a78bfa;
  color: #0f0f1e;
}

.pwa-btn-primary:hover {
  background: #c4b5fd;
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(167, 139, 250, 0.3);
}

.pwa-btn-primary:active {
  transform: translateY(0);
}

.pwa-btn-secondary {
  background: #2d2d44;
  color: #d0d0e8;
  border: 1px solid #3d3d5c;
}

.pwa-btn-secondary:hover {
  background: #3d3d5c;
  border-color: #a78bfa;
  color: #a78bfa;
}

.pwa-hint {
  font-size: 12px;
  color: #5a5a7a;
  text-align: center;
  margin: 0;
}

@media (max-width: 640px) {
  .pwa-prompt-overlay {
    align-items: center;
  }

  .pwa-prompt-card {
    border-radius: 16px;
    padding: 20px;
  }

  .pwa-title {
    font-size: 20px;
  }

  .pwa-description {
    font-size: 13px;
  }
}
</style>
