---
title: "التثبيت"
description: "إضافة Mapit إلى مشروع Laravel."
---

## المتطلبات

- PHP 8.3 أو أحدث
- Laravel 11 أو 12 أو 13

## التثبيت

```bash
composer require --dev mapithq/mapit-laravel
```

لتجربة تعديلات لم تُصدر بعد، من نسخة محلية:

```bash
composer config repositories.mapit path ../mapit
composer require --dev mapithq/mapit-laravel:@dev
```

يُكتشف الـ service provider تلقائياً، ولا يوجد ما تنشره أو تضبطه.
