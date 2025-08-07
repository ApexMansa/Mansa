#!/usr/bin/env python3
"""
Focused Stripe API Key Validation Test
Tests if the Stripe API key is valid and working with actual Stripe services
"""

import requests
import json
import os
from dotenv import load_dotenv
from pathlib import Path

# Load environment variables
ROOT_DIR = Path(__file__).parent / "backend"
load_dotenv(ROOT_DIR / '.env')

BACKEND_URL = "https://586edea0-d4a8-4510-a9ee-b3d1f6d6bf80.preview.emergentagent.com/api"
STRIPE_API_KEY = os.environ.get('STRIPE_API_KEY', 'sk_test_emergent')

def test_stripe_api_key_directly():
    """Test Stripe API key directly with Stripe's API"""
    print("🔑 Testing Stripe API Key Validity...")
    
    try:
        # Test with Stripe's API directly to validate the key
        stripe_url = "https://api.stripe.com/v1/customers"
        headers = {
            "Authorization": f"Bearer {STRIPE_API_KEY}",
            "Content-Type": "application/x-www-form-urlencoded"
        }
        
        # Try to list customers (minimal API call to test key validity)
        response = requests.get(stripe_url, headers=headers)
        
        if response.status_code == 200:
            print(f"✅ PASS - Stripe API key is valid and working")
            return True
        elif response.status_code == 401:
            print(f"❌ FAIL - Stripe API key is invalid (401 Unauthorized)")
            print(f"   Current key: {STRIPE_API_KEY}")
            print(f"   Response: {response.text}")
            return False
        else:
            print(f"❌ FAIL - Stripe API returned unexpected status: {response.status_code}")
            print(f"   Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ FAIL - Error testing Stripe API key: {str(e)}")
        return False

def test_backend_stripe_integration():
    """Test our backend's Stripe integration"""
    print("\n💳 Testing Backend Stripe Integration...")
    
    try:
        # Test creating a checkout session
        payment_data = {
            "package_id": "video_course",
            "origin_url": "https://example.com"
        }
        
        response = requests.post(
            f"{BACKEND_URL}/payments/checkout/session",
            json=payment_data
        )
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ PASS - Backend Stripe integration working")
            print(f"   Session ID: {result.get('session_id', 'N/A')}")
            print(f"   Checkout URL: {result.get('url', 'N/A')[:50]}...")
            return True
        elif response.status_code == 500:
            print(f"❌ FAIL - Backend Stripe integration error (500)")
            print(f"   This likely indicates Stripe API key issues")
            print(f"   Response: {response.text}")
            return False
        else:
            print(f"❌ FAIL - Backend returned status: {response.status_code}")
            print(f"   Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ FAIL - Error testing backend Stripe integration: {str(e)}")
        return False

def test_cors_headers():
    """Test CORS headers specifically for payment endpoint"""
    print("\n🌐 Testing CORS Headers for Payment Endpoint...")
    
    try:
        # Test OPTIONS request to payment endpoint
        response = requests.options(f"{BACKEND_URL}/payments/checkout/session")
        
        cors_headers = {
            'Access-Control-Allow-Origin': response.headers.get('Access-Control-Allow-Origin'),
            'Access-Control-Allow-Methods': response.headers.get('Access-Control-Allow-Methods'),
            'Access-Control-Allow-Headers': response.headers.get('Access-Control-Allow-Headers'),
            'Access-Control-Allow-Credentials': response.headers.get('Access-Control-Allow-Credentials')
        }
        
        print(f"   Status Code: {response.status_code}")
        for header, value in cors_headers.items():
            if value:
                print(f"   {header}: {value}")
            else:
                print(f"   {header}: NOT SET")
        
        # Check if basic CORS is working
        if cors_headers['Access-Control-Allow-Origin']:
            print(f"✅ PASS - CORS headers present")
            return True
        else:
            print(f"❌ FAIL - Missing CORS headers")
            return False
            
    except Exception as e:
        print(f"❌ FAIL - Error testing CORS: {str(e)}")
        return False

def main():
    print("🔍 Stripe Payment Integration Diagnostic Test")
    print("=" * 60)
    
    # Test 1: Stripe API key validity
    stripe_key_valid = test_stripe_api_key_directly()
    
    # Test 2: Backend integration
    backend_integration_working = test_backend_stripe_integration()
    
    # Test 3: CORS headers
    cors_working = test_cors_headers()
    
    print("\n" + "=" * 60)
    print("📊 DIAGNOSTIC SUMMARY")
    print("=" * 60)
    
    print(f"Stripe API Key Valid: {'✅ YES' if stripe_key_valid else '❌ NO'}")
    print(f"Backend Integration: {'✅ YES' if backend_integration_working else '❌ NO'}")
    print(f"CORS Headers: {'✅ YES' if cors_working else '❌ NO'}")
    
    if not stripe_key_valid:
        print("\n🚨 CRITICAL ISSUE: Stripe API key is invalid!")
        print("   The key 'sk_test_emergent' is not a valid Stripe test key.")
        print("   This explains the 401 errors in the frontend console.")
        print("   Solution: Replace with a valid Stripe test key (sk_test_...)")
    
    if not cors_working:
        print("\n⚠️  CORS Issue: Frontend may have trouble making requests")
        print("   This could prevent the frontend from calling the payment API")

if __name__ == "__main__":
    main()