---
title: "CLI"
description: "The mapit:scan command and its options."
editUrl: false
---

## mapit:scan

Statically analyze this Laravel app and build its living map

```bash
php artisan mapit:scan [--json] [--output=VALUE] [--open] [--host=VALUE] [--scheme=VALUE] [--no-static-fallback]
```

| Option | Effect |
| --- | --- |
| `--json` | Print the stats as JSON instead of tables |
| `--output=VALUE` | Where to write the graph (default: storage/mapit/graph.json); index.html goes next to it |
| `--open` | Open the viewer in the browser after scanning |
| `--host=VALUE` | Also read the routes the app loads for this host (repeat for up to 5) |
| `--scheme=VALUE` | Scheme used with --host: http (default) or https |
| `--no-static-fallback` | Do not add the routes of route files the router did not register (read from the code, inferred) |

## mapit:doctor

Find broken links, unprotected routes, dead code and schema gaps in this Laravel app

```bash
php artisan mapit:doctor [--json] [--severity=VALUE]
```

| Option | Effect |
| --- | --- |
| `--json` | Print the problems as JSON |
| `--severity=VALUE` | Lowest severity to list: high, medium or low (the exit code always counts high ones) |

## mapit:impact

List the pages, buttons and routes that depend on a class, table, route or file

```bash
php artisan mapit:impact [--json] [--certain]
```

| Option | Effect |
| --- | --- |
| `--json` | Print the result as JSON |
| `--certain` | Follow only links that are explicit in the code |

---

Generated from mapit: `src/Commands/ScanCommand.php`. Do not edit this page.
