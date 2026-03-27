from fastapi import FastAPI
from pydantic import BaseModel
from typing import List

app = FastAPI(title="Campus AI Shortlisting Service")


class JobPayload(BaseModel):
    title: str
    description: str
    skillsRequired: List[str]
    minCgpa: float = 0


class CandidatePayload(BaseModel):
    applicationId: str
    studentId: str
    name: str
    cgpa: float = 0
    skills: List[str] = []
    resumeText: str = ""


class ShortlistRequest(BaseModel):
    job: JobPayload
    candidates: List[CandidatePayload]


def calculate_score(job: JobPayload, candidate: CandidatePayload) -> float:
    required = {s.lower().strip() for s in job.skillsRequired if s.strip()}
    student = {s.lower().strip() for s in candidate.skills if s.strip()}
    if not required:
        skill_score = 50.0
    else:
        skill_score = (len(required.intersection(student)) / len(required)) * 100

    cgpa_score = min(100.0, (candidate.cgpa / 10.0) * 100.0)
    final = (0.7 * skill_score) + (0.3 * cgpa_score)
    return round(final, 2)


@app.get("/health")
def health():
    return {"ok": True, "service": "ai-service"}


@app.post("/shortlist")
def shortlist(req: ShortlistRequest):
    ranked = []
    for candidate in req.candidates:
        score = calculate_score(req.job, candidate)
        ranked.append(
            {
                "applicationId": candidate.applicationId,
                "studentId": candidate.studentId,
                "name": candidate.name,
                "score": score,
                "matchPercent": score,
            }
        )

    ranked.sort(key=lambda x: x["score"], reverse=True)
    return {"ranked": ranked}
