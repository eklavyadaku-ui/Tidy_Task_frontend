# backend/app.py

from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_bcrypt import Bcrypt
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

# --- MOCK IN-MEMORY DATABASE ---
# Mock data stores
mock_users = {}
mock_tasks = {}
mock_subtasks = {}

# Counters for IDs
next_user_id = 1
next_task_id = 1
next_subtask_id = 1

# Pre-populate with demo user
demo_password = bcrypt.generate_password_hash('demo123').decode('utf-8')
mock_users[1] = {
    'id': 1,
    'name': 'Demo User',
    'email': 'demo@tidytask.com',
    'password_hash': demo_password
}
next_user_id = 2

# Pre-populate with demo tasks for demo user
mock_tasks[1] = {
    'id': 1,
    'user_id': 1,
    'title': 'Complete project documentation',
    'description': 'Write comprehensive documentation for the TidyTask project',
    'priority': 'high',
    'due_date': '2025-12-15',
    'completed': False,
    'progress': 30,
    'created_at': datetime.now()
}
mock_tasks[2] = {
    'id': 2,
    'user_id': 1,
    'title': 'Review pull requests',
    'description': 'Review and merge pending PRs from the team',
    'priority': 'medium',
    'due_date': '2025-12-10',
    'completed': False,
    'progress': 50,
    'created_at': datetime.now()
}
mock_tasks[3] = {
    'id': 3,
    'user_id': 1,
    'title': 'Team meeting preparation',
    'description': 'Prepare agenda and materials for weekly sync',
    'priority': 'low',
    'due_date': '2025-12-05',
    'completed': True,
    'progress': 100,
    'created_at': datetime.now()
}
next_task_id = 4

print("\n" + "="*70)
print("🚀 MOCK BACKEND - NO DATABASE REQUIRED")
print("="*70)
print("\n📝 Demo Login Credentials:")
print("   📧 Email: demo@tidytask.com")
print("   🔑 Password: demo123")
print("\n✅ Pre-loaded Demo Data:")
print("   • 1 Demo User")
print("   • 3 Sample Tasks")
print("="*70 + "\n")

# User Registration 
@app.route('/api/register', methods=['POST'])
def register_user():
    global next_user_id
    data = request.get_json()
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')

    if not name or not email or not password:
        return jsonify({'message': 'Please provide all required fields.'}), 400

    # Check if email already exists
    for user in mock_users.values():
        if user['email'] == email:
            return jsonify({'message': 'Email already exists.'}), 409

    hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
    
    try:
        new_user_id = next_user_id
        next_user_id += 1
        
        mock_users[new_user_id] = {
            'id': new_user_id,
            'name': name,
            'email': email,
            'password_hash': hashed_password
        }
        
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
    except Exception as e:
        print(f"Registration error: {e}")
        return jsonify({'message': 'Server error during registration.'}), 500

# User Login Route
@app.route('/api/login', methods=['POST'])
def login_user():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    
    print(f"[LOGIN] Attempt for email: {email}")
    print(f"[LOGIN] Available users: {list(mock_users.keys())}")
    print(f"[LOGIN] User emails: {[u['email'] for u in mock_users.values()]}")

    if not email or not password:
        return jsonify({'message': 'Please provide email and password.'}), 400

    try:
        # Find user by email
        user = None
        for u in mock_users.values():
            if u['email'] == email:
                user = u
                break

        if user is None:
            print(f"[LOGIN] User not found for email: {email}")
            return jsonify({'message': 'Invalid credentials.'}), 401

        print(f"[LOGIN] User found: {user['email']}")
        stored_password_hash = user['password_hash']
        if bcrypt.check_password_hash(stored_password_hash, password):
            # Generate JWT token
            token = jwt.encode({
                'user_id': user['id'],
                'email': user['email'],
                'exp': datetime.utcnow() + timedelta(days=30)
            }, app.config['SECRET_KEY'], algorithm='HS256')
            
            print(f"✅ Login successful: {email}")
            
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
    try:
        user_tasks = [
            {
                **task,
                'created_at': task['created_at'].isoformat() if isinstance(task['created_at'], datetime) else task['created_at']
            }
            for task in mock_tasks.values() 
            if task['user_id'] == request.user_id
        ]
        return jsonify(user_tasks), 200
    except Exception as e:
        print(f"Error fetching tasks: {e}")
        return jsonify({'message': 'Server error'}), 500

# Get single task
@app.route('/api/tasks/<int:task_id>', methods=['GET'])
@verify_token
def get_task(task_id):
    try:
        task = mock_tasks.get(task_id)
        
        if not task or task['user_id'] != request.user_id:
            return jsonify({'message': 'Task not found'}), 404
        
        task_copy = {
            **task,
            'created_at': task['created_at'].isoformat() if isinstance(task['created_at'], datetime) else task['created_at']
        }
        return jsonify(task_copy), 200
    except Exception as e:
        print(f"Error fetching task: {e}")
        return jsonify({'message': 'Server error'}), 500

# Create task
@app.route('/api/tasks', methods=['POST'])
@verify_token
def create_task():
    global next_task_id
    data = request.get_json()
    title = data.get('title')
    description = data.get('description', '')
    priority = data.get('priority', 'medium')
    due_date = data.get('due_date')
    
    if not title:
        return jsonify({'message': 'Title is required'}), 400
    
    try:
        new_task_id = next_task_id
        next_task_id += 1
        
        new_task = {
            'id': new_task_id,
            'user_id': request.user_id,
            'title': title,
            'description': description,
            'priority': priority,
            'due_date': due_date,
            'completed': False,
            'progress': 0,
            'created_at': datetime.now()
        }
        
        mock_tasks[new_task_id] = new_task
        
        return jsonify({
            'message': 'Task created successfully',
            'task': {
                'id': new_task['id'],
                'title': new_task['title'],
                'description': new_task['description'],
                'priority': new_task['priority'],
                'due_date': new_task['due_date'],
                'completed': new_task['completed'],
                'progress': new_task['progress'],
                'created_at': new_task['created_at'].isoformat()
            }
        }), 201
    except Exception as e:
        print(f"Error creating task: {e}")
        return jsonify({'message': 'Server error'}), 500

# Update task
@app.route('/api/tasks/<int:task_id>', methods=['PUT'])
@verify_token
def update_task(task_id):
    data = request.get_json()
    try:
        task = mock_tasks.get(task_id)
        
        if not task or task['user_id'] != request.user_id:
            return jsonify({'message': 'Task not found or unauthorized'}), 404
        
        # Update fields
        for field in ['title', 'description', 'priority', 'due_date', 'completed', 'progress']:
            if field in data:
                task[field] = data[field]
        
        return jsonify({'message': 'Task updated successfully'}), 200
    except Exception as e:
        print(f"Error updating task: {e}")
        return jsonify({'message': 'Server error'}), 500

# Delete task
@app.route('/api/tasks/<int:task_id>', methods=['DELETE'])
@verify_token
def delete_task(task_id):
    try:
        task = mock_tasks.get(task_id)
        
        if not task or task['user_id'] != request.user_id:
            return jsonify({'message': 'Task not found or unauthorized'}), 404
        
        del mock_tasks[task_id]
        return jsonify({'message': 'Task deleted successfully'}), 200
    except Exception as e:
        print(f"Error deleting task: {e}")
        return jsonify({'message': 'Server error'}), 500

# Get user stats for dashboard
@app.route('/api/user/stats', methods=['GET'])
@verify_token
def get_user_stats():
    try:
        user = mock_users.get(request.user_id)
        if not user:
            return jsonify({'message': 'User not found'}), 404
        
        # Calculate task stats
        user_tasks = [t for t in mock_tasks.values() if t['user_id'] == request.user_id]
        total_tasks = len(user_tasks)
        completed_tasks = sum(1 for t in user_tasks if t['completed'])
        completion_rate = round((completed_tasks / total_tasks * 100) if total_tasks > 0 else 0, 2)
        
        return jsonify({
            'user': {
                'id': user['id'],
                'name': user['name'],
                'email': user['email']
            },
            'stats': {
                'total_tasks': total_tasks,
                'completed_tasks': completed_tasks,
                'completion_rate': completion_rate
            }
        }), 200
    except Exception as e:
        print(f"Error fetching stats: {e}")
        return jsonify({'message': 'Server error'}), 500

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
