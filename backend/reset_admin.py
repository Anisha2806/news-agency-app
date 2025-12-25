import pymysql
import bcrypt

def get_db():
    return pymysql.connect(
        host="localhost",
        user="root",
        password="anisha@3105",
        database="news_agency_db",
        cursorclass=pymysql.cursors.DictCursor
    )

def reset_admin():
    db = get_db()
    cursor = db.cursor()
    
    username = "admin"
    password = "adminpassword"
    hashed = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()
    
    print(f"Checking for user '{username}'...")
    cursor.execute("SELECT * FROM users WHERE username=%s", (username,))
    user = cursor.fetchone()
    
    if user:
        print(f"User found. Role: {user['role']}. Updating password...")
        cursor.execute(
            "UPDATE users SET password_hash=%s, role='admin' WHERE username=%s",
            (hashed, username)
        )
    else:
        print("User not found. Creating admin user...")
        cursor.execute(
            "INSERT INTO users (username, email, password_hash, role) VALUES (%s, %s, %s, 'admin')",
            (username, "admin@example.com", hashed)
        )
    
    db.commit()
    db.close()
    print("Admin password reset to: adminpassword")

if __name__ == "__main__":
    reset_admin()
