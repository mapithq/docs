---
title: "Planned for the next release"
description: "What comes after v0.1.5. Planned, not promised."
---

These are planned. They have no dates and no version number, and the list can change. The order is not a promise. [Roadmap](/project/roadmap/) has the longer view.

## Database

- **`DB::` and the query builder.** `DB::table('orders')->where(...)->update(...)` and the reads and writes around it reach the table, as an Eloquent model does today.

## Views and scripts

- **Views rendered to strings and fetched by script.** A controller that returns `view('orders.rows')->render()` to a script, including a DataTables source, is linked to the page that fetches it.
- **Published vendor views.** Views under `resources/views/vendor` are read as pages of their package.
- **Missing views and empty traces.** When a view is missing, the viewer says which reference names it and suggests the view that was probably meant, instead of showing an empty trace.

## Routes

- **Route origins.** Mapit records where each route was registered, groups routes by that place, and says when a missing route name may be generated.
- **More on conditional route groups.** Fewer duplicate readings of one route under `if` branches.

## Wrappers and labels

- **View and route wrapper follow-ups.** Wrappers that are methods or macros, and prefixes read from `config()`.
- **Translation label follow-ups.** Your own helpers around `__()`, and text written around the call.
