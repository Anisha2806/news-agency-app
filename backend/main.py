from fastapi import FastAPI, HTTPException, Query, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel
from jose import jwt, JWTError
from datetime import datetime, timedelta
import pymysql
import bcrypt


# =============================
# CONFIG
# =============================
SECRET_KEY = "super-secret-key-change-this"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

# =============================
# APP
# =============================
app = FastAPI()

from fastapi.staticfiles import StaticFiles
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login/reporter")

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
# UTILS
# =============================
def create_access_token(data: dict):
    payload = data.copy()
    payload["exp"] = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username = payload.get("username")
        role = payload.get("role")

        if not username or not role:
            raise HTTPException(status_code=401, detail="Invalid token")

        return {"username": username, "role": role}

    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

# =============================
# MODELS
# =============================
class RegisterUser(BaseModel):
    username: str
    email: str
    password: str
    role: str

class NewsCreate(BaseModel):
    heading: str
    content: str
    image: str | None = None

# =============================
# ROUTES
# =============================
@app.get("/")
def home():
    return {"message": "Backend running"}

@app.get("/health")
def health_check():
    """Check database connectivity"""
    try:
        db = get_db()
        cursor = db.cursor()
        cursor.execute("SELECT 1")
        cursor.fetchone()
        db.close()
        return {"status": "healthy", "database": "connected"}
    except Exception as e:
        return {"status": "unhealthy", "database": "disconnected", "error": str(e)}

# -------- Register (User Only) --------
@app.post("/register")
def register(user: RegisterUser):
    # Only allow 'user' role registration through public endpoint
    # Reporter registration should be done through admin/authenticated endpoint only
    if user.role != "user":
        raise HTTPException(403, "Reporter registration is not available through public registration. Please contact an administrator.")

    print(f"Registration request received: username={user.username}, email={user.email}, role={user.role}")
    
    db = None
    cursor = None
    try:
        db = get_db()
        print("Database connection established")
        cursor = db.cursor()

        # Check if username or email already exists
        cursor.execute(
            "SELECT id FROM users WHERE username=%s OR email=%s",
            (user.username, user.email)
        )
        existing = cursor.fetchone()
        if existing:
            print(f"User already exists: {existing}")
            raise HTTPException(400, "Username or email already exists")

        # Hash password
        print("Hashing password...")
        hashed = bcrypt.hashpw(user.password.encode(), bcrypt.gensalt()).decode()
        print("Password hashed successfully")

        # Insert user
        print(f"Inserting user into database: username={user.username}, email={user.email}")
        cursor.execute(
            "INSERT INTO users (username, email, password_hash, role) VALUES (%s,%s,%s,%s)",
            (user.username, user.email, hashed, "user")
        )
        print("User inserted, committing transaction...")
        db.commit()
        print("Transaction committed successfully")
        
        # Verify insertion
        cursor.execute("SELECT id, username, email, role FROM users WHERE username=%s", (user.username,))
        inserted_user = cursor.fetchone()
        print(f"Verification - User inserted: {inserted_user}")
        
        return {"message": "Registered successfully", "user_id": inserted_user["id"] if inserted_user else None}
    except HTTPException:
        if db:
            try:
                db.rollback()
                print("Transaction rolled back due to HTTPException")
            except Exception as rollback_error:
                # Connection might already be closed, ignore rollback errors
                print(f"Note: Could not rollback (connection may be closed): {str(rollback_error)}")
        raise
    except Exception as e:
        if db:
            try:
                db.rollback()
                print(f"Transaction rolled back due to error: {str(e)}")
            except Exception as rollback_error:
                # Connection might already be closed, ignore rollback errors
                print(f"Note: Could not rollback (connection may be closed): {str(rollback_error)}")
        print(f"Registration error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(500, f"Registration failed: {str(e)}")
    finally:
        if db:
            try:
                db.close()
                print("Database connection closed")
            except Exception as close_error:
                # Connection might already be closed, ignore close errors
                print(f"Note: Could not close connection (may already be closed): {str(close_error)}")

# -------- Register Reporter (Admin/Reporter Only - Requires JWT) --------
@app.post("/admin/register-reporter")
def register_reporter(user: RegisterUser, current_user: dict = Depends(get_current_user)):
    # Only authenticated reporters can register new reporters
    if current_user["role"] != "reporter":
        raise HTTPException(403, "Only reporters can register new reporters")
    
    # Only allow 'reporter' role through this endpoint
    if user.role != "reporter":
        raise HTTPException(400, "This endpoint is only for reporter registration")

    print(f"Reporter registration request received by {current_user['username']}: username={user.username}, email={user.email}")
    
    db = None
    cursor = None
    try:
        db = get_db()
        print("Database connection established for reporter registration")
        cursor = db.cursor()

        # Check if username or email already exists
        cursor.execute(
            "SELECT id FROM users WHERE username=%s OR email=%s",
            (user.username, user.email)
        )
        existing = cursor.fetchone()
        if existing:
            print(f"Reporter already exists: {existing}")
            db.close()
            raise HTTPException(400, "Username or email already exists")

        # Hash password
        print("Hashing password for reporter...")
        hashed = bcrypt.hashpw(user.password.encode(), bcrypt.gensalt()).decode()
        print("Password hashed successfully")

        # Insert reporter
        print(f"Inserting reporter into database: username={user.username}, email={user.email}")
        cursor.execute(
            "INSERT INTO users (username, email, password_hash, role) VALUES (%s,%s,%s,%s)",
            (user.username, user.email, hashed, "reporter")
        )
        print("Reporter inserted, committing transaction...")
        db.commit()
        print("Transaction committed successfully")
        
        # Verify insertion
        cursor.execute("SELECT id, username, email, role FROM users WHERE username=%s", (user.username,))
        inserted_reporter = cursor.fetchone()
        print(f"Verification - Reporter inserted: {inserted_reporter}")
        
        return {"message": "Reporter registered successfully", "user_id": inserted_reporter["id"] if inserted_reporter else None}
    except HTTPException:
        if db:
            db.rollback()
            print("Transaction rolled back due to HTTPException")
        raise
    except Exception as e:
        if db:
            db.rollback()
            print(f"Transaction rolled back due to error: {str(e)}")
        print(f"Reporter registration error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(500, f"Reporter registration failed: {str(e)}")
    finally:
        if db:
            db.close()
            print("Database connection closed")

# -------- User Login (GET) --------
@app.get("/login/user")
def login_user(username: str = Query(...), password: str = Query(...)):
    print(f"User login attempt: username={username}")
    
    db = None
    cursor = None
    try:
        db = get_db()
        print("Database connection established for user login")
        cursor = db.cursor()

        cursor.execute(
            "SELECT * FROM users WHERE username=%s AND role='user'",
            (username,)
        )
        user = cursor.fetchone()
        print(f"User found: {user is not None}")
        
        if not user:
            print(f"User not found or not a user role: username={username}")
            raise HTTPException(401, "Invalid username or password")

        print(f"Checking password for user: {user['username']}")
        # Check password
        password_match = bcrypt.checkpw(password.encode(), user["password_hash"].encode())
        print(f"Password match: {password_match}")
        
        if password_match:
            print(f"Login successful for user: {username}")
            return {"success": True, "redirect_to": "/news"}
        else:
            print(f"Password mismatch for user: {username}")
            raise HTTPException(401, "Invalid username or password")
            
    except HTTPException:
        raise
    except Exception as e:
        print(f"Login error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(500, f"Login failed: {str(e)}")
    finally:
        if db:
            db.close()
            print("Database connection closed")

# -------- Reporter Login (JWT) --------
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
        raise HTTPException(401, "Invalid credentials")

    token = create_access_token({
        "username": reporter["username"],
        "role": "reporter"
    })

    return {"access_token": token, "token_type": "bearer"}

# -------- List News --------
@app.get("/news")
def list_news():
    db = get_db()
    cursor = db.cursor()

    cursor.execute(
        "SELECT id, heading FROM reporter_news ORDER BY created_at DESC"
    )
    news = cursor.fetchall()
    db.close()

    return news

# -------- Read News --------
@app.get("/news/{news_id}")
def read_news(news_id: int):
    db = get_db()
    cursor = db.cursor()

    cursor.execute(
        "SELECT heading, content, image FROM reporter_news WHERE id=%s",
        (news_id,)
    )
    news = cursor.fetchone()
    db.close()

    if not news:
        raise HTTPException(404, "News not found")

    return news

# -------- Reporter Post News --------
from fastapi import UploadFile, File, Form
import os
import uuid

UPLOAD_DIR = "uploads/news_images"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@app.post("/reporter/news")
def post_news(
    heading: str = Form(...),
    content: str = Form(...),
    image: UploadFile = File(None),
    current_user: dict = Depends(get_current_user)
):
    if current_user["role"] != "reporter":
        raise HTTPException(status_code=403, detail="Only reporters can post news")

    image_path = None

    if image:
        ext = image.filename.split(".")[-1]
        filename = f"{uuid.uuid4()}.{ext}"
        image_path = f"{UPLOAD_DIR}/{filename}"

        with open(image_path, "wb") as f:
            f.write(image.file.read())

    db = get_db()
    cursor = db.cursor()

    cursor.execute(
        """
        INSERT INTO reporter_news (heading, content, image)
        VALUES (%s, %s, %s)
        """,
        (heading, content, image_path)
    )

    db.commit()
    db.close()

    return {
        "success": True,
        "message": "News published successfully",
        "image_path": image_path
    }

