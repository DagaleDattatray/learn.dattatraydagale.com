-- The tea shop used in every SQL lesson. Everyone in it is made up.
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT, joined DATE);
CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, type TEXT, price INTEGER);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(id), product_id INTEGER REFERENCES products(id), quantity INTEGER, status TEXT, order_date DATE);
INSERT INTO customers VALUES (1,'Asha','Pune','2026-01-05'),(2,'Ravi','Mumbai','2026-01-12'),(3,'Meera','Nashik','2026-02-03'),(4,'Imran','Pune','2026-02-20'),(5,'Kavita',NULL,'2026-03-08'),(6,'John','Mumbai','2026-03-15');
INSERT INTO products VALUES (1,'Masala chai','tea',180),(2,'Green tea','tea',250),(3,'Filter coffee','coffee',320),(4,'Ginger biscuits','snack',90),(5,'Clay cup','cup',120);
INSERT INTO orders VALUES (1,1,1,2,'paid','2026-03-02'),(2,2,3,1,'paid','2026-03-05'),(3,1,4,3,'paid','2026-03-09'),(4,3,2,1,'cancelled','2026-03-14'),(5,4,1,4,'paid','2026-03-21'),(6,2,1,1,'paid','2026-04-02'),(7,5,3,2,'paid','2026-04-06'),(8,1,2,2,'paid','2026-04-11'),(9,4,4,5,'pending','2026-04-18'),(10,3,3,1,'paid','2026-04-25');
