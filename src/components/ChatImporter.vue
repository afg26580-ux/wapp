<template>
  <div class="import-section">
    <label class="import-label">استيراد ملفات واتساب (.txt) — يمكن رفع أكثر من ملف دفعة واحدة</label>

    <div class="import-row">
      <label class="import-file-label">
        <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 1 0 2.828 2.828l6.414-6.586a4 4 0 0 0-5.656-5.656l-6.415 6.585a6 6 0 1 0 8.486 8.486L20.5 13"/>
        </svg>
        اختيار الملفات
        <input type="file" ref="fileInput" accept=".txt" multiple @change="handleFileSelect" style="display:none;" />
      </label>

      <span class="import-file-name">{{ fileLabel }}</span>

      <button
        class="btn-primary"
        :disabled="!selectedFiles || uploading"
        @click="startUpload"
      >
        <svg v-if="uploading" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="animation:spin .7s linear infinite;">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h5M20 20v-5h-5M4 9a9 9 0 0 1 15-6.7L20 5M20 15a9 9 0 0 1-15 6.7L4 19"/>
        </svg>
        {{ uploading ? 'جاري الرفع...' : 'بدء الاستيراد' }}
      </button>
    </div>

    <!-- Progress -->
    <div v-if="uploading" class="progress-wrapper">
      <div class="progress-track">
        <div class="progress-fill" :style="{ width: uploadProgress + '%' }"></div>
      </div>
      <div class="progress-label">{{ statusMessage }} — تم رفع {{ parsedCount.toLocaleString('ar-EG') }} رسالة حتى الآن</div>
    </div>

    <!-- Success -->
    <div v-if="!uploading && done" class="upload-done">
      ✅ اكتمل الاستيراد! تم رفع {{ parsedCount.toLocaleString('ar-EG') }} رسالة إلى قاعدة البيانات بنجاح.
    </div>

    <!-- Error -->
    <div v-if="errorMsg" class="upload-error">
      ⚠️ {{ errorMsg }}
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { db } from '../firebase.js';
import { collection, writeBatch, doc } from 'firebase/firestore';

const emit = defineEmits(['upload-done']);

const fileInput = ref(null);
const selectedFiles = ref(null);
const uploading = ref(false);
const parsedCount = ref(0);
const uploadProgress = ref(0);
const statusMessage = ref('');
const done = ref(false);
const errorMsg = ref('');

const fileLabel = computed(() => {
  if (!selectedFiles.value || selectedFiles.value.length === 0) return 'لم يتم اختيار ملفات';
  if (selectedFiles.value.length === 1) return selectedFiles.value[0].name;
  return `${selectedFiles.value.length} ملفات محددة`;
});

const handleFileSelect = (e) => {
  selectedFiles.value = Array.from(e.target.files).filter(f => f.name.endsWith('.txt'));
  done.value = false;
  errorMsg.value = '';
  parsedCount.value = 0;
  uploadProgress.value = 0;
};

const startUpload = async () => {
  if (!selectedFiles.value || selectedFiles.value.length === 0 || uploading.value) return;

  uploading.value = true;
  done.value = false;
  errorMsg.value = '';
  parsedCount.value = 0;
  uploadProgress.value = 0;

  const offersCollection = collection(db, 'offers');
  const msgRegex = /^(\d{1,2}\/\d{1,2}\/\d{2,4}), (\d{1,2}:\d{2}\s?(?:AM|PM|am|pm)?) - ([^:]+): (.*)$/;
  const systemMsgRegex = /^(\d{1,2}\/\d{1,2}\/\d{2,4}), (\d{1,2}:\d{2}\s?(?:AM|PM|am|pm)?) - (.*)$/;

  try {
    const files = selectedFiles.value;
    for (let f = 0; f < files.length; f++) {
      const file = files[f];
      statusMessage.value = `ملف ${f + 1} من ${files.length}: ${file.name}`;

      const CHUNK_SIZE = 2 * 1024 * 1024; // 2 MB
      let offset = 0;
      let leftover = '';

      while (offset < file.size) {
        uploadProgress.value = Math.round((offset / file.size) * 100);

        const chunk = file.slice(offset, offset + CHUNK_SIZE);
        const text = await chunk.text();
        let lines = (leftover + text).split('\n');

        if (offset + CHUNK_SIZE < file.size) {
          leftover = lines.pop() || '';
        } else {
          leftover = '';
        }

        const offers = [];
        let currentOffer = null;

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line) continue;

          const match = line.match(msgRegex);
          if (match) {
            if (currentOffer) offers.push(currentOffer);
            currentOffer = {
              date: match[1],
              time: match[2],
              sender: match[3].trim(),
              message: match[4],
              timestamp: new Date(`${match[1]} ${match[2]}`).getTime() || Date.now()
            };
          } else if (line.match(systemMsgRegex)) {
            if (currentOffer) { offers.push(currentOffer); currentOffer = null; }
          } else {
            if (currentOffer) currentOffer.message += '\n' + line;
          }
        }
        if (currentOffer) offers.push(currentOffer);

        const filtered = offers.filter(o =>
          !o.message.includes('<Media omitted>') &&
          o.message.trim().length > 3
        );

        for (let i = 0; i < filtered.length; i += 500) {
          const batchItems = filtered.slice(i, i + 500);
          const writeBatchOp = writeBatch(db);
          batchItems.forEach(offer => writeBatchOp.set(doc(offersCollection), offer));
          await writeBatchOp.commit();
          parsedCount.value += batchItems.length;
        }

        offset += CHUNK_SIZE;
      }
    }

    uploadProgress.value = 100;
    done.value = true;
    uploading.value = false;
    selectedFiles.value = null;
    if (fileInput.value) fileInput.value.value = '';

    // Tell parent to refresh list after 1.5s
    setTimeout(() => emit('upload-done'), 1500);

  } catch (err) {
    console.error('Upload error:', err);
    errorMsg.value = err.message || 'حدث خطأ أثناء الرفع. يرجى التحقق من قاعدة البيانات.';
    uploading.value = false;
  }
};
</script>
