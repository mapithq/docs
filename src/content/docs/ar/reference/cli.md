---
title: "أوامر CLI"
description: "الأمر mapit:scan وخياراته."
editUrl: false
---

## mapit:scan

يحلل تطبيق Laravel تحليلاً ثابتاً ويبني خريطته الحيّة

```bash
php artisan mapit:scan [--json] [--output=VALUE] [--open] [--host=VALUE] [--scheme=VALUE] [--no-static-fallback]
```

| الخيار | الأثر |
| --- | --- |
| `--json` | يطبع الإحصاءات بصيغة JSON بدل الجداول |
| `--output=VALUE` | مكان كتابة الرسم (الافتراضي `storage/mapit/graph.json`)، ويُكتب `index.html` بجانبه |
| `--open` | يفتح العارض في المتصفح بعد انتهاء الفحص |
| `--host=VALUE` | يقرأ أيضاً الـ routes التي يحمّلها التطبيق لهذا الـ host (كرّر الخيار حتى 5 مرات) |
| `--scheme=VALUE` | الـ scheme المستعمل مع `--host`: ‏http (الافتراضي) أو https |
| `--no-static-fallback` | لا يضيف routes ملفات الـ routes التي لم يسجّلها الـ router (تُقرأ من الكود وتُعدّ inferred) |

## mapit:doctor

يجد الروابط المكسورة والمسارات غير المحمية والكود الميت وثغرات قاعدة البيانات في تطبيق Laravel

```bash
php artisan mapit:doctor [--json] [--severity=VALUE]
```

| الخيار | الأثر |
| --- | --- |
| `--json` | يطبع المشاكل بصيغة JSON |
| `--severity=VALUE` | أدنى درجة خطورة تُعرض: high أو medium أو low (رمز الخروج يحتسب دائماً مشاكل high) |

## mapit:impact

يسرد الصفحات والأزرار والمسارات التي تعتمد على class أو جدول أو مسار أو ملف

```bash
php artisan mapit:impact [--json] [--certain]
```

| الخيار | الأثر |
| --- | --- |
| `--json` | يطبع النتيجة بصيغة JSON |
| `--certain` | يتتبع الروابط الصريحة في الكود فقط |

---

مولَّدة من mapit: `src/Commands/ScanCommand.php`. لا تعدّل هذه الصفحة.
