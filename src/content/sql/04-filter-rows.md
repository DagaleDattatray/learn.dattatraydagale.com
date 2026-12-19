---
title: Keep only the rows you need
description: Filter with WHERE, combine conditions, search text and find missing values.
learn: Use WHERE, AND, OR, IN and LIKE
---
`WHERE` keeps the rows that match a condition and leaves out the rest.

```sql run
SELECT name, city
FROM customers
WHERE city = 'Pune';
```

You can compare with `=`, `<>` (not equal), `>`, `<`, `>=` and `<=`.

## Use more than one condition

`AND` means both must be true:

```sql run
SELECT id, quantity, status
FROM orders
WHERE status = 'paid' AND quantity >= 3;
```

`OR` means at least one must be true. When you mix the two, add brackets to show what belongs together:

```sql run
SELECT name, type, price
FROM products
WHERE (type = 'tea' OR type = 'coffee')
  AND price > 200;
```

Without the brackets, `AND` is worked out first, and the cheaper masala chai would slip into the result.

## Three useful shortcuts

`IN` checks against a list:

```sql run
SELECT name, city
FROM customers
WHERE city IN ('Pune', 'Nashik');
```

`BETWEEN` checks a range and includes both ends:

```sql run
SELECT name, price
FROM products
WHERE price BETWEEN 120 AND 250;
```

`LIKE` searches text. The `%` sign stands for any letters, or none:

```sql run
SELECT name
FROM products
WHERE name LIKE '%tea%';
```

> Capital letters may or may not matter in `LIKE`. SQLite and MySQL usually ignore them, but PostgreSQL doesn't.

## Find missing values

This query looks right, but it finds nothing:

```sql run
SELECT name
FROM customers
WHERE city = NULL;
```

`NULL` means "we don't know", and an unknown value can't equal anything. Use `IS NULL`:

```sql run
SELECT name
FROM customers
WHERE city IS NULL;
```

For the opposite, use `IS NOT NULL`.

```quiz
Which condition finds customers whose city is filled in?
- `city <> NULL`
* `city IS NOT NULL`
- `city = 'NOT NULL'`
= Comparing with `NULL` using `=` or `<>` never matches a row.
```

```try
Show the `id`, `status` and `order_date` of orders that aren't paid.
---
SELECT id, status, order_date
FROM orders
WHERE status <> 'paid';
```
