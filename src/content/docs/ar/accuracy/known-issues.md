---
title: "المشاكل المعروفة"
description: "فجوات ظهرت على تطبيقات حقيقية."
editUrl: false
---

كل بند يعني رابطاً مفقوداً أو أقل دقة.

فجوات ظهرت من تشغيل `mapit:scan` على تطبيقات حقيقية. الأمثلة للتوضيح. لا شيء منها يُسقط الفحص أو يعطي رابطاً خاطئاً؛ كلٌّ منها يعني رابطاً مفقوداً أو أقل دقة مما يمكن. مؤجَّلة إلى P12 (تقوية على تطبيقات حقيقية) أو v0.2 (ميزات جديدة).

## الـ controllers والـ services

| # | المشكلة | مثال | الهدف |
|---|---|---|---|
| C1 | التحقق المضمَّن ليس عقدة: `$request->validate([...])` و`Validator::make(...)` لا يعطيان رابط `validated_by` ولا قائمة حقول. | `$request->validate([...])` في `store()` | v0.2 |
| C2 | الاستدعاءات على المستخدم المصادَق غير مُنمَّطة: `auth()->user()->x()` و`$request->user()->update()` لا تعطي رابطاً، حتى حين تكون `x` كتابة على model. | `auth()->user()->update([...])` | P12 |
| C3 | استعلامات العلاقات لا تُتَّبع: `$user->notifications()->delete()` و`->update()` لا تعطيان `writes` / `reads` (مذكور سابقاً في ADR 0007). | `$user->notifications()->delete()` | P12 |
| C4 | عقد الـ service لكل صنف، لا لكل دالة. الـ controller الذي يستدعي دالة واحدة من service يعرض كل رابط لدى الـ service من أي دالة اتُّبعت، فقد تبدو route كأنها تصل إلى event لا تُطلقه إلا دالة أخرى. بيانات الرابط (`method`) وأسطر الدليل صحيحة؛ والعارض يحتاج إلى التصفية حسب الدالة. | `OrderController@store` → `OrderService` | P12 (العارض) |
| C5 | الـ route إلى دالة لا يعلنها الـ controller تعطي عقدة `controller_action` بلا ملف ولا تحذير. تصلح كنتيجة "route ميتة". | route إلى `OrderController@export` الذي لا يعلنه الـ controller | P12 |
| C6 | controllers الحزم (Fortify وPasskeys وSanctum) عقد بلا تحليل لمتنها، وأفعال Fortify الخاصة بالتطبيق (`app/Actions/Fortify/*`) غير مربوطة بالـ routes الخاصة بها (تُربط عبر `Fortify::createUsersUsing(...)`). | `POST /register` → `RegisteredUserController@store` وتتوقف هنا | v0.2 |
| C8 | أحداث النصوص وwildcard (`Event::listen('order.*', …)`) و`Event::subscribe()` لا تعطي رابط `listens`. | — | v0.2 |
| C9 | دالة `handle()` في أمر مجدول لا تُحلَّل، وview الخاص بـ mailable غير مربوط. | — | v0.2 |

## Filament

| # | المشكلة | مثال | الهدف |
|---|---|---|---|
| F1 | الـ tenancy والـ clusters والموارد المتداخلة ومديرو العلاقات لا تُقرأ. | `->tenant(Team::class)` | v0.2 |
| F2 | الإجراءات التي تعلنها الصفحة كدوال `xAction()` (`InteractsWithActions`) لا تُوجد؛ لا يوجد إلا إجراءات الرأس والسجل والجملة وشريط الأدوات. | `public function approveAction(): Action` | v0.2 |
| F3 | نوافذ الإنشاء والتعديل والحذف المضمَّنة (صفحات Manage و`DeleteAction`) ليس لها رابط `writes`، بل صلاحيتها فقط. | `DeleteAction::make()` | v0.2 |
| F4 | صفحات تسجيل الدخول في اللوحة والـ widgets و`->url()` الخاص بالإجراء غير مربوطة. | `->url(fn ($record) => ...)` | v0.2 |
| F5 | في معالج حفظ مُعاد تعريفه يُكتب `$record` بنوع `Model`، فلا يكون للكتابة عبره رابط. | `$record->update($data)` | v0.2 |

## Inertia

يُقرأ جانب الخادم (ADR 0025)، وكذلك Vue (ADR 0026)؛ وReact وSvelte أيضاً (ADR 0026). الحجم هو جهد الإصلاح: S أقل من يوم، M بضعة أيام، L أسبوع أو أكثر.

| # | المشكلة | مثال | الهدف | الحجم |
|---|---|---|---|---|
| I2 | اسم route يُبنى وقت التشغيل (`route(name)`، `route(`${x}.show`)`)، وإجراء يُستدعى عبر متغيّر، واستيراد Wayfinder من ملف barrel تبقى ديناميكية: لا رابط للعنصر. | `route(name)` | v0.2 | M |
| I3 | اسم صفحة ليس قيمة حرفية لا يعطي صفحة. | `Inertia::render($component)`, `Route::inertia('/x', config('app.page'))` | — | S |
| I4 | `Inertia::share()` في service provider لا تُقرأ، ولا `share()` التي تعيد متغيّراً أو تستدعي دالة مساعدة. | `Inertia::share('flash', ...)` | v0.2 | S |
| I5 | `Inertia::location()` مع نص URL و`redirect()->away()` لا تُتَّبعان. | `Inertia::location('/orders')` | v0.2 | S |
| I6 | `Inertia::render()` الوصول إليها عبر `ResponseFactory` مُنمَّط أو `app(ResponseFactory::class)` لا تُقرأ. | `$factory->render('Home')` | v0.2 | S |
| I7 | الـ alias الذي تبنيه دالة أو متغيّر أو `extends` في `tsconfig` لا يُقرأ، ومُحلِّل الصفحات المكتوب كخريطة يدوية لا يُفهم (تُجرَّب بدلاً منه اصطلاح `Pages`). | `resolve: (name) => pages[name]` | v0.2 | M |
| I8 | ملف صفحة لا تعرضه أي route أو controller لا يُدرج. | `resources/js/Pages/Old.vue` | v0.2 | S |
| I9 | `files_scanned` لا يعدّ `resources/js`. | — | v0.2 | S |
| I10 | الصفحة التي يعرضها closure تستدعيه حزمة ليس لها إجراء موجَّه، فلا رابط `renders` (انظر أيضاً C6). | `Fortify::loginView(fn () => Inertia::render('Login'))` | v0.2 | M |

## الـ migrations والـ models

| # | المشكلة | مثال | الهدف |
|---|---|---|---|
| M1 | أسماء الجداول المبنية من متغيّرات أو config تُتخطى (لا عقدة ولا تحذير). | `Schema::create($tableNames['roles'], …)` | P12 (تحذير)، v0.2 (config الخاص بـ Spatie) |
| M2 | `morphs()` / `nullableMorphs()` تعطي أعمدة لكن لا رابط `references` (الهدف يتوقف على الصف). | `likes.likeable` | v0.2 (روابط `inferred` من `morphMany` / `morphTo` في الـ models) |

## طبقة الواجهة

| # | المشكلة | مثال | الهدف |
|---|---|---|---|
| U2 | Livewire غير مربوط: `wire:click` / `wire:submit` عناصر بلا رابط إلى دالة المكوّن، و`<livewire:…>` / `@livewire` لا تضمّان view المكوّن. | `wire:click="save"` | محوّل Livewire |
| U5 | رابط استعلام فقط (`?sort=top`) يشير إلى الصفحة الحالية لكن بلا رابط. | `<a href="?sort=top">` | P12 |
| U6 | نموذج بلا `action` يرسله JavaScript لا رابط له. | `<form method="POST">` يرسله JavaScript | v0.2 |
| U3 | مسار حرفي فيه معامل مملوء لا يطابق الـ route الخاصة به: يبقى `/posts/1` إشارة غير محلولة بدل أن يرتبط بـ `/posts/{post}`. | `<a href="/posts/1">` | P12 |
| U4 | المكوّنات المسجَّلة بـ `Blade::component()` أو الموجودة خارج `App\View\Components` لا تُتَّبع. | — | P12 |

## الصلاحيات

| # | المشكلة | مثال | الهدف |
|---|---|---|---|
| P1 | صلاحيات `Gate::define` و`#[UsePolicy]` و`guessPolicyNamesUsing()` لا تُقرأ. | `Gate::define('admin', …)` | v0.2 |
| P2 | `$user->hasRole()` وغيرها من الفحوص المكتوبة في PHP أو `@if` لا تعطي قاعدة، فلا يعتّم "View as" ما تخفيه. | `@if(auth()->user()->hasRole('admin'))` | v0.2 |
| P3 | أسماء middleware المستعارة التي يسجّلها provider حزمة لا صنف لها؛ فيكون `role` عندئذ `inferred` فقط. | — | v0.2 |
| P4 | الأدوار المضبوطة بـ `RoleMiddleware::using()`، أو في دوال `middleware()` للـ controller في الفحص الثابت، أو المزالة بـ `withoutMiddleware()` من داخل مجموعة لا تُتَّبع. | — | P12 |

## العارض والمخرجات

| # | المشكلة | مثال | الهدف |
|---|---|---|---|
| V1 | `index.html` يحتوي المسار المطلق للتطبيق، لروابط "افتح في المحرر" (ADR 0013). على وضع "التقرير القابل للمشاركة" مستقبلاً أن يزيله، ويزيل مقتطفات الكود المراجَعة وتفاصيل التطبيق الأخرى، قبل أن يُراد للملف أن يغادر الجهاز. | أي `index.html` | v0.2 (التقرير القابل للمشاركة) |
| I11 | عنصر Vue تُنشَر خصائصه (spread)، أو وسمه ديناميكي، أو معالجه يُمرَّر عبر `v-bind`، يُتخطى. | `<component :is="Link">`, `<Link v-bind="props">` | v0.2 | M |
| I12 | `form.submit(method, url)` ونموذج `useForm` محفوظ في store و`this.$inertia.form()` لا تُتَّبع؛ ولا معالج مستورد من وحدة أخرى. | `import { save } from './save'` | v0.2 | M |
| I13 | `<a href>` العادي ومستمعو `router.on()` لا يُقرؤون؛ و`<Link>` داخل حلقة على مصفوفة حرفية عنصر واحد لا عنصر لكل بند. | `<a href="/orders">` | v0.2 | S |
| I14 | `authorized_by` لا يُقرأ إلا لمفتاح `share()` مضبوط على `can('ability', Model::class)` ومستعمَل كـ `$page.props.<path>` في `v-if`. كائن `can` مبني في دالة مساعدة، أو فحص على `$page.props.user.role`، هو `meta.visible_if` فقط. | `v-if="$page.props.auth.is_admin"` | v0.2 | M |
| I15 | مسار المحلّل على Node في ADR 0026 لم يُبنَ؛ والصفحة التي لا يقرؤها إلا ماسح PHP تقول `meta.scan = php`. | — | إن احتاجه JSX أو Svelte | L |
| I16 | React: يُعثر على JSX بوسومه، لا بتحليله. قد يبدو `<` في نص أو تعليق داخل السكربت كوسم، ولا يُقرأ الشرط إلا إن كان `{cond && (` أو `{cond ? (` قبل العنصر مباشرة؛ أما `if` يعيد مبكراً أو `cond && <Link/>` بلا أقواس فلا. | `if (!user) return null` | v0.2 | M |
| I17 | React: فعل أُعيدت تسميته من `useForm` (`const { post: save }`)، ونموذج يُمرَّر كخاصية، ومعالجات مصنوعة بـ `useCallback` لا تُتَّبع. | `const { post: save } = useForm()` | v0.2 | S |
| I18 | قارئ React لم يُقَس إلا على fixture واختبارات الوحدة: لم يتوفر تطبيق React حقيقي للعدّ مقابل محلّل. | — | حين يتوفر تطبيق | S |
| I19 | Svelte: شروط `{#if}` تُقرأ، لكن أجسام `{#each}` عنصر لكل وسم، و`{:else if}` لا ينفي الفروع التي قبله، وابن `{#snippet}` أو `{@render}` لا يُتَّبع. | `{#snippet row()}<Link href="/x"/>{/snippet}` | v0.2 | M |
| I20 | Svelte: خيارات `use:inertia` المحفوظة في متغيّر، ونشر `<Link {...props}>`، ومخازن `form` المُمرَّرة إلى مكوّن ابن لا تُتَّبع. | `use:inertia={options}` | v0.2 | S |
| I21 | قارئ Svelte لم يُقَس إلا على fixture واختبارات الوحدة، كما حدث مع React (I18). | — | حين يتوفر تطبيق | S |
| I22 | إجراء Wayfinder لا يذكر الكود طريقته (`router.visit(store())`، `<Form {...store.form()}>`) يأخذ فعل السياق، ويُعلَّم بـ `meta.method_guessed`؛ وطريقة الـ route نفسها تغلب فقط حين يجدها المحلِّل. | `router.visit(store())` | v0.2 | S |
| I23 | المكوّنات خارج `resources/js` (حزمة، مجلد `Modules/`) والوسوم الديناميكية (`<component :is>`، `React.createElement(x)`) لا تُتَّبع؛ ولا layout يُضبط مرة في `createInertiaApp`. | `<component :is="view">` | v0.2 | M |
| I24 | اسم route في script يُطابَق بنهاية الاسم (`name-suffix`، استنتاج) حين لا يطابقه شيء كاملاً؛ ويُتخطى إن انتهى به اسما route. | `route('orders.index')` مع `web.orders.index` | v0.2 | S |
| I25 | اسم route في script يُبحث عنه في خريطة alias موجودة في `app/` (مصفوفة حرفية من أسماء قصيرة إلى أسماء routes، `resolved_by = alias`، استنتاج)؛ والخريطة المبنية وقت التشغيل أو المحفوظة في config لا تُقرأ. | `'home' => 'welcome'` في `WebRoutes` | v0.2 | S |
| I26 | التسميات تُترجم من ملفات اللغة فقط: النص المحفوظ في قاعدة بيانات أو المجلوب وقت التشغيل، وصيغ الجمع (`a|b`) و`:placeholders`، تُعرض كما كُتبت، واللغة تُختار مرة لكل فحص (الافتراضية في التطبيق، ثم `en`). | `{{ __('Welcome back, :name') }}` | v0.2 | S |

---

مولَّدة من mapit: `docs/known-issues.md`. لا تعدّل هذه الصفحة.
