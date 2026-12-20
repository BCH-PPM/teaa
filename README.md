# وزنات الشاهي

حاسبة وزنات الشاي (السكر والشاهي والخدرة) مع لوحة تحكم.

- الحاسبة: `/`
- لوحة التحكم: `/admin`

## خطوات التشغيل

### 1) Firebase
1. أنشئ مشروع جديد في https://console.firebase.google.com
2. **Realtime Database** ← Create database.
3. **Rules**: الصق محتوى ملف `database.rules.json` واضغط Publish.
4. **Authentication** ← Get started ← فعّل **Email/Password**.
5. **Users** ← Add user: أضف إيميلك وكلمة مرور.
6. انسخ **User UID** حقك.
7. في Realtime Database أضف هذا (اضغط + على الجذر):
   - `admins` ← `UID حقك` ← القيمة `true`
8. **Project settings** ← Your apps ← أضف Web app (`</>`)، وانسخ `firebaseConfig` والصقه في `src/firebase.js`.

### 2) GitHub
ارفع المجلد كامل في Repo جديد (بدون `node_modules`).

### 3) Vercel
Add New Project ← اختر الـ Repo ← Deploy (Vercel يتعرف على Vite تلقائيًا).

### 4) أول دخول
افتح `/admin`، سجّل دخول، واضغط **إدخال الوزنات الأساسية** (33 نوع من ملف ملك الشواهي).
بعدها تقدر تضيف وتعدّل وتخفي وتحذف وترتب، وأي تعديل يطلع في الحاسبة على طول.

## إضافة مشرف ثاني
أضف له حساب في Authentication، وحط الـ UID حقه تحت `admins` بقيمة `true`.

## تشغيل محلي
```
npm install
npm run dev
```
