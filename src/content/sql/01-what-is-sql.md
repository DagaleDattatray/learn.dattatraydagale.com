---
title: What SQL is
description: What SQL does, what a query looks like and where you can run one.
learn: Read your first query
---
Most companies keep their data in databases: orders, payments, customers, stock. **SQL** is the language you use to ask a database a question. The name stands for Structured Query Language.

A question written in SQL is called a **query**. Here's one:

```sql run
SELECT name, price
FROM products
WHERE price < 200;
```

Read it aloud and it almost makes sense: select the name and price, from the products, where the price is under 200. The database does the searching and gives you back a small table.

## You say what you want, not how to find it

In a spreadsheet, you'd scroll, filter and copy. In SQL, you describe the result you want, and the database works out how to get it. That's why the same short query works on five rows or five million.

## One language, many databases

PostgreSQL, MySQL, SQLite and SQL Server are all databases that understand SQL. The basics are the same in each one, and the small differences are easy to look up. The examples in this course run on SQLite. I'll tell you when another database does something differently.

## How this course works

Every lesson uses the same small tea shop, and you can practise right on the page.

- Press **Change and run this** under a query, edit it and see the new result. Try it on the query above: change 200 to 300.
- In a **Your turn** box, write your own SQL and check your answer.

You can't break anything. Every run starts with a fresh copy of the shop, inside your own browser. If you'd like to use your own data later, [DB Browser for SQLite](https://sqlitebrowser.org/) is free.

```quiz
What is a query?
- A table in a database
* A question you ask a database
- A type of database
= A query describes the data you want. The database sends back the answer as a table.
```
