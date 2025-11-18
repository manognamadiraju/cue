from flask import Flask, render_template, request, jsonify, session
from flask_cors import CORS
# from flask_mail import Mail, Message
import json
import os
from datetime import datetime
import secrets

app = Flask(__name__)
app.secret_key = secrets.token_hex(16)
CORS(app)

# Email Configuration
app.config['MAIL_SERVER'] = 'smtp.gmail.com'
app.config['MAIL_PORT'] = 587
app.config['MAIL_USE_TLS'] = True
app.config['MAIL_USERNAME'] = 'your-email@gmail.com'  # Change this
app.config['MAIL_PASSWORD'] = 'your-app-password'      # Change this
app.config['MAIL_DEFAULT_SENDER'] = 'your-email@gmail.com'  # Change this
app.config['ADMIN_EMAIL'] = 'admin@example.com'  # Admin email to receive notifications


# File paths for data storage
QUESTIONS_FILE = 'data/questions.json'
RESULTS_FILE = 'data/results.json'
USERS_FILE = 'data/users.json'

# Admin credentials
ADMIN_PASSWORD = 'admin123'

# Ensure data directory exists
os.makedirs('data', exist_ok=True)

# Initialize data files
def init_data_files():
    if not os.path.exists(QUESTIONS_FILE):
        default_questions = [
            {
                "question": "What's your current monthly marketing budget?",
                "options": [
                    {"text": "Below ₹25,000", "points": 1},
                    {"text": "₹25,000–₹75,000", "points": 2},
                    {"text": "₹75,000–₹2,00,000", "points": 3},
                    {"text": "Above ₹2,00,000", "points": 4}
                ]
            },
            {
                "question": "What do you want to achieve in the next 60 days?",
                "options": [
                    {"text": "Basic online presence", "points": 1},
                    {"text": "Quality leads", "points": 2},
                    {"text": "Predictable conversions", "points": 3},
                    {"text": "Scale aggressively", "points": 4}
                ]
            }
        ]
        save_json(QUESTIONS_FILE, default_questions)
    
    if not os.path.exists(RESULTS_FILE):
        save_json(RESULTS_FILE, [])
    
    if not os.path.exists(USERS_FILE):
        save_json(USERS_FILE, [])

def load_json(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            return json.load(f)
    except:
        return []

def save_json(filepath, data):
    with open(filepath, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

# Routes
@app.route('/')
def index():
    return render_template('index.html')

# Admin Authentication
@app.route('/api/admin/login', methods=['POST'])
def admin_login():
    data = request.json
    password = data.get('password')
    
    if password == ADMIN_PASSWORD:
        session['is_admin'] = True
        return jsonify({'success': True, 'message': 'Admin logged in'})
    
    return jsonify({'success': False, 'message': 'Invalid password'}), 401

@app.route('/api/admin/logout', methods=['POST'])
def admin_logout():
    session.pop('is_admin', None)
    return jsonify({'success': True})

# User Management
@app.route('/api/user/register', methods=['POST'])
def register_user():
    data = request.json
    
    # Validate required fields
    if not all(key in data for key in ['name', 'email', 'phone']):
        return jsonify({'success': False, 'message': 'Missing required fields'}), 400
    
    user = {
        'id': str(datetime.now().timestamp()),
        'name': data['name'],
        'email': data['email'],
        'phone': data['phone'],
        'linkedin': data.get('linkedin', ''),
        'registered_at': datetime.now().isoformat()
    }
    
    users = load_json(USERS_FILE)
    users.append(user)
    save_json(USERS_FILE, users)
    
    session['user_id'] = user['id']
    session['user_name'] = user['name']
    
    return jsonify({'success': True, 'user': user})

@app.route('/api/user/current', methods=['GET'])
def get_current_user():
    if 'user_id' in session:
        users = load_json(USERS_FILE)
        user = next((u for u in users if u['id'] == session['user_id']), None)
        if user:
            return jsonify({'success': True, 'user': user})
    
    if session.get('is_admin'):
        return jsonify({'success': True, 'user': {'name': 'Admin', 'is_admin': True}})
    
    return jsonify({'success': False, 'message': 'No user logged in'}), 401

# Questions Management
@app.route('/api/questions', methods=['GET'])
def get_questions():
    questions = load_json(QUESTIONS_FILE)
    return jsonify({'success': True, 'questions': questions})

@app.route('/api/questions', methods=['POST'])
def add_question():
    if not session.get('is_admin'):
        return jsonify({'success': False, 'message': 'Admin access required'}), 403
    
    data = request.json
    questions = load_json(QUESTIONS_FILE)
    questions.append(data)
    save_json(QUESTIONS_FILE, questions)
    
    return jsonify({'success': True, 'questions': questions})

@app.route('/api/questions/<int:index>', methods=['PUT'])
def update_question(index):
    if not session.get('is_admin'):
        return jsonify({'success': False, 'message': 'Admin access required'}), 403
    
    data = request.json
    questions = load_json(QUESTIONS_FILE)
    
    if 0 <= index < len(questions):
        questions[index] = data
        save_json(QUESTIONS_FILE, questions)
        return jsonify({'success': True, 'questions': questions})
    
    return jsonify({'success': False, 'message': 'Invalid question index'}), 400

@app.route('/api/questions/<int:index>', methods=['DELETE'])
def delete_question(index):
    if not session.get('is_admin'):
        return jsonify({'success': False, 'message': 'Admin access required'}), 403
    
    questions = load_json(QUESTIONS_FILE)
    
    if 0 <= index < len(questions):
        questions.pop(index)
        save_json(QUESTIONS_FILE, questions)
        return jsonify({'success': True, 'questions': questions})
    
    return jsonify({'success': False, 'message': 'Invalid question index'}), 400

# Quiz Results
@app.route('/api/results', methods=['POST'])
def submit_result():
    if not session.get('user_id') and not session.get('is_admin'):
        return jsonify({'success': False, 'message': 'User not logged in'}), 401
    
    data = request.json
    
    # Get user info
    users = load_json(USERS_FILE)
    user = next((u for u in users if u['id'] == session.get('user_id')), None)
    
    if not user and not session.get('is_admin'):
        return jsonify({'success': False, 'message': 'User not found'}), 404
    
    result = {
        'id': str(datetime.now().timestamp()),
        'user_id': session.get('user_id'),
        'name': user['name'] if user else 'Admin',
        'email': user.get('email', 'N/A') if user else 'N/A',
        'phone': user.get('phone', 'N/A') if user else 'N/A',
        'linkedin': user.get('linkedin', '') if user else '',
        'score': data['score'],
        'maxScore': data['maxScore'],
        'totalQuestions': data['totalQuestions'],
        'percentage': data['percentage'],
        'completedAt': datetime.now().isoformat()
    }
    
    results = load_json(RESULTS_FILE)
    results.append(result)
    save_json(RESULTS_FILE, results)
    
    return jsonify({'success': True, 'result': result})

@app.route('/api/results', methods=['GET'])
def get_results():
    if not session.get('is_admin'):
        return jsonify({'success': False, 'message': 'Admin access required'}), 403
    
    results = load_json(RESULTS_FILE)
    return jsonify({'success': True, 'results': results})

@app.route('/api/results/export', methods=['GET'])
def export_results():
    if not session.get('is_admin'):
        return jsonify({'success': False, 'message': 'Admin access required'}), 403
    
    results = load_json(RESULTS_FILE)
    
    # Convert to CSV format
    import io
    import csv
    
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Header
    writer.writerow(['Name', 'Email', 'Phone', 'LinkedIn', 'Score', 'Max Score', 'Percentage', 'Date'])
    
    # Data
    for result in results:
        writer.writerow([
            result.get('name', ''),
            result.get('email', ''),
            result.get('phone', ''),
            result.get('linkedin', ''),
            result.get('score', 0),
            result.get('maxScore', 0),
            result.get('percentage', 0),
            result.get('completedAt', '')
        ])
    
    output.seek(0)
    return output.getvalue(), 200, {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename=quiz_results.csv'
    }

# Statistics
@app.route('/api/stats', methods=['GET'])
def get_stats():
    questions = load_json(QUESTIONS_FILE)
    results = load_json(RESULTS_FILE)
    users = load_json(USERS_FILE)
    
    return jsonify({
        'success': True,
        'stats': {
            'total_questions': len(questions),
            'total_results': len(results),
            'total_users': len(users),
            'average_score': sum(r.get('percentage', 0) for r in results) / len(results) if results else 0
        }
    })

if __name__ == '__main__':
    init_data_files()
    app.run(debug=True, host='localhost', port=5000)