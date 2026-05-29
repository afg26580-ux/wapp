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

    <!-- TOOLBAR -->
    <div class="toolbar">
      <div class="toolbar-row">
        <div class="search-wrap">
          <svg fill="none" viewBox="0 0 24 24" stroke-width="2" style="position:absolute;right:13px;top:50%;transform:translateY(-50%);width:16px;height:16px;stroke:var(--ink-faint);pointer-events:none;">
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
      </div>
      <div class="toolbar-row">
        <div style="display:flex;align-items:center;gap:6px;">
          <label style="font-size:11px;color:var(--ink-faint);font-weight:700;text-transform:uppercase;letter-spacing:.05em;">نتائج</label>
          <select v-model="pageSize" @change="currentPage = 1; loadOffers()" class="filter-select" style="min-width:90px;">
            <option :value="25">25</option>
            <option :value="50">50</option>
            <option :value="100">100</option>
            <option :value="200">200</option>
          </select>
        </div>
        <span style="font-size:12px;color:var(--ink-faint);">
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

      <div v-else-if="offers.length === 0" class="empty-state">
        <svg width="48" height="48" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1" style="margin:0 auto 16px;display:block;stroke:var(--sand-300);">
          <path stroke-linecap="round" stroke-linejoin="round" d="M20 13V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7m16 0v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-5m16 0H4"/>
        </svg>
        <p style="font-weight:600;color:var(--ink-muted);margin-bottom:6px;">لا توجد رسائل</p>
        <p>استخدم زر "استيراد" في الأعلى لرفع ملفات واتساب</p>
      </div>

      <table v-else class="messages-table">
        <thead>
          <tr>
            <th>#</th>
            <th>المرسل</th>
            <th>التاريخ</th>
            <th>الوقت</th>
            <th>الرسالة</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(offer, index) in offers" :key="offer.id" @click="selectedOffer = offer" style="cursor: pointer;">
            <td class="cell-date">{{ (currentPage - 1) * pageSize + index + 1 }}</td>
            <td class="cell-sender">{{ offer.sender || '—' }}</td>
            <td class="cell-date">{{ offer.date || '—' }}</td>
            <td class="cell-date">{{ offer.time || '—' }}</td>
            <td class="cell-message" :title="offer.message">{{ offer.message }}</td>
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
          <div class="detail-item">
            <span class="detail-label">التاريخ</span>
            <div class="detail-value">{{ selectedOffer.date || '—' }}</div>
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
        <span style="font-size:12px;color:var(--ink-faint);">إجمالي: {{ totalCount.toLocaleString('ar-EG') }} رسالة</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { db } from '../firebase.js';
import {
  collection, getDocs, query, orderBy, limit, startAfter,
  where, getCountFromServer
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

// Expose reload for parent
const reload = () => {
  currentPage.value = 1;
  pageStack.value = [];
  lastDoc.value = null;
  appliedQuery.value = '';
  searchQuery.value = '';
  loadOffers();
};

defineExpose({ reload });

onMounted(() => {
  loadOffers();
  loadAllForStats();
});
</script>
