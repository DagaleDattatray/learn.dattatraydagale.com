---
title: Rankings and running totals
description: Use window functions to rank rows, add up as you go and compare with the row before.
learn: Use OVER, RANK and LAG
---
`GROUP BY` squeezes many rows into one. Sometimes you want to keep every row and add a figure beside it, such as a rank or a running total. That's what a **window function** does.

## Rank inside each group

```sql run
SELECT type, name, price,
  RANK() OVER (
    PARTITION BY type
    ORDER BY price DESC
  ) AS place
FROM products
ORDER BY type, place;
```

- `OVER` tells the database to look at related rows without squeezing them together.
- `PARTITION BY type` starts the ranking again for each type.
- `ORDER BY price DESC` decides who comes first.

If two rows tie, `RANK` gives both the same place and skips the next one: 1, 1, 3. `DENSE_RANK` doesn't skip: 1, 1, 2. `ROW_NUMBER` never ties: 1, 2, 3.

## Add up as you go

```sql run
SELECT o.order_date,
       o.quantity * p.price AS total,
  SUM(o.quantity * p.price) OVER (
    ORDER BY o.order_date, o.id
  ) AS so_far
FROM orders AS o
JOIN products AS p
  ON p.id = o.product_id
WHERE o.status = 'paid'
ORDER BY o.order_date, o.id;
```

Each row shows that order and the total up to that point. Adding `o.id` gives orders from the same day a clear sequence.

## Compare with the row before

`LAG` brings in a value from the previous row:

```sql run
WITH monthly AS (
  SELECT strftime('%Y-%m', o.order_date) AS month,
         SUM(o.quantity * p.price) AS sales
  FROM orders AS o
  JOIN products AS p
    ON p.id = o.product_id
  WHERE o.status = 'paid'
  GROUP BY month
)
SELECT month, sales,
       sales - LAG(sales) OVER (
         ORDER BY month
       ) AS change
FROM monthly
ORDER BY month;
```

The first month shows `NULL` because there's no month before it.

## Keep only the top row in each group

You can't use a window function in `WHERE`. Put it in a step first, then filter:

```sql run
WITH ranked AS (
  SELECT type, name, price,
    ROW_NUMBER() OVER (
      PARTITION BY type
      ORDER BY price DESC
    ) AS place
  FROM products
)
SELECT type, name, price
FROM ranked
WHERE place = 1
ORDER BY type;
```

"The top one in each group" comes up often in real work, so it's worth learning this pattern well.

```quiz
Three students score 90, 90 and 80. What places does `RANK()` give them?
- 1, 2, 3
- 1, 1, 2
* 1, 1, 3
= The tie shares first place, and `RANK` then skips second. `DENSE_RANK` would give 1, 1, 2.
```

```try
Show every order with its customer's order number: 1 for their first order, 2 for their second, and so on.
---
SELECT customer_id, order_date,
  ROW_NUMBER() OVER (
    PARTITION BY customer_id
    ORDER BY order_date, id
  ) AS order_number
FROM orders
ORDER BY customer_id, order_number;
```
