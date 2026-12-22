# دليل إعداد ROBIN AI بالعربية

## تجهيز الخادم
1. افتح Cloudflare ثم Workers & Pages.
2. افتح العامل robin-ai.
3. من إعدادات النشر اربط مستودع GitHub باسم ROBIN-AI.
4. اجعل الملف الرئيسي src/index.js.
5. بعد النشر افتح رابط العامل وتأكد من ظهور لوحة ROBIN AI.

## إضافة الأسرار
من العامل افتح Settings ثم Variables and Secrets. أضف كـ Secret: META_APP_SECRET وMETA_VERIFY_TOKEN وWHATSAPP_ACCESS_TOKEN وWHATSAPP_PHONE_NUMBER_ID وGEMINI_API_KEY.
لا تشارك قيم هذه الأسرار أو لقطات شاشة تكشفها.

## إعداد Meta
رابط Webhook هو: https://robin-ai.mhmdwdbdallhasmayl234.workers.dev/webhook
استخدم قيمة META_VERIFY_TOKEN نفسها، ثم اشترك في حقل messages.

## الاختبار
افتح /health وتأكد من ظهور ok=true. لا تعتبر الرد الآلي جاهزاً حتى ينجح اختبار رسالة واردة.

## تنبيه
النسخة الحالية لا تربط حساب فيسبوك الشخصي أو Messenger Page، ولا توفر بعد لوحة تحكم للتشغيل والإيقاف أو تنبيهات محمد. لا تفعّلها على رقمك الأساسي قبل الاختبار.
