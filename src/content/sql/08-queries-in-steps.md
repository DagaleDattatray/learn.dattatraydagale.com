---
title: Build a query in steps
description: Use one query inside another, and name your steps using WITH.
learn: Use subqueries and WITH
---
Some questions need two steps. Which products cost more than average? First you need the average, then you can compare.

```sql run
SELECT name, price
FROM products
WHERE price > (
  SELECT AVG(price) FROM products
);
```

The query in brackets is a **subquery**. It works out the average, and the outer query uses the answer.

## Check against a list

A subquery can also return a list for `IN`:

```sql run
SELECT name
FROM customers
WHERE id IN (
  SELECT customer_id
  FROM orders
  WHERE product_id = 1
);
```

These are the customers who have ordered masala chai.

> **Be careful with `NOT IN`.** If the list contains even one `NULL`, you get no rows at all. Use `NOT EXISTS`, or the `LEFT JOIN` pattern from the last lesson.

`NOT EXISTS` asks whether there's no matching row:

```sql run
SELECT name
FROM customers AS c
WHERE NOT EXISTS (
  SELECT 1
  FROM orders AS o
  WHERE o.customer_id = c.id
);
```

## Name each step

Brackets inside brackets become hard to read. `WITH` lets you name a step and then use it like a table:

```sql run
WITH spending AS (
  SELECT o.customer_id,
         SUM(o.quantity * p.price) AS total
  FROM orders AS o
  JOIN products AS p
    ON p.id = o.product_id
  WHERE o.status = 'paid'
  GROUP BY o.customer_id
)
SELECT c.name, s.total
FROM spending AS s
JOIN customers AS c
  ON c.id = s.customer_id
WHERE s.total > 500
ORDER BY s.total DESC;
```

Step one adds up what each customer paid. Step two finds their names and keeps those over ₹500. You may hear this called a **CTE**, short for common table expression.

When a long query gives a strange answer, run one step at a time. You'll usually spot the problem quickly.

```quiz
What is the main benefit of `WITH`?
- It saves a new table in the database
* It lets you name a step, so a long query is easier to read
- It always makes a query faster
= The named step exists only while the query runs. Nothing is saved.
```

```try
Show the customers who joined before Imran. Use a subquery to find his date.
---
SELECT name, joined
FROM customers
WHERE joined < (
  SELECT joined
  FROM customers
  WHERE name = 'Imran'
)
ORDER BY joined;
```
