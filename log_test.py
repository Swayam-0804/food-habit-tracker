# # # # import requests # We need this to talk to your Flask API

# # # # # The data for a 'Late Night Snack' of Instant Noodles (Food ID 101)
# # # # meal_data = {
# # # #     "user_id": 1,
# # # #     "categ_id": 3,      # Ultra-Processed Grains
# # # #     "food_id": 101,     # Instant Noodles
# # # #     "quantity": -5.0,
# # # #     "meal_type": "Late Night Snack"
# # # # }

# # # # # Sending the 'POST' request to your Flask server
# # # # response = requests.post('http://127.0.0.1:5000/api/log_meal', json=meal_data)

# # # # if response.status_code == 201:
# # # #     print("✅ Success: Meal logged in MySQL via Flask!")
# # # #     print("Check your browser at http://127.0.0.1:5000/api/alerts/1 to see the new alert!")
# # # # else:
# # # #     print(f"❌ Failed: {response.json()}")



# # # import requests

# # # BASE = "http://127.0.0.1:5000/api"

# # # print("\n--- GET ROUTES ---")

# # # tests = [
# # #     ("Stats",           f"{BASE}/stats/1"),
# # #     ("Alerts",          f"{BASE}/alerts/1"),
# # #     ("Foods",           f"{BASE}/foods"),
# # #     ("Categories",      f"{BASE}/categories"),
# # #     ("User Profile",    f"{BASE}/user/1"),
# # #     ("Goals",           f"{BASE}/goals/1"),
# # #     ("Weekly Summary",  f"{BASE}/weekly_summary/1"),
# # #     ("History",         f"{BASE}/history/1/2026-04-07"),
# # # ]

# # # for name, url in tests:
# # #     r = requests.get(url)
# # #     status = "✅" if r.status_code == 200 else "❌"
# # #     print(f"{status} {name}: {r.status_code} → {r.json()}")

# # # print("\n--- POST ROUTES ---")

# # # # Test 1: Valid meal log
# # # r = requests.post(f"{BASE}/log_meal", json={
# # #     "user_id": 1,
# # #     "categ_id": 3,
# # #     "food_id": 101,
# # #     "quantity": 1.5,
# # #     "meal_type": "Lunch"
# # # })
# # # status = "✅" if r.status_code == 201 else "❌"
# # # print(f"{status} Log Meal (valid): {r.status_code} → {r.json()}")

# # # # Test 2: Invalid meal log (negative quantity)
# # # r = requests.post(f"{BASE}/log_meal", json={
# # #     "user_id": 1,
# # #     "categ_id": 3,
# # #     "food_id": 101,
# # #     "quantity": -5.0,
# # #     "meal_type": "Lunch"
# # # })
# # # status = "✅" if r.status_code == 400 else "❌"
# # # print(f"{status} Log Meal (negative quantity): {r.status_code} → {r.json()}")

# # # # Test 3: Missing fields
# # # r = requests.post(f"{BASE}/log_meal", json={
# # #     "user_id": 1
# # # })
# # # status = "✅" if r.status_code == 400 else "❌"
# # # print(f"{status} Log Meal (missing fields): {r.status_code} → {r.json()}")

# # # # Test 4: Add goal
# # # r = requests.post(f"{BASE}/goals", json={
# # #     "user_id": 1,
# # #     "goal_type": "Weight Loss",
# # #     "target_value": 1800.0
# # # })
# # # status = "✅" if r.status_code == 201 else "❌"
# # # print(f"{status} Add Goal: {r.status_code} → {r.json()}")

# # # # Test 5: Generate weekly summary
# # # r = requests.post(f"{BASE}/weekly_summary/generate", json={
# # #     "user_id": 1,
# # #     "week_number": 14,
# # #     "year": 2026
# # # })
# # # status = "✅" if r.status_code == 201 else "❌"
# # # print(f"{status} Generate Weekly Summary: {r.status_code} → {r.json()}")

# # import requests

# # BASE = "http://127.0.0.1:5000/api"

# # # =============================================
# # # TEST 1: Add custom food for User 1
# # # =============================================
# # custom_food = {
# #     "user_id": 1,
# #     "categ_id": 2,
# #     "food_name": "Swayam's Oats",
# #     "processing_score": 2,
# #     "calories_per_100g": 350.0,
# #     "protein": 12,
# #     "carbs": 60,
# #     "fats": 5,
# #     "sugar": 1,
# #     "fiber": 8
# # }
# # response = requests.post(f"{BASE}/foods/add", json=custom_food)
# # if response.status_code == 201:
# #     print("✅ Custom food added!")
# #     print(f"   → {response.json()}")
# # else:
# #     print(f"❌ Failed: {response.json()}")

# # # =============================================
# # # TEST 2: Add food with invalid processing score (should fail)
# # # =============================================
# # # bad_food = {
# # #     "user_id": 1,
# # #     "categ_id": 2,
# # #     "food_name": "Bad Food",
# # #     "processing_score": 9,
# # #     "calories_per_100g": 200.0
# # # }
# # # response = requests.post(f"{BASE}/foods/add", json=bad_food)
# # # if response.status_code == 400:
# # #     print("✅ Invalid processing score correctly rejected!")
# # #     print(f"   → {response.json()}")
# # # else:
# # #     print(f"❌ Validation failed: {response.json()}")

# # # =============================================
# # # TEST 3: Get foods for User 1 (global + own)
# # # =============================================
# # response = requests.get(f"{BASE}/foods/1")
# # if response.status_code == 200:
# #     print("✅ User food library fetched!")
# #     for food in response.json():
# #         print(f"   → [{food['food_type']}] {food['food_name']} - {food['calories_per_100g']} cal")
# # else:
# #     print(f"❌ Failed: {response.json()}")

# # # # =============================================
# # # # TEST 4: Delete a global food (should fail — not yours)
# # # # =============================================
# # # response = requests.delete(f"{BASE}/foods/delete/101", json={"user_id": 1})
# # # if response.status_code == 403:
# # #     print("✅ Cannot delete global food — correctly blocked!")
# # #     print(f"   → {response.json()}")
# # # else:
# # #     print(f"❌ Should have been blocked: {response.json()}")

# # # # =============================================
# # # # TEST 5: Delete user's own food (should succeed)
# # # # =============================================
# # # # First get the food_id of the food we just added
# # # response = requests.get(f"{BASE}/foods/1")
# # # foods = response.json()
# # # my_food = next((f for f in foods if f['food_name'] == "Swayam's Oats"), None)

# # # if my_food:
# # #     response = requests.delete(
# # #         f"{BASE}/foods/delete/{my_food['food_id']}",
# # #         json={"user_id": 1}
# # #     )
# # #     if response.status_code == 200:
# # #         print("✅ Own food deleted successfully!")
# # #         print(f"   → {response.json()}")
# # #     else:
# # #         print(f"❌ Delete failed: {response.json()}")
# # # else:
# # #     print("⚠️ Could not find food to delete — skipping test 5")


# import requests
# import time

# BASE = "http://127.0.0.1:5000/api"
# UNIQUE_EMAIL = f"test_user_{int(time.time())}@vit.edu" # Ensures a fresh account every time

# def test_backend():
#     print("🚀 Starting Full Backend Smoke Test...\n")

#     # STEP 1: REGISTER A NEW USER
#     print("1️⃣ Testing Registration...")
#     reg_data = {
#         "username": "vi",
#         'user_email': UNIQUE_EMAIL,
#         "password": "password123",
#         "daily_calorie_goal": 2000
#     }
#     res = requests.post(f"{BASE}/register", json=reg_data)
#     if res.status_code == 201:
#         print("✅ Registration Success!")
#     else:
#         print(f"❌ Registration Failed: {res.json()}")
#         return

#     # STEP 2: LOGIN
#     print("\n2️⃣ Testing Login...")
#     login_data = {"user_email": UNIQUE_EMAIL, "password": "password123"}
#     res = requests.post(f"{BASE}/login", json=login_data)
#     user = res.json().get('user')
#     user_id = user['user_id']
#     print(f"✅ Login Success! Welcome {user['username']} (ID: {user_id})")

#     # STEP 3: ADD A CUSTOM FOOD
#     print("\n3️⃣ Adding Custom Food...")
#     food_data = {
#         "user_id": user_id,
#         "categ_id": 4, # Lean Protein
#         "food_name": "Test Protein Shake",
#         "processing_score": 2,
#         "calories_per_100g": 150.0
#     }
#     res = requests.post(f"{BASE}/foods/add", json=food_data)
#     print(f"✅ Food Added: {res.json()['message']}")

#     # STEP 4: LOG A MEAL (Triggering the High Processing Alert)
#     print("\n4️⃣ Logging a Processed Meal (Testing Trigger)...")
#     meal_data = {
#         "user_id": user_id,
#         "categ_id": 3, # Ultra-Processed
#         "food_id": 101, # Instant Noodles (Global ID)
#         "quantity": 1.5,
#         "meal_type": "Late Night Test"
#     }
#     requests.post(f"{BASE}/log_meal", json=meal_data)
#     print("✅ Meal Logged.")

#     # STEP 5: CHECK ALERTS
#     print("\n5️⃣ Checking Auto-Generated Alerts...")
#     res = requests.get(f"{BASE}/alerts/{user_id}")
#     alerts = res.json()
#     if len(alerts) > 0:
#         print(f"✅ Alert Received: {alerts[0]['alert_type']} (Severity: {alerts[0]['severity']})")
#     else:
#         print("⚠️ No alerts found. Check if MySQL Triggers are active.")

#     # STEP 6: CHECK DASHBOARD VIEW
#     print("\n6️⃣ Checking Daily Dashboard Stats...")
#     res = requests.get(f"{BASE}/stats/{user_id}")
#     stats = res.json()
#     print(f"✅ Dashboard Stats: {stats['calories_consumed']} / {stats['daily_calorie_goal']} kcal used.")

#     print("\n🏆 ALL SYSTEMS NOMINAL. BACKEND IS READY FOR REACT UI.")

# if __name__ == "__main__":
#     test_backend()









import requests
import time
import json

BASE_URL = "http://127.0.0.1:5000/api"
TIMESTAMP = int(time.time())
EMAIL = f"swayam_test_{TIMESTAMP}@vit.edu"
PASSWORD = "password123"

def save_json(name, data):
    filename = f"response_{name}.json"
    with open(filename, 'w') as f:
        json.dump(data, f, indent=4)
    print(f"📄 Saved: {filename}")

def run_scratch_test():
    print(f"🚀 Starting Scratch Test for Email: {EMAIL}\n")

    # 1. REGISTER
    print("1️⃣ Testing REGISTER...")
    reg_payload = {
        "username": f"Swa_{TIMESTAMP}",  # ✅ unique username
        "user_email": EMAIL,
        "password": PASSWORD,
        "daily_calorie_goal": 2200
    }
    res = requests.post(f"{BASE_URL}/register", json=reg_payload)
    save_json("1_register", res.json())
    if res.status_code != 201:
        print(f"❌ Register failed: {res.json()}")
        return
    print(f"✅ Registered: {res.json()}")

    # 2. LOGIN
    print("\n2️⃣ Testing LOGIN...")
    login_payload = {"user_email": EMAIL, "password": PASSWORD}
    res = requests.post(f"{BASE_URL}/login", json=login_payload)
    login_data = res.json()
    save_json("2_login", login_data)
    if res.status_code != 200:
        print(f"❌ Login failed: {login_data}")
        return
    user_id = login_data['user']['user_id']
    print(f"✅ Logged in as user_id: {user_id}")

    # 3. FETCH FOOD LIBRARY to get correct food_id
    print("\n3️⃣ Fetching food library to get correct food_id...")
    res = requests.get(f"{BASE_URL}/foods/{user_id}")
    foods = res.json()
    save_json("3_foods", foods)
    instant_noodles = next((f for f in foods if f['food_name'] == 'Instant Noodles'), None)
    if not instant_noodles:
        print("❌ Instant Noodles not found in food library")
        return
    noodles_food_id = instant_noodles['food_id']
    print(f"✅ Found Instant Noodles with food_id: {noodles_food_id}")

    # 4. ADD CUSTOM FOOD
    print("\n4️⃣ Testing ADD CUSTOM FOOD...")
    food_payload = {
        "user_id": user_id,
        "categ_id": 4,
        "food_name": f"VIT Special Protein_{TIMESTAMP}",  # ✅ unique name
        "processing_score": 1,
        "calories_per_100g": 110,
        "protein": 25
    }
    res = requests.post(f"{BASE_URL}/foods/add", json=food_payload)
    save_json("4_add_food", res.json())
    if res.status_code != 201:
        print(f"❌ Add food failed: {res.json()}")
        return
    print(f"✅ Custom food added: {res.json()}")

    # 5. LOG A MEAL (Triggers SQL High-Processing Alert)
    print("\n5️⃣ Testing LOG MEAL...")
    meal_payload = {
        "user_id": user_id,
        "categ_id": 3,
        "food_id": noodles_food_id,  # ✅ correct food_id from library
        "quantity": 2.0,
        "Meal_type": "Late Night Lab Session"
    }
    res = requests.post(f"{BASE_URL}/log_meal", json=meal_payload)
    save_json("5_log_meal", res.json())
    if res.status_code != 201:
        print(f"❌ Log meal failed: {res.json()}")
        return
    print(f"✅ Meal logged: {res.json()}")

    # 6. GET ALERTS (Check if SQL Trigger fired)
    print("\n6️⃣ Testing GET ALERTS...")
    time.sleep(1)
    res = requests.get(f"{BASE_URL}/alerts/{user_id}")
    save_json("6_get_alerts", res.json())
    if res.status_code != 200:
        print(f"❌ Get alerts failed: {res.json()}")
        return
    print(f"✅ Alerts: {res.json()}")

    # 7. GET DASHBOARD STATS
    print("\n7️⃣ Testing DASHBOARD STATS...")
    res = requests.get(f"{BASE_URL}/stats/{user_id}")
    save_json("7_stats", res.json())
    if res.status_code != 200:
        print(f"❌ Stats failed: {res.json()}")
        return
    print(f"✅ Stats: {res.json()}")

    # 8. GENERATE WEEKLY SUMMARY (Stored Procedure)
    print("\n8️⃣ Testing GENERATE WEEKLY SUMMARY...")
    summary_payload = {
        "user_id": user_id,
        "week_number": 14,
        "year": 2026
    }
    res = requests.post(f"{BASE_URL}/weekly_summary/generate", json=summary_payload)
    save_json("8_generate_summary", res.json())
    if res.status_code != 201:
        print(f"❌ Generate summary failed: {res.json()}")
        return
    print(f"✅ Summary generated: {res.json()}")

    # 9. FETCH WEEKLY SUMMARY
    print("\n9️⃣ Testing FETCH WEEKLY SUMMARY...")
    res = requests.get(f"{BASE_URL}/weekly_summary/{user_id}")
    save_json("9_fetch_summary", res.json())
    if res.status_code != 200:
        print(f"❌ Fetch summary failed: {res.json()}")
        return
    print(f"✅ Weekly summary: {res.json()}")


    # 10️⃣ Testing ADD HEALTH GOAL
    print("\n🔟 Testing ADD HEALTH GOAL...")
    goal_payload = {
        "user_id": user_id,
        "goal_type": "Weight Loss",
        "target_value": 1800.0
    }
    res = requests.post(f"{BASE_URL}/goals", json=goal_payload)
    goal_data = res.json()
    save_json("10_add_goal", goal_data)
    
    if res.status_code == 201:
        print(f"✅ Goal added: {goal_data['message']}")
    else:
        print(f"❌ Goal Failed: {goal_data.get('error')}")

    # 1️⃣1️⃣ Testing FETCH GOALS
    print("\n1️⃣1️⃣ Testing FETCH GOALS...")
    res = requests.get(f"{BASE_URL}/goals/{user_id}")
    goals_list = res.json()
    save_json("11_fetch_goals", goals_list)
    
    if goals_list:
        print(f"✅ Found {len(goals_list)} active goal(s) in database.")
    else:
        print("⚠️ Goal table is still empty. Check Flask route logic.")

    print("\n🏆 ALL TESTS PASSED. JSON files saved.")

if __name__ == "__main__":
    run_scratch_test()

