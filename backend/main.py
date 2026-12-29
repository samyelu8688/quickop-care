from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import Optional
import pandas as pd
import os, random, string, math
from datetime import datetime

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

EXCEL_FILE = "hospital_op_records.xlsx"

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

COLUMNS = [
    "Patient_ID", "Booking_Time", "Hospital", "Patient_Name", "Age", "Place",
    "Mobile", "Problem", "Doctor", "Date", "Slot", "OP_Type", "Amount_Paid",
    "Payment_ID", "Order_Status", "Prep_Time", "Pickup_OTP", "Delivery_OTP",
    "Rider_Name", "Rider_Phone", "Rider_Earning", "Prescription_Notes", "Document_URL"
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

def load_df():
    if not os.path.exists(EXCEL_FILE):
        return pd.DataFrame(columns=COLUMNS)
    df = pd.read_excel(EXCEL_FILE).fillna("")
    for col in COLUMNS:
        if col not in df.columns:
            df[col] = ""
    return df

def save_df(df):
    df.to_excel(EXCEL_FILE, index=False)

def calc_distance_km(lat1, lon1, lat2, lon2):
    R = 6371.0
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2)**2
    return round(R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a)), 1)

@app.get("/")
def home():
    return {"message": "QuickOP Care Marketplace + Digital Rx Backend Running!"}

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
    pickup_otp = "".join(random.choices(string.digits, k=4))
    delivery_otp = "".join(random.choices(string.digits, k=4))
    rider_earning = 55 if data.op_type == "Pharmacy" else 75 if data.op_type == "Lab Test" else 0

    record = {
        "Patient_ID": patient_id,
        "Booking_Time": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "Hospital": data.hospital_name,
        "Patient_Name": data.patient_name,
        "Age": data.age,
        "Place": data.place,
        "Mobile": str(data.mobile),
        "Problem": data.problem,
        "Doctor": data.doctor_name,
        "Date": data.date,
        "Slot": data.slot,
        "OP_Type": data.op_type,
        "Amount_Paid": data.amount_paid,
        "Payment_ID": data.payment_id,
        "Order_Status": "PLACED",
        "Prep_Time": "15 mins",
        "Pickup_OTP": pickup_otp,
        "Delivery_OTP": delivery_otp,
        "Rider_Name": "",
        "Rider_Phone": "",
        "Rider_Earning": rider_earning,
        "Prescription_Notes": "",
        "Document_URL": data.document_url or ""
    }

    df = load_df()
    df = pd.concat([df, pd.DataFrame([record])], ignore_index=True)
    save_df(df)
    return {"status": "success", "patient_id": patient_id, "delivery_otp": delivery_otp}

@app.post("/api/orders/{patient_id}/status")
def update_order_status(patient_id: str, req: StatusUpdateRequest):
    df = load_df()
    mask = df["Patient_ID"].str.upper() == patient_id.strip().upper()
    if not mask.any():
        raise HTTPException(status_code=404, detail="Order not found")

    df.loc[mask, "Order_Status"] = req.order_status
    if req.prep_time is not None:
        df.loc[mask, "Prep_Time"] = req.prep_time
    if req.rider_name is not None:
        df.loc[mask, "Rider_Name"] = req.rider_name
    if req.rider_phone is not None:
        df.loc[mask, "Rider_Phone"] = req.rider_phone
    if req.prescription_notes is not None:
        df.loc[mask, "Prescription_Notes"] = req.prescription_notes
    if req.document_url is not None:
        df.loc[mask, "Document_URL"] = req.document_url

    save_df(df)
    return {"status": "updated", "order_status": req.order_status}

@app.get("/api/patient/{patient_id}")
def get_patient(patient_id: str):
    df = load_df()
    match = df[df["Patient_ID"].str.upper() == patient_id.strip().upper()]
    if match.empty:
        raise HTTPException(status_code=404, detail="Booking / Patient ID not found")
    return match.iloc[-1].to_dict()

@app.get("/api/all-bookings")
def get_all_bookings():
    df = load_df()
    if df.empty:
        return []
    return df.iloc[::-1].to_dict(orient="records")

@app.get("/api/download-excel")
def download_excel():
    df = load_df()
    save_df(df)
    return FileResponse(EXCEL_FILE, filename="QuickOP_Master_Records.xlsx")
