from fastapi import (
    FastAPI, HTTPException, Depends,
    UploadFile, File, Form
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm, HTTPBearer, HTTPAuthorizationCredentials
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from jose import jwt, JWTError
from datetime import datetime, timedelta
import pymysql
import bcrypt
import os
import uuid

# =============================
# CONFIG
# =============================
SECRET_KEY = "super-secret-key-change-this"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

UPLOAD_DIR = "uploads/news_images"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# =============================
# APP
# =============================
app = FastAPI()

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

bearer_scheme = HTTPBearer()

# =============================
# DATABASE
# =============================
def get_db():
    return pymysql.connect(
        host="localhost",
        user="root",
        password="anisha@3105",
        database="news_agency_db",
        cursorclass=pymysql.cursors.DictCursor
    )

# =============================
# JWT UTILS
# =============================
def create_access_token(data: dict):
    payload = data.copy()
    payload["exp"] = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

def decode_token(credentials: HTTPAuthorizationCredentials):
    try:
        return jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
    except JWTError:
        raise HTTPException(401, "Invalid or expired token")

def get_admin(credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)):
    payload = decode_token(credentials)
    if payload.get("role") != "admin":
        raise HTTPException(403, "Admin only")
    return payload

def get_reporter(credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)):
    payload = decode_token(credentials)
    if payload.get("role") != "reporter":
        raise HTTPException(403, "Reporter only")
    return payload

def get_user(credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)):
    payload = decode_token(credentials)
    if payload.get("role") != "user":
        raise HTTPException(403, "User only")
    return payload

# =============================
# MODELS
# =============================
class RegisterUser(BaseModel):
    username: str
    email: str
    password: str
    role: str

# =============================
# ROUTES
# =============================
@app.get("/")
def home():
    return {"message": "Backend running"}

# -------- USER REGISTRATION --------
@app.post("/register")
def register_user(user: RegisterUser):
    if user.role != "user":
        raise HTTPException(403, "Only users can register publicly")

    db = get_db()
    cursor = db.cursor()

    cursor.execute(
        "SELECT id FROM users WHERE username=%s OR email=%s",
        (user.username, user.email)
    )
    if cursor.fetchone():
        raise HTTPException(400, "User already exists")

    hashed = bcrypt.hashpw(user.password.encode(), bcrypt.gensalt()).decode()

    cursor.execute(
        "INSERT INTO users (username,email,password_hash,role) VALUES (%s,%s,%s,'user')",
        (user.username, user.email, hashed)
    )

    db.commit()
    db.close()
    return {"message": "User registered successfully"}

# -------- USER LOGIN --------
@app.post("/login/user")
def login_user(form: OAuth2PasswordRequestForm = Depends()):
    db = get_db()
    cursor = db.cursor()

    cursor.execute(
        "SELECT * FROM users WHERE username=%s AND role='user'",
        (form.username,)
    )
    user = cursor.fetchone()
    db.close()

    if not user or not bcrypt.checkpw(
        form.password.encode(),
        user["password_hash"].encode()
    ):
        raise HTTPException(401, "Invalid user credentials")

    token = create_access_token({"username": user["username"], "role": "user"})
    return {"access_token": token, "token_type": "bearer"}

# -------- REPORTER LOGIN --------
@app.post("/login/reporter")
def login_reporter(form: OAuth2PasswordRequestForm = Depends()):
    db = get_db()
    cursor = db.cursor()

    cursor.execute(
        "SELECT * FROM users WHERE username=%s AND role='reporter'",
        (form.username,)
    )
    reporter = cursor.fetchone()
    db.close()

    if not reporter or not bcrypt.checkpw(
        form.password.encode(),
        reporter["password_hash"].encode()
    ):
        raise HTTPException(401, "Invalid reporter credentials")

    if reporter["status"] != "active":
        raise HTTPException(403, "Account deactivated by admin")

    token = create_access_token({"username": reporter["username"], "role": "reporter"})
    return {"access_token": token, "token_type": "bearer"}

# -------- ADMIN LOGIN --------
@app.post("/login/admin")
def login_admin(form: OAuth2PasswordRequestForm = Depends()):
    db = get_db()
    cursor = db.cursor()

    cursor.execute(
        "SELECT * FROM users WHERE username=%s AND role='admin'",
        (form.username,)
    )
    admin = cursor.fetchone()
    db.close()

    if not admin or not bcrypt.checkpw(
        form.password.encode(),
        admin["password_hash"].encode()
    ):
        raise HTTPException(401, "Invalid admin credentials")

    token = create_access_token({"username": admin["username"], "role": "admin"})
    return {"access_token": token, "token_type": "bearer"}

# -------- ADMIN REGISTER REPORTER --------
@app.post("/admin/register-reporter")
def register_reporter(user: RegisterUser, admin=Depends(get_admin)):
    if user.role != "reporter":
        raise HTTPException(400, "Role must be reporter")

    db = get_db()
    cursor = db.cursor()

    cursor.execute(
        "SELECT id FROM users WHERE username=%s OR email=%s",
        (user.username, user.email)
    )
    if cursor.fetchone():
        raise HTTPException(400, "Reporter already exists")

    hashed = bcrypt.hashpw(user.password.encode(), bcrypt.gensalt()).decode()

    cursor.execute(
        "INSERT INTO users (username,email,password_hash,role) VALUES (%s,%s,%s,'reporter')",
        (user.username, user.email, hashed)
    )

    db.commit()
    db.close()
    return {"message": "Reporter registered successfully"}

# -------- REPORTER SUBMIT NEWS --------
@app.post("/reporter/news")
def submit_news(
    heading: str = Form(...),
    content: str = Form(...),
    image: UploadFile = File(None),
    reporter=Depends(get_reporter)
):
    image_path = None
    if image:
        filename = f"{uuid.uuid4()}.{image.filename.split('.')[-1]}"
        image_path = f"{UPLOAD_DIR}/{filename}"
        with open(image_path, "wb") as f:
            f.write(image.file.read())

    db = get_db()
    cursor = db.cursor()

    cursor.execute(
        """
        INSERT INTO reporter_news
        (heading, content, image, status, created_by)
        VALUES (%s,%s,%s,'pending',%s)
        """,
        (heading, content, image_path, reporter["username"])
    )

    db.commit()
    db.close()
    return {"message": "News submitted for admin approval"}

# -------- ADMIN MANAGE REPORTERS --------
@app.get("/admin/reporters")
def get_reporters(admin=Depends(get_admin)):
    db = get_db()
    cursor = db.cursor()
    cursor.execute(
        "SELECT id, username, email, status, created_at FROM users WHERE role='reporter'"
    )
    reporters = cursor.fetchall()
    db.close()
    return reporters

@app.post("/admin/reporters/{reporter_id}/toggle")
def toggle_reporter_status(reporter_id: int, admin=Depends(get_admin)):
    db = get_db()
    cursor = db.cursor()
    
    cursor.execute("SELECT status FROM users WHERE id=%s AND role='reporter'", (reporter_id,))
    reporter = cursor.fetchone()
    
    if not reporter:
        db.close()
        raise HTTPException(404, "Reporter not found")
        
    new_status = "inactive" if reporter["status"] == "active" else "active"
    
    cursor.execute(
        "UPDATE users SET status=%s WHERE id=%s",
        (new_status, reporter_id)
    )
    db.commit()
    db.close()
    return {"message": f"Reporter status updated to {new_status}", "new_status": new_status}

# -------- ADMIN VIEW NEWS (Pending/Approved/Rejected) --------
@app.get("/admin/news")
def get_admin_news(status: str = "pending", admin=Depends(get_admin)):
    if status not in ["pending", "approved", "rejected"]:
        raise HTTPException(400, "Invalid status")

    db = get_db()
    cursor = db.cursor()
    cursor.execute(
        "SELECT id, heading, content, created_by, created_at, approved_at, status, image FROM reporter_news WHERE status=%s ORDER BY created_at DESC",
        (status,)
    )
    news = cursor.fetchall()
    db.close()
    return news

# -------- ADMIN VIEW NEWS DETAIL BY ID --------
@app.get("/admin/news/{news_id}")
def get_admin_news_detail(news_id: int, admin=Depends(get_admin)):
    db = get_db()
    cursor = db.cursor()
    cursor.execute(
        "SELECT id, heading, content, image, status, created_by, created_at, approved_at FROM reporter_news WHERE id=%s",
        (news_id,)
    )
    item = cursor.fetchone()
    db.close()
    if not item:
        raise HTTPException(404, "News not found")
    return item

# -------- ADMIN VIEW PENDING (Deprecated but kept for backward compatibility if needed) --------
@app.get("/admin/news/pending")
def view_pending_news(admin=Depends(get_admin)):
    return get_admin_news(status="pending", admin=admin)

# -------- ADMIN APPROVE / REJECT --------
@app.post("/admin/news/{news_id}/{action}")
def admin_action(news_id: int, action: str, admin=Depends(get_admin)):
    if action not in ["approve", "reject"]:
        raise HTTPException(400, "Invalid action")

    status = "approved" if action == "approve" else "rejected"

    db = get_db()
    cursor = db.cursor()

    cursor.execute(
        """
        UPDATE reporter_news
        SET status=%s, approved_by=%s, approved_at=NOW()
        WHERE id=%s
        """,
        (status, admin["username"], news_id)
    )

    db.commit()
    db.close()
    return {"message": f"News {status}"}

# -------- ADMIN DELETE APPROVED NEWS --------
@app.delete("/admin/news/{news_id}")
def delete_approved_news(news_id: int, admin=Depends(get_admin)):
    db = get_db()
    cursor = db.cursor()
    cursor.execute(
        "SELECT id, image, status FROM reporter_news WHERE id=%s",
        (news_id,)
    )
    item = cursor.fetchone()
    if not item:
        db.close()
        raise HTTPException(404, "News not found")
    if item["status"] != "approved":
        db.close()
        raise HTTPException(400, "Only approved news can be deleted")
    # Delete row
    cursor.execute("DELETE FROM reporter_news WHERE id=%s", (news_id,))
    db.commit()
    db.close()
    # Delete file if exists (best-effort)
    try:
        if item["image"]:
            path = item["image"]
            if os.path.exists(path):
                os.remove(path)
    except Exception:
        pass
    return {"message": "Approved news deleted"}
# -------- USERS VIEW APPROVED NEWS --------
@app.get("/news")
def list_news():
    db = get_db()
    cursor = db.cursor()
    cursor.execute(
        "SELECT id, heading, content, image, created_at, created_by FROM reporter_news WHERE status='approved' ORDER BY approved_at DESC"
    )
    news = cursor.fetchall()
    db.close()
    return news

@app.get("/news/{news_id}")
def read_news(news_id: int):
    db = get_db()
    cursor = db.cursor()
    cursor.execute(
        "SELECT heading, content, image FROM reporter_news WHERE id=%s AND status='approved'",
        (news_id,)
    )
    news = cursor.fetchone()
    db.close()

    if not news:
        raise HTTPException(404, "News not found")

    return news
