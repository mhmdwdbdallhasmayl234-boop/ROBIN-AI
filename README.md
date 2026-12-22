# ROBIN AI — مساعد محمد عوض الشخصي

مشروع Cloudflare Worker لاستقبال رسائل WhatsApp Cloud API والرد عليها عبر Gemini.

## الحالة الحالية
هذا مستودع تأسيسي. الواجهة وWebhook موجودان، لكن الرد الفعلي لا يعمل قبل إعداد أسرار Meta وGemini وربط Webhook واختباره. لا توجد مفاتيح أو رموز وصول في المستودع.

## أسرار Cloudflare المطلوبة
أضفها من إعدادات Worker ثم Settings ثم Variables and Secrets كنوع Secret:
- META_APP_SECRET
- META_VERIFY_TOKEN
- WHATSAPP_ACCESS_TOKEN
- WHATSAPP_PHONE_NUMBER_ID
- GEMINI_API_KEY

متغيرات اختيارية: GEMINI_MODEL (الافتراضي gemini-2.5-flash)، وMETA_GRAPH_VERSION (الافتراضي v22.0).

## Webhook
Callback URL: https://اسم-العامل.workers.dev/webhook
Verify Token: نفس قيمة META_VERIFY_TOKEN
اشترك في Webhook field: messages

## ملاحظات
- لا تضع أي سر في GitHub أو داخل ملفات الواجهة.
- الرسائل النصية الواردة فقط مدعومة حالياً.
- حالة التشغيل الدائمة تحتاج ربط KV باسم ROBIN_SETTINGS.
- لا يوجد بعد سجل محادثات أو تنبيهات إدارية أو ربط Facebook Messenger.
- لا تفعّل الرد الآلي على رقمك الأساسي قبل اختبار رسالة واردة.


## النشر
أي تحديث يُدفع إلى الفرع `main` يبدأ عملية بناء ونشر العامل المرتبط في Cloudflare.
