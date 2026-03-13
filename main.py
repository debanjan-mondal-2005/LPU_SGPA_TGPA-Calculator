from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel, field_validator
from typing import List

app = FastAPI(title="LPU SGPA & CGPA Calculator")

app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")


# --------------- Grading Logic ---------------

def get_grade_info(marks: float) -> dict:
    """Return grade and grade point based on LPU grading system."""
    if marks >= 90:
        return {"grade": "O", "grade_point": 10}
    elif marks >= 80:
        return {"grade": "A+", "grade_point": 9}
    elif marks >= 70:
        return {"grade": "A", "grade_point": 8}
    elif marks >= 60:
        return {"grade": "B+", "grade_point": 7}
    elif marks >= 50:
        return {"grade": "B", "grade_point": 6}
    elif marks >= 40:
        return {"grade": "C", "grade_point": 5}
    else:
        return {"grade": "F", "grade_point": 0}


# --------------- Pydantic Models ---------------

class Subject(BaseModel):
    name: str
    credits: float
    marks: float

    @field_validator("credits")
    @classmethod
    def credits_positive(cls, v):
        if v <= 0:
            raise ValueError("Credits must be greater than 0")
        return v

    @field_validator("marks")
    @classmethod
    def marks_range(cls, v):
        if v < 0 or v > 100:
            raise ValueError("Marks must be between 0 and 100")
        return v


class SGPARequest(BaseModel):
    subjects: List[Subject]

    @field_validator("subjects")
    @classmethod
    def at_least_one(cls, v):
        if len(v) == 0:
            raise ValueError("At least one subject is required")
        return v


class SemesterForCGPA(BaseModel):
    semester_number: int
    sgpa: float
    total_credits: float


class CGPARequest(BaseModel):
    semesters: List[SemesterForCGPA]

    @field_validator("semesters")
    @classmethod
    def at_least_one(cls, v):
        if len(v) == 0:
            raise ValueError("At least one semester is required")
        return v


# --------------- Routes ---------------

@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})


@app.post("/calculate-sgpa")
async def calculate_sgpa(payload: SGPARequest):
    results = []
    total_credit_points = 0.0
    total_credits = 0.0

    for subj in payload.subjects:
        info = get_grade_info(subj.marks)
        credit_points = info["grade_point"] * subj.credits
        total_credit_points += credit_points
        total_credits += subj.credits
        results.append({
            "name": subj.name,
            "marks": subj.marks,
            "grade": info["grade"],
            "grade_point": info["grade_point"],
            "credits": subj.credits,
            "credit_points": round(credit_points, 2),
        })

    sgpa = round(total_credit_points / total_credits, 2) if total_credits else 0

    return JSONResponse({
        "subjects": results,
        "total_credits": total_credits,
        "total_credit_points": round(total_credit_points, 2),
        "sgpa": sgpa,
    })


@app.post("/calculate-cgpa")
async def calculate_cgpa(payload: CGPARequest):
    total_weighted = 0.0
    total_credits = 0.0
    semester_results = []

    for sem in payload.semesters:
        weighted = sem.sgpa * sem.total_credits
        total_weighted += weighted
        total_credits += sem.total_credits
        semester_results.append({
            "semester_number": sem.semester_number,
            "sgpa": sem.sgpa,
            "total_credits": sem.total_credits,
            "weighted_points": round(weighted, 2),
        })

    cgpa = round(total_weighted / total_credits, 2) if total_credits else 0
    percentage = round(cgpa * 10, 2)

    return JSONResponse({
        "semesters": semester_results,
        "total_credits": total_credits,
        "cgpa": cgpa,
        "percentage": percentage,
    })


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
