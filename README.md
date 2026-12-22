# Sabooq · سبوق — الإصدارات والتحميلات (Releases & Downloads)

مستودع عام لتحميلات وتحديثات **سبوق (Sabooq)** بدون الكود المصدري.

---

## 1. تطبيق شاشة المطبخ للأندرويد (Sabooq Kitchen — Android KDS)

تطبيق أجهزة أندرويد اللوحية لشاشة المطبخ مع دعم الطباعة الحرارية عبر البلوتوث و USB والشبكة المحلية (LAN) وتنبيهات صوتية عالية ووضع الكشك (Kiosk).

- **التحميل:** انتقل إلى صفحة **[Releases](https://github.com/jasser2002j/sabooq-releases/releases)** وحمّل أحدث ملف `sabooq-kitchen-*-release-protected.apk` (أو `debug-unprotected.apk` للاختبار).
- **التحقق من السلامة:** تحقق من بصمة الملف عبر `SHA256SUMS.txt`:
  ```bash
  sha256sum -c SHA256SUMS.txt
  ```
- **التثبيت:**
  1. انسخ ملف `.apk` إلى الجهاز اللوحي وفعّل خيار *تثبيت التطبيقات غير المعروفة*.
  2. افتح تطبيق **Sabooq Kitchen** وأدخل رابط شاشة المطبخ (مثال: `https://kds.example.com`).
  3. سجّل الدخول برمز الفرع والرقم السري (PIN).

---

## 2. تشغيل وتحديث السيرفر عبر Docker (بدون الكود المصدري)

المتطلبات: سيرفر Linux مع **Docker Engine 27+** و **Docker Compose v2** فقط.

### التثبيت لأول مرة
```bash
git clone https://github.com/jasser2002j/sabooq-releases.git sabooq
cd sabooq
cp .env.example .env
chmod 600 .env
```

عدّل ملف `.env` وأضف النطاقات والأسرار (توليد كل سر عشوائياً عبر `openssl rand -hex 32`)، ثم شغّل المنصة:

```bash
docker compose pull
docker compose up -d
docker compose ps
```

### التحديث إلى أحدث إصدار
```bash
cd sabooq
git pull
docker compose pull
docker compose up -d
```

---

## 3. ويندوز والمتصفح (Windows / Web PWA)

واجهات **سبوق** (العميل، لوحة التحكم، وشاشة المطبخ KDS) هي تطبيقات ويب تقدمية (PWA) تعمل مباشرة على ويندوز و macOS عبر **Google Chrome** أو **Microsoft Edge**:
1. افتح رابط لوحة التحكم أو شاشة المطبخ في Chrome أو Edge.
2. اضغط على أيقونة **تثبيت التطبيق (Install App)** في شريط العنوان لتشغيله كتطبيق مستقل على سطح المكتب.

---

## English Summary

Public distribution repository for **Sabooq** (no source code):
- **Android KDS (`Sabooq Kitchen`)**: Download the latest `.apk` and `SHA256SUMS.txt` from [GitHub Releases](https://github.com/jasser2002j/sabooq-releases/releases).
- **Server (Docker)**: Clone this repository, configure `.env` from `.env.example`, and run `docker compose pull && docker compose up -d`.
- **Windows / Desktop**: Install the Dashboard or KDS directly as a PWA from Chrome or Edge.
