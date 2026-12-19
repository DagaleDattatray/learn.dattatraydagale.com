---
title: Change data safely
description: Add, update and delete rows, with a habit that prevents expensive mistakes.
learn: Use INSERT, UPDATE and DELETE
---
Until now, you've only read data. These three commands change it, so this lesson is about care as much as commands.

## Add a row

```sql run
INSERT INTO customers (id, name, city, joined)
VALUES (7, 'Sana', 'Thane', '2026-05-02');

SELECT * FROM customers WHERE id = 7;
```

## Change a row

```sql run
UPDATE customers
SET city = 'Kalyan'
WHERE name = 'Kavita';

SELECT name,
       city
FROM customers
WHERE name = 'Kavita';
```

## Delete a row

```sql run
DELETE FROM customers
WHERE id = 7;

SELECT COUNT(*) AS customers FROM customers;
```

## The mistake everyone fears

This command has no `WHERE`:

```sql show
DELETE FROM orders;
```

It deletes **every** order. `UPDATE` without `WHERE` is just as bad, because it changes every row. Most databases won't ask if you're sure.

## A safer habit

1. **Look first.** Write a `SELECT` with the same `WHERE` and check the rows.
2. **Start a transaction.** Your changes stay undoable until you confirm them.
3. **Make the change and check again.**
4. **Confirm or undo.** `COMMIT` keeps the change. `ROLLBACK` cancels it.

Here's a price rise that we look at and then cancel:

```sql run
BEGIN;

UPDATE products
SET price = price + 50
WHERE type = 'tea';

SELECT name,
       price FROM products WHERE type = 'tea';

ROLLBACK;

SELECT name,
       price FROM products WHERE type = 'tea';
```

The first result shows the new prices. After `ROLLBACK`, the old ones are back.

While you're learning, practise on a copy and never on your company's live data.

```quiz
What should you do just before running an `UPDATE`?
- Run `COMMIT`
* Run a `SELECT` with the same `WHERE`
- Delete the old rows
= It shows you exactly which rows are about to change.
```

```try
Order 9 has now been paid. Change its status, then show the order.
---
UPDATE orders
SET status = 'paid'
WHERE id = 9;

SELECT id,
       status FROM orders WHERE id = 9;
```
