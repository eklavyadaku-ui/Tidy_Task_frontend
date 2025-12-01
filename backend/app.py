# backend/app.py

from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_bcrypt import Bcrypt
import psycopg2
import psycopg2.extras
import jwt
from datetime import datetime, timedelta
from functools import wraps
import os
from dotenv import load_dotenv
import google.generativeai as genai
import json

# Load environment variables from .env file
load_dotenv()

# --- INITIALIZATION ---
app = Flask(__name__)
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'your-secret-key-change-in-production')
bcrypt = Bcrypt(app)
CORS(app)

# --- GEMINI AI SETUP ---
GEMINI_API_KEY = os.environ.get('GEMINI_API_KEY', '')
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY) 

# --- DATABASE CONNECTION ---
DB_HOST = os.environ.get('DB_HOST', 'localhost')
DB_NAME = os.environ.get('DB_NAME', 'Userdatabase')
DB_USER = os.environ.get('DB_USER', 'postgres')
DB_PASS = os.environ.get('DB_PASSWORD', 'root')

# Function to connect to the database
def get_db_connection():
    conn = psycopg2.connect(host=DB_HOST, database=DB_NAME, user=DB_USER, password=DB_PASS)
    return conn

# User Registration 
@app.route('/api/register', methods=['POST'])
def register_user():
    data = request.get_json()
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')

    if not name or not email or not password:
        return jsonify({'message': 'Please provide all required fields.'}), 400

    hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
    conn = None
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        sql = "INSERT INTO users (name, email, password_hash) VALUES (%s, %s, %s) RETURNING id"
        cur.execute(sql, (name, email, hashed_password))
        new_user_id = cur.fetchone()[0]
        conn.commit()
        
        # Generate JWT token
        token = jwt.encode({
            'user_id': new_user_id,
            'email': email,
            'exp': datetime.utcnow() + timedelta(days=30)
        }, app.config['SECRET_KEY'], algorithm='HS256')
        
        return jsonify({
            'message': 'User created successfully!',
            'token': token,
            'user': {
                'id': new_user_id,
                'name': name,
                'email': email
            }
        }), 201
    except psycopg2.errors.UniqueViolation:
        return jsonify({'message': 'Email already exists.'}), 409
    except Exception as e:
        print(f"Database error: {e}")
        return jsonify({'message': 'Server error during registration.'}), 500
    finally:
        if conn:
            cur.close()
            conn.close()

# User Login Route
@app.route('/api/login', methods=['POST'])
def login_user():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return jsonify({'message': 'Please provide email and password.'}), 400

    conn = None
    try:
        conn = get_db_connection()
        cur = conn.cursor(cursor_factory=psycopg2.extras.DictCursor)
        sql = "SELECT id, name, email, password_hash FROM users WHERE email = %s"
        cur.execute(sql, (email,))
        user = cur.fetchone()

        if user is None:
            return jsonify({'message': 'Invalid credentials.'}), 401

        stored_password_hash = user['password_hash']
        if bcrypt.check_password_hash(stored_password_hash, password):
            # Generate JWT token
            token = jwt.encode({
                'user_id': user['id'],
                'email': user['email'],
                'exp': datetime.utcnow() + timedelta(days=30)
            }, app.config['SECRET_KEY'], algorithm='HS256')
            
            return jsonify({
                'message': 'Login successful!',
                'token': token,
                'user': {
                    'id': user['id'],
                    'name': user['name'],
                    'email': user['email']
                }
            }), 200
        else:
            return jsonify({'message': 'Invalid credentials.'}), 401
    except Exception as e:
        print(f"Login error: {e}")
        return jsonify({'message': 'Server error during login.'}), 500
    finally:
        if conn:
            cur.close()
            conn.close()

# --- JWT TOKEN VERIFICATION ---
def verify_token(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'message': 'Missing token'}), 401
        
        try:
            # Remove 'Bearer ' prefix if present
            token = token.split(' ')[1] if ' ' in token else token
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
            request.user_id = data['user_id']
            return f(*args, **kwargs)
        except jwt.ExpiredSignatureError:
            return jsonify({'message': 'Token expired'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'message': 'Invalid token'}), 401
    return decorated

# --- TASK CRUD ENDPOINTS ---

# Get all tasks for user
@app.route('/api/tasks', methods=['GET'])
@verify_token
def get_tasks():
    conn = None
    try:
        conn = get_db_connection()
        cur = conn.cursor(cursor_factory=psycopg2.extras.DictCursor)
        sql = """
            SELECT id, title, description, priority, due_date, completed, progress, created_at 
            FROM tasks 
            WHERE user_id = %s 
            ORDER BY created_at DESC
        """
        cur.execute(sql, (request.user_id,))
        tasks = cur.fetchall()
        return jsonify([dict(task) for task in tasks]), 200
    except Exception as e:
        print(f"Error fetching tasks: {e}")
        return jsonify({'message': 'Server error'}), 500
    finally:
        if conn:
            cur.close()
            conn.close()

# Get single task
@app.route('/api/tasks/<int:task_id>', methods=['GET'])
@verify_token
def get_task(task_id):
    conn = None
    try:
        conn = get_db_connection()
        cur = conn.cursor(cursor_factory=psycopg2.extras.DictCursor)
        sql = "SELECT * FROM tasks WHERE id = %s AND user_id = %s"
        cur.execute(sql, (task_id, request.user_id))
        task = cur.fetchone()
        
        if not task:
            return jsonify({'message': 'Task not found'}), 404
        
        return jsonify(dict(task)), 200
    except Exception as e:
        print(f"Error fetching task: {e}")
        return jsonify({'message': 'Server error'}), 500
    finally:
        if conn:
            cur.close()
            conn.close()

# Create task
@app.route('/api/tasks', methods=['POST'])
@verify_token
def create_task():
    data = request.get_json()
    title = data.get('title')
    description = data.get('description', '')
    priority = data.get('priority', 'medium')
    due_date = data.get('due_date')
    
    if not title:
        return jsonify({'message': 'Title is required'}), 400
    
    conn = None
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        sql = """
            INSERT INTO tasks (user_id, title, description, priority, due_date, completed, progress)
            VALUES (%s, %s, %s, %s, %s, FALSE, 0)
            RETURNING id, title, description, priority, due_date, completed, progress, created_at
        """
        cur.execute(sql, (request.user_id, title, description, priority, due_date))
        new_task = cur.fetchone()
        conn.commit()
        
        return jsonify({
            'message': 'Task created successfully',
            'task': {
                'id': new_task[0],
                'title': new_task[1],
                'description': new_task[2],
                'priority': new_task[3],
                'due_date': str(new_task[4]) if new_task[4] else None,
                'completed': new_task[5],
                'progress': new_task[6],
                'created_at': str(new_task[7])
            }
        }), 201
    except Exception as e:
        print(f"Error creating task: {e}")
        return jsonify({'message': 'Server error'}), 500
    finally:
        if conn:
            cur.close()
            conn.close()

# Update task
@app.route('/api/tasks/<int:task_id>', methods=['PUT'])
@verify_token
def update_task(task_id):
    data = request.get_json()
    conn = None
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        
        # Check ownership
        check_sql = "SELECT id FROM tasks WHERE id = %s AND user_id = %s"
        cur.execute(check_sql, (task_id, request.user_id))
        if not cur.fetchone():
            return jsonify({'message': 'Task not found or unauthorized'}), 404
        
        # Update fields
        updates = []
        params = []
        for field in ['title', 'description', 'priority', 'due_date', 'completed', 'progress']:
            if field in data:
                updates.append(f"{field} = %s")
                params.append(data[field])
        
        if not updates:
            return jsonify({'message': 'No fields to update'}), 400
        
        params.append(task_id)
        params.append(request.user_id)
        
        update_sql = f"UPDATE tasks SET {', '.join(updates)} WHERE id = %s AND user_id = %s"
        cur.execute(update_sql, params)
        conn.commit()
        
        return jsonify({'message': 'Task updated successfully'}), 200
    except Exception as e:
        print(f"Error updating task: {e}")
        return jsonify({'message': 'Server error'}), 500
    finally:
        if conn:
            cur.close()
            conn.close()

# Delete task
@app.route('/api/tasks/<int:task_id>', methods=['DELETE'])
@verify_token
def delete_task(task_id):
    conn = None
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        
        sql = "DELETE FROM tasks WHERE id = %s AND user_id = %s"
        cur.execute(sql, (task_id, request.user_id))
        
        if cur.rowcount == 0:
            return jsonify({'message': 'Task not found or unauthorized'}), 404
        
        conn.commit()
        return jsonify({'message': 'Task deleted successfully'}), 200
    except Exception as e:
        print(f"Error deleting task: {e}")
        return jsonify({'message': 'Server error'}), 500
    finally:
        if conn:
            cur.close()
            conn.close()

# Get user stats for dashboard
@app.route('/api/user/stats', methods=['GET'])
@verify_token
def get_user_stats():
    conn = None
    try:
        conn = get_db_connection()
        cur = conn.cursor(cursor_factory=psycopg2.extras.DictCursor)
        
        # Get user info
        cur.execute("SELECT id, name, email FROM users WHERE id = %s", (request.user_id,))
        user = cur.fetchone()
        
        # Get task stats
        cur.execute("""
            SELECT 
                COUNT(*) as total_tasks,
                SUM(CASE WHEN completed THEN 1 ELSE 0 END) as completed_tasks,
                ROUND(100.0 * SUM(CASE WHEN completed THEN 1 ELSE 0 END) / NULLIF(COUNT(*), 0)) as completion_rate
            FROM tasks 
            WHERE user_id = %s
        """, (request.user_id,))
        stats = cur.fetchone()
        
        return jsonify({
            'user': dict(user),
            'stats': {
                'total_tasks': stats['total_tasks'] or 0,
                'completed_tasks': stats['completed_tasks'] or 0,
                'completion_rate': stats['completion_rate'] or 0
            }
        }), 200
    except Exception as e:
        print(f"Error fetching stats: {e}")
        return jsonify({'message': 'Server error'}), 500
    finally:
        if conn:
            cur.close()
            conn.close()

# --- AI TASK BREAKDOWN ENDPOINT ---
@app.route('/api/tasks/breakdown', methods=['POST'])
@verify_token
def generate_task_breakdown():
    """Generate subtasks using Gemini AI based on task description"""
    data = request.get_json()
    task_title = data.get('title', '')
    task_description = data.get('description', '')
    
    if not task_title:
        return jsonify({'message': 'Task title is required'}), 400
    
    if not GEMINI_API_KEY:
        return jsonify({'message': 'AI service not configured'}), 500
    
    try:
        # Create the prompt for Gemini
        prompt = f"""You are a task management assistant. Break down the following task into 3-5 concrete, actionable subtasks.

Task Title: {task_title}
Task Description: {task_description or 'No additional description'}

For each subtask, provide:
1. A clear, specific title
2. An estimated duration in hours (as a number, e.g., 2 for 2 hours)

Return the response as a JSON array with objects containing 'title' and 'estimated_duration' fields.
Example format:
[
  {{"title": "Research sources", "estimated_duration": 2}},
  {{"title": "Create outline", "estimated_duration": 1}}
]

Only return the JSON array, no other text."""

        # Call Gemini API
        model = genai.GenerativeModel('gemini-1.5-flash')
        response = model.generate_content(prompt)
        
        # Parse the response
        response_text = response.text.strip()
        
        # Try to extract JSON from the response
        try:
            # Remove markdown code blocks if present
            if response_text.startswith('```'):
                response_text = response_text.split('```')[1]
                if response_text.startswith('json'):
                    response_text = response_text[4:]
            
            subtasks = json.loads(response_text)
            
            # Validate the subtasks format
            if not isinstance(subtasks, list):
                subtasks = [subtasks]
            
            # Ensure each subtask has required fields
            validated_subtasks = []
            for subtask in subtasks:
                if isinstance(subtask, dict) and 'title' in subtask:
                    validated_subtasks.append({
                        'title': subtask.get('title', ''),
                        'estimated_duration': float(subtask.get('estimated_duration', 1))
                    })
            
            return jsonify({
                'message': 'Subtasks generated successfully',
                'subtasks': validated_subtasks
            }), 200
            
        except json.JSONDecodeError as e:
            print(f"JSON parsing error: {e}")
            return jsonify({'message': 'Failed to parse AI response', 'error': str(e)}), 500
        
    except Exception as e:
        print(f"Error generating task breakdown: {e}")
        return jsonify({'message': 'Error generating subtasks', 'error': str(e)}), 500

# --- Forgot Password Route ---
if __name__ == '__main__':
    # For PostgreSQL, we don't need to initialize the DB from the app.
    # You should create the table directly in your database.
    app.run(debug=True, port=5000)

# --- Add this to app.py ---

# Forgot Password Route (placeholder)
@app.route('/api/forgot-password', methods=['POST'])
def forgot_password():
    data = request.get_json()
    email = data.get('email')

    if not email:
        return jsonify({'message': 'Email is required.'}), 400

    # In a real application, you would:
    # 1. Check if the user exists in the database.
    # 2. Generate a unique, expiring password reset token.
    # 3. Save the token and its expiry date to the user's record in the DB.
    # 4. Email the user a link containing the token.
    
    print(f"Password reset requested for: {email}") # For now, just print to the console.

    return jsonify({'message': 'If an account with that email exists, a reset link has been sent.'}), 200    
