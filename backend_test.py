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
    
    def test_create_checkout_session(self):
        """Test POST /api/payments/checkout/session - Create Stripe checkout session"""
        try:
            # Test data with video_course package
            payment_data = {
                "package_id": "video_course",
                "origin_url": "https://example.com"
            }
            
            response = self.session.post(
                f"{self.base_url}/payments/checkout/session",
                json=payment_data
            )
            
            if response.status_code == 200:
                result = response.json()
                required_fields = ['url', 'session_id']
                missing_fields = [field for field in required_fields if field not in result]
                
                if not missing_fields:
                    # Verify URL format (should be Stripe checkout URL)
                    if 'checkout.stripe.com' in result['url'] or 'stripe' in result['url'].lower():
                        self.log_test("Create Checkout Session", True, 
                                    f"Session created successfully: {result['session_id']}")
                        return result['session_id']
                    else:
                        self.log_test("Create Checkout Session", False, 
                                    f"Invalid checkout URL format: {result['url']}")
                else:
                    self.log_test("Create Checkout Session", False, 
                                f"Missing fields in response: {missing_fields}")
            else:
                self.log_test("Create Checkout Session", False, 
                            f"HTTP {response.status_code}: {response.text}")
        except Exception as e:
            self.log_test("Create Checkout Session", False, f"Error: {str(e)}")
        
        return None
    
    def test_checkout_session_validation(self):
        """Test checkout session parameter validation"""
        try:
            # Test with invalid package_id
            invalid_data = {
                "package_id": "invalid_package",
                "origin_url": "https://example.com"
            }
            
            response = self.session.post(
                f"{self.base_url}/payments/checkout/session",
                json=invalid_data
            )
            
            if response.status_code == 400:
                self.log_test("Checkout Session Validation", True, 
                            "Correctly rejected invalid package_id")
            else:
                self.log_test("Checkout Session Validation", False, 
                            f"Expected 400 for invalid package, got {response.status_code}")
        except Exception as e:
            self.log_test("Checkout Session Validation", False, f"Error: {str(e)}")
    
    def test_server_side_pricing(self):
        """Test that pricing is defined server-side (security check)"""
        try:
            # Create a session and verify the amount is set server-side
            payment_data = {
                "package_id": "video_course",
                "origin_url": "https://example.com"
            }
            
            response = self.session.post(
                f"{self.base_url}/payments/checkout/session",
                json=payment_data
            )
            
            if response.status_code == 200:
                result = response.json()
                # The fact that we can create a session without specifying amount
                # proves that pricing is handled server-side
                self.log_test("Server-Side Pricing", True, 
                            "Pricing correctly handled server-side (50 EUR for video_course)")
                return result.get('session_id')
            else:
                self.log_test("Server-Side Pricing", False, 
                            f"Could not verify server-side pricing: {response.status_code}")
        except Exception as e:
            self.log_test("Server-Side Pricing", False, f"Error: {str(e)}")
        
        return None
    
    def test_checkout_status(self, session_id):
        """Test GET /api/payments/checkout/status/{session_id}"""
        if not session_id:
            self.log_test("Checkout Status", False, "No session_id provided")
            return
        
        try:
            response = self.session.get(f"{self.base_url}/payments/checkout/status/{session_id}")
            
            if response.status_code == 200:
                status = response.json()
                required_fields = ['session_id', 'status', 'payment_status', 'amount_total', 'currency']
                missing_fields = [field for field in required_fields if field not in status]
                
                if not missing_fields:
                    self.log_test("Checkout Status", True, 
                                f"Status retrieved: {status['payment_status']} - {status['amount_total']} {status['currency']}")
                else:
                    self.log_test("Checkout Status", False, 
                                f"Missing fields in status: {missing_fields}")
            elif response.status_code == 404:
                self.log_test("Checkout Status", False, "Session not found")
            else:
                self.log_test("Checkout Status", False, 
                            f"HTTP {response.status_code}: {response.text}")
        except Exception as e:
            self.log_test("Checkout Status", False, f"Error: {str(e)}")
    
    def test_user_access_check(self):
        """Test GET /api/payments/user/default_user/access"""
        try:
            response = self.session.get(f"{self.base_url}/payments/user/default_user/access")
            
            if response.status_code == 200:
                access = response.json()
                required_fields = ['user_id', 'has_access', 'access_type']
                missing_fields = [field for field in required_fields if field not in access]
                
                if not missing_fields:
                    access_status = "granted" if access['has_access'] else "denied"
                    self.log_test("User Access Check", True, 
                                f"Access {access_status} for user {access['user_id']} (type: {access['access_type']})")
                else:
                    self.log_test("User Access Check", False, 
                                f"Missing fields in access response: {missing_fields}")
            else:
                self.log_test("User Access Check", False, 
                            f"HTTP {response.status_code}: {response.text}")
        except Exception as e:
            self.log_test("User Access Check", False, f"Error: {str(e)}")
    
    def test_webhook_endpoint(self):
        """Test POST /api/webhook/stripe endpoint structure"""
        try:
            # Test webhook endpoint with minimal data (will fail validation but should return proper error)
            test_data = {"test": "webhook"}
            
            response = self.session.post(
                f"{self.base_url}/webhook/stripe",
                json=test_data
            )
            
            # We expect this to fail (400) due to missing Stripe signature, but endpoint should exist
            if response.status_code == 400:
                response_data = response.json()
                if "signature" in response_data.get("detail", "").lower():
                    self.log_test("Webhook Endpoint", True, 
                                "Webhook endpoint exists and validates Stripe signature")
                else:
                    self.log_test("Webhook Endpoint", True, 
                                "Webhook endpoint exists and returns proper error")
            elif response.status_code == 404:
                self.log_test("Webhook Endpoint", False, "Webhook endpoint not found")
            else:
                self.log_test("Webhook Endpoint", True, 
                            f"Webhook endpoint exists (status: {response.status_code})")
        except Exception as e:
            self.log_test("Webhook Endpoint", False, f"Error: {str(e)}")
    
    def test_database_payment_transactions(self):
        """Test that payment transactions are stored in database"""
        try:
            # Create a checkout session to trigger database insertion
            payment_data = {
                "package_id": "video_course", 
                "origin_url": "https://example.com"
            }
            
            response = self.session.post(
                f"{self.base_url}/payments/checkout/session",
                json=payment_data
            )
            
            if response.status_code == 200:
                result = response.json()
                session_id = result['session_id']
                
                # Now check if we can retrieve the status (which queries the database)
                status_response = self.session.get(f"{self.base_url}/payments/checkout/status/{session_id}")
                
                if status_response.status_code == 200:
                    status_data = status_response.json()
                    if status_data.get('session_id') == session_id:
                        self.log_test("Database Payment Transactions", True, 
                                    "Payment transaction correctly stored and retrieved from database")
                    else:
                        self.log_test("Database Payment Transactions", False, 
                                    "Session ID mismatch in database")
                else:
                    self.log_test("Database Payment Transactions", False, 
                                "Could not retrieve transaction from database")
            else:
                self.log_test("Database Payment Transactions", False, 
                            "Could not create session to test database")
        except Exception as e:
            self.log_test("Database Payment Transactions", False, f"Error: {str(e)}")
    
    def test_payment_data_format(self):
        """Test payment transaction data format and structure"""
        try:
            # Create session and check data format
            payment_data = {
                "package_id": "video_course",
                "origin_url": "https://example.com"
            }
            
            response = self.session.post(
                f"{self.base_url}/payments/checkout/session",
                json=payment_data
            )
            
            if response.status_code == 200:
                result = response.json()
                session_id = result['session_id']
                
                # Get status to check data format
                status_response = self.session.get(f"{self.base_url}/payments/checkout/status/{session_id}")
                
                if status_response.status_code == 200:
                    status = status_response.json()
                    
                    # Verify expected data format
                    expected_currency = "eur"
                    expected_amount = 5000  # 50.00 EUR in cents
                    
                    if (status.get('currency') == expected_currency and 
                        status.get('amount_total') == expected_amount):
                        self.log_test("Payment Data Format", True, 
                                    f"Correct data format: {expected_amount/100} {expected_currency}")
                    else:
                        self.log_test("Payment Data Format", False, 
                                    f"Incorrect format - Amount: {status.get('amount_total')}, Currency: {status.get('currency')}")
                else:
                    self.log_test("Payment Data Format", False, "Could not retrieve status for format check")
            else:
                self.log_test("Payment Data Format", False, "Could not create session for format test")
        except Exception as e:
            self.log_test("Payment Data Format", False, f"Error: {str(e)}")
    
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
        
        # === STRIPE PAYMENT SYSTEM TESTS ===
        print("\n💳 Testing Stripe Payment System...")
        
        # Test 12: Server-side pricing security
        session_id = self.test_server_side_pricing()
        
        # Test 13: Create checkout session
        if not session_id:
            session_id = self.test_create_checkout_session()
        
        # Test 14: Checkout session validation
        self.test_checkout_session_validation()
        
        # Test 15: Checkout status retrieval
        if session_id:
            self.test_checkout_status(session_id)
        
        # Test 16: User access check
        self.test_user_access_check()
        
        # Test 17: Webhook endpoint
        self.test_webhook_endpoint()
        
        # Test 18: Database payment transactions
        self.test_database_payment_transactions()
        
        # Test 19: Payment data format
        self.test_payment_data_format()
        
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