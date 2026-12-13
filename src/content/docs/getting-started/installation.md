---
title: "Installation"
description: "Add Mapit to a Laravel project."
---

## Requirements

- PHP 8.3 or newer
- Laravel 11, 12 or 13

## Install

```bash
composer require --dev mapithq/mapit-laravel
```

To try changes that are not released yet, from a local clone:

```bash
composer config repositories.mapit path ../mapit
composer require --dev mapithq/mapit-laravel:@dev
```

The service provider is auto-discovered. There is nothing to publish or configure.
