import pymysql

def check_schema():
    try:
        connection = pymysql.connect(
            host="localhost",
            user="root",
            password="anisha@3105",
            database="news_agency_db",
            cursorclass=pymysql.cursors.DictCursor
        )
        with connection.cursor() as cursor:
            # Check users table columns
            cursor.execute("DESCRIBE users")
            users_columns = cursor.fetchall()
            print("Users Table Columns:")
            for col in users_columns:
                print(f"- {col['Field']} ({col['Type']})")

            # Check reporter_news table columns
            cursor.execute("DESCRIBE reporter_news")
            news_columns = cursor.fetchall()
            print("\nReporter News Table Columns:")
            for col in news_columns:
                print(f"- {col['Field']} ({col['Type']})")
                
    except Exception as e:
        print(f"Error: {e}")
    finally:
        if 'connection' in locals():
            connection.close()

if __name__ == "__main__":
    check_schema()
