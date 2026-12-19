---
title: Sort and limit
description: Put results in order and show only the first few rows.
learn: Use ORDER BY and LIMIT
---
A database doesn't promise any order unless you ask for one. Use `ORDER BY`.

```sql run
SELECT name, price
FROM products
ORDER BY price DESC;
```

`DESC` means largest first. Leave it out, or write `ASC`, to get the smallest first. Words sort from A to Z, and dates from oldest to newest.

## Sort by two things

Separate the columns with a comma. The second one decides the order when the first is the same:

```sql run
SELECT status, quantity, id
FROM orders
ORDER BY status, quantity DESC;
```

## Show only the first few

```sql run
SELECT name, price
FROM products
ORDER BY price DESC
LIMIT 2;
```

Always use `LIMIT` with `ORDER BY`. Without an order, "the first two" could be any two.

> SQL Server doesn't have `LIMIT`. Write `SELECT TOP 2 name, price` there.

To skip rows, add `OFFSET`. This gives you the next two:

```sql run
SELECT name, price
FROM products
ORDER BY price DESC
LIMIT 2 OFFSET 2;
```

## The order of the parts

Write the parts of a query in this order:

```sql show
SELECT   columns
FROM     table
WHERE    condition
ORDER BY column
LIMIT    number;
```

```try
Show the three most recent orders. Include the `id`, `order_date` and `status`.
---
SELECT id, order_date, status
FROM orders
ORDER BY order_date DESC
LIMIT 3;
```

```quiz
You want the cheapest product. Which ending is right?
- `LIMIT 1`
- `ORDER BY price DESC LIMIT 1`
* `ORDER BY price LIMIT 1`
= Sorting by price puts the smallest first. Then `LIMIT 1` keeps only that row.
```
