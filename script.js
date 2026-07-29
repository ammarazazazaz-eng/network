// ============================================================
// المتغيرات العامة: نخزن فيها البيانات الأصلية عشان نقدر نفلترها
// بدون ما نطلبها من جديد من الملف كل مرة
// ============================================================
let allDevices = [];

// نجيب عناصر الـ HTML اللي بنشتغل عليها مرة وحدة ونخزنها بمتغيرات
const gridEl = document.getElementById('grid');
const searchEl = document.getElementById('search');
const statusFilterEl = document.getElementById('statusFilter');
const totalEl = document.getElementById('totalCount');
const onlineEl = document.getElementById('onlineCount');
const offlineEl = document.getElementById('offlineCount');

// ============================================================
// دالة تجيب البيانات من data.json
// fetch() ترجع Promise، فنستخدم async/await للانتظار لحد ما توصل البيانات
// ============================================================
async function loadDevices() {
  try {
    const response = await fetch('data.json');
    // fetch ما تكشف الأخطاء تلقائياً (مثلاً 404) إلا لو تحققنا بأنفسنا
    if (!response.ok) throw new Error('تعذر تحميل الملف');

    allDevices = await response.json(); // نحول رد السيرفر من نص إلى Object/Array جافاسكربت
    renderStats(allDevices);
    renderDevices(allDevices);
  } catch (err) {
    gridEl.innerHTML = `<div class="empty">⚠ خطأ بتحميل البيانات: ${err.message}<br>
      تأكد إنك تفتح الصفحة عن طريق Live Server وليس بفتح الملف مباشرة.</div>`;
  }
}

// ============================================================
// دالة تحسب الإحصائيات (المجموع / أونلاين / أوفلاين) وتعرضها بالأعلى
// ============================================================
function renderStats(devices) {
  const total = devices.length;
  const online = devices.filter(d => d.status === 'online').length;
  const offline = devices.filter(d => d.status === 'offline').length;

  totalEl.textContent = total;
  onlineEl.textContent = online;
  offlineEl.textContent = offline;
}

// ============================================================
// دالة تبني بطاقة HTML واحدة لكل جهاز (Template)
// نستخدم Template Literals (backticks ``) لتسهيل كتابة HTML داخل JS
// ============================================================
function createCard(device) {
  const latencyText = device.latency !== null ? `${device.latency} ms` : '—';

  return `
    <div class="card">
      <div class="card-top">
        <span class="name">${device.name}</span>
        <span class="badge ${device.status}">${statusLabel(device.status)}</span>
      </div>
      <div class="card-row"><span>IP</span><span>${device.ip}</span></div>
      <div class="card-row"><span>MAC</span><span>${device.mac}</span></div>
     <div class="card-row"><span>MAC</span><span>${device.mac}</span></div>
<div class="card-row"><span>الشركة المصنّعة</span><span>${device.vendor}</span></div>
      <div class="card-row"><span>النوع</span><span>${device.type}</span></div>
      <div class="card-row"><span>Latency</span><span>${latencyText}</span></div>
    </div>
  `;
}

// دالة صغيرة تترجم status الإنجليزي إلى تسمية نعرضها للمستخدم
 function statusLabel(status) {
  const labels = { online: 'ONLINE', offline: 'OFFLINE', warning: 'SLOW' };
  return labels[status] || status;
}

// ============================================================
// دالة تعرض قائمة الأجهزة داخل الـ grid
// ============================================================
function renderDevices(devices) {
  if (devices.length === 0) {
    gridEl.innerHTML = `<div class="empty">لا توجد نتائج مطابقة</div>`;
    return;
  }
  // map() تحول كل جهاز إلى بطاقة HTML، وjoin() تلصقهم ببعض كنص واحد
  gridEl.innerHTML = devices.map(createCard).join('');
}

// ============================================================
// دالة الفلترة: تشتغل كل مرة يكتب المستخدم بالبحث أو يغير القائمة المنسدلة
// ============================================================
function applyFilters() {
  const query = searchEl.value.trim().toLowerCase();
  const statusValue = statusFilterEl.value;

  const filtered = allDevices.filter(device => {
    const matchesSearch =
      device.name.toLowerCase().includes(query) ||
      device.ip.includes(query);
    const matchesStatus = statusValue === 'all' || device.status === statusValue;
    return matchesSearch && matchesStatus;
  });

  renderDevices(filtered);
}

// ============================================================
// ربط الأحداث (Event Listeners): كل مرة يصير تغيير، نعيد الفلترة
// ============================================================
searchEl.addEventListener('input', applyFilters);
statusFilterEl.addEventListener('change', applyFilters);

// أول ما تفتح الصفحة، نبدأ بتحميل البيانات
loadDevices();
