import requests
import sys

BASE_URL = "http://localhost:8000"

def test_flow():
    print("--- Starting Test Flow ---")

    # 1. Login Admin
    print("\n1. Login Admin")
    resp = requests.post(f"{BASE_URL}/login/admin", data={"username": "admin", "password": "adminpassword"})
    if resp.status_code != 200:
        print(f"Failed to login admin: {resp.text}")
        return
    admin_token = resp.json()["access_token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    print("Admin logged in.")

    # 2. Register Reporter
    print("\n2. Register Reporter")
    reporter_data = {
        "username": "testreporter",
        "email": "test@reporter.com",
        "password": "password123",
        "role": "reporter"
    }
    # Check if reporter exists first via database side effect (login fail) or just try register (it will fail if exists)
    resp = requests.post(f"{BASE_URL}/admin/register-reporter", json=reporter_data, headers=admin_headers)
    if resp.status_code == 200:
        print("Reporter registered.")
    elif resp.status_code == 400 and "Reporter already exists" in resp.text:
        print("Reporter already exists, proceeding.")
    else:
        print(f"Failed to register reporter: {resp.text}")
        return

    # 3. Login Reporter (Should Succeed)
    print("\n3. Login Reporter (Expect Success)")
    resp = requests.post(f"{BASE_URL}/login/reporter", data={"username": "testreporter", "password": "password123"})
    if resp.status_code == 200:
        print("Reporter logged in successfully.")
        reporter_token = resp.json()["access_token"]
        reporter_headers = {"Authorization": f"Bearer {reporter_token}"}
    else:
        print(f"Failed to login reporter: {resp.text}")
        return

    # 4. Get Reporter ID
    print("\n4. Get Reporter ID")
    resp = requests.get(f"{BASE_URL}/admin/reporters", headers=admin_headers)
    reporters = resp.json()
    target_reporter = next((r for r in reporters if r["username"] == "testreporter"), None)
    if not target_reporter:
        print("Could not find testreporter in list")
        return
    reporter_id = target_reporter["id"]
    print(f"Reporter ID: {reporter_id}, Status: {target_reporter['status']}")

    # 5. Toggle Status to Inactive (if active)
    if target_reporter["status"] == "active":
        print("\n5. Toggle Status to Inactive")
        resp = requests.post(f"{BASE_URL}/admin/reporters/{reporter_id}/toggle", headers=admin_headers)
        print(f"Toggle result: {resp.json()}")

    # 6. Login Reporter (Should Fail)
    print("\n6. Login Reporter (Expect Failure)")
    resp = requests.post(f"{BASE_URL}/login/reporter", data={"username": "testreporter", "password": "password123"})
    if resp.status_code == 403:
        print("Success: Reporter login blocked (403).")
    else:
        print(f"Failure: Reporter login returned {resp.status_code} - {resp.text}")

    # 7. Toggle Status back to Active
    print("\n7. Toggle Status back to Active")
    resp = requests.post(f"{BASE_URL}/admin/reporters/{reporter_id}/toggle", headers=admin_headers)
    print(f"Toggle result: {resp.json()}")

    # 8. Reporter Submit News
    print("\n8. Reporter Submit News")
    # Need to login again to get token? No, token should be valid if not expired, but let's re-login to be safe/realistic
    resp = requests.post(f"{BASE_URL}/login/reporter", data={"username": "testreporter", "password": "password123"})
    reporter_token = resp.json()["access_token"]
    reporter_headers = {"Authorization": f"Bearer {reporter_token}"}
    
    news_data = {"heading": "Test News", "content": "This is a test news content."}
    resp = requests.post(f"{BASE_URL}/reporter/news", data=news_data, headers=reporter_headers)
    print(f"Submit result: {resp.json()}")

    # 9. Admin Check Pending
    print("\n9. Admin Check Pending")
    resp = requests.get(f"{BASE_URL}/admin/news?status=pending", headers=admin_headers)
    pending = resp.json()
    print(f"Pending count: {len(pending)}")
    target_news = next((n for n in pending if n["heading"] == "Test News"), None)
    
    if target_news:
        print(f"Found news: {target_news['id']}")
        
        # 10. Admin Approve
        print("\n10. Admin Approve")
        resp = requests.post(f"{BASE_URL}/admin/news/{target_news['id']}/approve", headers=admin_headers)
        print(f"Approve result: {resp.json()}")
        
        # 11. Verify Approved
        print("\n11. Verify Approved List")
        resp = requests.get(f"{BASE_URL}/admin/news?status=approved", headers=admin_headers)
        approved = resp.json()
        is_approved = any(n["id"] == target_news["id"] for n in approved)
        print(f"News is in approved list: {is_approved}")
    else:
        print("Test news not found in pending list.")

    print("\n--- Test Flow Complete ---")

if __name__ == "__main__":
    test_flow()
