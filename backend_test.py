#!/usr/bin/env python3
"""
Backend API Tests for VideoMobile Pro Training Application
Tests all backend endpoints including modules, videos, and progress tracking.
"""

import requests
import json
import os
import tempfile
from pathlib import Path
import time

# Configuration
BACKEND_URL = "https://a7c0429d-e959-4cea-9848-d78e07a703b6.preview.emergentagent.com/api"
USER_ID = "default_user"

class VideoMobileBackendTester:
    def __init__(self):
        self.base_url = BACKEND_URL
        self.session = requests.Session()
        self.test_results = []
        
    def log_test(self, test_name, success, message, response_data=None):
        """Log test results"""
        result = {
            "test": test_name,
            "success": success,
            "message": message,
            "response_data": response_data
        }
        self.test_results.append(result)
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {message}")
        if response_data and not success:
            print(f"   Response: {response_data}")
    
    def test_database_connection(self):
        """Test if backend is accessible and database is working"""
        try:
            response = self.session.get(f"{self.base_url}/")
            if response.status_code == 200:
                data = response.json()
                self.log_test("Database Connection", True, 
                            f"Backend accessible: {data.get('message', 'OK')}")
                return True
            else:
                self.log_test("Database Connection", False, 
                            f"Backend not accessible: {response.status_code}")
                return False
        except Exception as e:
            self.log_test("Database Connection", False, f"Connection error: {str(e)}")
            return False
    
    def test_get_all_modules(self):
        """Test GET /api/modules - Retrieve all modules"""
        try:
            response = self.session.get(f"{self.base_url}/modules")
            
            if response.status_code == 200:
                modules = response.json()
                if isinstance(modules, list) and len(modules) > 0:
                    # Check if we have the expected 8 modules
                    if len(modules) == 8:
                        self.log_test("Get All Modules", True, 
                                    f"Retrieved {len(modules)} modules successfully")
                        
                        # Verify module structure
                        first_module = modules[0]
                        required_fields = ['id', 'title', 'description', 'order', 'difficulty', 'duration']
                        missing_fields = [field for field in required_fields if field not in first_module]
                        
                        if not missing_fields:
                            self.log_test("Module Structure", True, "All required fields present")
                            return modules
                        else:
                            self.log_test("Module Structure", False, 
                                        f"Missing fields: {missing_fields}")
                    else:
                        self.log_test("Get All Modules", False, 
                                    f"Expected 8 modules, got {len(modules)}")
                else:
                    self.log_test("Get All Modules", False, "No modules returned")
            else:
                self.log_test("Get All Modules", False, 
                            f"HTTP {response.status_code}: {response.text}")
        except Exception as e:
            self.log_test("Get All Modules", False, f"Error: {str(e)}")
        
        return None
    
    def test_get_specific_module(self, module_id):
        """Test GET /api/modules/{id} - Get specific module"""
        try:
            response = self.session.get(f"{self.base_url}/modules/{module_id}")
            
            if response.status_code == 200:
                module = response.json()
                if 'id' in module and module['id'] == module_id:
                    self.log_test("Get Specific Module", True, 
                                f"Retrieved module: {module.get('title', 'Unknown')}")
                    return module
                else:
                    self.log_test("Get Specific Module", False, 
                                "Module ID mismatch in response")
            elif response.status_code == 404:
                self.log_test("Get Specific Module", False, "Module not found")
            else:
                self.log_test("Get Specific Module", False, 
                            f"HTTP {response.status_code}: {response.text}")
        except Exception as e:
            self.log_test("Get Specific Module", False, f"Error: {str(e)}")
        
        return None
    
    def test_invalid_module_id(self):
        """Test GET /api/modules/{invalid_id} - Error handling"""
        try:
            # Test with invalid ObjectId
            response = self.session.get(f"{self.base_url}/modules/invalid_id")
            
            if response.status_code == 400:
                self.log_test("Invalid Module ID Handling", True, 
                            "Correctly rejected invalid module ID")
            else:
                self.log_test("Invalid Module ID Handling", False, 
                            f"Expected 400, got {response.status_code}")
        except Exception as e:
            self.log_test("Invalid Module ID Handling", False, f"Error: {str(e)}")
    
    def create_test_video_file(self):
        """Create a small test video file for upload testing"""
        try:
            # Create a minimal MP4-like file (not a real video, but valid for testing file upload)
            test_content = b"fake_video_content_for_testing_purposes_only"
            temp_file = tempfile.NamedTemporaryFile(suffix='.mp4', delete=False)
            temp_file.write(test_content)
            temp_file.close()
            return temp_file.name
        except Exception as e:
            print(f"Error creating test file: {e}")
            return None
    
    def test_video_upload(self, module_id):
        """Test POST /api/modules/{module_id}/videos/upload"""
        test_file_path = self.create_test_video_file()
        if not test_file_path:
            self.log_test("Video Upload", False, "Could not create test file")
            return None
        
        try:
            with open(test_file_path, 'rb') as f:
                files = {'file': ('test_video.mp4', f, 'video/mp4')}
                data = {
                    'title': 'Test Video Formation',
                    'description': 'Vidéo de test pour la formation vidéographie mobile',
                    'order': 1
                }
                
                response = self.session.post(
                    f"{self.base_url}/modules/{module_id}/videos/upload",
                    files=files,
                    data=data
                )
                
                if response.status_code == 200:
                    result = response.json()
                    if 'video_id' in result:
                        self.log_test("Video Upload", True, 
                                    f"Video uploaded successfully: {result['filename']}")
                        return result['video_id']
                    else:
                        self.log_test("Video Upload", False, "No video_id in response")
                else:
                    self.log_test("Video Upload", False, 
                                f"HTTP {response.status_code}: {response.text}")
        except Exception as e:
            self.log_test("Video Upload", False, f"Error: {str(e)}")
        finally:
            # Clean up test file
            try:
                os.unlink(test_file_path)
            except:
                pass
        
        return None
    
    def test_video_upload_errors(self, module_id):
        """Test video upload error handling"""
        # Test with invalid file type
        try:
            test_content = b"not_a_video_file"
            temp_file = tempfile.NamedTemporaryFile(suffix='.txt', delete=False)
            temp_file.write(test_content)
            temp_file.close()
            
            with open(temp_file.name, 'rb') as f:
                files = {'file': ('test.txt', f, 'text/plain')}
                data = {
                    'title': 'Test Invalid File',
                    'description': 'Test invalid file type',
                    'order': 1
                }
                
                response = self.session.post(
                    f"{self.base_url}/modules/{module_id}/videos/upload",
                    files=files,
                    data=data
                )
                
                if response.status_code == 400:
                    self.log_test("Video Upload Error Handling", True, 
                                "Correctly rejected invalid file type")
                else:
                    self.log_test("Video Upload Error Handling", False, 
                                f"Expected 400, got {response.status_code}")
            
            os.unlink(temp_file.name)
        except Exception as e:
            self.log_test("Video Upload Error Handling", False, f"Error: {str(e)}")
    
    def test_get_module_videos(self, module_id):
        """Test GET /api/modules/{module_id}/videos"""
        try:
            response = self.session.get(f"{self.base_url}/modules/{module_id}/videos")
            
            if response.status_code == 200:
                videos = response.json()
                if isinstance(videos, list):
                    self.log_test("Get Module Videos", True, 
                                f"Retrieved {len(videos)} videos for module")
                    return videos
                else:
                    self.log_test("Get Module Videos", False, "Response is not a list")
            else:
                self.log_test("Get Module Videos", False, 
                            f"HTTP {response.status_code}: {response.text}")
        except Exception as e:
            self.log_test("Get Module Videos", False, f"Error: {str(e)}")
        
        return []
    
    def test_mark_video_watched(self, video_id):
        """Test PUT /api/videos/{video_id}/watch"""
        try:
            response = self.session.put(f"{self.base_url}/videos/{video_id}/watch")
            
            if response.status_code == 200:
                result = response.json()
                if 'progress' in result:
                    self.log_test("Mark Video Watched", True, 
                                f"Video marked as watched, progress: {result['progress']}%")
                    return True
                else:
                    self.log_test("Mark Video Watched", False, "No progress in response")
            else:
                self.log_test("Mark Video Watched", False, 
                            f"HTTP {response.status_code}: {response.text}")
        except Exception as e:
            self.log_test("Mark Video Watched", False, f"Error: {str(e)}")
        
        return False
    
    def test_get_user_progress(self):
        """Test GET /api/users/{user_id}/progress"""
        try:
            response = self.session.get(f"{self.base_url}/users/{USER_ID}/progress")
            
            if response.status_code == 200:
                progress = response.json()
                required_fields = ['total_modules', 'completed_modules', 'overall_progress']
                missing_fields = [field for field in required_fields if field not in progress]
                
                if not missing_fields:
                    self.log_test("Get User Progress", True, 
                                f"Progress: {progress['overall_progress']}% "
                                f"({progress['completed_modules']}/{progress['total_modules']} modules)")
                    return progress
                else:
                    self.log_test("Get User Progress", False, 
                                f"Missing fields: {missing_fields}")
            else:
                self.log_test("Get User Progress", False, 
                            f"HTTP {response.status_code}: {response.text}")
        except Exception as e:
            self.log_test("Get User Progress", False, f"Error: {str(e)}")
        
        return None
    
    def test_get_user_badges(self):
        """Test GET /api/users/{user_id}/badges"""
        try:
            response = self.session.get(f"{self.base_url}/users/{USER_ID}/badges")
            
            if response.status_code == 200:
                badges = response.json()
                if isinstance(badges, list):
                    earned_badges = [b for b in badges if b.get('earned', False)]
                    self.log_test("Get User Badges", True, 
                                f"Retrieved {len(badges)} badges, {len(earned_badges)} earned")
                    return badges
                else:
                    self.log_test("Get User Badges", False, "Response is not a list")
            else:
                self.log_test("Get User Badges", False, 
                            f"HTTP {response.status_code}: {response.text}")
        except Exception as e:
            self.log_test("Get User Badges", False, f"Error: {str(e)}")
        
        return []
    
    def test_cors_headers(self):
        """Test CORS configuration"""
        try:
            response = self.session.options(f"{self.base_url}/modules")
            
            cors_headers = [
                'Access-Control-Allow-Origin',
                'Access-Control-Allow-Methods',
                'Access-Control-Allow-Headers'
            ]
            
            present_headers = [h for h in cors_headers if h in response.headers]
            
            if len(present_headers) >= 1:  # At least some CORS headers present
                self.log_test("CORS Configuration", True, 
                            f"CORS headers present: {present_headers}")
            else:
                self.log_test("CORS Configuration", False, "No CORS headers found")
        except Exception as e:
            self.log_test("CORS Configuration", False, f"Error: {str(e)}")
    
    def run_all_tests(self):
        """Run all backend tests"""
        print("🚀 Starting VideoMobile Pro Backend API Tests")
        print("=" * 60)
        
        # Test 1: Database connection
        if not self.test_database_connection():
            print("❌ Cannot connect to backend, stopping tests")
            return
        
        # Test 2: Get all modules
        modules = self.test_get_all_modules()
        if not modules:
            print("❌ Cannot retrieve modules, stopping tests")
            return
        
        # Test 3: Get specific module
        first_module_id = modules[0]['id']
        module = self.test_get_specific_module(first_module_id)
        
        # Test 4: Invalid module ID handling
        self.test_invalid_module_id()
        
        # Test 5: Video upload
        video_id = self.test_video_upload(first_module_id)
        
        # Test 6: Video upload error handling
        self.test_video_upload_errors(first_module_id)
        
        # Test 7: Get module videos
        videos = self.test_get_module_videos(first_module_id)
        
        # Test 8: Mark video as watched (if we have a video)
        if video_id:
            self.test_mark_video_watched(video_id)
        elif videos:
            # Use existing video if upload failed
            self.test_mark_video_watched(videos[0]['id'])
        
        # Test 9: Get user progress
        self.test_get_user_progress()
        
        # Test 10: Get user badges
        self.test_get_user_badges()
        
        # Test 11: CORS configuration
        self.test_cors_headers()
        
        # Summary
        self.print_summary()
    
    def print_summary(self):
        """Print test summary"""
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        passed = sum(1 for result in self.test_results if result['success'])
        total = len(self.test_results)
        
        print(f"Total Tests: {total}")
        print(f"Passed: {passed}")
        print(f"Failed: {total - passed}")
        print(f"Success Rate: {(passed/total)*100:.1f}%")
        
        # Show failed tests
        failed_tests = [result for result in self.test_results if not result['success']]
        if failed_tests:
            print("\n❌ FAILED TESTS:")
            for test in failed_tests:
                print(f"  - {test['test']}: {test['message']}")
        
        print("\n✅ Backend API testing completed!")

if __name__ == "__main__":
    tester = VideoMobileBackendTester()
    tester.run_all_tests()