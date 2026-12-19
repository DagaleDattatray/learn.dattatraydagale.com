---
title: Pick the columns you want
description: Use SELECT to choose columns, rename them, do sums and remove repeats.
learn: Use SELECT, AS and DISTINCT
---
Almost every query starts with `SELECT`, then the columns you want, then `FROM` and the table.

```sql run
SELECT name, city
FROM customers;
```

To get every column, use a star:

```sql run
SELECT *
FROM products;
```

The star is handy when you're exploring. In work you'll keep, name the columns. Your query is easier to read, and it won't change if someone adds a column later.

## Do a sum and name it

You can calculate inside a query. Use `AS` to give the new column a name:

```sql run
SELECT name,
       price,
       price * 10 AS price_for_ten
FROM products;
```

This changes only your result. The table itself stays the same.

## Remove repeats

Two customers live in Pune and two in Mumbai. `DISTINCT` shows each value once:

```sql run
SELECT DISTINCT city
FROM customers;
```

> **A common surprise:** in many databases, including PostgreSQL and SQLite, dividing one whole number by another drops the decimals. `5 / 2` gives `2`. Write `5 / 2.0` to get `2.5`.

```try
Show each product's `name` and `type`.
---
SELECT name, type
FROM products;
```

```try
The shop is raising every price by ₹20. Show the name, the price today and the new price as `new_price`.
---
SELECT name,
       price,
       price + 20 AS new_price
FROM products;
```
