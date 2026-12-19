---
title: Meet the tables
description: Rows, columns, keys and data types, using a small tea shop you'll work with all course.
learn: Understand rows, columns and keys
---
A database keeps its data in **tables**. Our tea shop has three: `customers`, `products` and `orders`. This is the customers table:

```sql run
SELECT * FROM customers;
```

- A **column** goes down. It holds one kind of detail, such as `city`.
- A **row** goes across. It holds everything about one thing, such as one customer.

Kavita's city says `NULL`. That means the value is missing. It isn't zero, and it isn't an empty space. You'll see why that matters in the next few lessons.

## Every row needs an id

Two customers can share a name, so each row gets its own number in the `id` column. A column that identifies each row is called the **primary key**.

## How tables point to each other

Now look at the orders:

```sql run
SELECT * FROM orders;
```

Order 1 doesn't say "Asha bought masala chai". It says customer 1 bought product 1. To find the names, you look up customer 1 in `customers` and product 1 in `products`.

A column that points to another table's key is called a **foreign key**. It means Asha's name is stored once, so if she corrects the spelling, the shop changes it in one place.

## Types of data

Each column holds one type of data. These are the ones you'll meet most:

| Type | What it holds | Example |
|---|---|---|
| `INTEGER` | Whole numbers | `180` |
| `DECIMAL` | Numbers with a decimal part, such as money | `99.50` |
| `TEXT` or `VARCHAR` | Words | `'Pune'` |
| `DATE` | A calendar date | `'2026-03-02'` |
| `BOOLEAN` | True or false | `TRUE` |

Words and dates go inside **single quotes**. Numbers don't.

```quiz
In the orders table, what does `customer_id` do?
- It counts how many orders a customer has made
* It points to a row in the customers table
- It gives each order its own number
= It's a foreign key. The order's own number is in the `id` column.
```
