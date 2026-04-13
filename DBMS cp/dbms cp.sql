create database food_habit_track_sys;



use food_habit_track_sys;
-- start

create table food_categories (
categ_id int primary key,
food_categname varchar(50),
weekly_freq int unique);

INSERT INTO food_categories VALUES 
(1,'Leafy Greens', 6), (2,'Whole Grains', 5), (3,'Ultra-Processed Grains', 1), (4,'Lean Protein', 7);
select*from food_categories;


create table food_library (

food_id int primary key,
categ_id int,
food_name varchar(100) unique,
processing_score int,
calories_per_100g float,
protein float,
carbs float,
fats float,
sugar float,
fiber float,
foreign key (categ_id) references food_categories (categ_id)
);
alter table food_library 
ADD CONSTRAINT processing_score CHECK (processing_score BETWEEN 1 AND 5),
ADD CONSTRAINT calories CHECK (calories_per_100g >= 0);


INSERT INTO food_library VALUES 
(101, 3, 'Instant Noodles', 5, 450.00,5,6,7,10,22),
(102, 1, 'Fresh Spinach', 1, 23.00,56,43,6,3,5),
(103, 4, 'Grilled Chicken', 2, 165.00,5,3,5,64,5),
(104, 3, 'Frozen Pizza', 5, 260.00,5,6,6,3,4);
-- This should FAIL now
-- INSERT INTO food_library (food_id, food_name, processing_score, calories_per_100g)
-- VALUES (105, ' ', 15, -50);

select*from food_library;

create table users (
user_id int primary key AUTO_INCREMENT,
username varchar(100) unique not null,
user_email varchar(100) unique not null,
password_hash VARCHAR(255) NOT NULL,
 daily_calorie_goal float check (daily_calorie_goal>0),
macro_ratio varchar(50),
variety_threshold int check (variety_threshold>0), 
created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
is_active BOOLEAN DEFAULT TRUE);

INSERT INTO users (username, user_email,password_hash, daily_calorie_goal, macro_ratio, variety_threshold) VALUES
('swayam', 'swayam@gmail.com','swa3001', 2200.0, '50:25:25', 5),
('fit_aarav', 'aarav_fitness@email.com','aa@2401' ,2800.0, '40:30:30', 4),
('priya_healthy', 'priya.s@provider.com','pri_1111' , 1600.0, '30:40:30', 6);

select*from users;

create table user_health_goal (
goal_id int primary key auto_increment,
user_id int,
foreign key(user_id) references users(user_id),
goal_type varchar(100),
target_value float,
is_Active boolean);


INSERT INTO user_health_goal ( user_id, goal_type, target_value, is_Active) VALUES
( 1, 'Maintenance', 2200.0, true),
( 2, 'Bulking', 3200.0, true),
( 3, 'Weight Loss', 1500.0, true),
( 3, 'Bulking', 1500.0, true);


select*from user_health_goal;

create table meal_logs
 (

Mlog_id int primary key AUTO_INCREMENT,
user_id int not null,
categ_id int not null,
food_id int not null,
logTimestamp datetime default current_timestamp,
quantity float CHECK (quantity > 0),
Meal_type varchar(50),
foreign key(user_id) references users(user_id),
foreign key(food_id) references food_library(food_id),
foreign key(categ_id) references food_categories(categ_id)
);


INSERT INTO meal_logs (user_id, categ_id,food_id, quantity, Meal_type) VALUES
(1, 3,102,1.0, 'Breakfast'), 
(1, 1,102,2.5, 'Lunch'),     
(2, 4, 103, 2.0, 'Lunch'),     
(1, 2, 101, 1.0, 'Snack'),     
(1, 4, 104, 1.5, 'Dinner');    
 INSERT INTO meal_logs (user_id, categ_id,food_id, quantity, Meal_type) 
VALUES (1, 3,101, 1.0, 'Late Night Snack');
INSERT INTO meal_logs (user_id, categ_id,food_id, quantity, Meal_type) 
VALUES (1, 3,104, 1.0, 'Late SNACK');


-- 1. Log Fresh Spinach (Category 1)
INSERT INTO meal_logs (user_id, categ_id,food_id, quantity, Meal_type) 
VALUES (1, 4,101, 2.0, 'Lunch');



select*from meal_logs;




CREATE TABLE Habit_alerts (
    alert_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT, 
    alert_type VARCHAR(50),
    severity VARCHAR(50),
    Detected_at DATETIME default current_timestamp,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);


INSERT INTO Habit_alerts (user_id, alert_type, severity) VALUES
( 1, 'Ultra-Processed Food', 'High'),
( 2, 'Calorie Goal Exceeded', 'Medium'),
( 1, 'Low Variety Warning', 'Low'),
( 3, 'High Sugar Intake', 'High');
 
select*from Habit_alerts;




CREATE TABLE weekly_summaries (
    Summary_id INT PRIMARY KEY auto_increment,
    user_id INT, 
    week_number INT, 
    Year_ INT,
    variety_score FLOAT,
    avg_processing_score FLOAT,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);

INSERT INTO weekly_summaries ( user_id, week_number, Year_, variety_score, avg_processing_score) VALUES
( 1, 10, 2026, 4.2, 3.1), -- User 'swayam' (Moderate variety, slightly high processing)
( 2, 10, 2026, 3.0, 1.8), -- User 'fit_aarav' (Low variety, but very healthy/low processing)
( 3, 10, 2026, 5.8, 1.2), -- User 'priya' (High variety, very fresh food)
( 1, 9, 2026, 3.5, 4.0);  -- User 'swayam' previous week data
 
select*from weekly_summaries;


DROP TRIGGER IF EXISTS after_meal_log_insert;
DELIMITER //

CREATE TRIGGER after_meal_log_insert

AFTER INSERT ON meal_logs
FOR EACH ROW
BEGIN
    DECLARE p_score INT;
    
    -- 1. Look up the score from the library based on the category just logged
    SELECT processing_score INTO p_score 
    FROM food_library 
    WHERE food_id = NEW.food_id ;

    -- 2. If it's junk food (4 or 5), auto-insert an alert
    IF p_score >= 4 THEN
        INSERT INTO Habit_alerts (user_id, alert_type, severity)
        VALUES (NEW.user_id, 'High Processing Alert', 'High');
    END IF;
END //

DELIMITER ;
-- 1. Check current alerts count
SELECT COUNT(*) AS total_alerts_before FROM Habit_alerts;

INSERT INTO meal_logs (user_id, categ_id,food_id, quantity, Meal_type) 
VALUES (2, 3,101, 1.0, 'Late Night Snack');

-- 3. Check if a new alert was created automatically
SELECT * FROM Habit_alerts ORDER BY Detected_at DESC LIMIT 1;



-- 2. Verify that NO new alert was added for this meal
SELECT * FROM Habit_alerts WHERE alert_type = 'High Processing Alert' 
ORDER BY Detected_at DESC;
ALTER TABLE Habit_alerts 
MODIFY COLUMN Detected_at DATETIME DEFAULT CURRENT_TIMESTAMP;


CREATE VIEW user_daily_stats AS 
SELECT 
    u.user_id,
    u.username,
    u.daily_calorie_goal,
    COALESCE(SUM(fl.calories_per_100g * ml.quantity), 0) AS calories_consumed,
    u.daily_calorie_goal - COALESCE(SUM(fl.calories_per_100g * ml.quantity), 0) AS calories_left,
    COUNT(DISTINCT ml.categ_id) AS categories_hit,
    u.variety_threshold
FROM users u
LEFT JOIN meal_logs ml ON u.user_id = ml.user_id AND DATE(ml.logTimestamp) = CURDATE()
LEFT JOIN food_library fl ON ml.categ_id = fl.categ_id
GROUP BY u.user_id;

-- To see the dashboard data:
SELECT * FROM user_daily_stats where user_id IN (1,2);



DELIMITER //
CREATE  PROCEDURE GenerateWeeklySummary(IN p_user_id INT, IN p_week INT, IN p_year INT)
BEGIN
    INSERT INTO weekly_summaries (Summary_id, user_id, week_number, Year_, variety_score, avg_processing_score)
    SELECT 
        (SELECT COALESCE(MAX(Summary_id), 0) + 1 FROM weekly_summaries alias),
        p_user_id,
        p_week,
        p_year,
        COUNT(DISTINCT ml.categ_id) * 1.5, -- Simple variety score calculation
        AVG(fl.processing_score)
    FROM meal_logs ml
    JOIN food_library fl ON ml.food_id = fl.food_id
    WHERE ml.user_id = p_user_id 
    AND WEEK(ml.logTimestamp) = p_week
    AND YEAR(ml.logTimestamp) = p_year
    GROUP BY ml.user_id;
END //
DELIMITER ;
-- To run this:
-- This "runs" the math and saves the results for Swayam (User 1) for Week 11 of 2026
CALL GenerateWeeklySummary(1, 9, 2026);

-- Run it for Aarav (User 2) as well
CALL GenerateWeeklySummary(2, 1, 2026);

SELECT * FROM meal_logs 
WHERE user_id = 1 AND WEEK(logTimestamp) = 11;

UPDATE meal_logs 
SET food_id = 101 -- Assigning it to 'Instant Noodles' for testing
WHERE user_id = 1 AND Mlog_id = 6;


SELECT 
    u.username AS 'User Name',
    ws.week_number AS 'Week',
    ws.Year_ AS 'Year',
    ws.variety_score AS 'Variety Score (Diversity)',
    ws.avg_processing_score AS 'Avg Food Processing Score',
    CASE 
        WHEN ws.avg_processing_score <= 2 THEN 'Excellent Habits'
        WHEN ws.avg_processing_score <= 3.5 THEN 'Good - Reduce Processed Food'
        ELSE 'Warning: High Ultra-Processed Intake'
    END AS 'Health Status'
FROM weekly_summaries ws
JOIN users u ON ws.user_id = u.user_id
ORDER BY ws.Year_ DESC, ws.week_number DESC;



CREATE INDEX idx_user_timestamp ON meal_logs(user_id, logTimestamp);
 



INSERT INTO meal_logs (user_id, categ_id, food_id, quantity, Meal_type) 
VALUES (2, 3, 101, 1.0, 'Late Night Snack');


 





 


