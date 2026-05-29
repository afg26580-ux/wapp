<template>
  <div class="layout">
    <!-- PWA Install Prompt -->
    <PWAInstallPrompt />

    <!-- MAIN -->
    <div class="main">

      <!-- TOPBAR -->
      <header class="topbar">
        <div class="topbar-left">
          <div>
            <div class="topbar-title">نظام رسائل العقارات الذكي</div>
            <div class="topbar-sub">CRM رسائل واتساب — تجربة حديثة للويب والموبايل</div>
          </div>
        </div>
      </header>

      <div class="page-body">
        <!-- Import section (toggle) -->
        <ChatImporter v-if="showImport" @upload-done="showImport = false" />

        <!-- Content -->
        <OfferList ref="offerList" @open-import="showImport = true" />
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import ChatImporter from './components/ChatImporter.vue';
import OfferList from './components/OfferList.vue';
import PWAInstallPrompt from './components/PWAInstallPrompt.vue';

const showImport = ref(false);
const offerList = ref(null);
</script>

<style>
@import './assets/main.css';

#app {
  font-family: 'IBM Plex Sans Arabic', sans-serif;
}
</style>
