---
title: Count, add and group
description: Turn many rows into a short summary with COUNT, SUM, AVG, GROUP BY and HAVING.
learn: Use GROUP BY and HAVING
---
So far, each row in your result came from one row in the table. Now you'll turn many rows into one answer.

```sql run
SELECT COUNT(*) AS products,
       MIN(price) AS cheapest,
       MAX(price) AS dearest,
       AVG(price) AS average
FROM products;
```

These are **aggregate functions**. There's also `SUM`, which adds values up.

## One answer for each group

How many orders are paid, pending or cancelled? `GROUP BY` makes one row for each status:

```sql run
SELECT status,
       COUNT(*) AS orders,
       SUM(quantity) AS items
FROM orders
GROUP BY status;
```

**The rule to remember:** every column after `SELECT` must either be in `GROUP BY` or be inside a function such as `COUNT` or `SUM`. Some databases let you break this rule and give you a value from any row, which can be wrong without warning.

## Filter the groups

`WHERE` filters rows before they're grouped. `HAVING` filters the groups afterwards.

```sql run
SELECT customer_id,
       COUNT(*) AS paid_orders
FROM orders
WHERE status = 'paid'
GROUP BY customer_id
HAVING COUNT(*) >= 2;
```

Here, `WHERE` first removes orders that weren't paid. Then `HAVING` keeps customers with two or more.

## Counting and missing values

`COUNT(*)` counts rows. `COUNT(city)` counts only the rows where the city is filled in:

```sql run
SELECT COUNT(*) AS customers,
       COUNT(city) AS with_a_city,
       COUNT(DISTINCT city) AS different_cities
FROM customers;
```

```quiz
You want only the cities with more than one customer. Where does that condition go?
- In `WHERE`
* In `HAVING`
- In `ORDER BY`
= The number of customers exists only after grouping, so it goes in `HAVING`.
```

```try
For each product `type`, show how many products there are and the highest price. Put the highest price first.
---
SELECT type,
       COUNT(*) AS products,
       MAX(price) AS highest_price
FROM products
GROUP BY type
ORDER BY highest_price DESC;
```
