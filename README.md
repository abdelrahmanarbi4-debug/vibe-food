# تشغيل موقع VIBE FOOD

1. أنشئ مشروعًا في supabase.com.
2. في **SQL Editor** شغّل محتوى `schema.sql` ثم `menu.sql`.
3. في **Authentication > Users** أضف مستخدمًا (بريدك وكلمة سر قوية).
4. في **SQL Editor** اجعله مديرًا (ضع بريدك):

       insert into admins select id from auth.users where email='you@example.com';

5. في **Authentication > Sign In / Providers** أوقف تسجيل المستخدمين الجدد.
6. انسخ **Project URL** و **anon public key** من Project Settings > API إلى `config.js`.
   لا تضع أبدًا مفتاح `service_role`.
7. ارفع المجلد كله إلى Netlify (سحب وإفلات)، ثم اربط اسم النطاق من Domain settings.
8. دخول الإدارة: افتح `https://your-domain/#admin`.

## قبل الإطلاق
- جرّب طلبًا من هاتف آخر، ثم غيّر حالته واحذفه من الإدارة.
- **تأكد من السعر في كل طلب**: المجموع يُحسب في هاتف الزبون ويمكن التلاعب به.
- لا توجد حماية من الطلبات المزيفة، فأكّد الطلب بالهاتف.
- الترجمة التلقائية لا تعمل في هذه النسخة: المنتج الجديد يظهر بنفس النص في كل اللغات.

## النشر على GitHub Pages (بديل Netlify في الخطوة 7)
1. أنشئ حسابًا في github.com ثم **New repository** (اختر Public) باسم `vibe-food`.
2. **Add file > Upload files**: ارفع محتويات المجلد (بما فيها مجلد `food`)، وليس ملف zip، ثم **Commit changes**.
3. **Settings > Pages**: اختر Deploy from a branch ثم `main` و `/ (root)` واضغط Save.
4. بعد دقائق يعمل على `https://USERNAME.github.io/vibe-food/` والإدارة على نفس الرابط مع `#admin`.
5. لاسم نطاق خاص: أضفه في Settings > Pages > Custom domain.
