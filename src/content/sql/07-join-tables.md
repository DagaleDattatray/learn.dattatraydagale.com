---
title: Join tables together
description: Combine customers, products and orders with JOIN and LEFT JOIN, and avoid counting twice.
learn: Use JOIN and LEFT JOIN
---
The orders table says customer 1 bought product 1. To see names, you **join** the tables.

```sql run
SELECT orders.id,
       customers.name,
       orders.order_date
FROM orders
JOIN customers
  ON customers.id = orders.customer_id
ORDER BY orders.id;
```

The part after `ON` tells the database how the rows match: the customer's `id` equals the order's `customer_id`.

## Use short names

Typing full table names gets tiring. Give each table a short name:

```sql run
SELECT c.name AS customer,
       p.name AS product,
       o.quantity,
       o.quantity * p.price AS total
FROM orders AS o
JOIN customers AS c
  ON c.id = o.customer_id
JOIN products AS p
  ON p.id = o.product_id
WHERE o.status = 'paid'
ORDER BY total DESC;
```

That's three tables in one query. Add one `JOIN` at a time and check the result after each.

## Keep rows that have no match

A plain `JOIN` keeps only rows that match on both sides. John hasn't ordered anything, so he disappears. `LEFT JOIN` keeps every row from the first table:

```sql run
SELECT c.name, COUNT(o.id) AS orders
FROM customers AS c
LEFT JOIN orders AS o
  ON o.customer_id = c.id
GROUP BY c.id, c.name
ORDER BY orders DESC, c.name;
```

John is back, with 0 orders. Notice `COUNT(o.id)` rather than `COUNT(*)`. John still has one row in the joined table, filled with `NULL`, and `COUNT(*)` would count it as 1.

## Find what's missing

Keep only the rows where nothing matched:

```sql run
SELECT c.name
FROM customers AS c
LEFT JOIN orders AS o
  ON o.customer_id = c.id
WHERE o.id IS NULL;
```

You'll use this pattern often: customers who never ordered, invoices without a payment, students without a result.

> **Watch your totals.** If one customer matches three orders, that customer appears three times after the join. Adding up a customer column at that point counts it three times. When a total looks too big, check for this first.

```quiz
You want every product, including those nobody has bought. Which do you use?
- `FROM products JOIN orders`
* `FROM products LEFT JOIN orders`
- `FROM orders LEFT JOIN products`
= `LEFT JOIN` keeps every row from the table written first, so products must come first.
```

```try
Which products have never been ordered?
---
SELECT p.name
FROM products AS p
LEFT JOIN orders AS o
  ON o.product_id = p.id
WHERE o.id IS NULL;
```
