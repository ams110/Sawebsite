# لمسة أناقة — متجر إلكتروني | Lamset Anaqa — E-commerce Store

متجر إلكتروني احترافي متكامل لبيع الشنط والإكسسوارات، يدعم العربية والإنجليزية،
ويعمل على الكمبيوتر والموبايل والآيباد (تصميم متجاوب بالكامل).

A complete professional e-commerce store for bags & accessories — bilingual
(Arabic RTL / English LTR), fully responsive.

## المميزات | Features

**واجهة الزبون | Storefront**
- صفحة رئيسية أنيقة (Hero + أقسام + منتجات مميّزة)
- تصفّح المنتجات مع فلترة حسب القسم وترتيب حسب السعر/الأحدث
- صفحة تفاصيل المنتج مع معرض صور
- سلة تسوّق (تُحفظ محلياً) + إتمام طلب
- طريقتا دفع: **الدفع عند الاستلام** + **بطاقة (Stripe)**
- صفحة **تتبّع الطلب** برقم الطلب والهاتف مع مخطط زمني للحالة
- تبديل اللغة عربي/إنجليزي مع دعم RTL/LTR

**لوحة التحكم | Admin Dashboard** (`/admin`)
- إحصائيات: الأرباح، المبيعات، الطلبيات، المخزون المنخفض
- إدارة الطلبيات وتحديث الحالات (مع سجل زمني يظهر للزبون)
- إدارة المنتجات (إضافة/تعديل/حذف/إخفاء) مع التكلفة لحساب الأرباح
- إدارة الأقسام
- إعدادات المتجر (الاسم، الشعار، العملة، الشحن، التواصل، طرق الدفع)

## التقنيات | Tech Stack
- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4**
- **Supabase** (PostgreSQL + Auth + RLS) — كل جداول المتجر معزولة ببادئة `store_`
- **Stripe** (اختياري — للدفع بالبطاقة)

## التشغيل محلياً | Run locally

```bash
npm install
cp .env.example .env.local   # ثم عبّئ القيم
npm run dev
```

افتح http://localhost:3000

### متغيّرات البيئة | Environment variables
انظر `.env.example`:
- `NEXT_PUBLIC_SUPABASE_URL` و `NEXT_PUBLIC_SUPABASE_ANON_KEY` — من إعدادات مشروع Supabase
- `STRIPE_SECRET_KEY` — اختياري، فقط للدفع بالبطاقة
- `NEXT_PUBLIC_SITE_URL` — رابط الموقع في الإنتاج (لإعادة توجيه Stripe)

> ملاحظة: إذا لم تُضبط مفاتيح Stripe، يبقى **الدفع عند الاستلام** يعمل بشكل كامل،
> ويعرض المتجر رسالة لطيفة عند محاولة الدفع بالبطاقة.

## الدخول للوحة التحكم | Admin login
- الرابط: `/admin/login`
- البريد: `a.m.shaqra20100@gmail.com`
- كلمة المرور المبدئية: `Anaqa@2026` — **يُنصح بتغييرها** من إعدادات Supabase Auth.

## النشر | Deploy
انشر على **Vercel** (موصى به لمشاريع Next.js): اربط المستودع، أضف متغيّرات
البيئة نفسها، واضغط Deploy.

## قاعدة البيانات | Database
كل الجداول والدوال معرّفة كـ migrations في مشروع Supabase باسم `sawebsite-store`،
وكلها ببادئة `store_` مع سياسات RLS ودوال آمنة (`SECURITY DEFINER`) للطلبات والتتبع.
