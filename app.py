from flask import Flask, request, jsonify
from flask_cors import CORS
from database import get_db_connection
import bcrypt

app = Flask(__name__)
CORS(app)

# 1. Get Dashboard Stats
@app.route('/api/stats/<int:user_id>', methods=['GET'])
def get_stats(user_id):
    conn = get_db_connection()
    if not conn:
       return jsonify({"error": "Database connection failed"}), 500
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT * FROM user_daily_stats WHERE user_id = %s", (user_id,))
        result = cursor.fetchone()
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()
    return jsonify(result) if result else (jsonify({"error": "User not found"}), 404)

# 2. Log a New Meal (With Validation)
@app.route('/api/log_meal', methods=['POST'])
def log_meal():
    data = request.json
    print(f"DEBUG: Received log request with quantity: {data.get('quantity')}")

    # Validation: Ensure all fields are present
    required_fields = ['user_id', 'categ_id', 'food_id', 'quantity', 'Meal_type']
    if not data or not all(field in data for field in required_fields):
        return jsonify({"error": "Missing required fields"}), 400

    # Validation: Ensure quantity is a positive number
    # Use float() to ensure we can compare even if it comes as a string
    try:
     quantity = float(data['quantity'])
    except (ValueError, TypeError):
     return jsonify({"error": "Quantity must be a valid number"}), 400

    if quantity <= 0:
        print("DEBUG: Validation failed! Quantity is 0 or less.")
        return jsonify({"error": "Quantity must be greater than zero"}), 400
    
    conn = get_db_connection()
    if not conn:
      return jsonify({"error": "Database connection failed"}), 500
    cursor = conn.cursor()

    try:
        query = """
        INSERT INTO meal_logs (user_id, categ_id, food_id, quantity, Meal_type) 
        VALUES (%s, %s, %s, %s, %s)
        """
        cursor.execute(query, (data['user_id'], data['categ_id'], data['food_id'], quantity, data['Meal_type']))
        conn.commit()
        return jsonify({"message": "Meal logged successfully!"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()

# 3. Get Recent Health Alerts
@app.route('/api/alerts/<int:user_id>', methods=['GET'])
def get_alerts(user_id):
    conn = get_db_connection()
    if not conn:
       return jsonify({"error": "Database connection failed"}), 500
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("""
            SELECT alert_type, severity, Detected_at 
            FROM Habit_alerts 
            WHERE user_id = %s 
            ORDER BY Detected_at DESC LIMIT 5
        """, (user_id,))
        alerts = cursor.fetchall()
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:          
        cursor.close()
        conn.close()
    return jsonify(alerts)

# 4. Get History
@app.route('/api/history/<int:user_id>/<string:target_date>', methods=['GET'])
def get_history(user_id, target_date):
    conn = get_db_connection()
    if not conn:
       return jsonify({"error": "Database connection failed"}), 500
    cursor = conn.cursor(dictionary=True)
    result = None  
    try:
        # Query 1: Get the Daily Totals
        cursor.execute("""
            SELECT 
                COALESCE(SUM(fl.calories_per_100g * ml.quantity), 0) AS total_calories,
                COUNT(distinct ml.food_id) AS total_entries
            FROM meal_logs ml
            JOIN food_library fl ON ml.food_id = fl.food_id
            WHERE ml.user_id = %s AND DATE(ml.logTimestamp) = %s
        """, (user_id, target_date))
        summary = cursor.fetchone()

        # Query 2: Get the Specific List of Foods
        cursor.execute("""
            SELECT 
                ml.Mlog_id, 
                fl.food_name, 
                ml.quantity, 
                ml.Meal_type, 
                DATE_FORMAT(ml.logTimestamp,'%H:%i') as log_time,
                (fl.calories_per_100g * ml.quantity) as entry_calories
            FROM meal_logs ml
            JOIN food_library fl ON ml.food_id = fl.food_id
            WHERE ml.user_id = %s AND DATE(ml.logTimestamp) = %s
            ORDER BY ml.logTimestamp DESC
        """, (user_id, target_date))
        meals = cursor.fetchall()

        return jsonify({
            "summary": summary,
            "meals": meals
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()
    
    # Check if result exists and if calories_consumed is not None
    if result and result.get('calories_consumed') is not None:
        return jsonify(result)
    else:
        return jsonify({"message": "No data for this date", "calories_consumed": 0})

# 5. Get Food Library
@app.route('/api/foods', methods=['GET'])
def get_food_library():
    conn = get_db_connection()
    if not conn:
       return jsonify({"error": "Database connection failed"}), 500
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT food_id, food_name, calories_per_100g FROM food_library")
        foods = cursor.fetchall()
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()
    return jsonify(foods)






    # GET weekly summary for a user
@app.route('/api/weekly_summary/<int:user_id>', methods=['GET'])
def get_weekly_summary(user_id):
    conn = get_db_connection()
    if not conn:
       return jsonify({"error": "Database connection failed"}), 500 
    cursor = conn.cursor(dictionary=True)
    result = None
    try:
      cursor.execute("""
        SELECT ws.week_number, ws.Year_, ws.variety_score, ws.avg_processing_score,
            CASE 
                WHEN ws.avg_processing_score <= 2 THEN 'Excellent Habits'
                WHEN ws.avg_processing_score <= 3.5 THEN 'Good - Reduce Processed Food'
                ELSE 'Warning: High Ultra-Processed Intake'
            END AS health_status
        FROM weekly_summaries ws
        WHERE ws.user_id = %s
        ORDER BY ws.Year_ DESC, ws.week_number DESC
    """, (user_id,))
      result = cursor.fetchall()
    except Exception as e:
      return jsonify({"error": str(e)}), 400
    finally:
     cursor.close()
     conn.close()
    return jsonify(result)

# POST - Generate weekly summary using your stored procedure
@app.route('/api/weekly_summary/generate', methods=['POST'])
def generate_weekly_summary():
    data = request.json
    required_fields = ['user_id', 'week_number', 'year']
    if not data or not all(f in data for f in required_fields):
     return jsonify({"error": "Missing required fields"}), 400
    conn = get_db_connection()
    if not conn:
     return jsonify({"error": "Database connection failed"}), 500
    cursor = conn.cursor()
    try:
        cursor.callproc('GenerateWeeklySummary', [
            data['user_id'], data['week_number'], data['year']
        ])
        conn.commit()
        return jsonify({"message": "Weekly summary generated!"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()



        # GET goals for a user
@app.route('/api/goals/<int:user_id>', methods=['GET'])
def get_goals(user_id):
    conn = get_db_connection()
    if not conn:
     return jsonify({"error": "Database connection failed"}), 500
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("""
        SELECT goal_id, goal_type, target_value, is_Active 
        FROM user_health_goal 
        WHERE user_id = %s
    """, (user_id,))
        goals = cursor.fetchall()
    except Exception as e:
      return jsonify({"error": str(e)}), 400
    finally:
      cursor.close()
      conn.close()
    return jsonify(goals)

# POST - Add a new goal
@app.route('/api/goals', methods=['POST'])
def add_goal():
    data = request.json
    required_fields = ['user_id', 'goal_type', 'target_value']
    if not data or not all(f in data for f in required_fields):
        return jsonify({"error": "Missing required fields"}), 400

    conn = get_db_connection()
    if not conn:
      return jsonify({"error": "Database connection failed"}), 500
    cursor = conn.cursor()
    try:
        cursor.execute("""
            INSERT INTO user_health_goal (user_id, goal_type, target_value, is_Active)
            VALUES (%s, %s, %s, %s)
        """, (data['user_id'], data['goal_type'], data['target_value'], True))
        conn.commit()
        return jsonify({"message": "Goal added!"}), 201
    except Exception as e:
           return jsonify({"error": str(e)}), 400
    finally:
         cursor.close()
         conn.close()





        # GET all categories (useful for dropdowns in frontend)
@app.route('/api/categories', methods=['GET'])
def get_categories():
    conn = get_db_connection()
    if not conn:
       return jsonify({"error": "Database connection failed"}), 500 
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT categ_id, food_categname, weekly_freq FROM food_categories")
        categories = cursor.fetchall()
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()
    return jsonify(categories)






# GET user profile
@app.route('/api/user/<int:user_id>', methods=['GET'])
def get_user(user_id):
    conn = get_db_connection()
    if not conn:
       return jsonify({"error": "Database connection failed"}), 500 
    cursor = conn.cursor(dictionary=True)

    try:
       # We use a LEFT JOIN or Subquery to get the active goal target
        cursor.execute("""
            SELECT u.*, 
                   COALESCE(
                       (SELECT target_value FROM user_health_goal 
                        WHERE user_id = u.user_id AND is_Active = TRUE LIMIT 1),
                       u.daily_calorie_goal
                   ) as effective_calorie_goal
            FROM users u WHERE u.user_id = %s
        """, (user_id,))
        user = cursor.fetchone()
        if user:
            user['daily_calorie_goal'] = user['effective_calorie_goal']
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()
    return jsonify(user) if user else (jsonify({"error": "User not found"}), 404)




# POST — Add a custom food for a specific user
@app.route('/api/foods/add', methods=['POST'])
def add_custom_food():
    data = request.json
    required_fields = ['user_id', 'categ_id', 'food_name',
                       'processing_score', 'calories_per_100g']
    if not data or not all(f in data for f in required_fields):
        return jsonify({"error": "Missing required fields"}), 400

    try:
        processing_score = int(data['processing_score'])
        calories = float(data['calories_per_100g'])
    except (ValueError, TypeError):
        return jsonify({"error": "Invalid processing score or calories"}), 400

    if not (1 <= processing_score <= 5):
        return jsonify({"error": "Processing score must be between 1 and 5"}), 400
    if calories < 0:
        return jsonify({"error": "Calories cannot be negative"}), 400

    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    cursor = conn.cursor()
    try:
        cursor.execute("""
            INSERT INTO food_library 
                (categ_id, food_name, processing_score, calories_per_100g,
                 protein, carbs, fats, sugar, fiber, user_id)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """, (
            data['categ_id'],
            data['food_name'],
            processing_score,
            calories,
            data.get('protein', 0),
            data.get('carbs', 0),
            data.get('fats', 0),
            data.get('sugar', 0),
            data.get('fiber', 0),
            data['user_id']
        ))
        conn.commit()
        return jsonify({"message": f"Food '{data['food_name']}' added to your library!"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()



# GET food library (global + user's own foods)
@app.route('/api/foods/<int:user_id>', methods=['GET'])
def get_food_library_for_user(user_id):
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("""
            SELECT food_id, food_name, calories_per_100g, 
                   categ_id, processing_score,
                   CASE 
                       WHEN user_id IS NULL THEN 'Global'
                       ELSE 'My Food'
                   END AS food_type
            FROM food_library
            WHERE user_id IS NULL OR user_id = %s
        """, (user_id,))
        foods = cursor.fetchall()
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()
    return jsonify(foods)




# DELETE — Remove a custom food (only if it belongs to that user)
@app.route('/api/foods/delete/<int:food_id>', methods=['DELETE'])
def delete_custom_food(food_id):
    data = request.json
    if not data or 'user_id' not in data:
        return jsonify({"error": "Missing user_id"}), 400

    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    cursor = conn.cursor()
    try:
        cursor.execute("""
            DELETE FROM food_library 
            WHERE food_id = %s AND user_id = %s
        """, (food_id, data['user_id']))
        conn.commit()
        if cursor.rowcount == 0:
            return jsonify({"error": "Food not found or not yours to delete"}), 403
        return jsonify({"message": "Food deleted successfully!"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()


        # REGISTER
@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    required_fields = ['username', 'user_email', 'password', 'daily_calorie_goal']
    if not data or not all(f in data for f in required_fields):
        return jsonify({"error": "Missing required fields"}), 400

    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    cursor = conn.cursor()
   
    try:
        hashed = bcrypt.hashpw(data['password'].encode('utf-8'), bcrypt.gensalt()).decode('utf-8')  # ✅ NEW
        cursor.execute("""
            INSERT INTO users (username, user_email, password_hash, daily_calorie_goal, variety_threshold)
            VALUES (%s, %s, %s, %s, %s, %s)
        """, (
            data['username'],
            data['user_email'],
            hashed,  # ✅ store hash, not plain password
            data['daily_calorie_goal'],
            data.get('variety_threshold', 5)
        ))
        conn.commit()
        return jsonify({"message": "Account created successfully!"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()


# LOGIN
@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    required_fields = ['user_email', 'password']
    if not data or not all(f in data for f in required_fields):
        return jsonify({"error": "Missing required fields"}), 400

    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    cursor = conn.cursor(dictionary=True)
    user=None
    try:
        cursor.execute("""
            SELECT user_id, username, user_email, daily_calorie_goal,
                 variety_threshold,password_hash
            FROM users
            WHERE user_email = %s
        """, (data['user_email'],))
        user = cursor.fetchone()
      
    except Exception as e:
     return jsonify({"error": str(e)}), 400
    finally:
     cursor.close()
     conn.close()

    if user and bcrypt.checkpw(data['password'].encode('utf-8'), user['password_hash'].encode('utf-8')):
        user.pop('password_hash')  # ✅ don't send hash to frontend
        return jsonify({"message": "Login successful!", "user": user}), 200
    return jsonify({"error": "Invalid email or password"}), 401

# UPDATE MEAL
@app.route('/api/meal/<int:mlog_id>', methods=['PUT'])
def update_meal(mlog_id):
    data = request.json
    required_fields = ['quantity', 'meal_type']
    if not data or not all(f in data for f in required_fields):
        return jsonify({"error": "Missing required fields"}), 400

    try:
        quantity = float(data['quantity'])
    except (ValueError, TypeError):
        return jsonify({"error": "Quantity must be a valid number"}), 400

    if quantity <= 0:
        return jsonify({"error": "Quantity must be greater than zero"}), 400

    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    cursor = conn.cursor()
    try:
        cursor.execute("""
            UPDATE meal_logs 
            SET quantity = %s, Meal_type = %s
            WHERE Mlog_id = %s
        """, (quantity, data['meal_type'], mlog_id))
        conn.commit()
        if cursor.rowcount == 0:
            return jsonify({"error": "Meal not found"}), 404
        return jsonify({"message": "Meal updated successfully!"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()


# DELETE MEAL
@app.route('/api/meal/<int:mlog_id>', methods=['DELETE'])
def delete_meal(mlog_id):
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    cursor = conn.cursor()
    try:
        cursor.execute("DELETE FROM meal_logs WHERE Mlog_id = %s", (mlog_id,))
        conn.commit()
        if cursor.rowcount == 0:
            return jsonify({"error": "Meal not found"}), 404
        return jsonify({"message": "Meal deleted successfully!"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()




# DEACTIVATE GOAL
@app.route('/api/goals/<int:goal_id>/deactivate', methods=['PUT'])
def deactivate_goal(goal_id):
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    cursor = conn.cursor()
    try:
        cursor.execute("""
            UPDATE user_health_goal 
            SET is_Active = FALSE 
            WHERE goal_id = %s
        """, (goal_id,))
        conn.commit()
        if cursor.rowcount == 0:
            return jsonify({"error": "Goal not found"}), 404
        return jsonify({"message": "Goal deactivated successfully!"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()


# EDIT GOAL
@app.route('/api/goals/<int:goal_id>', methods=['PUT'])
def update_goal(goal_id):
    data = request.json
    required_fields = ['goal_type', 'target_value']
    if not data or not all(f in data for f in required_fields):
        return jsonify({"error": "Missing required fields"}), 400

    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    cursor = conn.cursor()
    try:
        cursor.execute("""
            UPDATE user_health_goal 
            SET goal_type = %s, target_value = %s
            WHERE goal_id = %s
        """, (data['goal_type'], data['target_value'], goal_id))
        conn.commit()
        if cursor.rowcount == 0:
            return jsonify({"error": "Goal not found"}), 404
        return jsonify({"message": "Goal updated successfully!"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()




        # UPDATE USER PROFILE/SETTINGS
@app.route('/api/user/<int:user_id>', methods=['PUT'])
def update_user(user_id):
    data = request.json
    allowed_fields = ['daily_calorie_goal', 'variety_threshold', 'username','current_weight']
    if not data or not any(f in data for f in allowed_fields):
        return jsonify({"error": "No valid fields to update"}), 400

    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500
    cursor = conn.cursor()
    try:
        # Build query dynamically based on what fields are provided
        fields = []
        values = []
        if 'username' in data:
            fields.append("username = %s")
            values.append(data['username'])
        if 'daily_calorie_goal' in data:
            fields.append("daily_calorie_goal = %s")
            values.append(data['daily_calorie_goal'])
        
        if 'variety_threshold' in data:
            fields.append("variety_threshold = %s")
            values.append(data['variety_threshold'])
        if 'current_weight' in data:
            fields.append("current_weight = %s")
            values.append(data['current_weight'])

        values.append(user_id)
        cursor.execute(f"""
            UPDATE users SET {', '.join(fields)}
            WHERE user_id = %s
        """, tuple(values))
        conn.commit()
        if cursor.rowcount == 0:
            return jsonify({"error": "User not found"}), 404
        return jsonify({"message": "Profile updated successfully!"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        cursor.close()
        conn.close()





# --- START THE SERVER ---
# This must ALWAYS be at the very bottom of the file
if __name__ == '__main__':
    app.run(debug=True, port=5000)