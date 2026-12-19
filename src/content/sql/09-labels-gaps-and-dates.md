---
title: Labels, gaps and dates
description: Sort rows into groups with CASE, fill in missing values and summarise by month.
learn: Use CASE, COALESCE and dates
---
Real data needs tidying before it's useful. These three tools do much of that work.

## Make your own labels

`CASE` checks conditions from top to bottom and uses the first one that's true:

```sql run
SELECT name, price,
  CASE
    WHEN price >= 250 THEN 'high'
    WHEN price >= 120 THEN 'middle'
    ELSE 'low'
  END AS price_band
FROM products
ORDER BY price DESC;
```

The order matters. If `price >= 120` came first, filter coffee would be called middle.

`CASE` also works inside `SUM`. This is a quick way to count different things side by side:

```sql run
SELECT COUNT(*) AS all_orders,
  SUM(CASE WHEN status = 'paid'
      THEN 1 ELSE 0 END) AS paid,
  SUM(CASE WHEN status <> 'paid'
      THEN 1 ELSE 0 END) AS not_paid
FROM orders;
```

## Fill in the gaps

`COALESCE` returns the first value that isn't missing:

```sql run
SELECT name,
       COALESCE(city, 'Not given') AS city
FROM customers;
```

## Work with dates

To pick a period, start on the first day and stop before the next period begins:

```sql run
SELECT id, order_date
FROM orders
WHERE order_date >= '2026-04-01'
  AND order_date < '2026-05-01';
```

This also works when the column includes a time, because nothing on the last day gets left out.

To summarise by month, take the month out of the date:

```sql run
SELECT strftime('%Y-%m', order_date) AS month,
       COUNT(*) AS orders
FROM orders
GROUP BY month
ORDER BY month;
```

Date functions differ between databases. For the same month:

| Database | What to write |
|---|---|
| SQLite | `strftime('%Y-%m', order_date)` |
| PostgreSQL | `TO_CHAR(order_date, 'YYYY-MM')` |
| MySQL | `DATE_FORMAT(order_date, '%Y-%m')` |
| SQL Server | `FORMAT(order_date, 'yyyy-MM')` |

```quiz
What does `COALESCE(city, 'Not given')` do?
- Changes missing cities in the table
* Shows 'Not given' in the result where the city is missing
- Removes customers without a city
= A `SELECT` never changes the table. It only changes what you see.
```

```try
Show each order's `id` and `quantity`, with a `size` that says 'big' for 3 or more items and 'small' for the rest.
---
SELECT id, quantity,
  CASE WHEN quantity >= 3 THEN 'big'
       ELSE 'small'
  END AS size
FROM orders;
```
