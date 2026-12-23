# دليل إعداد ROBIN AI بالعربية

## تجهيز الخادم
1. افتح Cloudflare ثم Workers & Pages.
2. افتح العامل robin-ai.
3. من إعدادات النشر اربط مستودع GitHub باسم ROBIN-AI.
4. اجعل الملف الرئيسي src/index.js.
5. بعد النشر افتح رابط العامل وتأكد من ظهور لوحة ROBIN AI.

## إضافة الأسرار
من العامل افتح Settings ثم Variables and Secrets. أضف كـ Secret عند تفعيل القناة المناسبة: GEMINI_API_KEY وROBIN_API_KEY وMETA_APP_SECRET وMETA_VERIFY_TOKEN وWHATSAPP_ACCESS_TOKEN وWHATSAPP_PHONE_NUMBER_ID وMESSENGER_VERIFY_TOKEN وMESSENGER_PAGE_ACCESS_TOKEN. لا تضع القيم في GitHub أو ترسلها في المحادثة.
لا تشارك قيم هذه الأسرار أو لقطات شاشة تكشفها.

## ربط Telerivet
عنوان API: https://robin-ai.mhmdwdbdallhasmayl234.workers.dev/v1/chat/completions
النموذج: robin-ai
طريقة المصادقة: Bearer Token، وقيمته هي Secret باسم ROBIN_API_KEY. استخدم هذا العنوان في إعداد خدمة Telerivet التي تطلب عنوان API ومفتاحاً. لا تستخدم /webhook الخاص بواتساب لهذا الغرض.

## ربط Facebook Messenger
Callback URL: https://robin-ai.mhmdwdbdallhasmayl234.workers.dev/messenger/webhook
Verify Token: قيمة MESSENGER_VERIFY_TOKEN. تحتاج أيضاً إلى META_APP_SECRET وMESSENGER_PAGE_ACCESS_TOKEN، وتفعيل Webhooks لصفحة فيسبوك والاشتراك في messages.

## إعداد Meta
رابط Webhook هو: https://robin-ai.mhmdwdbdallhasmayl234.workers.dev/webhook
استخدم قيمة META_VERIFY_TOKEN نفسها، ثم اشترك في حقل messages.

## تشغيل الردود الآلية
الردود على القنوات الحقيقية تبقى متوقفة حتى ربط KV باسم ROBIN_SETTINGS وضبط المفتاح enabled إلى true. اختبر كل قناة أولاً، ولا تفعّل رقمك الأساسي قبل التأكد.

## الاختبار
افتح /health وتأكد من ظهور ok=true. لا تعتبر الرد الآلي جاهزاً حتى ينجح اختبار رسالة واردة.

## تنبيه
النسخة الحالية لا تربط حساب فيسبوك الشخصي أو Messenger Page، ولا توفر بعد لوحة تحكم للتشغيل والإيقاف أو تنبيهات محمد. لا تفعّلها على رقمك الأساسي قبل الاختبار.
