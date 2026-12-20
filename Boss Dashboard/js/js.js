// ===== اتصال به صفحه‌ی ورود (اضافه شده) =====
// وقتی سرور واقعی دارید true کنید تا بدون ورود، داشبورد باز نشود.
const REQUIRE_LOGIN = false;
if (REQUIRE_LOGIN) {
  try { if (!localStorage.getItem('admin_token')) location.replace('login.html'); } catch (_) {}
}
// =============================================

// داده‌ی نمونه؛ در برنامه‌ی واقعی از سرور بگیرید
const drivers = [
  { id: 1, name: 'علی رضایی',   car: 'پژو ۲۰۶', phone: '۰۹۱۲ ۱۱۱ ۲۲۲۲' },
  { id: 2, name: 'محمد کریمی',  car: 'سمند',    phone: '۰۹۱۲ ۳۳۳ ۴۴۴۴' },
  { id: 3, name: 'حسین احمدی',  car: 'دنا',     phone: '۰۹۱۲ ۵۵۵ ۶۶۶۶' },
  { id: 4, name: 'رضا محمدی',   car: 'پراید',   phone: '۰۹۱۲ ۷۷۷ ۸۸۸۸' }
];

const list = document.getElementById('driverList');

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;   // textContent: امن در برابر تزریق HTML
  return node;
}

function renderDrivers() {
  list.replaceChildren();
  drivers.forEach((d) => {
    const card = el('div', 'card');
    card.appendChild(el('div', 'avatar', d.name.charAt(0)));

    const info = el('div', 'info');
    info.appendChild(el('span', 'name', d.name));
    info.appendChild(el('span', 'meta', d.car + ' · ' + d.phone));
    card.appendChild(info);

    const report = el('button', 'btn-outline', 'گزارش');
    report.type = 'button';
    report.dataset.driverId = d.id;
    card.appendChild(report);

    list.appendChild(card);
  });
}

// دکمه‌ی «گزارش» هر راننده
list.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-driver-id]');
  if (!btn) return;
  location.href = '/admin/drivers/' + btn.dataset.driverId + '/report';
});

// معرفی راننده جدید
document.getElementById('addDriverBtn').addEventListener('click', () => {
  location.href = 'driv-interdus.html';
});

// خروج
document.getElementById('logoutBtn').addEventListener('click', () => {
  localStorage.removeItem('admin_token');
  // location.href = '/admin/login';   // مسیر قبلی (نگه داشته شد)
  location.href = 'login.html';
});

renderDrivers();