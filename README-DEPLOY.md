# 📺 تلفزيون مصر — خطوات النشر الدائم (مجاني للأبد)

الموقع ده مصمم يشتغل على استضافة مجانية دائمة (Vercel):
السيرفر بيبقى شغال 24/7 من غير ما تحتاج تشغّل أي حاجة.
كل اللي محتاجه: حساب مجاني على GitHub وحساب مجاني على Vercel (بدقيقة واحدة بحساب جوجل).

## الخطوة 1 — ارفع الملفات على GitHub
1. افتح https://github.com وسجّل بحساب جوجل (Sign up مجاني).
2. دوس **New repository** وسمّي الريبو `egypt-tv` وخليه Public، ثم **Create repository**.
3. في صفحة الريبو دوس **Add file ← Upload files**.
4. اسحب ملفات المشروع دي (من ملف الـ ZIP):
   - `index.html`
   - `hls.min.js`
   - `vercel.json`
   - `package.json`
   - مجلد `api` وجواه `proxy.js`
5. دوس **Commit changes**.

## الخطوة 2 — انشر على Vercel
1. افتح https://vercel.com وادخل بحساب GitHub (Continue with GitHub).
2. دوس **Add New ← Project** واختر ريبو `egypt-tv` ثم **Import**.
3. سيب الإعدادات زي ما هي (Framework: Other) ودوس **Deploy**.
4. بعد ثواني هيظهر لينك دائم زي: `https://egypt-tv.vercel.app`
   افتحه — هتلاقي التلفزيون شغال بكل القنوات على طول، من أي جهاز وفي أي وقت ✅

## ملحوظات
- أي تعديل بعد كده: عدّل الملف في GitHub وهيتنشر تلقائياً في ثواني.
- لو حابب تعديلات كبيرة، قولي وأنا أجهزلك النسخة المحدثة ترفعها بدل القديمة.
- بديل لـ Vercel: نفس خطوة GitHub ثم Netlify (https://app.netlify.com ←
  New site from Git) — ملف `netlify.toml` و`netlify/functions` جاهزين تلقائياً.

المجلد ده فيه نسختين من البروكسي: `api/proxy.js` لـ Vercel و
`netlify/functions/proxy.js` لـ Netlify — كل منصة بتستخدم بتاعتها لوحدها.
