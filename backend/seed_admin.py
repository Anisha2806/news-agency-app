import pymysql
import bcrypt

def seed_admin():
    connection = pymysql.connect(
        host="localhost",
        user="root",
        password="anisha@3105",
        database="news_agency_db",
        cursorclass=pymysql.cursors.DictCursor
    )
    
    with connection.cursor() as cursor:
        password = "adminpassword"
        hashed = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()
        
        # Check if admin exists
        cursor.execute("SELECT * FROM users WHERE role='admin'")
        if cursor.fetchone():
            print("Admin exists, updating password...")
            cursor.execute(
                "UPDATE users SET password_hash=%s, status='active' WHERE role='admin'",
                (hashed,)
            )
        else:
            print("Creating admin...")
            cursor.execute(
                "INSERT INTO users (username, email, password_hash, role, status) VALUES (%s, %s, %s, 'admin', 'active')",
                ("admin", "admin@example.com", hashed)
            )
        connection.commit()
        print("Admin ready: admin / adminpassword")

    connection.close()

if __name__ == "__main__":
    seed_admin()
