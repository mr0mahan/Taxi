const USE_MOCK = true;                         // برای اتصال به سرور: false
const API_URL  = '/api/admin/drivers';         // آدرس بک‌اند خودتون

const $ = (id) => document.getElementById(id);
const form = $('form'), done = $('done');

/* ---------- ابزارها ---------- */
const FA = '۰۱۲۳۴۵۶۷۸۹', AR = '٠١٢٣٤٥٦٧٨٩';
const toEnglishDigits = (s) =>
  s.replace(/[۰-۹]/g, (d) => FA.indexOf(d)).replace(/[٠-٩]/g, (d) => AR.indexOf(d));
const normalizePhone = (s) => toEnglishDigits(s).replace(/[\s\-()]/g, '');
const validPhone = (s) => /^09\d{9}$/.test(normalizePhone(s));

/* ---------- عکس ---------- */
$('photoBtn').addEventListener('click', () => $('photoInput').click());
$('photoInput').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) { alert('حجم عکس باید کمتر از ۵ مگابایت باشه'); e.target.value = ''; return; }
  const url = URL.createObjectURL(file);
  $('photoPreview').src = url;
  $('photoBtn').classList.add('has-image');
});

/* ---------- اعتبارسنجی ---------- */
function check(name, ok) {
  const field = form.elements[name].closest('.field');
  field.classList.toggle('invalid', !ok);
  return ok;
}
function validate() {
  const f = form.elements;
  const results = [
    check('firstName', f.firstName.value.trim().length > 0),
    check('lastName',  f.lastName.value.trim().length > 0),
    check('telegram',  validPhone(f.telegram.value)),
    check('contact',   validPhone(f.contact.value)),
    check('car',       f.car.value.trim().length > 0)
  ];
  return results.every(Boolean);
}

/* ---------- ارسال به سرور ---------- */
async function createDriver(data) {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 500));
    return { setupLink: 'https://taxino.app/setup/' + Math.random().toString(36).slice(2, 8) };
  }
  const res = await fetch(API_URL, { method: 'POST', body: data, credentials: 'include' });
  if (!res.ok) throw new Error('خطا در ثبت راننده');
  return res.json();            // انتظار: { setupLink: "https://..." } ساخته‌شده توسط سرور
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!validate()) return;

  const data = new FormData();
  data.append('firstName', form.elements.firstName.value.trim());
  data.append('lastName',  form.elements.lastName.value.trim());
  data.append('telegram',  normalizePhone(form.elements.telegram.value));
  data.append('contact',   normalizePhone(form.elements.contact.value));
  data.append('car',       form.elements.car.value.trim());
  const photo = $('photoInput').files[0];
  if (photo) data.append('photo', photo);

  const btn = $('submitBtn');
  btn.disabled = true; btn.textContent = 'در حال ثبت…';
  try {
    const { setupLink } = await createDriver(data);
    $('setupLink').textContent = setupLink;
    form.style.display = 'none';
    done.style.display = 'flex';
  } catch (err) {
    alert(err.message || 'مشکلی پیش اومد، دوباره تلاش کن');
  } finally {
    btn.disabled = false; btn.textContent = 'ثبت راننده';
  }
});

/* ---------- کپی لینک ---------- */
$('copyBtn').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('setupLink').textContent);
    $('copyBtn').textContent = 'لینک کپی شد';
  } catch {
    $('copyBtn').textContent = 'کپی نشد، لینک رو دستی کپی کن';
  }
});

/* ---------- معرفی راننده‌ی دیگه ---------- */
$('againBtn').addEventListener('click', () => {
  form.reset();
  $('photoBtn').classList.remove('has-image');
  $('photoPreview').removeAttribute('src');
  form.querySelectorAll('.field').forEach((f) => f.classList.remove('invalid'));
  $('copyBtn').textContent = 'کپی لینک';
  done.style.display = 'none';
  form.style.display = 'flex';
});

$('backBtn').addEventListener('click', () => history.back());