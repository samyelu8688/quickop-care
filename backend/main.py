from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import Optional
import pandas as pd
import psycopg2
from psycopg2.extras import RealDictCursor
import os, random, string, math
from datetime import datetime

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Set DATABASE_URL in Render Environment Variables
DATABASE_URL = os.environ.get("DATABASE_URL", "")
EXCEL_FILE = "hospital_op_records.xlsx"

def get_db():
    if not DATABASE_URL:
        raise RuntimeError("DATABASE_URL environment variable is not set!")
    return psycopg2.connect(DATABASE_URL, cursor_factory=RealDictCursor)

def init_db():
    if not DATABASE_URL:
        return
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        CREATE TABLE IF NOT EXISTS bookings (
            id SERIAL PRIMARY KEY,
            "Patient_ID" VARCHAR(30) UNIQUE NOT NULL,
            "Booking_Time" VARCHAR(30) NOT NULL,
            "Hospital" VARCHAR(150) NOT NULL,
            "Patient_Name" VARCHAR(100) NOT NULL,
            "Age" INTEGER,
            "Place" VARCHAR(150),
            "Mobile" VARCHAR(30) NOT NULL,
            "Problem" TEXT,
            "Doctor" VARCHAR(100),
            "Date" VARCHAR(25),
            "Slot" VARCHAR(30),
            "OP_Type" VARCHAR(30),
            "Amount_Paid" INTEGER,
            "Payment_ID" VARCHAR(50),
            "Order_Status" VARCHAR(30) DEFAULT 'PLACED',
            "Prep_Time" VARCHAR(30) DEFAULT '15 mins',
            "Pickup_OTP" VARCHAR(10),
            "Delivery_OTP" VARCHAR(10),
            "Rider_Name" VARCHAR(100) DEFAULT '',
            "Rider_Phone" VARCHAR(25) DEFAULT '',
            "Rider_Earning" INTEGER DEFAULT 0,
            "Prescription_Notes" TEXT DEFAULT '',
            "Document_URL" TEXT DEFAULT ''
        )
    """)
    conn.commit()
    cur.close()
    conn.close()

@app.on_event("startup")
def on_startup():
    try:
        init_db()
    except Exception as e:
        print("DB init warning:", e)

KAKINADA_HOSPITALS = [
    {"id": "H1", "name": "Apollo Multispeciality Hospital", "location": "Surya Rao Peta, Kakinada", "lat": 16.9535, "lon": 82.2385, "rating": 4.8, "specialties": ["Cardiology", "General Medicine", "Orthopedics", "Neurology"]},
    {"id": "H2", "name": "Medicover Super Speciality Hospital", "location": "Sarpavaram Junction, Kakinada", "lat": 16.9891, "lon": 82.2475, "rating": 4.7, "specialties": ["Cardiology", "Neurology", "Pediatrics", "General Medicine"]},
    {"id": "H3", "name": "Trust Multispeciality Hospital", "location": "Bhanugudi Junction, Kakinada", "lat": 16.9604, "lon": 82.2381, "rating": 4.6, "specialties": ["Orthopedics", "General Medicine", "Gynecology", "ENT"]},
    {"id": "H4", "name": "Government General Hospital (GGH)", "location": "Hospital Road, Kakinada", "lat": 16.9482, "lon": 82.2358, "rating": 4.4, "specialties": ["Emergency", "General Medicine", "Surgery", "Pediatrics"]},
    {"id": "H5", "name": "Safe Emergency Hospital", "location": "Ramaraopeta, Kakinada", "lat": 16.9560, "lon": 82.2340, "rating": 4.6, "specialties": ["Emergency", "Critical Care", "Orthopedics", "General Medicine"]},
    {"id": "H6", "name": "Srikiran Institute of Ophthalmology", "location": "Penumarthy Road, Kakinada", "lat": 16.9795, "lon": 82.2150, "rating": 4.8, "specialties": ["Eye Care", "Ophthalmology", "Cataract", "Retina"]},
    {"id": "H7", "name": "Inodaya Hospitals", "location": "Nagamalli Thota Junction, Kakinada", "lat": 16.9712, "lon": 82.2410, "rating": 4.5, "specialties": ["Cardiology", "Nephrology", "General Medicine", "Orthopedics"]},
    {"id": "H8", "name": "Harsha Critical Care & Multispeciality", "location": "Bhanugudi, Kakinada", "lat": 16.9615, "lon": 82.2392, "rating": 4.5, "specialties": ["Pulmonology", "General Medicine", "Cardiology", "Emergency"]},
    {"id": "H9", "name": "Sri Chakra Super Speciality Hospital", "location": "Cinema Road, Kakinada", "lat": 16.9465, "lon": 82.2315, "rating": 4.4, "specialties": ["Orthopedics", "Neurology", "General Medicine", "Dental"]},
    {"id": "H10", "name": "GSL General Hospital & Medical College", "location": "NH-16, Rajanagaram / Kakinada", "lat": 17.0580, "lon": 81.8950, "rating": 4.7, "specialties": ["All Specialties", "Cardiology", "Oncology", "General Medicine"]},
    {"id": "H11", "name": "AIMS Multispeciality Hospital", "location": "Main Road, Kakinada", "lat": 16.9450, "lon": 82.2290, "rating": 4.5, "specialties": ["General Medicine", "Diabetology", "Pediatrics", "Dermatology"]},
    {"id": "H12", "name": "Sun Rise Hospital & Trauma Care", "location": "Jagannaickpur, Kakinada", "lat": 16.9320, "lon": 82.2360, "rating": 4.3, "specialties": ["Orthopedics", "Trauma", "General Medicine", "ENT"]},
    {"id": "H13", "name": "Vijaya Sri Mother & Child Hospital", "location": "Gandhi Nagar, Kakinada", "lat": 16.9585, "lon": 82.2310, "rating": 4.6, "specialties": ["Pediatrics", "Gynecology", "Maternity", "General Medicine"]},
    {"id": "H14", "name": "Amrutha Heart & Multispeciality", "location": "Surya Rao Peta, Kakinada", "lat": 16.9522, "lon": 82.2370, "rating": 4.5, "specialties": ["Cardiology", "Heart Care", "General Medicine"]},
    {"id": "H15", "name": "Partha Dental & Skin Clinic", "location": "Bhanugudi Junction, Kakinada", "lat": 16.9608, "lon": 82.2389, "rating": 4.4, "specialties": ["Dental", "Dermatology", "Skin Care"]}
]

DOCTOR_POOL = [
    {"id": "D1", "name": "Dr. Rajesh Sharma", "specialty": "Cardiology", "keywords": ["heart", "chest", "bp", "pressure", "cardio"], "fee": 500},
    {"id": "D2", "name": "Dr. Priya Nair", "specialty": "General Medicine", "keywords": ["fever", "cold", "cough", "headache", "weakness", "general"], "fee": 300},
    {"id": "D3", "name": "Dr. Vikram Rao", "specialty": "Orthopedics", "keywords": ["bone", "joint", "knee", "back", "pain", "leg", "ortho"], "fee": 450},
    {"id": "D4", "name": "Dr. Ananya Verma", "specialty": "Neurology", "keywords": ["migraine", "nerve", "dizzy", "brain", "headache", "neuro"], "fee": 600},
    {"id": "D5", "name": "Dr. Karthik Reddy", "specialty": "Pediatrics & Gynecology", "keywords": ["child", "baby", "kid", "fever", "mother", "pregnancy"], "fee": 350},
    {"id": "D6", "name": "Dr. Meera Devi", "specialty": "Dermatology, Eye & Dental", "keywords": ["skin", "rash", "eye", "tooth", "dental", "allergy"], "fee": 350},
]

class BookingRequest(BaseModel):
    hospital_name: str
    patient_name: str
    age: int
    place: str
    mobile: str
    problem: str
    doctor_name: str
    date: str
    slot: str
    op_type: str
    amount_paid: int
    payment_id: str
    document_url: Optional[str] = ""

class StatusUpdateRequest(BaseModel):
    order_status: str
    prep_time: Optional[str] = None
    rider_name: Optional[str] = None
    rider_phone: Optional[str] = None
    prescription_notes: Optional[str] = None
    document_url: Optional[str] = None

def calc_distance_km(lat1, lon1, lat2, lon2):
    R = 6371.0
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2)**2
    return round(R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a)), 1)

@app.get("/")
def home():
    return {"message": "QuickOP Care Supabase PostgreSQL Backend is Live!"}

@app.get("/api/nearby-hospitals")
def get_nearby_hospitals(lat: float = None, lon: float = None, search: str = "", area: str = "Kakinada"):
    results = []
    for h in KAKINADA_HOSPITALS:
        dist = calc_distance_km(lat, lon, h["lat"], h["lon"]) if (lat and lon) else round(random.uniform(0.8, 4.5), 1)
        results.append({
            "id": h["id"],
            "name": h["name"],
            "location": h["location"],
            "distance": f"{dist} km",
            "dist_num": dist,
            "rating": h["rating"],
            "specialties": h["specialties"]
        })
    if search.strip():
        q = search.strip().lower()
        results = [h for h in results if q in h["name"].lower() or q in h["location"].lower() or any(q in s.lower() for s in h["specialties"])]
    results.sort(key=lambda x: x["dist_num"])
    return {"total_count": len(results), "area": area, "hospitals": results}

@app.get("/api/doctors/{hospital_id}")
def get_doctors(hospital_id: str, problem: str = ""):
    words = problem.lower().split()
    matched = [d for d in DOCTOR_POOL if any(w in d["keywords"] for w in words)]
    return matched if matched else DOCTOR_POOL[:3]

@app.post("/api/book-op")
def book_op(data: BookingRequest):
    prefix = "PH" if data.op_type == "Pharmacy" else "LB" if data.op_type == "Lab Test" else "OP"
    patient_id = f"{prefix}-{datetime.now().strftime('%y%m')}-{''.join(random.choices(string.digits, k=5))}"
    booking_time = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    pickup_otp = "".join(random.choices(string.digits, k=4))
    delivery_otp = "".join(random.choices(string.digits, k=4))
    rider_earning = 55 if data.op_type == "Pharmacy" else 75 if data.op_type == "Lab Test" else 0

    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        INSERT INTO bookings (
            "Patient_ID", "Booking_Time", "Hospital", "Patient_Name", "Age", "Place",
            "Mobile", "Problem", "Doctor", "Date", "Slot", "OP_Type", "Amount_Paid",
            "Payment_ID", "Order_Status", "Prep_Time", "Pickup_OTP", "Delivery_OTP",
            "Rider_Name", "Rider_Phone", "Rider_Earning", "Prescription_Notes", "Document_URL"
        ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
    """, (
        patient_id, booking_time, data.hospital_name, data.patient_name,
        data.age, data.place, str(data.mobile), data.problem, data.doctor_name,
        data.date, data.slot, data.op_type, data.amount_paid, data.payment_id,
        "PLACED", "15 mins", pickup_otp, delivery_otp, "", "", rider_earning,
        "", data.document_url or ""
    ))
    conn.commit()
    cur.close()
    conn.close()
    return {"status": "success", "patient_id": patient_id, "delivery_otp": delivery_otp}

@app.post("/api/orders/{patient_id}/status")
def update_order_status(patient_id: str, req: StatusUpdateRequest):
    conn = get_db()
    cur = conn.cursor()
    cur.execute(
        'UPDATE bookings SET "Order_Status" = %s WHERE UPPER("Patient_ID") = %s',
        (req.order_status, patient_id.strip().upper())
    )
    if cur.rowcount == 0:
        cur.close()
        conn.close()
        raise HTTPException(status_code=404, detail="Order not found")

    if req.prep_time is not None:
        cur.execute('UPDATE bookings SET "Prep_Time" = %s WHERE UPPER("Patient_ID") = %s', (req.prep_time, patient_id.strip().upper()))
    if req.rider_name is not None:
        cur.execute('UPDATE bookings SET "Rider_Name" = %s WHERE UPPER("Patient_ID") = %s', (req.rider_name, patient_id.strip().upper()))
    if req.rider_phone is not None:
        cur.execute('UPDATE bookings SET "Rider_Phone" = %s WHERE UPPER("Patient_ID") = %s', (req.rider_phone, patient_id.strip().upper()))
    if req.prescription_notes is not None:
        cur.execute('UPDATE bookings SET "Prescription_Notes" = %s WHERE UPPER("Patient_ID") = %s', (req.prescription_notes, patient_id.strip().upper()))
    if req.document_url is not None:
        cur.execute('UPDATE bookings SET "Document_URL" = %s WHERE UPPER("Patient_ID") = %s', (req.document_url, patient_id.strip().upper()))

    conn.commit()
    cur.close()
    conn.close()
    return {"status": "updated", "order_status": req.order_status}

@app.get("/api/patient/{patient_id}")
def get_patient(patient_id: str):
    conn = get_db()
    cur = conn.cursor()
    cur.execute('SELECT * FROM bookings WHERE UPPER("Patient_ID") = %s ORDER BY id DESC LIMIT 1', (patient_id.strip().upper(),))
    row = cur.fetchone()
    cur.close()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Booking / Patient ID not found")
    return dict(row)

@app.get("/api/all-bookings")
def get_all_bookings():
    conn = get_db()
    cur = conn.cursor()
    cur.execute('SELECT * FROM bookings ORDER BY id DESC')
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return [dict(r) for r in rows]

@app.get("/api/download-excel")
def download_excel():
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        SELECT "Patient_ID", "Booking_Time", "Hospital", "Patient_Name", "Age", "Place",
               "Mobile", "Problem", "Doctor", "Date", "Slot", "OP_Type", "Amount_Paid",
               "Payment_ID", "Order_Status", "Rider_Name", "Prescription_Notes"
        FROM bookings ORDER BY id DESC
    """)
    rows = cur.fetchall()
    cur.close()
    conn.close()

    df = pd.DataFrame([dict(r) for r in rows])
    df.to_excel(EXCEL_FILE, index=False)
    return FileResponse(EXCEL_FILE, filename="QuickOP_Master_Records.xlsx")
