# LPU SGPA & CGPA Calculator

A full-stack web application for calculating **SGPA** (Semester Grade Point Average) and **CGPA** (Cumulative Grade Point Average) based on the official **Lovely Professional University** grading system.

Built with **FastAPI** (Python) on the backend and a modern glassmorphism UI on the frontend.

---

## Features

- **SGPA Calculator** — Enter subjects, credits, and marks to get your semester GPA instantly.
- **CGPA Calculator** — Combine multiple semester SGPAs to compute your cumulative GPA and percentage.
- **LPU Grading System** — Automatic grade and grade-point mapping as per LPU rules.
- **Dynamic Form Fields** — Subject input rows are generated based on the number you enter.
- **Result Table** — Detailed breakdown showing subject name, marks, grade, grade point, credits, and weighted points.
- **SGPA Progress Bar** — Visual indicator of your SGPA out of 10.
- **SGPA Trend Chart** — Line chart (Chart.js) showing your SGPA across saved semesters.
- **History & Local Storage** — Semester results are saved in the browser so you can track progress over time.
- **PDF Export** — Download your SGPA result as a PDF.
- **Dark Mode** — Toggle between dark and light themes.
- **Fully Responsive** — Works on desktop, tablet, and mobile.

---

## LPU Grading System

| Marks     | Grade | Grade Point |
|-----------|-------|-------------|
| 90 – 100  | O     | 10          |
| 80 – 89   | A+    | 9           |
| 70 – 79   | A     | 8           |
| 60 – 69   | B+    | 7           |
| 50 – 59   | B     | 6           |
| 40 – 49   | C     | 5           |
| Below 40  | F     | 0           |

**SGPA** = Σ(Grade Point × Credit) / Σ(Credits)

**CGPA** = Σ(SGPA × Semester Credits) / Σ(Total Credits)

**Percentage** = CGPA × 10

---

## Tech Stack

| Layer    | Technology                        |
|----------|-----------------------------------|
| Backend  | Python, FastAPI, Pydantic         |
| Frontend | HTML5, CSS3, JavaScript (vanilla) |
| Charts   | Chart.js                          |
| PDF      | html2pdf.js                       |
| Icons    | Font Awesome                      |
| Font     | Inter (Google Fonts)              |

---

## Project Structure

```
LPU_CGPA_SGPA_TGPA_Calculator/
├── main.py              # FastAPI backend (routes, grading logic, validation)
├── templates/
│   └── index.html       # Frontend HTML
├── static/
│   ├── style.css        # Glassmorphism UI, animations, responsive layout
│   └── script.js        # Client-side logic, Chart.js, PDF export, localStorage
├── LICENSE
└── README.md
```

---

## Getting Started

### Prerequisites

- Python 3.9 or higher

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/debanjan-mondal-2005/LPU_SGPA_TGPA-Calculator.git
   cd LPU_SGPA_TGPA-Calculator
   ```

2. **Create a virtual environment and install dependencies**

   ```bash
   python -m venv venv
   ```

   Activate the environment:

   - **Windows**: `venv\Scripts\activate`
   - **macOS / Linux**: `source venv/bin/activate`

   Install packages:

   ```bash
   pip install fastapi uvicorn jinja2 python-multipart
   ```

3. **Run the application**

   ```bash
   uvicorn main:app --reload
   ```

4. **Open in your browser**

   ```
   http://127.0.0.1:8000
   ```

---

## API Endpoints

### `POST /calculate-sgpa`

**Request body:**

```json
{
  "subjects": [
    { "name": "Java", "credits": 4, "marks": 85 },
    { "name": "DBMS", "credits": 3, "marks": 72 }
  ]
}
```

**Response:**

```json
{
  "subjects": [
    { "name": "Java", "marks": 85, "grade": "A+", "grade_point": 9, "credits": 4, "credit_points": 36 },
    { "name": "DBMS", "marks": 72, "grade": "A", "grade_point": 8, "credits": 3, "credit_points": 24 }
  ],
  "total_credits": 7,
  "total_credit_points": 60,
  "sgpa": 8.57
}
```

### `POST /calculate-cgpa`

**Request body:**

```json
{
  "semesters": [
    { "semester_number": 1, "sgpa": 8.5, "total_credits": 22 },
    { "semester_number": 2, "sgpa": 9.0, "total_credits": 24 }
  ]
}
```

**Response:**

```json
{
  "semesters": [ ... ],
  "total_credits": 46,
  "cgpa": 8.76,
  "percentage": 87.6
}
```

---

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
