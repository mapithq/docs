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
| C1 | التحقق المضمَّن ليس عقدة: `$request->validate([...])` و`Validator::make(...)` لا يعطيان رابط `validated_by` ولا قائمة حقول. | `$request->validate([...])` in `store()` | v0.2 |
| C2 | الاستدعاءات على المستخدم المصادَق غير مُنمَّطة: `auth()->user()->x()` و`$request->user()->update()` لا تعطي رابطاً، حتى حين تكون `x` كتابة على model. | `auth()->user()->update([...])` | P12 |
| C3 | استعلامات العلاقات لا تُتَّبع: `$user->notifications()->delete()` و`->update()` لا تعطيان `writes` / `reads` (مذكور سابقاً في ADR 0007). | `$user->notifications()->delete()` | P12 |
| C4 | عقد الـ service لكل صنف، لا لكل دالة. الـ controller الذي يستدعي دالة واحدة من service يعرض كل رابط لدى الـ service من أي دالة اتُّبعت، فقد تبدو route كأنها تصل إلى event لا تُطلقه إلا دالة أخرى. بيانات الرابط (`method`) وأسطر الدليل صحيحة؛ والعارض يحتاج إلى التصفية حسب الدالة. | `OrderController@store` → `OrderService` | P12 (العارض) |
| C5 | الـ route إلى دالة لا يعلنها الـ controller تعطي عقدة `controller_action` بلا ملف ولا تحذير. تصلح كنتيجة "route ميتة". | route إلى `OrderController@export` الذي لا يعلنه الـ controller | P12 |
| C6 | controllers الحزم (Fortify وPasskeys وSanctum) عقد بلا تحليل لمتنها، وأفعال Fortify الخاصة بالتطبيق (`app/Actions/Fortify/*`) غير مربوطة بالـ routes الخاصة بها (تُربط عبر `Fortify::createUsersUsing(...)`). | `POST /register` → `RegisteredUserController@store` وتتوقف هنا | v0.2 |
| C8 | أحداث النصوص وwildcard (`Event::listen('order.*', …)`) و`Event::subscribe()` لا تعطي رابط `listens`. | — | v0.2 |
| C9 | دالة `handle()` في أمر مجدول لا تُحلَّل، وview الخاص بـ mailable غير مربوط. | — | v0.2 |
| C10 | دوال التغليف الخاصة بالتطبيق حول `view()` لا تُتَّبع إلا كدوال عامة في ملفات يحمّلها `composer.json` تلقائياً (`autoload.files`)، باسم حرفي (ADR 0037). الدوال الأعضاء (`$this->view('x')`، دالة في controller أساسي) والـ macros والدوال التي تستدعي دوالَّ تغليف أخرى و`shopView($name)` لا تعطي رابط `renders`. | `$this->render('orders.index')` | v0.2 |
| C11 | الـ prefix المقروء من `config('key', 'x')` أو `env('KEY', 'x')` في دالة تغليف بالتطبيق هو القيمة الافتراضية الحرفية، حتى لو ضبط config التطبيق أو `.env` المفتاح على قيمة أخرى. الرابط `inferred`؛ والافتراضي الخاطئ يظهر كإشارة غير محلولة. | `view(config('shop.view_prefix', 'panel.') . $name)` | v0.2 |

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
| U2 | `wire:click` / `wire:submit` في partial يضمّه view المكوّن، أو في قالب مضمَّن للمكوّن، ليس لهما رابط إلى الدالة. والدالة التي يوفّرها trait أو صنف أساسي من حزمة يُبلَّغ عنها `no-method`. | `wire:click="save"` | محوّل Livewire |
| U10 | زر `type="submit"` (أو بلا type) في partial يضمّه view أب داخل `<form>` يُدرج كزر سكربت (`JS`): يقرأ Mapit view واحداً في كل مرة. | `@include('orders.partials.save-button')` داخل `<form>` | v0.2 |
| U11 | معالج زر السكربت لا يُتَّبع، ومحتوى النافذة لا يُربط بزرّ فتحها. و`<button>` في view مكوّن يحمل وسمه `$attributes`، و`<x-…button>` خارج نموذج، مهما كان نوعه، لا يعطيان عنصر سكربت. | `$('#print').on('click', ...)` | v0.2 |
| U12 | زر الإرسال داخل `<form>` يبقى معه حتى لو سمّى `form=` نموذجاً آخر، بينما يرسله HTML إلى ذاك. | `<form><button form="other">` | v0.2 |
| U13 | مكوّن `<x-…>` للرابط أو النموذج يُفتح في فرعَي `@if` ويُغلق مرة واحدة يبقى مفتوحاً، فلا تُدرج أزرار السكربت اللاحقة في الـ view. | `@if($a)<x-form method="PUT">@else<x-form>@endif … </x-form>` | v0.2 |
| U14 | `meta.passes` للمكوّن القديم يفوّته وسوم `<x-slot>` المكتوبة داخله، ويعدّ `@slot` مكتوباً داخل وسم `<x-…>` متداخل فيه كأنه له. | `@component('a') <x-slot:title>…</x-slot> @endcomponent` | v0.2 |
| U15 | مكوّن Livewire لا يعطي view حين يعيد `render()` قالباً مضمَّناً أو اسماً محسوباً، أو حين يعتمد view على `livewire.view_path` مغيَّر. والمكوّن الذي تسجّله حزمة، أو المسجَّل خارج `app/`، يُبلَّغ عنه `no-class`. | `return view($this->view);` | v0.2 |
| U5 | رابط استعلام فقط (`?sort=top`) يشير إلى الصفحة الحالية لكن بلا رابط. | `<a href="?sort=top">` | P12 |
| U6 | نموذج بلا `action` يرسله JavaScript لا رابط له. | `<form method="POST">` يرسله JavaScript | v0.2 |
| U7 | view من نوع `.php` (PHP وHTML عاديان، لا `.blade.php`) صفحة موجودة، فيُحَلّ include له، لكنه لا يُقرأ: روابطه ونماذجه وincludes فيه لا تعطي عناصر ولا روابط (`meta.plain_php`). أما views الـ `.css` و`.html` التي يقبلها باحث Laravel أيضاً فلا تُوجَد. والروابط والنماذج داخل view من نوع `.php` لا تُقرأ، فقد يُظهر `mapit:doctor` `orphaned_route` كاذبة لـ route لا تُستعمل إلا من views `.php`، وتفوته الروابط المكسورة وغياب CSRF فيها. | `resources/views/orders/partials/note_box.php` | v0.2 |
| U3 | مسار حرفي فيه معامل مملوء لا يطابق الـ route الخاصة به: يبقى `/posts/1` إشارة غير محلولة بدل أن يرتبط بـ `/posts/{post}`. | `<a href="/posts/1">` | P12 |
| U9 | الرابط إلى ملف ثابت (`/images/logo.png`، `url('files/a.pdf')`، مسار تحت `storage/` أو `build/` أو `vendor/`، أو ملف في `public/`) عنصر مع `meta.target_kind: asset` ولا رابط، لا route (ADR 0041). وتُحتسب `json` و`xml` و`rss` و`ics` والمسارات بلا امتداد فقط حين يوجد الملف. و`asset()` و`secure_asset()` و`mix()` لا تعطي عنصراً. | `<a href="/files/terms.pdf">` | — |
| U4 | المكوّنات المسجَّلة بـ `Blade::component()` أو الموجودة خارج `App\View\Components` لا تُتَّبع. | — | P12 |
| U8 | الدالة الخاصة بالتطبيق التي تغلّف `route()` تُتَّبع حين تكون دالة عامة في ملف يُحمَّل تلقائياً، وتُستدعى باسم حرفي، وتبني الاسم كـ `<prefix>.<name>` (ADR 0037). أما غيرها (دالة عضو، واسم من متغيّر، ومغلِّف `url()`، ودالة تختار بين اسمين) فتترك الهدف ديناميكياً (`POST:?`). | `{{ $app->link('orders.update') }}` | v0.2 |

## الـ routes

| # | المشكلة | مثال | الهدف |
|---|---|---|---|
| R1 | الـ routes التي prefix مجموعتها تعبير لا يستطيع Mapit تسميته تشترك في معرّف واحد حين يتطابق ذيلها، فيحمل الرسم عقدة واحدة ويحتفظ باسم واحد (ADR 0034). مفاتيح `config()` أو `env()` المختلفة تبقى منفصلة. | `prefix(a())->get('/x')->name('a.x')` و`prefix(b())->get('/x')->name('b.x')` كلتاهما `route:GET:/{?}/x`؛ أما `prefix(config('a.prefix'))` و`prefix(config('b.prefix'))` فلا | v0.2 |
| R2 | دومينان غير حرفيَّين كلاهما تعبير يُكتبان `?`، فتشترك routes بالـ URI نفسه في معرّف واحد. و`env('A')` و`env('B')` يبقيان منفصلين. | `domain($a)->get('/x')` و`domain($b)->get('/x')` كلتاهما `route:GET:?/x` | v0.2 |
| R3 | الـ route تحت prefix غير مقروء تُطابَق مع رابط باسم الـ route فقط، لا بالـ URI أبداً. | `<a href="/fr/offers">` لا يصل إلى `route:GET:/{?}/offers` | v0.2 |
| R4 | `then:` أو `using:` الذي ليس closure (callable مصفوفة، أو متغيّر) لا يُقرأ، ولا callback من `$this->booted(...)` في route service provider. | `withRouting(then: [ShopRoutes::class, 'register'])` | v0.2 |
| R5 | يُقرأ `RouteServiceProvider` من `app/Providers/` فقط. وحين يوجد `bootstrap/providers.php` أو `config/app.php` يجب أن يكون مسروداً فيه أو في `bootstrap/app.php`؛ ومع غياب الملفين يُحتسب. والموجود في مجلد وحدة لا يُقرأ. | `app/Modules/Shop/Providers/RouteServiceProvider.php` | v0.2 |
| R6 | شروط الـ provider وحلقاته لا تُقيَّم (كل route تقول تحت أي شرط قُرئت: `meta.condition`)، فيُقرأ كل فرع كأنه يعمل، والمتغيّر الذي يسند إليه `if` من جديد يعطي الملف مرة تحت كل سلسلة (معرّفان لـ route واحدة). وخاصية `$namespace` لا تُقرأ: الإجراء المكتوب `'Controller@method'` يُفترض تحت `App\Http\Controllers` (`inferred`). | `if (config('shop.beta')) { $this->mapBetaRoutes(); }` | v0.2 |
| R8 | الرابط الكامل في مكوّن Vue أو React أو Svelte لا يعطي عنصراً، حتى لو كان host الخاص به دومين route. | `<Link href="https://admin.example.test/users">` | v0.2 |
| R9 | ملف routes لا يُحمَّل إلا لـ host معيّن يفوّته فحص runtime بلا `--host`. ومع `--host` يعمل كود إقلاع التطبيق كما لذلك الـ host، فقد يفشل تطبيق يحتاج قاعدة بيانات أو طلباً حقيقياً ليبدأ (يُبلَّغ عنه وتُحفظ النتيجة العادية). وconfig مخزَّن مؤقتاً، أو `app.url` لا يقرأ `APP_URL`، يبقي `request()` على الـ host القديم (مع تحذير). | `if (request()->getHost() === config('shop.panel_host'))` | — |
| R10 | الـ route التي يحمّلها تشغيل `--host` بالدالة والدومين والـ URI نفسها لـ route من التشغيل العادي، أو من host سابق، لا تُضاف ولا تُعدّ: تبقى الأولى. | ملفا mapper يُختاران حسب الـ host | v0.2 |
| R11 | الصفحة التي تُخدَم عبر أكثر من ثلاثة مستويات من includes لا تأخذ أساساً ولا دومين من الـ routes فوق المستوى الثالث. | partial على عمق أربعة includes | v0.2 |
| R12 | `<base href>` غير مُنمذَج: الروابط النسبية في مستند فيه واحد تبقى غير محلولة. وفي مكوّن Vue أو React أو Svelte لا يتأثر إلا `<a>` العادي، حين يكون الـ root view لـ Inertia (`@inertia`، `<x-inertia::app>`) جزءاً من مستند كهذا؛ ولا يُعرف أي root view يعرض الصفحة، فيكفي واحد. أما `<Link>` و`router.*` فيُحلّان مقابل الـ URL الحالي. | `<base href="/app/">` | v0.2 |
| R13 | الـ `href` النسبي المجرد في `<Link>` أو `<Form>` أو `use:inertia={{ href }}` يذهب إلى مكان آخر مع `@inertiajs/core` من 2.0.15 إلى 3.9 في صفحة متداخلة. لا يقرأ Mapit الإصدار المثبَّت: يرسم وجهة المتصفح، `inferred`. | `<Link href="settings">` في `/admin/users` يزور `/admin/admin/settings` | — |
| R14 | مستمعو `router.on()` لا يُقرؤون: يعملون عند كل زيارة، لا لعنصر يستعمله شخص. | `router.on('before', …)` | — |
| R15 | ملف routes يُحمَّل بـ `$this->loadRoutesFrom(...)` (استدعاء provider بأسلوب الحزم) لا يُقرأ في الوضع الثابت، فلا تُعلَّم شروطه أيضاً. وداخل `switch` و`match` و`try` تُقرأ الـ routes لكنها بلا شرط: لا يُعلَّم إلا `if` و`elseif` و`else` والـ ternary والحلقات. | `switch (config('shop.mode')) { case 'a': Route::...; }` | — |
| R16 | حين يكون الـ host مجهولاً وتجيب عن URI عدة routes ذات دومين، يبقى الرابط غير محلول ولا تسرد رسالة `mapit:doctor` "No route for GET /login" الدومينات التي كانت ستجيب. | `<a href="/login">` في صفحة لا تعرضها أي route، مع `/login` على دومينين | v0.2 |
| R17 | حين يعرّف ملفا routes الدالة والـ URI نفسيهما مع الإجراء نفسه، تُنسب route الـ runtime إلى أول ما قُرئ، فقد يبدو الملف الذي لم يُحمَّل كأنه حُمِّل. ويُحسم `route_file_not_loaded_at_runtime` بحسب ما إذا كانت route من الـ runtime تحمل اسم الملف. والملف الذي حُمِّل فعلاً لكن لم يستطع فحص runtime مطابقة routes الخاصة به مع الثابتة (prefix مضبوط داخل حلقة، أو prefix غير مقروء على route بلا اسم) يُبلَّغ عنه أنه غير محمَّل. الرسالة تلميح: راجع routes الملف في العارض. ودالة مساعدة أطول من `return` واحد تجعل الشرط `other`، فلا يُبلَّغ عنه. | `foreach ($locales as $locale) { Route::prefix($locale)->group(base_path('routes/panel.php')); }` تحت شرط host | — |
| R18 | يقرر الـ fallback الثابت أن ملف routes لم يسجّل شيئاً من ملفات routes الـ runtime وأسمائها وإجراءاتها (لا يوجد route trace بعد). والملف الذي لا تطابق routes المحمَّلة منه أياً من هذه يُقرأ من الكود مع أنه حُمِّل، والملف الذي يشترك مع ملف محمَّل في URI وإجراء يُحتسب محمَّلاً. الـ routes المضافة معلَّمة `not_registered_at_runtime`، فيمكن تمييزها. | `foreach (['en', 'ar'] as $l) Route::prefix($l)->group(base_path('routes/web.php'))` تُقرأ من الكود مع أنها حُمِّلت | مع route trace |
| R19 | حين يكون دومين route هو `env('KEY')` والمتغيّر فارغ في بيئة فحص runtime، يسجّل الـ router routes اثنتين بالمفتاح نفسه (`GET` والـ URI، بلا دومين) ويُبقي المتأخرة. فتفتقد الخريطة route الـ `env`، وتُطابَق الباقية بالمعرّف مع الـ route العادية عند ذلك الـ URI: رابط `certain` خاطئ من الـ route العادية إلى صفحة الـ route المتأخرة، وتفقد صفحة الـ route العادية رابط `renders`. الفحص الثابت غير متأثر. | `Route::view('/login', 'login')` و`Route::domain(env('REPORTS_DOMAIN'))->group(fn () => Route::view('/login', 'reports-login'))` مع `REPORTS_DOMAIN` غير مضبوط: `route:GET:/login -renders-> page:reports-login`، وليس لـ `page:login` route | — |
| R20 | ترتيب تسجيل الـ routes وقيد `where()` للدومين ذي الـ wildcard غير مُنمذَجَين: route على دومين الصفحة وroute بلا دومين بالمسار نفسه كلتاهما `inferred`، و`{tenant}.example.test` يناسب أي host بهذا الشكل. | `/help` على `shop.example.test` وبلا دومين | — |
| R21 | الـ route التي تحمل شروطها حدّاً ونقيضه (`config('a') && ! (config('a'))`، من `if` متداخل في `if` نفسه) ما زالت مدرجة: تُظهر الخريطة الكود كما هو ولا تقرر أبداً أن شرطاً لا يمكن أن يتحقق. يقول `meta.condition` ذلك، و`meta.condition_conflict` يسمّي سطرَي الـ `if` كليهما، ويضيف `mapit:doctor` مشكلة `low` واحدة هي `route_conditions_conflict`، بصيغة احتمال. الفحص ضيّق عن قصد ولا يقول شيئاً عن: شرط فيه متغيّر أو خاصية أو قراءة مصفوفة أو استدعاء على استدعاء أو استدعاء بوسيط غير حرفي أو استدعاء يتغيّر بين قراءتين (`now()`)؛ والاسم نفسه في namespaceين؛ وقيم حرفية مختلفة لمفتاح واحد (`=== 'live'` مقابل `=== 'beta'`)، و`env('X')` مقابل `config('x')`، وشرط مكرر في `elseif`، أو `a() && ! a()` داخل شرط واحد؛ وroute أُسند متغيّر مجموعتها داخل حالة `switch` أو كتلة `try`؛ ومفتاح `config()` يضبطه الكود؛ وroute محمَّلة في runtime. والاستدعاء الذي يجيب بشكل مختلف في المرة الثانية (يقرأ حالة تتغيّر بينهما) يُبلَّغ عنه مع أن الـ route تُسجَّل: لذلك هو `low`. | `if (shop_enabled()) { if (shop_enabled()) {...} else { Route::get('/x'); } }` | — |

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
| I13 | `<Link>` داخل حلقة على مصفوفة حرفية عنصر واحد، لا عنصر لكل بند. | `v-for="item in [a, b]"` | v0.2 | S |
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
| I25 | اسم route في script يُبحث عنه في خريطة alias موجودة في `app/` (مصفوفة حرفية من أسماء قصيرة إلى أسماء routes، `resolved_by = alias`، استنتاج)؛ والخريطة المبنية وقت التشغيل أو المحفوظة في config لا تُقرأ. | `'start' => 'welcome'` في `ShopRoutes` | v0.2 | S |
| I26 | التسميات تُترجم من ملفات اللغة فقط: النص المحفوظ في قاعدة بيانات أو المجلوب وقت التشغيل و`:placeholders` تُعرض كما كُتبت، واللغة تُختار مرة لكل فحص (الافتراضية في التطبيق، ثم `en`)، فتتبع صيغة الجمع قاعدة تلك اللغة. التسمية التي هي استدعاء ترجمة واحد تُترجَم، ومنها مفاتيح JSON و`trans_choice` (ADR 0035)؛ أما النص حول الاستدعاء (`Delete {{ __('k') }}`)، وعدة استدعاءات في تسمية واحدة، واستدعاء ملفوف في دالة أخرى (`e(__('k'))`)، ودالة مساعدة في التطبيق (`translate('k')`) فلا. | `{{ __('Welcome back, :name') }}` | v0.2 | S |

---

مولَّدة من mapit: `docs/known-issues.md`. لا تعدّل هذه الصفحة.
