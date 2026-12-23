---
title: "سجل التغييرات"
description: "أبرز التغييرات في Mapit."
editUrl: false
---

:::caution[لم يصدر بعد]
إدخال 0.1.5 لم يصدر بعد. آخر إصدار هو 0.1.4. هذا الإدخال هو قائمة "Unreleased" في الحزمة وقد يتغيّر.
:::

سيُوثَّق كل تغيير مهم في `mapit` في هذا الملف.

## 0.1.5 (لم يصدر بعد)

### أُضيف
- اختبار دقة بدرجات لطبقة الواجهة: `tests/EndToEnd/UiLegacyAccuracyTest.php` يقيس الـ fixture ‏`ui-legacy` (`@component` القديم، ومكوّنات Livewire المدمجة، وأزرار السكربت، والتسميات المترجمة) مقابل `EXPECTED.md` الخاص به: دقة واستدعاء 100% على `page` و`ui_element` و`includes` و`triggers` و`navigates_to`، وثقة كل رابط، وقائمة "ما يجب ألا يُصدَر". الجدول في `docs/accuracy.md`. وأُضيف إلى الـ fixture رابط واحد داخل `@slot`، حتى يمكن أن يفشل شرط "عناصر الـ slot لا تُنسخ إلى صفحة المكوّن".
- اختبار دقة بدرجات للـ routes على عدة دومينات وتحت prefix في الـ URL: `tests/EndToEnd/MultiDomainAccuracyTest.php` يقيس الـ fixture ‏`multi-domain` مقابل `EXPECTED.md` الخاص به (طبقة الـ routes والروابط، دقة واستدعاء 100%)، وفي `docs/accuracy.md` صار جدوله. اختبارات ووثائق فقط؛ لا تغيير في الحزمة.
- الفحص في وضع runtime يقرأ الآن من الكود ملف routes لم يسجّله الـ router (ADR 0042، تعديل): غالباً ملف يحرسه شرط خاطئ في سطر الأوامر، مثل `if (request()->getHost() === config('shop.panel_host'))`. تُضاف routes الملف بحالة `inferred` مع `meta.not_registered_at_runtime` و`meta.not_registered_reason` و`condition` و`condition_kind` و`condition_site` الخاصة بالـ `if` الذي يحرس الملف؛ والروابط التي تنتهي عندها `inferred`؛ و`metadata.route_fallback` يعدّ الملفات والـ routes. الـ route التي يملكها الـ runtime لا تُستبدل أبداً، والملف الذي فيه route مسجَّلة واحدة لا يُقرأ أبداً. وهو مفعَّل افتراضياً: فحص runtime لتطبيق فيه ملف كهذا صار فيه routes وروابط `inferred` أكثر مما كان. يضيف الـ fallback ملفاً يُحمَّل تحت أي شرط (`config()` أو `env()` أو feature flag)، وملفاً لا يحمّله التطبيق وقت التشغيل أصلاً (ملف routes للاختبار)، لا شرط host فقط؛ ويقول `mapit:scan` ذلك ولا يقترح `--host` إلا حين يكون الشرط فحصاً لـ host الطلب. `mapit:scan --no-static-fallback` يوقفه، و`--host` يحمّل الملف فعلاً. يرسم العارض هذه الـ route بخط متقطع مع الشارة "not registered in this run". يبقى `schema_version` عند 1 ولا يتغيّر أي معرّف.
- يبلّغ `mapit:doctor` عن `route_file_not_loaded_at_runtime` (`medium`) في وضع runtime: ملف routes كل قراءة له يحرسها شرط على host الطلب أو على console من خارج الملف (`if (request()->getHost() === config('shop.panel_host'))`، `if (! app()->runningInConsole())`)، ولم يسجّل منه الفحص أي route، يُسمّى مع الشرط والـ `if` الذي يحرسه. يعمل فحص runtime من سطر الأوامر، حيث `$_SERVER['HTTP_HOST']` غير مضبوط و`request()` يُبنى من URL التطبيق، فتغيب هذه الـ routes عن الخريطة؛ ويقول الإصلاح أن تفحص بـ `--host`. لا يُقيَّم الشرط أبداً؛ والفحوص الثابتة وشروط `env()`/`config()` والملفات التي سجّلت route لا يُبلَّغ عنها. هذا يضيف مشكلة `medium` لتطبيق كان ينجح؛ ورمز خروج `mapit:doctor` لا يتغيّر (`high` وحدها تفشله). لا تغيير في الرسم.
- الـ route المقروءة تحت `if` أو `elseif` أو `else` أو ternary أو حلقة تقول الآن لماذا (ADR 0034، تعديل): `meta.condition` (كما كُتب؛ والـ `else` أو السلسلة المحفوظة قبل `if` تكون `! (cond)`)، و`meta.branch` (`if` أو `elseif` أو `else` أو `loop` أو `after-if`، أو `after-loop` لسلسلة محفوظة قبل حلقة)، و`meta.condition_site` (الـ `if`، وكذلك لملف routes يُحمَّل تحت شرط، في provider أو في `withRouting(then:)`)، و`meta.condition_kind` (`request_host` أو `console` أو `env_config` أو `other`، بالصياغة فقط). الـ routes التي هي تعريف واحد قُرئ أكثر من مرة تأخذ `meta.variants` و`meta.variant_of`، وروابط الأسماء التي تصل إليها تأخذ `meta.variants`. لا يُقيَّم شيء، فكل فرع ما زال يُقرأ؛ ومعرّفات الـ routes والروابط و`schema_version` (1) لا تتغيّر.

### أُصلح
- السلسلة التي حملها متغيّر مجموعة قبل `if` أسند إليه من جديد تُقرأ الآن تحت الشروط الخارجية ونقيض الـ `if` (ADR 0034، تعديل). كان mapper يُستدعى تحت `if (x())` ويحمل سلسلة ثم يسندها من جديد تحت `if (x())` يسجّل السلسلة `x()` بدل `x() && ! (x())`: كان النقيض يسقط كلما كان للسلسلة شروط خارجية. يُكتب النقيض فقط حين يكون الإسناد مباشرة في ذراع الشرط التالي، لا داخل `if` آخر أو `switch` أو `try`. لا تُحذف أي route.
- اسم route أو إجراؤها الذي تملكه route مسجَّلة وroute احتياطية (`not_registered_at_runtime`) معاً يُحَلّ الآن إلى المسجَّلة. قبل الـ fallback، كان ملفان بالأسماء نفسها على URIs مختلفة (`home` على `/` وعلى `/panel`) في `if`/`else` يتركان `route('home')` إشارة غير محلولة ويُبلّغ `mapit:doctor` عن `broken_link` كاذب.
- العارض: رابط Inertia له معالج click لا يلغي الزيارة (`<a href="/orders" @click="track()">`) يبقى على الخريطة. لا يُخفى خلف **Script buttons** إلا عناصر السكربت التي بلا رابط `navigates_to` أو `submits_to`.
- وضع runtime: حين يعرّف ملفا routes الدالة (method) والـ URI نفسيهما (`/` في ملف الـ `if` وفي ملف الـ `else` لـ provider)، تأخذ الـ route المحمَّلة من الـ router التعريف الثابت الذي إجراؤه نفسه، بدل أول واحد قُرئ. وملفها وسطرها وشرطها و`read_with_host` تأتي من الملف الذي حُمِّل فعلاً، فيَنسب `mapit:doctor` الملف الصحيح. معرّفات الـ routes لا تتغيّر.
- صار `mapit:doctor` والعارض يقولان على أي دومين route أو رابط (ADR 0034). تُكتب الـ route ذات الدومين `GET admin.example.test/login (admin.login)` في رسائل الـ route اليتيمة وغياب الصلاحية، فلا يتشابه مساران `/login`. ورسالة "No route for GET /pricing" تضيف ` on <domain>` وتضيف للرابط النسبي ` (relative to <base route> on <domain>)`، وتطبع المسار الذي سُئل عنه (`/{locale}/v2/pricing`) لا المكتوب؛ ويكسب الهدف غير المحلول `path`، وللرابط ذي الجذر المفترَض `base: /`. لا يُسمّى أساس حين تختلف الروابط. في العارض تُظهر الـ route شارة دومين في الشجرة والبحث والرسم ولوحة التفاصيل (الدومين وكيف كُتب تحت Details)؛ وحافة الرابط تُظهر `written as <href>` و`relative to <route>`. يكسب الرسم حقلاً إضافياً فقط: `path` للهدف غير المحلول، و`base: /` على الإشارة والهدف لرابط نسبي بجذر مفترَض؛ ويبقى `schema_version` عند 1. ويكسب الهدف غير المحلول `several_bases: true` حين سُئلت روابطه عن أسس مختلفة ومن ثمّ مسارات مختلفة؛ وعندئذ فقط تقول الرسالة "the links have several bases". وللصفحة التي فيها `<base href>` رسالتها الخاصة. `mapit:impact` لم يتغيّر: لا يأخذ URI.
- الصيغة الثلاثية (ternary) لاستدعاء mapper مشروط في route service provider أو في `withRouting(then:)` (`app()->isLocal() ? $this->mapDev() : $this->mapProd();`) تُقرأ الآن من الجهتين كما يُقرأ `if`؛ وقبل ذلك لم تُقرأ أي جهة. والـ provider الذي فيه واحدة يحلّ الآن محل اصطلاح `routes/web.php`، فقد تتغيّر أعداد الـ routes والمعرّفات ونتائج `mapit:doctor` لتطبيق كهذا. وتحمل كل route تُقرأ هكذا `meta.condition` (ADR 0034، تعديل).
- `<a>` العادي في مكوّن Vue أو React أو Svelte يُقرأ الآن (ADR 0027، تعديل): عنصر `link` له رابط إلى الـ route التي يسمّيها `href` أو `route()`، أو إلى الزيارة التي يعملها معالج click الذي يلغي. تكسب التطبيقات الحقيقية عناصر؛ ولا يتغيّر أي معرّف `ui_element` موجود، ويبقى `schema_version` عند 1. والاسم الميت (`<a :href="route('orders.gone')">`) صار `broken_link` بدرجة `high` في `mapit:doctor`، وقد يخرج برمز 1 لتطبيق كان ينجح. وحين يكون في مستند الـ root view لـ Inertia `<base href>` تبقى الروابط النسبية غير محلولة (`reason: base-tag`).
- الـ `href` النسبي في مكوّن Vue أو React أو Svelte (`<Link href="settings">`، `router.visit('settings')`، `` :href="`orders/${id}`" ``) يقود الآن إلى الـ route الخاصة به: يُحَلّ مقابل الـ routes التي تعرض الصفحة، كما يُحَلّ رابط Blade (ADR 0034). كان العنصر قبل ذلك بلا رابط ولا مدخل غير محلول. عبر `<Link>` أو `<Form>` أو `use:inertia={{ href }}` في صفحة متداخلة يكون الرابط `inferred`، لأن `@inertiajs/core` من 2.0.15 إلى 3.9 يرسل `settings` المجردة إلى مكان آخر؛ و`./settings` تبقى `certain`. والرابط النسبي الذي لا تجيب عنه أي route صار في `metadata.unresolved` و`mapit:doctor`. يبقى `schema_version` عند 1 ولا يتغيّر أي معرّف `ui_element`.
- الرابط أو النموذج أو الزر في مكوّن Vue أو React أو Svelte الذي يسمّي ملفاً ثابتاً (`<Link href="/files/terms.pdf">`) لم يعد إشارة `route:?:` ولا مدخلاً غير محلول ولا سطراً في `mapit:doctor`، كما في Blade منذ ADR 0041. يحتفظ العنصر بمعرّفه ويأخذ `meta.target_kind: asset` و`meta.path` (و`meta.file` حين يوجد الملف)؛ والـ route التي لها الـ URI نفسه تبقى هي الغالبة وتحتفظ بالرابط. يبقى `schema_version` عند 1.
- يُطابَق الرابط الآن كما يصل إليه المتصفح من صفحته (ADR 0034). الـ `href` أو `action` النسبي (`contact-us`، `../faq`) يُحَلّ مقابل الـ routes التي تعرض الصفحة، أو صفحة تضمّها، بدل `/`؛ والمسار الجذري في صفحة route ذات دومين يُسأل عنه على ذلك الدومين. route واحدة من كل أساس تكون `certain`؛ وroutes مختلفة تعطي رابطاً `inferred` لكل واحدة، حتى ثلاث. والرابط النسبي في صفحة لا تعرضها أي route صار `inferred` (`meta.via: assumed-root`)؛ وكان `certain`. والصفحة التي في مستندها `<base href>` تترك الروابط النسبية غير محلولة (`reason: base-tag`). ووجهة `Route::redirect()` النسبية تُحَلّ مقابل route نفسها. meta جديدة: `relative` و`base_route` و`href` و`via: relative`، و`base` على الإشارات والأهداف غير المحلولة. يبقى `schema_version` عند 1 ولا يتغيّر أي معرّف `ui_element`.
- الروابط و`Route::redirect()` وروابط أنماط Inertia تطابق الآن الـ routes حسب الدومين (ADR 0034). لم تكن الـ route داخل مجموعة دومين تُطابَق بالـ URI أبداً؛ والآن تُربط الوحيدة منها `inferred` (`meta.via: any-domain`) حين يكون الـ host مجهولاً، والرابط الكامل يصل إلى الـ route التي يناسبها host (`meta.via: domain-match`)، وكذلك redirect داخل مجموعة دومين. والرابط الكامل على دومين route (`https://admin.example.test/users`) صار عنصراً له رابط و`meta.href`؛ وكان يُعامَل كموقع آخر. والـ URI الذي تجيب عنه route ذات دومين وroute أخرى يبقى غير محلول حين يكون الـ host مجهولاً (كان يرتبط `certain` بتلك التي بلا دومين، أياً كانت الصفحة)، ويعطي رابطين `inferred` حين يكون الـ host معروفاً ويناسب الاثنتين. ومقطع `{param}` يطابق الآن مقطع `{param}` بأي اسم. يبقى `schema_version` عند 1. لا يتغيّر أي معرّف `ui_element` موجود: العناصر الجديدة تُرقَّم بعد غيرها.
- يبلّغ `mapit:doctor` الآن عن استدعاء دالة مغلِّفة تضع خطوة الإزالة فيها مسافة في اسم الـ route (ADR 0037، تعديل): `broken_link` بدرجة `high` حين تستدعي الدالة `route()` بلا حماية، و`medium` حين تفحص `Route::has()` (الرابط فارغ). الاسم الميت بلا حماية يجعل `mapit:doctor` يخرج برمز 1 حيث كان ينجح. يكسب العنصر `meta.target_name`؛ ولا رابط جديد ولا تغيير في المعرّف.
- تسمية Blade فيها توجيه مهرَّب (`<button>@@lang('orders.approve')</button>`) كانت `@`: كان التوجيه يُزال كأنه markup. وهي الآن `@lang('orders.approve')`، ما يطبعه Blade ويعرضه المتصفح، وتعرض `@{{ x }}` / `@{!! x !!}` النص `{{ x }}` / `{!! x !!}` بدل إبقاء `@`. وتحمل هذه التسمية `meta.label_literal: true` ولا تُترجَم ولا تُسمّى "نصاً مبنياً في الكود" أبداً.
- `@includeIsolated('view', [...])` (إصدارات Laravel 12 الأحدث و13) يُقرأ كـ include: رابط `includes` مع `meta.directive: includeIsolated`، والـ view المفقود الذي يسمّيه يُبلَّغ عنه كأي `@include`. لا يوجد هذا التوجيه في Laravel 11، فلا يتغيّر شيء هناك.
- زر أو رابط Blade تسميته `@lang('key', [...])` (توجيه بمعاملات) كان يأخذ سمة `name` للعنصر كتسمية (`btn-approve` بدل النص). تُحلَّل استدعاءات الترجمة في التسميات الآن بـ php-parser، فيُقرأ كاستدعاء كل ما فيه وسائط إضافية أو علامة اقتباس مهرَّبة (`__('It\'s done')`) أو `{!! __('k') !!}` أو `Lang::get('k')` أو `@choice` أو `trans_choice`. وكان HTML داخل السمات (`data-loading-text="<span class='spinner'></span> Please wait..."`) آمناً أصلاً وصار له اختبارات.
- مجموعة routes دومينها `env()` أو `config()` لم تعد تُدمج مع route بلا دومين. في الوضعين الثابت وruntime تُكتب الـ route كما يقول المصدر، `route:GET:env(REPORTS_DOMAIN)/reports`، بالمعرّف نفسه على كل جهاز (كان الـ URI المجرد في الوضع الثابت وقيمة `.env` المحلي في وضع runtime). وتأخذ الـ route `meta.domain_source`، و`meta.domain_params` للدومين ذي الـ wildcard. والدومين الذي ليس قيمة حرفية ولا `env()` / `config()` يُكتب `?` (ADR 0034). تتغيّر معرّفات هذه الـ routes مرة واحدة.
- مجموعة routes الـ prefix فيها ليس قيمة حرفية (استدعاء دالة أو ثابت أو `env()` أو `config()` أو `withRouting(apiPrefix:)`) لم تعد تُقرأ كأنها بلا prefix، وهو ما كان يضع routes في URI خاطئ ويدع الروابط تطابقها. الجزء غير المقروء مقطع يقول من أين جاء: `{config(key)}` لـ `config('key')`، و`{env(KEY)}` لـ `env('KEY')`، و`{?}` لأي تعبير آخر (`route:GET:/{config(admin.prefix)}/settings`، `route:GET:/{?}/offers`). تأخذ الـ route `meta.uri_unreadable` و`meta.prefix_source`، ولا تُطابَق مع رابط بالـ URI (والرابط بالاسم ما زال يصل إليها). وفي وضع runtime تحتفظ هذه الـ route بالمعرّف الثابت بدل prefix هذا الجهاز. routes لهما الذيل نفسه والمصدر نفسه (أو `{?}` اثنتان) يشتركان في معرّف واحد، ويحتفظ الرسم باسم واحدة منهما فقط.
- الدومين أو الـ prefix غير الحرفي المكتوب `null` (`Route::domain(null)`) يُقرأ كغائب.
- وضع runtime: حين لا يكون لـ route محمَّلة من الـ router route ثابتة بالمعرّف نفسه، فإن route ثابتة وحيدة لها الدوال والاسم والإجراء نفسها، ودومين مناسب وURI مناسب، تعطيها الآن ملفها وسطرها. ولا تُطابَق routes محمَّلتان من الـ router تناسبان route ثابتة واحدة (`/fr/x` و`/en/x`)، ولا route بلا اسم تحت prefix غير مقروء، ولا route لها إجراء مختلف؛ تحتفظ بما يقوله الـ router. ويُرفض التطابق بالمعرّف أيضاً حين تكون الـ routes مسمّاة والاسمان مختلفان.

### تغيّر
- الـ `ui_element` الذي يستدعي `href` أو `action` فيه دالة `route()` الخاصة بالتطبيق يحمل الآن في معرّفه اسم الـ route الذي تبنيه الدالة (`ui_element:orders.index:button:POST:panel.orders.update`) بدل `?` (`...:POST:?`)، كما يفعل `route('panel.orders.update')` الحرفي. كان لهذا العنصر بلا هدف؛ والعنصر الذي لا يستدعي دالة مغلِّفة يحتفظ بمعرّفه (ADR 0037).
- متطلَّب `nikic/php-parser` صار `^5.6` (كان `^5.10`)، فتستطيع التطبيقات التي تقفل 5.x أقدم، أو الأدوات التي تثبّت واحداً (`larastan/larastan` و`driftingly/rector-laravel` يتطلبان `^5.6`)، تثبيت Mapit بلا تحديث المحلّل. 5.6 أول إصدار يحلّل صياغة PHP 8.4 و8.5 (property hooks و`private(set)` و`|>` و`(void)`)؛ والأقدم يرمي استثناء عليها، وهذا كان سيُسقط الفحص. وفي الاختبارات الآن ما يغطي هذه الصياغة.

### أُضيف
- العارض: تبقى أزرار السكربت خارج الشجرة والخريطة والبحث والـ traces والروابط الخارجة من الصفحة حتى تفعّل **Script buttons**، فتُقرأ الصفحات المزدحمة كما كانت. وview الـ Livewire يُوصَل إليه برابط عنوانه "embeds" ويحمل الشارة `‹Livewire›`. و"What depends on this?" ما زال يسرد كل زر.
- `wire:click` و`wire:submit` في view المكوّن لهما الآن رابط `triggers` إلى دالة المكوّن، ويتبعه ما تفعله الدالة (`writes` و`dispatches` وغيرها)، فيصل `mapit:impact` إلى الصفحات التي تدمج المكوّن. `certain` حين يعرض مكوّن واحد الـ view، وإلا `inferred`. الإجراءات السحرية تأخذ `meta.livewire.magic` ولا رابط؛ والدالة التي لا يعلنها أي مكوّن تُدرج كغير محلولة (`no-method`). لا يتغيّر أي معرّف عقدة أو رابط موجود.
- مكوّن Livewire مدمج (`@livewire('order-notes')`، `<livewire:order-search />`، `@livewire(Foo::class)`) صار `includes` الـ view الذي يعرضه، فتظهر عناصره في trace الصفحة، ومكوّن الصفحة الكاملة يضمّ view الخاص به أيضاً (`meta.directive: livewire` و`component` و`name` و`via`). الصنف الموجود فقط تحت الـ namespace الافتراضي الآخر `inferred`. والاسم الذي لا صنف له، أو المبني وقت التشغيل، يُدرج في `metadata.unresolved` (`kind: livewire`) ويبلّغ عنه `mapit:doctor` كمشكلة منخفضة. لا يتغيّر أي معرّف عقدة أو رابط موجود. والمكوّن الذي يسمّي `render()` فيه view مفقوداً يُبلَّغ عنه الآن في `mapit:doctor` (medium).
- `@componentFirst([...])` و`@component(Foo::class, …)` صارا روابط `includes` (الأول `inferred`، إلى الـ views الموجودة؛ والثاني إلى ما يعيده `render()` في الصنف، مع `meta.component`). ورابط المكوّن القديم يقول ما يُمرَّر إليه (`meta.passes`: أسماء الـ slots ومفاتيح البيانات الحرفية) وهل يُستعمل في حلقة (`meta.in_loop`)، كلٌّ منهما فقط حين تتفق كل استعمالات الرابط. لا يتغيّر أي معرّف عقدة أو رابط موجود.
- الـ `<button>` الذي يعالجه سكربت (خارج نموذج، أو `type="button"`) صار على الخريطة `ui_element` من نوع `button` وطريقة `JS`، ويُسمّى بالنافذة التي يفتحها، وإلا `id` الخاص به، وإلا `?` (`ui_element:orders.show:button:JS:#notesModal`)، مع `meta.handler: script` و`opens` و`data` (أسماء السمات فقط). لا رابط `navigates_to` ولا `submits_to`. أزرار الإغلاق وإعادة الضبط، والأزرار بلا نص ولا `title` ولا `aria-label`، وأزرار المكوّنات التي تأخذ `$attributes`، والأزرار داخل رابط، تُستثنى. تكسب التطبيقات المزدحمة عناصر كثيرة؛ ويخفيها العارض حتى تفعّل **Script buttons**. وزر الإرسال خارج النموذج مع `form="x"` ينضمّ إلى النموذج الذي له `id` ذاك في الـ view نفسه؛ ولا يتغيّر أي معرّف موجود (ADR 0039).
- ADR 0039 وقسم في مخطط الرسم لعمليات دمج Livewire وأزرار السكربت (وثائق فقط: لا يتغيّر الفحص)، والـ fixture الاختباري المخترَع `ui-legacy` مع `EXPECTED.md` المكتوب يدوياً. ويأتي الكود في تغييرات منفصلة.
- `mapit:scan --host=<host>` (يتكرر حتى 5 مرات) و`--scheme`: للتطبيقات التي لا تحمّل ملفات routes إلا على دومين معيّن، يُشغَّل التطبيق مرة أخرى لكل host في عملية ابنة وتُضاف الـ routes التي يحمّلها هناك، معلَّمة `meta.read_with_host`؛ و`metadata.scan_host` يسرد الـ hosts المقروءة. وضع runtime فقط. والتشغيل على host الذي لا يبدأ يُبلَّغ عنه، وتُحفظ النتيجة العادية ويخرج الأمر برمز ذلك التشغيل (ADR 0042). صار `illuminate/process` مطلوباً.
- الرابط إلى ملف ثابت (`<a href="/images/menu.pdf">`، `url('files/terms.pdf')`، مسار تحت `storage/` أو `build/` أو `vendor/`، أو ملف موجود في `public/`) لم يعد إشارة `route:?:` ولا مدخلاً غير محلول ولا سطراً في `mapit:doctor`. يحتفظ العنصر بمعرّفه ويأخذ `meta.target_kind: asset` (و`meta.file` حين يوجد الملف)؛ والـ route التي لها الـ URI نفسه تبقى هي الغالبة وتحتفظ بالرابط. ويعرضه العارض كملف ثابت (ADR 0041).
- تُتَّبع دوال التغليف الخاصة بالتطبيق حول `view()` و`route()` (ADR 0037). دالة عامة في ملف من `composer.json` ‏`autoload.files` تنتهي بـ `return view('panel.' . $name, ...)` تعطي الـ controller الذي يستدعي `shopView('orders.index')` رابط `renders` إلى `panel.orders.index` (`meta.via: helper:shopView`؛ `certain` لهذا الشكل ذي السطر الواحد، و`inferred` لـ prefix يأتي من دالة أخرى أو `config()`). والدالة التي تنتهي بـ `route()` (وكذلك `Route::has($n) ? route($n) : ''` وإزالة prefix موجود) تعطي `{{ shopRoute('orders.update', $order) }}` الهدف `panel.orders.update`: رابط `navigates_to` / `submits_to` من نوع `inferred` مع `meta.via: helper:shopRoute`، ولم تعد الـ route `POST:?`. لا يُقرأ إلا استدعاء بنص حرفي واحد؛ والمتغيّر والاسم المبني والشرط حول `view()` والدالة المعلنة مرتين تبقى كما كانت. معرّفات `ui_element` التي كان هدفها `?` تحمل الآن الاسم، كما مع `route()` الحرفي. ولا يبلّغ `mapit:doctor` عن `broken_link` لدالة تفحص `Route::has()` (رابطها فارغ حين تغيب الـ route؛ وروابطها فيها `meta.guarded: true`)، ويبلّغ عن التي تستدعي `route()` بلا حماية (فهي ترمي استثناء). والاسم الذي لا route له يبقى إشارة؛ و`metadata.unresolved[].target.reason` له هو `computed_no_route` حين جاءت كل الإشارات إلى الاسم من دالة مغلِّفة؛ واستدعاء دالة مغلِّفة لا يعطي اسماً أصلاً يقول السبب في `meta.target_reason` لعنصره (`non_literal_argument` و`no_argument` و`prefix_unreadable` و`strip_leaves_space`). يبقى `schema_version` عند 1.
- التسمية التي هي استدعاء ترجمة واحد يُبحث عنها بأي مفتاح حيث يبحث Laravel (ملفات `lang/` و`resources/lang/` في التطبيق، ثم أسطر الإطار نفسه `auth` و`pagination` و`passwords` و`validation`)، فتعرض مفاتيح JSON (`__('Save')` مع `lang/en.json`) نصها؛ وكان يُبحث قبل ذلك عن المفاتيح ذات النقاط فقط. وlocale JSON للعميل تحت `resources/js` لا يُستعمل لاستدعاء Blade، لأن Laravel لا يقرؤه. وتسمية `{!! !!}` و`@lang` و`@choice` هي نص HTML الترجمة (`meta.label_html`). ويأخذ العنصر `meta.label_call` و`label_params` (الأسماء فقط)، و`label_key` حين تعطي الملفات النص. والمفتاح ذو النقاط بلا نص يحتفظ بالمفتاح كتسمية ويأخذ `meta.label_key_missing: true`؛ والجملة بلا مدخل JSON هي نص نفسها ولا تُعلَّم.
- تسميات `trans_choice` و`Lang::choice` و`@choice` تعرض صيغة الجمع التي يختارها Laravel (`{1} :count item|[2,*] :count items`، `item|items`، قاعدة اللغة) مع ملء عدد حرفي؛ ومع عدد متغيّر تُعرض الصيغة الأخيرة مع إبقاء `:count` (`meta.label_plural` و`label_count`).
- التسمية التي هي ternary بين استدعاءَي ترجمة تعرض النصّين، `Approve order / Add note`، مع `meta.label_variants` والمفتاحين كليهما في `label_key` (كانت "نصاً مبنياً في الكود").
- ADR 0035 (استدعاءات ترجمة التسميات). meta الرسم فقط؛ يبقى `schema_version` عند 1 ولا يتغيّر أي معرّف عقدة أو رابط.
- يقرأ الوضع الثابت الآن routes يسجّلها `bootstrap/app.php` وservice provider خارج `web:` و`api:`: closure الـ `withRouting(then:)`، وclosure الـ `withRouting(using:)` (الذي يحلّ محل `web:` و`api:` و`then:`، كما يفعل Laravel، إلا إن كان `then:` callable: عندئذ يُتجاهل `using:`)، واستدعاءات routes في `RouteServiceProvider` داخل `app/Providers/` (`boot()`، و`map()` فقط حين لا يكون في `boot()` استدعاء `$this->routes(...)`، والدوال التي يستدعيانها، كلٌّ في المجموعة التي استُدعيت فيها). والـ provider الذي فيه استدعاءات routes يحلّ محل اصطلاح `routes/web.php` و`routes/api.php`، ومجموعاته `certain` لا `inferred`. والمجموعة المحفوظة في متغيّر (`$admin = Route::middleware('admin')->prefix($p); ... $admin->group(...)`) تُتَّبع، وحين يسند `if` المتغيّر من جديد تُقرأ السلسلتان. والـ provider الذي لا يسرده `bootstrap/providers.php` ولا `config/app.php` ولا `bootstrap/app.php` لا يُقرأ (وإن غاب الأولان يُحتسب). وضع runtime لم يتغيّر، لكن routes فيه تأخذ الآن ملفها وسطرها من هذه الـ routes الثابتة. انظر ADR 0034.
- الرابط بالاسم يأخذ الآن رابط `inferred` إلى كل route حين يطابق الاسم حتى ثلاث routes هي تعريف واحد (الملف والسطر والاسم نفسها) قُرئت تحت دومينات أو prefixes مختلفة. وكان يبقى إشارة غير محلولة. والأسماء التي تطابق أكثر من ثلاث routes، أو تعريفات مختلفة، لا تتغيّر.
- الـ fixture الاختباري المخترَع `route-provider` (تطبيق بأسلوب Laravel 10) مع `EXPECTED.md` الخاص به.
- ADR 0034 وقسم في مخطط الرسم للـ routes الواعية بالدومين والروابط النسبية (وثائق فقط: لا يتغيّر الفحص)، والـ fixture الاختباري المخترَع `multi-domain` مع `EXPECTED.md` المكتوب يدوياً. ويأتي الكود في تغييرات منفصلة.

## 0.1.4

### أُصلح
- ملف view من نوع `.php` عادي (مثل `resources/views/orders/partials/note_box.php`) صار يُوجَد كما يجده Laravel: `@include('orders.partials.note_box')` و`view()` لم يعودا يبلّغان `View ... was not found`. يُحَلّ الاسم إلى `.blade.php` أولاً ثم `.php`. ولا يُفحص view من نوع `.php` بحثاً عن روابط أو نماذج (فليس Blade)؛ وتوجد الصفحة مع `meta.plain_php`. ويعدّ `files_scanned` الآن views الـ `.php` أيضاً. وviews الـ `.css` و`.html` ما زالت لا تُوجَد.

### تغيّر
- README: الشاشة الأولى فيه الآن أمر التثبيت ولقطة للعارض ونموذج لمخرجات كل أمر. لا تغيير في الكود.
- وصف Composer يطابق الآن وصف مستودع GitHub.

### أُضيف
- `SECURITY.md` وقوالب issues لتقارير الأخطاء وطلبات الميزات.

## 0.1.3

### تغيّر
- البريد المذكور للمؤلف في `composer.json` و`LICENSE.md` صار عنوان التواصل العام `hello@mapithq.com`. لا تغيير في الكود.

## 0.1.2

### تغيّر
- حزمة Composer صارت `mapithq/mapit-laravel` (كانت `mapithq/laravel`) ومستودع GitHub صار `mapithq/mapit-laravel`. ثبّت بـ `composer require --dev mapithq/mapit-laravel`. والحزمة القديمة معلَّمة مهجورة على Packagist. الكود والأوامر لم تتغيّر؛ وللانتقال شغّل `composer remove mapithq/laravel` ثم اطلب الحزمة الجديدة.
- `mapit:scan` يذكر إصداره من اسم الحزمة الجديد، ويرجع إلى القديم إن لم يجده.

## 0.1.1

### كاسر للتوافق
- الـ namespace الجذري صار `Mapit\` بدل `AbdullahDheir\Mapit\`. لا يحتاج إلى تغيير إلا الكود الذي يشير إلى أصناف Mapit مباشرة؛ وأوامر `php artisan mapit:*` تعمل كما كانت.

### أُصلح
- `mapit:scan` و`mapit:doctor` و`mapit:impact` ترفع حدّ ذاكرة PHP إلى 512M على الأقل، فلا تتوقف التطبيقات الكبيرة عند الافتراضي 128M. ويُحتفظ بإعداد أعلى أو غير محدود.
- `mapit:scan --open` يمرّر مساراً بشرطة مائلة عكسية إلى معالج الملفات في Windows.

### تغيّر
- يُختبر Laravel 11 الآن في CI، على PHP 8.3. الإصدارات المدعومة لم تتغيّر: Laravel 11 أو 12 أو 13.
- README: قارئا Inertia لـ React وSvelte معلَّمان تجريبيين (اختُبرا على fixtures فقط).

## 0.1.0

الإصدار الأول. يتطلب PHP 8.3+ وLaravel 11 أو 12 أو 13.

### الأوامر
- `php artisan mapit:scan` يكتب `storage/mapit/graph.json` وعارضاً `index.html` مكتفياً بذاته. الخيارات: `--open` و`--json` و`--output=`.
- `php artisan mapit:doctor` يسرد المشاكل المحتملة: روابط ونماذج تسمّي route مفقودة، ونماذج بلا `@csrf`، وroute ينقصها middleware الوصول الذي عند شقيقاتها، وviews مفقودة، وmodels بلا migration، وroutes يتيمة، ودوال controller بلا route، وجداول غير مستعملة. يخرج برمز 1 عند مشكلة عالية الخطورة. الخيارات: `--json` و`--severity=`.
- `php artisan mapit:impact {target}` يسرد الصفحات والأزرار والـ routes والمهام الخلفية التي تعتمد على صنف أو دالة أو model أو جدول أو اسم route أو ملف. الخيارات: `--json` و`--certain`.

### ما تغطيه الخريطة
- الـ routes والـ middleware وإجراءات الـ controllers وFormRequests وقواعدها، والـ services (ومنها الواجهات وتنفيذاتها)، وmodels وعلاقات Eloquent، والجداول والمفاتيح الأجنبية من الـ migrations.
- الـ policies وmiddleware ‏`can:` وأدوار وصلاحيات Spatie في الـ middleware وتوجيهات Blade.
- الأحداث والمستمعون والمهام والإشعارات وmailables والمهام المجدولة.
- استدعاءات واجهات خارجية: عميل HTTP وGuzzle وStripe وTwilio وعملاء AWS SDK وأقراص S3.
- views وcomponents وincludes وروابط ونماذج وأزرار Blade.
- صفحات Inertia مع Vue أو React أو Svelte، ومنها routes الخاصة بـ Ziggy وWayfinder.
- لوحات Filament 3+ وresources وصفحاتها وإجراءاتها.
- مكوّنات صفحات Livewire. يُعرض `wire:click` و`wire:submit` لكن لا يُربطان بدوال المكوّن.

### العارض
- ملف HTML واحد يعمل بدون إنترنت: شجرة الصفحات والرسم والـ trace والبحث والمرشّحات وروابط المحرر و"View as role" و"What depends on this?" وتبويب Problems.
- التسميات المكتوبة كمفاتيح ترجمة تعرض النص من ملفات اللغة في التطبيق.

### الضمانات
- تحليل ثابت: لا طلبات HTTP ولا استعلامات قاعدة بيانات ولا استدعاءات شبكة.
- كل عقدة ورابط يحمل دليلاً (ملف وسطر)؛ والروابط معلَّمة `certain` أو `inferred`.
- لا يكتب إلا في `storage/mapit/`.
- إصدار مخطط الرسم 1 (`docs/graph-schema.md`).

### حدود معروفة
- كل تشغيل يفحص التطبيق كله؛ لا يوجد cache بعد.
- انظر `docs/known-issues.md`.

---

مولَّدة من mapit: `CHANGELOG.md`. لا تعدّل هذه الصفحة.
