// آدرس داشبورد بعد از ورود (نسبت به همین صفحه‌ی لاگین، یا آدرس کامل مثل '/admin')
const DASHBOARD_URL = 'index.html';

const OTP_LENGTH = 5;
const RESEND_SECONDS = 120;

const $ = (id) => document.getElementById(id);
const stepPhone = $('stepPhone'), stepCode = $('stepCode');
const phoneInput = $('phone'), phoneHint = $('phoneHint');
const otpBox = $('otp'), codeError = $('codeError');
const timerText = $('timerText'), resendBtn = $('resendBtn');
const sendBtn = $('sendCodeBtn'), verifyBtn = $('verifyBtn');

const FA = '۰۱۲۳۴۵۶۷۸۹', AR = '٠١٢٣٤٥٦٧٨٩';
const toEn = (s) => s.replace(/[۰-۹]/g, (d) => FA.indexOf(d)).replace(/[٠-٩]/g, (d) => AR.indexOf(d));
const toFa = (s) => String(s).replace(/\d/g, (d) => FA[d]);

/* ---------- مرحله ۱: شماره ---------- */
function formatPhone() {
  const el = phoneInput, raw = el.value;
  const caret = el.selectionStart == null ? raw.length : el.selectionStart;
  const before = toEn(raw.slice(0, caret)).replace(/\D/g, '').length;
  const digits = toEn(raw).replace(/\D/g, '').slice(0, 11);
  let out = digits;
  if (digits.length > 4) out = digits.slice(0, 4) + ' ' + digits.slice(4);
  if (digits.length > 7) out = out.slice(0, 8) + ' ' + digits.slice(7);
  out = toFa(out);
  if (out !== raw) {
    el.value = out;
    let pos = 0, count = 0;
    while (pos < out.length && count < before) { if (/[۰-۹]/.test(out[pos])) count++; pos++; }
    try { el.setSelectionRange(pos, pos); } catch (_) {}
  }
  setPhoneError(false);
}
phoneInput.addEventListener('input', (e) => { if (!e.isComposing) formatPhone(); });
phoneInput.addEventListener('compositionend', formatPhone);
phoneInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendCode(); });

function getPhone() { return toEn(phoneInput.value).replace(/\D/g, ''); }
function setPhoneError(on) {
  phoneInput.classList.toggle('invalid', on);
  phoneHint.classList.toggle('invalid', on);
  phoneHint.textContent = on
    ? 'شماره موبایل معتبر نیست؛ مثل ۰۹۱۲۱۱۱۲۲۲۲ وارد کن.'
    : 'فقط یک شماره‌ی مجاز می‌تونه وارد پنل مدیریت بشه.';
}

async function sendCode() {
  if (!/^09\d{9}$/.test(getPhone())) { setPhoneError(true); return; }
  sendBtn.disabled = true;
  try {
    // TODO: درخواست به سرور برای ارسال پیامک
    // await fetch('/api/admin/send-code', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ phone: getPhone() }) });
    showCodeStep();
  } finally { sendBtn.disabled = false; }
}
sendBtn.addEventListener('click', sendCode);

/* ---------- مرحله ۲: کد ---------- */
for (let i = 0; i < OTP_LENGTH; i++) {
  const inp = document.createElement('input');
  inp.type = 'text'; inp.inputMode = 'numeric';
  inp.autocomplete = i === 0 ? 'one-time-code' : 'off';
  inp.setAttribute('aria-label', 'رقم ' + toFa(i + 1));
  otpBox.appendChild(inp);
}
const cells = [...otpBox.querySelectorAll('input')];

cells.forEach((cell, i) => {
  const onCell = () => {
    const d = toEn(cell.value).replace(/\D/g, '');
    const v = d ? toFa(d.slice(-1)) : '';
    if (cell.value !== v) cell.value = v;
    clearCodeError();
    if (d && i < OTP_LENGTH - 1) cells[i + 1].focus();
    if (getCode().length === OTP_LENGTH) verify();
  };
  cell.addEventListener('input', (e) => { if (!e.isComposing) onCell(); });
  cell.addEventListener('compositionend', onCell);
  cell.addEventListener('keydown', (e) => {
    if (e.key === 'Backspace' && !cell.value && i > 0) { cells[i - 1].focus(); cells[i - 1].value = ''; }
    if (e.key === 'Enter') verify();
    if (e.key === 'ArrowLeft' && i > 0) cells[i - 1].focus();
    if (e.key === 'ArrowRight' && i < OTP_LENGTH - 1) cells[i + 1].focus();
  });
  cell.addEventListener('focus', () => cell.select());
  cell.addEventListener('paste', (e) => {
    e.preventDefault();
    const d = toEn(e.clipboardData.getData('text')).replace(/\D/g, '').slice(0, OTP_LENGTH);
    d.split('').forEach((ch, k) => { cells[k].value = toFa(ch); });
    cells[Math.min(d.length, OTP_LENGTH - 1)].focus();
    if (d.length === OTP_LENGTH) verify();
  });
});

function getCode() { return toEn(cells.map((c) => c.value).join('')).replace(/\D/g, ''); }
function clearCodeError() { codeError.hidden = true; otpBox.classList.remove('invalid'); }
function showCodeError(msg) {
  codeError.textContent = msg; codeError.hidden = false;
  otpBox.classList.remove('invalid'); void otpBox.offsetWidth; otpBox.classList.add('invalid');
}

let timerId = null;
function startTimer() {
  let left = RESEND_SECONDS;
  resendBtn.hidden = true; timerText.hidden = false;
  clearInterval(timerId);
  const tick = () => {
    const m = String(Math.floor(left / 60)).padStart(2, '0');
    const s = String(left % 60).padStart(2, '0');
    timerText.textContent = 'ارسال دوباره‌ی کد تا ' + toFa(m + ':' + s) + ' دیگه';
    if (left-- <= 0) { clearInterval(timerId); timerText.hidden = true; resendBtn.hidden = false; }
  };
  tick(); timerId = setInterval(tick, 1000);
}

function showCodeStep() {
  stepPhone.hidden = true; stepCode.hidden = false;
  cells.forEach((c) => (c.value = '')); clearCodeError();
  cells[0].focus(); startTimer();
}
function showPhoneStep() {
  clearInterval(timerId);
  stepCode.hidden = true; stepPhone.hidden = false; phoneInput.focus();
}

resendBtn.addEventListener('click', () => {
  // TODO: ارسال مجدد کد از سرور
  cells.forEach((c) => (c.value = '')); clearCodeError(); cells[0].focus(); startTimer();
});
$('backBtn').addEventListener('click', showPhoneStep);

// حالت نمایشی: کد درست «۱۲۳۴۵» است. موقع اتصال به سرور DEMO_MODE را false کنید.
const DEMO_MODE = true;
const DEMO_CODE = '12345';
// true = فقط DEMO_CODE قبول می‌شود؛ false = هر کد ۵ رقمی قبول است (برای تست رابط)
const DEMO_STRICT = false;
if (DEMO_MODE) {
  const hint = $('demoHint');
  hint.textContent = DEMO_STRICT ? 'حالت نمایشی: کد تأیید ' + toFa(DEMO_CODE) + ' است.' : 'حالت نمایشی: هر کد ۵ رقمی قبول می‌شود.';
  hint.hidden = false;
}

const goDashboard = window.__onLoginSuccess || (() => {
  try { localStorage.setItem('admin_token', 'demo-token'); } catch (_) {}
  location.href = DASHBOARD_URL;
});

let verifying = false;
async function verify() {
  if (verifying) return;
  const code = getCode();
  if (code.length < OTP_LENGTH) { showCodeError('کد ۵ رقمی رو کامل وارد کن.'); return; }
  verifying = true; verifyBtn.disabled = true;
  try {
    // TODO: تأیید کد در سرور؛ نتیجه‌ی درست/غلط را در ok بگذارید
    const ok = DEMO_MODE ? (!DEMO_STRICT || code === DEMO_CODE) : false;
    if (!ok) {
      showCodeError('کد اشتباهه، دوباره امتحان کن.');
      cells.forEach((c) => (c.value = ''));
      cells[0].focus();
      return;
    }
    goDashboard();
  } finally { verifying = false; verifyBtn.disabled = false; }
}
verifyBtn.addEventListener('click', verify);
