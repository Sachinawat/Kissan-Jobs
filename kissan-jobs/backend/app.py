from flask import Flask, request, jsonify, session, send_from_directory
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename
import pymongo
from bson import ObjectId
import os
from datetime import datetime, timedelta
import random
import string
import math
import requests
import json
import logging
from logging.handlers import RotatingFileHandler

app = Flask(__name__)
app.secret_key = 'kissan_jobs_secret_key_2024'
CORS(app, supports_credentials=True)

# Configure logging
if not os.path.exists('logs'):
    os.makedirs('logs')

file_handler = RotatingFileHandler('logs/kissan_jobs.log', maxBytes=10240000, backupCount=10)
file_handler.setFormatter(logging.Formatter(
    '%(asctime)s %(levelname)s: %(message)s [in %(pathname)s:%(lineno)d]'
))
file_handler.setLevel(logging.INFO)
app.logger.addHandler(file_handler)
app.logger.setLevel(logging.INFO)
app.logger.info('Kissan Jobs startup')

# MongoDB connection
client = pymongo.MongoClient("mongodb://localhost:27017/")
db = client["kissan_jobs"]

# Collections
users_collection = db["users"]  # legacy/general
owners_collection = db["owners"]
workers_collection = db["workers"]
jobs_collection = db["jobs"]
applications_collection = db["applications"]
otps_collection = db["otps"]
logs_collection = db["logs"]

# File upload configuration
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}

if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def log_activity(action, user_id=None, details=None):
    """Log activity to database"""
    log_entry = {
        'action': action,
        'user_id': user_id,
        'details': details,
        'timestamp': datetime.now(),
        'ip_address': request.remote_addr,
        'user_agent': request.headers.get('User-Agent', '')
    }
    logs_collection.insert_one(log_entry)
    app.logger.info(f'Activity: {action} by user {user_id}')

def calculate_distance(lat1, lon1, lat2, lon2):
    """Calculate distance between two points using Haversine formula"""
    R = 6371  # Radius of the Earth in kilometers
    
    lat1, lon1, lat2, lon2 = map(math.radians, [lat1, lon1, lat2, lon2])
    
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    
    a = math.sin(dlat/2)**2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon/2)**2
    c = 2 * math.asin(math.sqrt(a))
    
    return R * c

def get_coordinates_from_address(address):
    """Get coordinates from address using Google Maps Geocoding API"""
    # For demo purposes, return mock coordinates
    # In production, use Google Maps API
    return {
        'lat': 18.5204 + random.uniform(-0.1, 0.1),  # Pune coordinates with some variation
        'lng': 73.8567 + random.uniform(-0.1, 0.1)
    }

def send_otp_sms(phone, otp):
    """Send OTP via SMS using Textbelt (open-source)"""
    try:
        # Ensure phone has country code; default to +91 if 10-digit
        normalized_phone = phone
        if phone.isdigit() and len(phone) == 10:
            normalized_phone = f'+91{phone}'

        api_key = os.environ.get('TEXTBELT_KEY', 'textbelt')  # 'textbelt' is a limited free key
        message = f'Your Kissan Jobs OTP is {otp}. It expires in 5 minutes.'
        resp = requests.post(
            'https://textbelt.com/text',
            data={
                'phone': normalized_phone,
                'message': message,
                'key': api_key,
            },
            timeout=10,
        )
        data = resp.json()
        success = bool(data.get('success'))
        if not success:
            app.logger.warning(f'Textbelt send failed: {data}')
        return success
    except Exception as exc:
        app.logger.error(f'OTP SMS error: {exc}')
        return False

def generate_otp():
    return ''.join(random.choices(string.digits, k=6))

@app.route('/api/send-otp', methods=['POST'])
def send_otp_endpoint():
    try:
        data = request.get_json()
        phone = data.get('phone')
        
        if not phone:
            return jsonify({'error': 'Phone number required'}), 400
        
        # Validate phone number format
        if not phone.isdigit() or len(phone) != 10:
            return jsonify({'error': 'Invalid phone number format'}), 400
        
        otp = generate_otp()
        
        # Store OTP in database with expiry
        otps_collection.update_one(
            {'phone': phone},
            {
                '$set': {
                    'otp': otp,
                    'expires_at': datetime.now() + timedelta(minutes=5),
                    'verified': False,
                    'attempts': 0
                }
            },
            upsert=True
        )
        
        # Send OTP via SMS
        if send_otp_sms(phone, otp):
            log_activity('OTP_SENT', None, {'phone': phone})
            return jsonify({'message': 'OTP sent successfully'})
        else:
            return jsonify({'error': 'Failed to send OTP'}), 500
            
    except Exception as e:
        app.logger.error(f'Error sending OTP: {str(e)}')
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/verify-otp', methods=['POST'])
def verify_otp():
    try:
        data = request.get_json()
        phone = data.get('phone')
        otp = data.get('otp')
        
        if not phone or not otp:
            return jsonify({'error': 'Phone and OTP required'}), 400
        
        # Check OTP
        otp_record = otps_collection.find_one({'phone': phone})
        
        if not otp_record:
            return jsonify({'error': 'OTP not found'}), 400
        
        if datetime.now() > otp_record['expires_at']:
            return jsonify({'error': 'OTP expired'}), 400
        
        if otp_record['otp'] != otp:
            # Increment attempts
            otps_collection.update_one(
                {'phone': phone},
                {'$inc': {'attempts': 1}}
            )
            return jsonify({'error': 'Invalid OTP'}), 400
        
        # Mark as verified
        otps_collection.update_one(
            {'phone': phone},
            {'$set': {'verified': True}}
        )
        
        log_activity('OTP_VERIFIED', None, {'phone': phone})
        return jsonify({'message': 'OTP verified successfully'})
        
    except Exception as e:
        app.logger.error(f'Error verifying OTP: {str(e)}')
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/upload', methods=['POST'])
def upload_file():
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file part'}), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': 'No selected file'}), 400
        
        if file and allowed_file(file.filename):
            filename = secure_filename(file.filename)
            # Add timestamp to avoid conflicts
            timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
            filename = f"{timestamp}_{filename}"
            
            file_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            file.save(file_path)
            
            # Return the file URL
            file_url = f"/uploads/{filename}"
            
            log_activity('FILE_UPLOADED', None, {'filename': filename})
            return jsonify({'message': 'File uploaded successfully', 'file_url': file_url})
        
        return jsonify({'error': 'Invalid file type'}), 400
        
    except Exception as e:
        app.logger.error(f'Error uploading file: {str(e)}')
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/uploads/<filename>')
def uploaded_file(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

@app.route('/api/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        
        # Verify OTP first
        otp_record = otps_collection.find_one({
            'phone': data.get('phone'),
            'verified': True
        })
        
        if not otp_record:
            return jsonify({'error': 'Phone not verified'}), 400
        
        # Determine collection by user_type
        user_type = data.get('user_type')
        if user_type not in ['owner', 'worker']:
            return jsonify({'error': 'Invalid user type'}), 400

        target_collection = owners_collection if user_type == 'owner' else workers_collection

        # Check if user exists in either collection
        if owners_collection.find_one({'phone': data.get('phone')}) or workers_collection.find_one({'phone': data.get('phone')}):
            return jsonify({'error': 'User already exists'}), 400
        
        # Get coordinates from address
        coordinates = get_coordinates_from_address(data.get('location', ''))
        
        # Create user
        user_data = {
            'name': data.get('name'),
            'phone': data.get('phone'),
            'address': data.get('address'),
            'location': data.get('location'),
            'latitude': coordinates['lat'],
            'longitude': coordinates['lng'],
            'user_type': user_type,  # 'owner' or 'worker'
            'language': data.get('language', 'en'),
            'profile_picture': data.get('profile_picture', ''),
            'created_at': datetime.now(),
            'updated_at': datetime.now()
        }
        
        # Add specific fields based on user type
        if user_type == 'owner':
            user_data['land_location_link'] = data.get('land_location_link', '')
        
        result = target_collection.insert_one(user_data)
        
        # Create session
        session['user_id'] = str(result.inserted_id)
        session['user_type'] = user_type
        
        log_activity('USER_REGISTERED', str(result.inserted_id), {'user_type': user_type})
        
        return jsonify({
            'message': 'Registration successful',
            'user_id': str(result.inserted_id),
            'user_type': data.get('user_type')
        })
        
    except Exception as e:
        app.logger.error(f'Error registering user: {str(e)}')
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        phone = data.get('phone')
        
        # Verify OTP first
        otp_record = otps_collection.find_one({
            'phone': phone,
            'verified': True
        })
        
        if not otp_record:
            return jsonify({'error': 'Phone not verified'}), 400
        
        # Find user in owners or workers
        user = owners_collection.find_one({'phone': phone})
        user_type = 'owner' if user else None
        if not user:
            user = workers_collection.find_one({'phone': phone})
            if user:
                user_type = 'worker'

        if not user:
            return jsonify({'error': 'User not found'}), 404

        # Create session
        session['user_id'] = str(user['_id'])
        session['user_type'] = user_type
        
        log_activity('USER_LOGIN', str(user['_id']))
        
        return jsonify({
            'message': 'Login successful',
            'user_id': str(user['_id']),
            'user_type': user_type
        })
        
    except Exception as e:
        app.logger.error(f'Error logging in: {str(e)}')
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/profile', methods=['GET'])
def get_profile():
    try:
        if 'user_id' not in session:
            return jsonify({'error': 'Not authenticated'}), 401
        
        coll = owners_collection if session.get('user_type') == 'owner' else workers_collection
        user = coll.find_one({'_id': ObjectId(session['user_id'])})
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        user['_id'] = str(user['_id'])
        # Convert datetime fields to isoformat for JSON
        for key in ['created_at', 'updated_at']:
            if key in user and isinstance(user[key], datetime):
                user[key] = user[key].isoformat()
        return jsonify(user)
        
    except Exception as e:
        app.logger.error(f'Error getting profile: {str(e)}')
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/profile', methods=['PUT'])
def update_profile():
    try:
        if 'user_id' not in session:
            return jsonify({'error': 'Not authenticated'}), 401
        
        data = request.get_json()
        
        update_data = {}
        allowed_fields = ['name', 'address', 'location', 'language', 'profile_picture', 'land_location_link']
        
        for field in allowed_fields:
            if field in data:
                update_data[field] = data[field]
        
        # Update coordinates if location changed
        if 'location' in update_data:
            coordinates = get_coordinates_from_address(update_data['location'])
            update_data['latitude'] = coordinates['lat']
            update_data['longitude'] = coordinates['lng']
        
        if update_data:
            update_data['updated_at'] = datetime.now()
            coll = owners_collection if session.get('user_type') == 'owner' else workers_collection
            coll.update_one(
                {'_id': ObjectId(session['user_id'])},
                {'$set': update_data}
            )
        
        log_activity('PROFILE_UPDATED', session['user_id'], {'updated_fields': list(update_data.keys())})
        return jsonify({'message': 'Profile updated successfully'})
        
    except Exception as e:
        app.logger.error(f'Error updating profile: {str(e)}')
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/jobs', methods=['POST'])
def create_job():
    try:
        if 'user_id' not in session or session.get('user_type') != 'owner':
            return jsonify({'error': 'Unauthorized'}), 401
        
        data = request.get_json()
        
        # Get coordinates from address
        coordinates = get_coordinates_from_address(data.get('location', ''))
        
        job_data = {
            'owner_id': session['user_id'],
            'title': data.get('title'),
            'work_purpose': data.get('work_purpose'),
            'salary_per_day': data.get('salary_per_day'),
            'workers_needed': data.get('workers_needed'),
            'work_days': data.get('work_days'),
            'job_start_date': data.get('job_start_date'),
            'job_end_date': data.get('job_end_date'),
            'work_start_time': data.get('work_start_time'),
            'work_end_time': data.get('work_end_time'),
            'location': data.get('location'),
            'latitude': coordinates['lat'],
            'longitude': coordinates['lng'],
            'land_location_link': data.get('land_location_link'),
            'benefits': data.get('benefits', ''),
            'land_images': data.get('land_images', []),
            'status': 'active',
            'created_at': datetime.now(),
            'updated_at': datetime.now()
        }
        
        result = jobs_collection.insert_one(job_data)
        
        log_activity('JOB_CREATED', session['user_id'], {'job_id': str(result.inserted_id)})
        
        return jsonify({
            'message': 'Job posted successfully',
            'job_id': str(result.inserted_id)
        })
        
    except Exception as e:
        app.logger.error(f'Error creating job: {str(e)}')
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/jobs', methods=['GET'])
def get_jobs():
    try:
        user_location = request.args.get('location')
        work_purpose = request.args.get('work_purpose')
        user_lat = request.args.get('lat', type=float)
        user_lng = request.args.get('lng', type=float)
        radius = request.args.get('radius', 50, type=float)  # Default 50km radius
        
        query = {'status': 'active'}
        
        if work_purpose:
            query['work_purpose'] = {'$regex': work_purpose, '$options': 'i'}
        
        jobs = list(jobs_collection.find(query).sort('created_at', -1))
        
        # Calculate distances and filter by radius
        if user_lat and user_lng:
            for job in jobs:
                distance = calculate_distance(
                    user_lat, user_lng,
                    job.get('latitude', 0), job.get('longitude', 0)
                )
                job['distance'] = round(distance, 2)
            
            # Filter jobs within radius
            jobs = [job for job in jobs if job.get('distance', float('inf')) <= radius]
            
            # Sort by distance
            jobs.sort(key=lambda x: x.get('distance', float('inf')))
        
        # Convert ObjectId to string and add owner info
        for job in jobs:
            job['_id'] = str(job['_id'])
            owner = owners_collection.find_one({'_id': ObjectId(job['owner_id'])})
            if owner:
                job['owner_name'] = owner['name']
                job['owner_phone'] = owner['phone']
        
        log_activity('JOBS_FETCHED', None, {'count': len(jobs)})
        return jsonify(jobs)
        
    except Exception as e:
        app.logger.error(f'Error fetching jobs: {str(e)}')
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/jobs/<job_id>/apply', methods=['POST'])
def apply_job(job_id):
    try:
        if 'user_id' not in session or session.get('user_type') != 'worker':
            return jsonify({'error': 'Unauthorized'}), 401
        
        # Check if already applied
        existing_application = applications_collection.find_one({
            'job_id': job_id,
            'worker_id': session['user_id']
        })
        
        if existing_application:
            return jsonify({'error': 'Already applied'}), 400
        
        application_data = {
            'job_id': job_id,
            'worker_id': session['user_id'],
            'status': 'pending',
            'applied_at': datetime.now(),
            'updated_at': datetime.now()
        }
        
        result = applications_collection.insert_one(application_data)
        
        log_activity('JOB_APPLIED', session['user_id'], {'job_id': job_id})
        
        return jsonify({
            'message': 'Application submitted successfully',
            'application_id': str(result.inserted_id)
        })
        
    except Exception as e:
        app.logger.error(f'Error applying for job: {str(e)}')
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/applications', methods=['GET'])
def get_applications():
    try:
        if 'user_id' not in session:
            return jsonify({'error': 'Not authenticated'}), 401
        
        user_type = session.get('user_type')
        
        if user_type == 'owner':
            # Get applications for owner's jobs
            owner_jobs = jobs_collection.find({'owner_id': session['user_id']})
            job_ids = [str(job['_id']) for job in owner_jobs]
            
            applications = list(applications_collection.find({
                'job_id': {'$in': job_ids}
            }).sort('applied_at', -1))
        else:
            # Get applications by worker
            applications = list(applications_collection.find({
                'worker_id': session['user_id']
            }).sort('applied_at', -1))
        
        # Add job and user details
        for app in applications:
            app['_id'] = str(app['_id'])
            
            # Get job details
            job = jobs_collection.find_one({'_id': ObjectId(app['job_id'])})
            if job:
                app['job_title'] = job.get('title')
                app['job_location'] = job.get('location')
                app['salary_per_day'] = job.get('salary_per_day')
            
            # Get counterparty details
            if user_type == 'owner':
                # Fetch worker details
                worker = workers_collection.find_one({'_id': ObjectId(app['worker_id'])})
                if worker:
                    app['user_name'] = worker.get('name')
                    app['user_phone'] = worker.get('phone')
            else:
                # Fetch owner details from job
                if job:
                    owner = owners_collection.find_one({'_id': ObjectId(job['owner_id'])})
                    if owner:
                        app['user_name'] = owner.get('name')
                        app['user_phone'] = owner.get('phone')
        
        return jsonify(applications)
        
    except Exception as e:
        app.logger.error(f'Error fetching applications: {str(e)}')
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/logout', methods=['POST'])
def logout():
    try:
        if 'user_id' in session:
            log_activity('USER_LOGOUT', session['user_id'])
            session.clear()
        
        return jsonify({'message': 'Logged out successfully'})
        
    except Exception as e:
        app.logger.error(f'Error logging out: {str(e)}')
        return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
