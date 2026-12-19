---
title: Create your own tables
description: Design a table with rules that keep bad data out, then save a query as a view.
learn: Use CREATE TABLE, keys and views
---
The tea shop wants to collect reviews. Before writing any SQL, decide two things: what one row means, and which rules each column must follow.

One row will be one review. Every review needs a product and a rating from 1 to 5.

```sql
CREATE TABLE reviews (
  id          INTEGER PRIMARY KEY,
  product_id  INTEGER NOT NULL REFERENCES products(id),
  rating      INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment     TEXT,
  written_on  DATE DEFAULT CURRENT_DATE
);
```

## What the rules do

| Rule | What it means |
|---|---|
| `PRIMARY KEY` | Identifies each row. No two rows can share it. |
| `NOT NULL` | The value can't be left out. |
| `REFERENCES` | The value must exist in the other table. |
| `CHECK` | The value must pass your test. |
| `UNIQUE` | No two rows can have the same value. |
| `DEFAULT` | The value used when you don't give one. |

A rating of 9 is now refused by the database. Stopping bad data at the door is much easier than cleaning it up later.

> SQLite checks `REFERENCES` only after you run `PRAGMA foreign_keys = ON;`. Most other databases always check it.

Let's add some reviews and use them:

```sql run
INSERT INTO reviews (product_id, rating, comment)
VALUES (1, 5, 'Tastes like home'),
       (1, 4, NULL),
       (3, 3, 'A little bitter');

SELECT p.name,
       COUNT(*) AS reviews,
       AVG(r.rating) AS average_rating
FROM reviews AS r
JOIN products AS p
  ON p.id = r.product_id
GROUP BY p.id, p.name;
```

## Change a table

```sql
ALTER TABLE reviews
ADD COLUMN customer_id INTEGER;
```

`DROP TABLE reviews;` would remove the table and everything in it.

## Save a query you use often

A **view** is a saved query that you can use like a table:

```sql run
CREATE VIEW paid_orders AS
SELECT o.id,
       o.customer_id,
       o.order_date,
       o.quantity * p.price AS total
FROM orders AS o
JOIN products AS p
  ON p.id = o.product_id
WHERE o.status = 'paid';

SELECT *
FROM paid_orders
ORDER BY total DESC
LIMIT 3;
```

The view runs its query each time you use it, so it always shows the latest data.

## Help the database search faster

An **index** works like the index at the back of a book. The database can jump to the right rows without reading all of them:

```sql
CREATE INDEX orders_by_customer
ON orders (customer_id);
```

Add one to columns you often filter or join on. Each index makes adding and changing rows a little slower, so don't add them everywhere.

```quiz
Which rule stops a rating of 9 being saved?
- `NOT NULL`
- `DEFAULT`
* `CHECK`
= `CHECK` tests every new value. The other two only deal with values that are left out.
```
