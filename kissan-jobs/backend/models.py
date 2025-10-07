from datetime import datetime
from typing import Optional, List

class User:
    def __init__(self, name: str, phone: str, address: str, location: str, 
                 user_type: str, language: str = 'en', 
                 profile_picture: str = '', land_location_link: str = ''):
        self.name = name
        self.phone = phone
        self.address = address
        self.location = location
        self.user_type = user_type  # 'owner' or 'worker'
        self.language = language
        self.profile_picture = profile_picture
        self.land_location_link = land_location_link
        self.created_at = datetime.now()
        self.updated_at = datetime.now()

    def to_dict(self):
        return {
            'name': self.name,
            'phone': self.phone,
            'address': self.address,
            'location': self.location,
            'user_type': self.user_type,
            'language': self.language,
            'profile_picture': self.profile_picture,
            'land_location_link': self.land_location_link,
            'created_at': self.created_at,
            'updated_at': self.updated_at
        }

    @classmethod
    def from_dict(cls, data):
        user = cls(
            name=data['name'],
            phone=data['phone'],
            address=data['address'],
            location=data['location'],
            user_type=data['user_type'],
            language=data.get('language', 'en'),
            profile_picture=data.get('profile_picture', ''),
            land_location_link=data.get('land_location_link', '')
        )
        user.created_at = data.get('created_at', datetime.now())
        user.updated_at = data.get('updated_at', datetime.now())
        return user

class JobPosting:
    def __init__(self, owner_id: str, title: str, work_purpose: str, 
                 salary_per_day: float, workers_needed: int, work_days: int,
                 job_start_date: str, job_end_date: str, work_start_time: str,
                 work_end_time: str, location: str, land_location_link: str,
                 benefits: str = '', land_images: List[str] = None):
        self.owner_id = owner_id
        self.title = title
        self.work_purpose = work_purpose
        self.salary_per_day = salary_per_day
        self.workers_needed = workers_needed
        self.work_days = work_days
        self.job_start_date = job_start_date
        self.job_end_date = job_end_date
        self.work_start_time = work_start_time
        self.work_end_time = work_end_time
        self.location = location
        self.land_location_link = land_location_link
        self.benefits = benefits
        self.land_images = land_images or []
        self.status = 'active'
        self.created_at = datetime.now()
        self.updated_at = datetime.now()

    def to_dict(self):
        return {
            'owner_id': self.owner_id,
            'title': self.title,
            'work_purpose': self.work_purpose,
            'salary_per_day': self.salary_per_day,
            'workers_needed': self.workers_needed,
            'work_days': self.work_days,
            'job_start_date': self.job_start_date,
            'job_end_date': self.job_end_date,
            'work_start_time': self.work_start_time,
            'work_end_time': self.work_end_time,
            'location': self.location,
            'land_location_link': self.land_location_link,
            'benefits': self.benefits,
            'land_images': self.land_images,
            'status': self.status,
            'created_at': self.created_at,
            'updated_at': self.updated_at
        }

class Application:
    def __init__(self, job_id: str, worker_id: str):
        self.job_id = job_id
        self.worker_id = worker_id
        self.status = 'pending'  # 'pending', 'accepted', 'rejected'
        self.applied_at = datetime.now()
        self.updated_at = datetime.now()

    def to_dict(self):
        return {
            'job_id': self.job_id,
            'worker_id': self.worker_id,
            'status': self.status,
            'applied_at': self.applied_at,
            'updated_at': self.updated_at
        }
