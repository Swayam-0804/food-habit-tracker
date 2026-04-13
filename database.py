import mysql.connector
from mysql.connector import Error

def get_db_connection():
    try:
        connection = mysql.connector.connect(
            host='localhost',
            user='root',         # Your MySQL username
            password='@Swa3001', # Change to your actual password
            database='food_habit_track_sys'
        )
        return connection
    except Error as e:
        print(f"Error: {e}")
        return None
    
    # ... (your existing get_db_connection function above) ...

# --- THE TEST BLOCK ---
if __name__ == "__main__":
    # Everything below this line MUST be indented (press Tab once)
    conn = get_db_connection()
    if conn and conn.is_connected():
        print("✅ SUCCESS: Python is now talking to your MySQL database!")
        conn.close()
    else:
        print("❌ FAILED: Check your password or if MySQL is running.")