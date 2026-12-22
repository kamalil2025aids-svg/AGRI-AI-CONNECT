import os
import sqlite3

columns_to_add = [
    ("total_quantity", "FLOAT DEFAULT 20.0"),
    ("available_quantity", "FLOAT DEFAULT 20.0"),
    ("sold_quantity", "FLOAT DEFAULT 0.0"),
    ("unit", "VARCHAR(20) DEFAULT 'kg'"),
    ("emoji", "VARCHAR(10) DEFAULT '🌱'")
]

for dbpath in ['instance/agriai.db', 'agriai.db']:
    if os.path.exists(dbpath):
        conn = sqlite3.connect(dbpath)
        cur = conn.cursor()
        cur.execute("PRAGMA table_info(products)")
        existing_cols = [r[1] for r in cur.fetchall()]
        print(f"Existing columns in {dbpath}: {existing_cols}")
        for col_name, col_def in columns_to_add:
            if col_name not in existing_cols:
                try:
                    cur.execute(f"ALTER TABLE products ADD COLUMN {col_name} {col_def}")
                    print(f"Added {col_name} to {dbpath}")
                except Exception as e:
                    print(f"Error adding {col_name} to {dbpath}: {e}")
        conn.commit()
        conn.close()
print("Migration completed.")

