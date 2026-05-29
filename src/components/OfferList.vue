<template>
  <div>
    <!-- STAT STRIP -->
    <div class="stat-strip">
      <div class="stat-card">
        <div class="stat-label">إجمالي الرسائل</div>
        <div class="stat-value">{{ totalCount.toLocaleString('ar-EG') }}</div>
        <div class="stat-sub">كل الوقت</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">للبيع</div>
        <div class="stat-value" style="color: var(--success);">{{ saleCount.toLocaleString('ar-EG') }}</div>
        <div class="stat-sub"><span class="stat-dot" style="background:var(--success)"></span>عقارات متاحة</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">للإيجار</div>
        <div class="stat-value" style="color: var(--warning);">{{ rentCount.toLocaleString('ar-EG') }}</div>
        <div class="stat-sub"><span class="stat-dot" style="background:var(--warning)"></span>طلبات إيجار</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">مطلوب</div>
        <div class="stat-value" style="color: var(--danger);">{{ wantedCount.toLocaleString('ar-EG') }}</div>
        <div class="stat-sub"><span class="stat-dot" style="background:var(--danger)"></span>طلبات شراء</div>
      </div>
    </div>

    <div class="page-top">
      <div>
        <p class="section-label">لوحة الرسائل</p>
        <h2 class="section-title">مركز الرسائل الذكي</h2>
        <p class="section-text">عرض الرسائل الواردة بسرعة مع تفاصيل المرسل والتاريخ في واجهة أنيقة وعصرية.</p>
      </div>
      <div class="page-top-actions">
        <button class="btn-terra" @click="reload">تحديث البيانات</button>
        <button class="btn-primary" @click="emit('open-import')">استيراد رسائل</button>
      </div>
    </div>

    <!-- TOOLBAR -->
    <div class="toolbar">
      <div class="toolbar-row">
        <div class="search-wrap">
          <svg fill="none" viewBox="0 0 24 24" stroke-width="2" style="position:absolute;right:13px;top:50%;transform:translateY(-50%);width:16px;height:16px;stroke:#a0a0b8;pointer-events:none;">
            <path stroke-linecap="round" stroke-linejoin="round" d="m21 21-4.35-4.35m1.85-5.15a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z"/>
          </svg>
          <input
            type="text"
            v-model="searchQuery"
            @keydown.enter="applySearch"
            class="search-input"
            placeholder="بحث بالاسم، رقم الهاتف، المنطقة، نوع العقار..."
          />
        </div>
        <button class="btn-primary" @click="applySearch">بحث</button>
        <button class="btn-secondary" @click="resetSearch">إعادة تعيين</button>
        <button class="btn-warning" @click="detectDuplicates">إزالة التكرار</button>
      </div>
      <div class="toolbar-row">
        <div style="display:flex;align-items:center;gap:6px;">
          <label style="font-size:11px;color:#a0a0b8;font-weight:700;text-transform:uppercase;letter-spacing:.05em;">نتائج</label>
          <select v-model="pageSize" @change="currentPage = 1; loadOffers()" class="filter-select" style="min-width:90px;">
            <option :value="25">25</option>
            <option :value="50">50</option>
            <option :value="100">100</option>
            <option :value="200">200</option>
          </select>
        </div>
        <span style="font-size:12px;color:#a0a0b8;">
          عرض {{ offers.length.toLocaleString('ar-EG') }} رسالة
          <span v-if="searchQuery"> — بحث: "{{ appliedQuery }}"</span>
        </span>
      </div>
    </div>

    <!-- TABLE -->
    <div class="table-wrapper">
      <div v-if="loading" class="loading-bar">
        <div class="spinner"></div>
        جاري تحميل الرسائل...
      </div>

      <div v-if="duplicateModal" class="modal-overlay" @click="cancelRemoveDuplicates"></div>
      <div v-if="duplicateModal" class="modal-content">
        <div class="modal-header">
          <h3>إزالة الرسائل المكررة</h3>
          <button class="modal-close" @click="cancelRemoveDuplicates">✕</button>
        </div>
        <div class="modal-body">
          <p class="modal-text">تم اكتشاف <strong>{{ duplicateData.removed }}</strong> رسائل مكررة.</p>
          <div class="modal-stats">
            <div class="stat-item">
              <span class="stat-label">قبل الحذف</span>
              <span class="stat-number">{{ duplicateData.before }}</span>
            </div>
            <div class="stat-icon">→</div>
            <div class="stat-item">
              <span class="stat-label">بعد الحذف</span>
              <span class="stat-number" style="color: #10b981;">{{ duplicateData.after }}</span>
            </div>
          </div>
          <p class="modal-warning">⚠️ إذا قمت بالتأكيد، سيتم حذف هذه الرسائل المكررة نهائيًا.</p>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="cancelRemoveDuplicates">إلغاء</button>
          <button class="btn-danger" @click="confirmRemoveDuplicates">تأكيد الحذف</button>
        </div>
      </div>

      <div v-else-if="offers.length === 0" class="empty-state">
        <svg width="48" height="48" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1" style="margin:0 auto 16px;display:block;stroke:var(--sand-300);">
          <path stroke-linecap="round" stroke-linejoin="round" d="M20 13V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7m16 0v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-5m16 0H4"/>
        </svg>
        <p style="font-weight:600;color:#d0d0e0;margin-bottom:6px;">لا توجد رسائل</p>
        <p style="color:#a0a0b8;">استخدم زر "استيراد" في الأعلى لرفع ملفات واتساب</p>
      </div>

      <table v-else class="messages-table">
        <thead>
          <tr>
            <th>#</th>
            <th>الرسالة</th>
            <th>التاريخ</th>
            <th>المرسل</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(offer, index) in offers" :key="offer.id" @click="selectedOffer = offer" style="cursor: pointer;">
            <td class="cell-date" data-label="#">{{ (currentPage - 1) * pageSize + index + 1 }}</td>
            <td class="cell-message" data-label="الرسالة" :title="offer.message">{{ offer.message }}</td>
            <td class="cell-date" data-label="التاريخ">{{ formatDate(offer.date) || '—' }}</td>
            <td class="cell-sender" data-label="المرسل">{{ offer.sender || '—' }}</td>
          </tr>
        </tbody>
      </table>

      <!-- Right Slide Panel -->
      <div v-if="selectedOffer" class="detail-overlay" @click="selectedOffer = null"></div>
      <div v-if="selectedOffer" class="detail-panel">
        <button class="detail-close" @click="selectedOffer = null">
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>
        <div class="detail-content">
          <h3 class="detail-title">تفاصيل الرسالة</h3>
          <div class="detail-item">
            <span class="detail-label">المرسل</span>
            <div class="detail-value">{{ selectedOffer.sender || '—' }}</div>
          </div>
          
          <div class="detail-item" v-if="extractedPhoneNumber">
            <span class="detail-label">رقم الهاتف</span>
            <div class="detail-value phone-number">{{ extractedPhoneNumber }}</div>
            <div class="detail-actions">
              <button class="detail-btn detail-btn-whatsapp" @click="openWhatsApp(extractedPhoneNumber)">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.67-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.076 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421-7.403h-.004a9.87 9.87 0 00-9.746 9.756c0 2.718.738 5.33 2.139 7.592l-2.235 6.949 7.104-2.328a9.848 9.848 0 004.738 1.212h.005c5.396 0 9.747-4.363 9.747-9.759 0-2.607-.648-5.054-1.88-7.185-1.232-2.131-2.972-3.79-5.09-4.641-2.119-.852-4.394-1.008-6.673-.523m8.237 14.289c-4.871 0-8.837-3.989-8.837-8.895 0-1.953.634-3.788 1.826-5.333 1.191-1.544 2.824-2.619 4.62-3.078.897-.227 1.847-.34 2.812-.34 4.869 0 8.836 3.988 8.836 8.894 0 2.268-.597 4.409-1.732 6.263-1.135 1.854-2.736 3.303-4.577 4.129-1.84.826-3.851 1.237-5.948 1.237z"/>
                </svg>
                واتساب
              </button>
              <button class="detail-btn detail-btn-call" @click="openCall(extractedPhoneNumber)">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                </svg>
                اتصال
              </button>
            </div>
          </div>

          <div class="detail-item">
            <span class="detail-label">التاريخ</span>
            <div class="detail-value">{{ formatDate(selectedOffer.date) || '—' }}</div>
          </div>
          <div class="detail-item">
            <span class="detail-label">الوقت</span>
            <div class="detail-value">{{ selectedOffer.time || '—' }}</div>
          </div>
          <div class="detail-item">
            <span class="detail-label">الرسالة</span>
            <div class="detail-value detail-message">{{ selectedOffer.message }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- PAGER -->
    <div class="pager" v-if="!loading && offers.length > 0">
      <div class="pager-side">
        <button class="btn-secondary btn-sm" :disabled="currentPage <= 1" @click="changePage(currentPage - 1)">
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
            <path stroke-linecap="round" stroke-linejoin="round" d="m9 18 6-6-6-6"/>
          </svg>
          السابق
        </button>
        <button class="btn-secondary btn-sm" :disabled="offers.length < pageSize" @click="changePage(currentPage + 1)">
          التالي
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
            <path stroke-linecap="round" stroke-linejoin="round" d="m15 18-6-6 6-6"/>
          </svg>
        </button>
        <span class="page-info-badge">صفحة {{ currentPage }}</span>
      </div>
      <div class="pager-side">
        <span style="font-size:12px;color:#a0a0b8;">إجمالي: {{ totalCount.toLocaleString('ar-EG') }} رسالة</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { db } from '../firebase.js';
import {
  collection, getDocs, query, orderBy, limit, startAfter,
  where, getCountFromServer, deleteDoc, doc
} from 'firebase/firestore';

const offers = ref([]);
const loading = ref(false);
const searchQuery = ref('');
const appliedQuery = ref('');
const currentPage = ref(1);
const pageSize = ref(100);
const lastDoc = ref(null);
const pageStack = ref([]); // stack of first docs per page for back navigation
const totalCount = ref(0);
const saleCount = ref(0);
const rentCount = ref(0);
const wantedCount = ref(0);
const selectedOffer = ref(null);
const duplicateModal = ref(false);
const duplicateData = ref({ before: 0, after: 0, removed: 0, duplicates: [] });

// Keywords for categorization
const SALE_KEYWORDS = ['للبيع', 'بيع', 'sale', 'للبيع'];
const RENT_KEYWORDS = ['للإيجار', 'إيجار', 'للايجار', 'ايجار', 'rent'];
const WANTED_KEYWORDS = ['مطلوب', 'أبحث', 'ابحث', 'needed', 'wanted'];

const loadStats = async () => {
  try {
    const col = collection(db, 'offers');
    const snap = await getCountFromServer(col);
    totalCount.value = snap.data().count;
    // NOTE: do NOT reset sale/rent/wanted here — they are set by categorizeOffers
  } catch (e) {
    // getCountFromServer not available on free tier — use loaded length
    totalCount.value = offers.value.length;
  }
};

// Load up to 2000 docs to count categories (runs once on mount)
const loadAllForStats = async () => {
  try {
    const col = collection(db, 'offers');
    const q = query(col, orderBy('timestamp', 'desc'), limit(2000));
    const snap = await getDocs(q);
    const all = snap.docs.map(d => d.data());
    let sale = 0, rent = 0, wanted = 0;
    for (const o of all) {
      const msg = (o.message || '').toLowerCase();
      if (SALE_KEYWORDS.some(k => msg.includes(k))) sale++;
      else if (RENT_KEYWORDS.some(k => msg.includes(k))) rent++;
      else if (WANTED_KEYWORDS.some(k => msg.includes(k))) wanted++;
    }
    saleCount.value = sale;
    rentCount.value = rent;
    wantedCount.value = wanted;
  } catch (e) {
    console.warn('Could not load stats:', e);
  }
};

const detectDuplicates = async () => {
  try {
    const col = collection(db, 'offers');
    const q = query(col, orderBy('timestamp', 'desc'), limit(5000));
    const snap = await getDocs(q);
    const all = snap.docs.map(d => ({ id: d.id, ...d.data() }));

    const seen = new Map();
    const toRemove = [];

    for (const item of all) {
      const key = `${item.message}|${item.sender}|${item.date}|${item.time}`;
      if (seen.has(key)) {
        toRemove.push(item);
      } else {
        seen.set(key, true);
      }
    }

    duplicateData.value.before = all.length;
    duplicateData.value.removed = toRemove.length;
    duplicateData.value.after = all.length - toRemove.length;
    duplicateData.value.duplicates = toRemove;
    duplicateModal.value = true;
  } catch (error) {
    console.error('Error detecting duplicates:', error);
    alert('خطأ في كشف التكرارات: ' + error.message);
  }
};

const confirmRemoveDuplicates = async () => {
  try {
    for (const dup of duplicateData.value.duplicates) {
      await deleteDoc(doc(db, 'offers', dup.id));
    }
    duplicateModal.value = false;
    duplicateData.value = { before: 0, after: 0, removed: 0, duplicates: [] };
    await loadOffers();
    await loadStats();
  } catch (error) {
    console.error('Error removing duplicates:', error);
    alert('خطأ في حذف التكرارات: ' + error.message);
  }
};

const cancelRemoveDuplicates = () => {
  duplicateModal.value = false;
  duplicateData.value = { before: 0, after: 0, removed: 0, duplicates: [] };
};

const categorizeOffers = (list) => {
  // Only updates displayed counts for current page (fast)
  // Full stats loaded separately via loadAllForStats
};

const loadOffers = async (cursor = null) => {
  loading.value = true;
  try {
    const col = collection(db, 'offers');
    let q;

    if (appliedQuery.value) {
      // Client-side filtering (Firestore free plan doesn't support full-text search)
      q = query(col, orderBy('timestamp', 'desc'), limit(1000));
    } else {
      q = cursor
        ? query(col, orderBy('timestamp', 'desc'), startAfter(cursor), limit(pageSize.value))
        : query(col, orderBy('timestamp', 'desc'), limit(pageSize.value));
    }

    const snapshot = await getDocs(q);
    let results = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    // Client-side search filter
    if (appliedQuery.value) {
      const qLower = appliedQuery.value.toLowerCase();
      results = results.filter(o =>
        (o.message || '').toLowerCase().includes(qLower) ||
        (o.sender || '').toLowerCase().includes(qLower)
      );
      // Manually paginate
      const start = (currentPage.value - 1) * pageSize.value;
      offers.value = results.slice(start, start + pageSize.value);
      totalCount.value = results.length;
    } else {
      offers.value = results;
      if (snapshot.docs.length > 0) {
        lastDoc.value = snapshot.docs[snapshot.docs.length - 1];
      }
    }

    if (!appliedQuery.value) await loadStats();
  } catch (error) {
    console.error('Error fetching offers:', error);
  } finally {
    loading.value = false;
  }
};

const applySearch = () => {
  appliedQuery.value = searchQuery.value.trim();
  currentPage.value = 1;
  pageStack.value = [];
  loadOffers();
};

const resetSearch = () => {
  searchQuery.value = '';
  appliedQuery.value = '';
  currentPage.value = 1;
  pageStack.value = [];
  lastDoc.value = null;
  loadOffers();
};

const changePage = (page) => {
  if (page < 1) return;
  if (page > currentPage.value) {
    // going forward
    pageStack.value.push(lastDoc.value);
    currentPage.value = page;
    loadOffers(lastDoc.value);
  } else {
    // going back
    pageStack.value.pop();
    const prevCursor = pageStack.value[pageStack.value.length - 1] || null;
    currentPage.value = page;
    loadOffers(prevCursor);
  }
};

// Extract phone number from message or sender
const extractPhoneNumber = (text) => {
  if (!text) return null;
  
  // Remove common separators and normalize
  let normalized = text.replace(/[().\-\s]/g, '');
  
  // Match Egyptian phone numbers:
  // 1. +201XXXXXXXXX format
  // 2. 01XXXXXXXXX format
  // 3. 2001XXXXXXXXX format
  // 4. Just 1XXXXXXXXX (1 followed by 9 digits)
  const phoneRegex = /(\+?20)?1\d{9}|\d{10,}/g;
  
  let matches = normalized.match(phoneRegex);
  if (!matches) return null;
  
  for (let match of matches) {
    // Clean and validate
    let phone = match.replace(/[^\d+]/g, '');
    
    // If starts with 0, replace with 20
    if (phone.startsWith('0')) {
      phone = '20' + phone.substring(1);
    }
    
    // If doesn't start with + or 20, add 20
    if (!phone.startsWith('+') && !phone.startsWith('20')) {
      phone = '20' + phone;
    }
    
    // Ensure + prefix
    if (!phone.startsWith('+')) {
      phone = '+' + phone;
    }
    
    // Validate it's a valid phone number (should be 13 chars: +20XXXXXXXXX)
    if (phone.length === 13 && phone.match(/\+201\d{9}/)) {
      return formatPhoneNumber(phone);
    }
  }
  
  return null;
};

// Format phone number with spaces: +20 100 2778090
const formatPhoneNumber = (phone) => {
  if (!phone) return null;
  
  // Ensure format is +20XXXXXXXXX
  phone = phone.replace(/\s/g, '').replace(/^0/, '+20');
  
  if (phone.startsWith('+20')) {
    const digits = phone.substring(1); // Remove +
    if (digits.length === 11) {
      // +20 1XX XXXXXXX format
      return `+${digits.substring(0, 2)} ${digits.substring(2, 5)} ${digits.substring(5)}`;
    }
  }
  
  return phone;
};

// Extract phone number from message
const extractedPhoneNumber = computed(() => {
  if (!selectedOffer.value) return null;
  return extractPhoneNumber(selectedOffer.value.message || selectedOffer.value.sender || '');
});

// Format date as day/month/year
const formatDate = (dateStr) => {
  if (!dateStr) return null;
  // Input format: "1/24/26" or similar
  // Output format: "24/1/2026" (day/month/year)
  const parts = dateStr.split('/');
  if (parts.length === 3) {
    let month = parts[0].padStart(2, '0');
    let day = parts[1].padStart(2, '0');
    let year = parts[2];
    // Convert 2-digit year to 4-digit
    if (year.length === 2) {
      year = '20' + year;
    }
    return `${day}/${month}/${year}`;
  }
  return dateStr;
};

// Open WhatsApp message
const openWhatsApp = (phoneNumber) => {
  if (!phoneNumber) return;
  const cleanPhone = phoneNumber.replace(/\s/g, '').replace(/^0/, '20');
  const message = `مرحبا، هذا بخصوص الإعلان الخاص بك عن العقار`;
  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
  window.open(whatsappUrl, '_blank');
};

// Open phone call
const openCall = (phoneNumber) => {
  if (!phoneNumber) return;
  const cleanPhone = phoneNumber.replace(/\s/g, '');
  window.location.href = `tel:${cleanPhone}`;
};

// Expose reload for parent
const reload = () => {
  currentPage.value = 1;
  pageStack.value = [];
  lastDoc.value = null;
  appliedQuery.value = '';
  searchQuery.value = '';
  loadOffers();
};

const emit = defineEmits(['open-import']);

defineExpose({ reload });

onMounted(() => {
  loadOffers();
  loadAllForStats();
});
</script>
