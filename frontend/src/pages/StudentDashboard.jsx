import { useCallback, useEffect, useMemo, useState } from "react";
import SidebarLayout from "../components/SidebarLayout";
import { useAuth } from "../context/useAuth";
import { apiRequest } from "../services/api";
import StatusBadge from "../components/StatusBadge";

const skillBank = ["react", "nodejs", "express", "mongodb", "python", "sql", "java", "data structures"];

function StudentDashboard() {
  const { token } = useAuth();
  const [message, setMessage] = useState("");
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [skillGapJobId, setSkillGapJobId] = useState("");
  const [skillGap, setSkillGap] = useState(null);
  const [profile, setProfile] = useState({ cgpa: "", skills: "", resumeText: "" });
  const [resumeFile, setResumeFile] = useState(null);

  const extractedSkills = useMemo(() => {
    const text = profile.resumeText.toLowerCase();
    return skillBank.filter((s) => text.includes(s));
  }, [profile.resumeText]);

  const loadJobs = useCallback(async () => {
    try {
      const data = await apiRequest("/jobs", { token });
      setJobs(data.jobs);
    } catch (e) {
      setMessage(e.message);
    }
  }, [token]);

  const loadApps = useCallback(async () => {
    try {
      const data = await apiRequest("/applications/mine", { token });
      setApplications(data.applications);
    } catch (e) {
      setMessage(e.message);
    }
  }, [token]);

  const loadInterviews = useCallback(async () => {
    try {
      const data = await apiRequest("/interviews/student", { token });
      setInterviews(data.interviews);
    } catch (e) {
      setMessage(e.message);
    }
  }, [token]);

  const loadRecommendations = useCallback(async () => {
    try {
      const data = await apiRequest("/jobs/recommended", { token });
      setRecommendedJobs(data.jobs);
    } catch (e) {
      setMessage(e.message);
    }
  }, [token]);

  const analyzeGap = useCallback(async () => {
    try {
      const data = await apiRequest(`/jobs/${skillGapJobId}/skill-gap`, { token });
      setSkillGap(data.analysis);
    } catch (e) {
      setMessage(e.message);
    }
  }, [skillGapJobId, token]);

  const saveProfile = useCallback(
    async (e) => {
      e.preventDefault();
      try {
        await apiRequest("/auth/student-profile", {
          method: "PATCH",
          token,
          body: {
            cgpa: Number(profile.cgpa || 0),
            skills: profile.skills.split(",").map((s) => s.trim()).filter(Boolean),
            resumeText: profile.resumeText,
          },
        });
        setMessage("Profile updated.");
      } catch (e2) {
        setMessage(e2.message);
      }
    },
    [profile.cgpa, profile.resumeText, profile.skills, token]
  );

  const applyToJob = useCallback(
    async (jobId) => {
      try {
        await apiRequest("/applications", { method: "POST", token, body: { jobId } });
        setMessage("Applied successfully.");
        await loadApps();
      } catch (e) {
        setMessage(e.message);
      }
    },
    [loadApps, token]
  );

  const uploadResume = useCallback(async () => {
    if (!resumeFile) return setMessage("Choose resume first.");
    try {
      const form = new FormData();
      form.append("resume", resumeFile);
      const data = await apiRequest("/auth/student-resume", {
        method: "PATCH",
        token,
        body: form,
        isForm: true,
      });
      setProfile((p) => ({ ...p, resumeText: data.user.resumeText || "" }));
      setMessage("Resume uploaded.");
    } catch (e) {
      setMessage(e.message);
    }
  }, [resumeFile, token]);

  useEffect(() => {
    if (!token) return;
    const t = setTimeout(() => {
      Promise.all([loadJobs(), loadApps(), loadInterviews()]).catch((e) => setMessage(e.message));
    }, 0);
    return () => clearTimeout(t);
  }, [loadApps, loadInterviews, loadJobs, token]);

  const timeline = (status) => {
    const current = (status || "").toString().toLowerCase().trim();
    const rejected = current === "rejected";
    const steps = ["applied", "shortlisted", "round1", "round2", "selected"];
    const stepLabels = { applied: "Applied", shortlisted: "Short.", round1: "R1", round2: "R2", selected: "Selected" };
    const stepClasses = { applied: "badge-applied", shortlisted: "badge-shortlisted", round1: "badge-round1", round2: "badge-round2", selected: "badge-selected" };
    const currentIndex = steps.indexOf(current);

    return (
      <div className="timeline">
        {steps.map((s, idx) => {
          const isCompleted = !rejected && idx <= currentIndex;
          return (
            <span key={s} className={`badge ${isCompleted ? stepClasses[s] : "badge-default"} timeline-step`}>
              {stepLabels[s]}
            </span>
          );
        })}
        {rejected ? <span className="badge badge-rejected timeline-step">Rejected</span> : null}
      </div>
    );
  };

  const applicationStats = useMemo(() => {
    const total = applications.length;
    const selected = applications.filter((a) => (a.status || "").toLowerCase() === "selected").length;
    const rejected = applications.filter((a) => (a.status || "").toLowerCase() === "rejected").length;
    return { total, selected, rejected };
  }, [applications]);

  return (
    <SidebarLayout title="Student Dashboard">
      {message ? <p className="info">{message}</p> : null}
      <section className="card">
        <div className="stats-grid">
          <div>
            <p style={{ margin: 0, opacity: 0.8 }}>Total Applications</p>
            <p style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>{applicationStats.total}</p>
          </div>
          <div>
            <p style={{ margin: 0, opacity: 0.8 }}>Selected</p>
            <p style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>{applicationStats.selected}</p>
          </div>
          <div>
            <p style={{ margin: 0, opacity: 0.8 }}>Rejected</p>
            <p style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>{applicationStats.rejected}</p>
          </div>
          <div>
            <p style={{ margin: 0, opacity: 0.8 }}>Upcoming Interviews</p>
            <p style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>{interviews.length}</p>
          </div>
        </div>
      </section>

      <div className="grid two">
        <section className="card">
          <h3>Jobs & Apply</h3>
          <p style={{ margin: 0, opacity: 0.8 }}>Browse jobs and apply instantly.</p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Skills</th>
                  <th>CGPA</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((j) => (
                  <tr key={j._id}>
                    <td>{j.title}</td>
                    <td>{j.skillsRequired.join(", ")}</td>
                    <td>{j.minCgpa}</td>
                    <td>
                      <button onClick={() => applyToJob(j._id)}>Apply Now</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card">
          <div className="row">
            <h3 style={{ margin: 0 }}>My Applications</h3>
          </div>
          <div className="row">
            <button onClick={loadApps}>Load Applications</button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Job</th>
                  <th>Status</th>
                  <th>AI Score</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((a) => (
                  <tr key={a._id}>
                    <td>{a.jobId?.title || "Unknown"}</td>
                    <td>
                      <StatusBadge status={a.status} />
                    </td>
                    <td>{timeline(a.status)}</td>
                    <td>{a.aiScore}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3 style={{ marginTop: 14 }}>Upcoming Interviews</h3>
          <div className="row">
            <button onClick={loadInterviews}>Load Interviews</button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Job</th>
                  <th>Round</th>
                  <th>Scheduled At</th>
                  <th>Mode</th>
                </tr>
              </thead>
              <tbody>
                {interviews.map((i) => (
                  <tr key={i._id}>
                    <td>{i.jobId?.title || "Unknown"}</td>
                    <td>{i.round}</td>
                    <td>{new Date(i.scheduledAt).toLocaleString()}</td>
                    <td>{i.mode}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <div className="grid two">
        <section className="card">
          <h3>Resume & Profile</h3>
          <form onSubmit={saveProfile}>
            <input placeholder="CGPA" value={profile.cgpa} onChange={(e) => setProfile({ ...profile, cgpa: e.target.value })} />
            <input placeholder="Skills comma-separated" value={profile.skills} onChange={(e) => setProfile({ ...profile, skills: e.target.value })} />
            <textarea
              placeholder="Resume text"
              value={profile.resumeText}
              onChange={(e) => setProfile({ ...profile, resumeText: e.target.value })}
            />
            <button type="submit">Save Profile</button>
          </form>
          <input type="file" onChange={(e) => setResumeFile(e.target.files?.[0] || null)} />
          <button onClick={uploadResume}>Upload Resume</button>
          <div className="resume-preview">
            <strong>Resume Preview:</strong>{" "}
            {profile.resumeText.slice(0, 240) || "No resume text yet."}
          </div>
          <div style={{ display: "grid", gap: 8 }}>
            <strong>Extracted Skills:</strong>
            <div className="skill-chips">
              {extractedSkills.length ? (
                extractedSkills.map((s) => (
                  <span key={s} className="badge badge-default">
                    {s}
                  </span>
                ))
              ) : (
                <span style={{ opacity: 0.75 }}>No known skills detected yet.</span>
              )}
            </div>
          </div>
        </section>

        <section className="card">
          <h3>AI Suggestions</h3>
          <button onClick={loadRecommendations}>Load Recommended Jobs</button>
          <div className="table-wrap" style={{ marginTop: 10 }}>
            <table>
              <thead>
                <tr>
                  <th>Job</th>
                  <th>Recommendation</th>
                  <th>CGPA Eligible</th>
                </tr>
              </thead>
              <tbody>
                {recommendedJobs.map((j) => (
                  <tr key={j._id}>
                    <td>{j.title}</td>
                    <td>{j.recommendationScore}%</td>
                    <td>{j.cgpaEligible ? "Yes" : "No"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <input placeholder="Job ID for Skill Gap" value={skillGapJobId} onChange={(e) => setSkillGapJobId(e.target.value)} />
          <button onClick={analyzeGap}>Analyze Skill Gap</button>
          {skillGap ? <p>Match {skillGap.matchPercent}% | Missing: {skillGap.missingSkills.join(", ") || "None"}</p> : null}
        </section>
      </div>
    </SidebarLayout>
  );
}

export default StudentDashboard;
