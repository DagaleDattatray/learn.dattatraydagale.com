---
title: Final project: the owner's report
description: Answer six real questions about the tea shop using everything you've learned.
learn: Put it all together
---
The owner of the tea shop has six questions. Try each one before you open the answer. There's often more than one right way, so if your query gives the same result, it's right.

Count only **paid** orders as sales, unless the question says otherwise.

```try
1. How much has the shop sold in total?
---
SELECT SUM(o.quantity * p.price) AS sales
FROM orders AS o
JOIN products AS p
  ON p.id = o.product_id
WHERE o.status = 'paid';
```

```try
2. Which products bring in the most money? Include the ones that have sold nothing.
---
SELECT p.name,
       COALESCE(SUM(o.quantity * p.price), 0) AS sales
FROM products AS p
LEFT JOIN orders AS o
  ON o.product_id = p.id
  AND o.status = 'paid'
GROUP BY p.id, p.name
ORDER BY sales DESC;
```

In question 2, the paid condition sits inside `ON`. If you put it in `WHERE`, the products without sales disappear, because their status is `NULL`.

```try
3. Which cities do the sales come from? Label a missing city 'Not given'.
---
SELECT COALESCE(c.city, 'Not given') AS city,
       SUM(o.quantity * p.price) AS sales
FROM orders AS o
JOIN customers AS c
  ON c.id = o.customer_id
JOIN products AS p
  ON p.id = o.product_id
WHERE o.status = 'paid'
GROUP BY COALESCE(c.city, 'Not given')
ORDER BY sales DESC;
```

```try
4. How much money is still waiting in pending orders, and who should the owner call?
---
SELECT c.name,
       o.order_date,
       o.quantity * p.price AS waiting
FROM orders AS o
JOIN customers AS c
  ON c.id = o.customer_id
JOIN products AS p
  ON p.id = o.product_id
WHERE o.status = 'pending';
```

```try
5. Who has signed up but never ordered?
---
SELECT c.name, c.joined
FROM customers AS c
LEFT JOIN orders AS o
  ON o.customer_id = c.id
WHERE o.id IS NULL;
```

```try
6. What was each customer's biggest paid order?
---
WITH ranked AS (
  SELECT c.name AS customer,
         p.name AS product,
         o.quantity * p.price AS total,
    ROW_NUMBER() OVER (
      PARTITION BY c.id
      ORDER BY o.quantity * p.price DESC
    ) AS place
  FROM orders AS o
  JOIN customers AS c
    ON c.id = o.customer_id
  JOIN products AS p
    ON p.id = o.product_id
  WHERE o.status = 'paid'
)
SELECT customer, product, total
FROM ranked
WHERE place = 1
ORDER BY total DESC;
```

## Turn it into a project of your own

Find a set of data you care about, such as cricket scores, your own spending or a public dataset. Write five questions about it, answer them in SQL, and add one sentence explaining what each answer means. The sentence matters as much as the query, because it shows you can turn data into a decision.
