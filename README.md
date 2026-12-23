# ROBIN AI — مساعد محمد عوض الشخصي

مشروع Cloudflare Worker لمساعد ROBIN AI، مع نقطة API متوافقة مع OpenAI لربط Telerivet، وواجهات Webhook لواتساب وماسنجر عبر Meta، ويستخدم Gemini لتوليد الردود.

## الحالة الحالية
تمت إضافة واجهة API متوافقة مع OpenAI لمسار Telerivet، وWebhook أولي لصفحة Facebook Messenger، مع الإبقاء على Webhook واتساب. لا تصبح القنوات جاهزة فعلياً إلا بعد ضبط الأسرار وربط KV وإكمال إعدادات Meta وTelerivet واختبار الرسائل.

## أسرار Cloudflare المطلوبة
أضفها من إعدادات Worker ثم Settings ثم Variables and Secrets كنوع Secret:
- META_APP_SECRET
- META_VERIFY_TOKEN
- WHATSAPP_ACCESS_TOKEN
- WHATSAPP_PHONE_NUMBER_ID
- GEMINI_API_KEY

متغيرات اختيارية: GEMINI_MODEL (الافتراضي gemini-2.5-flash)، وMETA_GRAPH_VERSION (الافتراضي v22.0).

## نقاط الاتصال\n- Telerivet API: `/v1/chat/completions` (Bearer Token باستخدام `ROBIN_API_KEY`)\n- WhatsApp Meta Webhook: `/webhook`\n- Facebook Messenger Webhook: `/messenger/webhook`\n\n## Webhook
Callback URL: https://اسم-العامل.workers.dev/webhook
Verify Token: نفس قيمة META_VERIFY_TOKEN
اشترك في Webhook field: messages

## ملاحظات
- لا تضع أي سر في GitHub أو داخل ملفات الواجهة.
- الرسائل النصية الواردة فقط مدعومة حالياً.
- حالة التشغيل الدائمة تحتاج ربط KV باسم ROBIN_SETTINGS.
- ربط Messenger يحتاج إعداد تطبيق Meta وصفحة Facebook وصلاحياتها.\n- الرد الآلي للقنوات الحقيقية يبقى متوقفاً ما لم يتم إعداد KV باسم `ROBIN_SETTINGS` وتفعيل المفتاح `enabled` بعد الاختبار.
- لا تفعّل الرد الآلي على رقمك الأساسي قبل اختبار رسالة واردة.


## النشر
أي تحديث يُدفع إلى الفرع `main` يبدأ عملية بناء ونشر العامل المرتبط في Cloudflare.
