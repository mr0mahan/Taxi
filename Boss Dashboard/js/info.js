const USE_MOCK = true;                                   // برای اتصال به سرور: false
const API_URL  = '/api/admin/drivers/1/report';          // آدرس بک‌اند خودتون

/* ---------- ابزارها ---------- */
const FA = '۰۱۲۳۴۵۶۷۸۹';
const toFa = (s) => String(s).replace(/\d/g, (d) => FA[d]);
const $ = (id) => document.getElementById(id);

function el(tag, className, text) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  if (text !== undefined) n.textContent = text;             // امن در برابر تزریق HTML
  return n;
}

// "2026-12-20" (مقدار input[type=date]) -> "1405/09/29"
const toJalaliKey = (iso) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  const parts = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', {
    year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'UTC'
  }).formatToParts(new Date(Date.UTC(y, m - 1, d)));
  const get = (t) => parts.find((p) => p.type === t).value;
  return get('year') + '/' + get('month') + '/' + get('day');
};

/* ---------- داده ---------- */
async function loadReport() {
  if (USE_MOCK) {
    return {
      driver: { name: 'علی رضایی', car: 'پژو ۲۰۶', phone: '۰۹۱۲ ۱۱۱ ۲۲۲۲' },
      totalServices: 32,
      services: [
        { date: '1405/09/29', time: '08:15', from: 'ترمینال تهران', to: 'ترمینال شمال',
          passengers: ['سارا نوری', 'امیر حسینی'] },
        { date: '1405/09/29', time: '17:00', from: 'ترمینال شمال', to: 'ترمینال تهران',
          passengers: ['مریم صادقی'] },
        { date: '1405/09/25', time: '14:30', from: 'ترمینال تهران', to: 'ترمینال شمال',
          passengers: ['نیما کاظمی', 'پگاه رستمی', 'علی اکبری'] },
        { date: '1405/09/18', time: '09:00', from: 'ترمینال شمال', to: 'ترمینال تهران',
          passengers: ['رضا فرهادی'] }
      ]
    };
  }
  const res = await fetch(API_URL, { credentials: 'include' });
  if (!res.ok) throw new Error('خطا در دریافت گزارش');
  return res.json();   // { driver, totalServices, services: [{date,time,from,to,passengers[]}] }
}

/* ---------- نمایش ---------- */
let report = null;

function renderDriver() {
  const d = report.driver;
  $('avatar').textContent = d.name.charAt(0);
  $('dName').textContent = d.name;
  $('dMeta').textContent = d.car + ' · ' + d.phone;
  $('total').textContent = toFa(report.totalServices);
}

function renderList(from, to) {
  const inRange = report.services.filter((s) => (!from || s.date >= from) && (!to || s.date <= to));
  $('inRange').textContent = toFa(inRange.length);

  const list = $('list');
  list.replaceChildren();
  if (inRange.length === 0) {
    list.appendChild(el('div', 'empty', 'سرویسی توی این بازه پیدا نشد'));
    return;
  }

  // گروه‌بندی بر اساس تاریخ، جدیدترین اول
  const byDate = {};
  inRange.forEach((s) => (byDate[s.date] = byDate[s.date] || []).push(s));
  Object.keys(byDate).sort().reverse().forEach((date) => {
    list.appendChild(el('h3', '', toFa(date)));
    byDate[date].sort((a, b) => a.time.localeCompare(b.time)).forEach((s) => {
      const card = el('div', 'card svc');
      const head = el('div', 'svc-head');
      head.appendChild(el('span', 'time', toFa(s.time)));
      head.appendChild(el('span', 'route', s.from + ' ← ' + s.to));
      card.appendChild(head);
      card.appendChild(el('span', 'pas',
        'مسافران: ' + s.passengers.join('، ') + ' (' + toFa(s.passengers.length) + ' نفر)'));
      list.appendChild(card);
    });
  });
}

/* ---------- فیلتر ---------- */
$('filters').addEventListener('submit', (e) => {
  e.preventDefault();
  const from = toJalaliKey($('from').value);
  const to   = toJalaliKey($('to').value);
  if (from && to && from > to) { alert('تاریخ شروع باید قبل از تاریخ پایان باشه'); return; }
  renderList(from, to);
});

$('backBtn').addEventListener('click', () => history.back());

loadReport()
  .then((r) => { report = r; renderDriver(); renderList('', ''); })
  .catch((err) => alert(err.message));