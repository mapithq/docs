---
title: "What changes on your next scan"
description: "How v0.1.5 will differ from v0.1.4 on an app you already scanned. Not released yet."
---

:::caution[Not released yet]
v0.1.5 is not released yet. The latest release is 0.1.4, and `composer require` installs 0.1.4. This page describes what is on the package's main branch for the next release; it can still change.
:::

Scan the same app with v0.1.4 and, once it is released, with v0.1.5, and the maps will differ. This page lists where, so a changed number is not a surprise. The features themselves are on [What is new in v0.1.5](/releases/v0-1-5/).

The graph format does not change: `schema_version` is still 1, and graphs from v0.1.4 still open.

## More on the map

| What | What you may see |
|---|---|
| Route files the runtime did not register | More routes, marked `inferred` and drawn dashed. Edges that end at them are `inferred` too. Off with `--no-static-fallback`. |
| Script buttons | Many new `JS` buttons on a busy page. The viewer hides them until **Script buttons** is ticked. |
| Livewire and legacy components | New `includes` and `triggers` edges. `mapit:impact` reaches the pages that embed a component. |
| Plain `<a>` in Vue, React and Svelte | New link elements with edges to their routes. |
| Full URLs on a route domain | An element with an edge, where v0.1.4 treated them as another site. |

## Fewer false findings

| What | What you may see |
|---|---|
| Links to static files | No longer an unresolved reference and no longer a `mapit:doctor` line. |
| A route that only an impossible path could read | Still in progress (mapit-laravel#104, not merged): no longer listed. An `else` arm used to read what the `if` arm had assigned. |
| Relative links | Resolved from the page's route. A relative link on a page no route renders is now `inferred`; it was `certain`. |
| A route name that a registered route and an unregistered route file both have | A link to `route('home')` resolves to the registered one, and `mapit:doctor` no longer reports a false `broken_link`. |

## Ids that change

- A route in a group whose domain is `env()` or `config()` gets a new id once, written as the source says it (`route:GET:env(REPORTS_DOMAIN)/reports`).
- A route in a group whose prefix is not a literal gets an id with a segment such as `{config(key)}`. It used to be placed as if it had no prefix.
- A `ui_element` whose link calls your own `route()` wrapper carries the route name in its id, where v0.1.4 had `?`.
- An app with a route service provider that has route calls now has those routes instead of the `routes/web.php` convention, so route counts can change.

If you keep ids, for example in notes or scripts, check them once after upgrading.

## What `mapit:doctor` reports

- New medium problem `route_file_not_loaded_at_runtime`.
- Still in progress: a new low problem `route_conditions_conflict`. It is not in the package yet; this is the approved plan.
- A dead route name in a plain `<a>` in Vue, React or Svelte is now a high `broken_link`. So is an unguarded wrapper whose route name does not exist. Either can make `mapit:doctor` exit 1 on an app that passed before. Medium and low problems never change the exit code.
- Messages name the domain of a route and of a missing route.

## Commands and requirements

- New options on `mapit:scan`: `--host` (repeat up to 5 times), `--scheme` and `--no-static-fallback`.
- `illuminate/process` is now required. A normal Laravel app already has it.
- PHP 8.3 or later and Laravel 11, 12 or 13, as before.

## Upgrading

When v0.1.5 is released, upgrade like this. Until then `composer update` installs 0.1.4.

```bash
composer update mapithq/mapit-laravel
php artisan mapit:scan
php artisan mapit:doctor
```
