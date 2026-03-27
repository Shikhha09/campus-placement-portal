import { useCallback, useEffect, useMemo, useState } from "react";
import SidebarLayout from "../components/SidebarLayout";
import { useAuth } from "../context/useAuth";
import { apiRequest } from "../services/api";
import StatusBadge from "../components/StatusBadge";

function CompanyDashboard() {
  const { token } = useAuth();
  const [message, setMessage] = useState("");
  const [jobData, setJobData] = useState({ title: "", description: "", skillsRequired: "", minCgpa: "" });
  const [myJobs, setMyJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState("");
  const [applicants, setApplicants] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [interviewData, setInterviewData] = useState({
    applicationId: "",
    round: "Round 1",
    scheduledAt: "",
    mode: "online",
    meetingLink: "",
    venue: "",
    notes: "",
  });

  const effectiveJobId = selectedJobId || myJobs[0]?._id || "";
  const selectedJob = useMemo(
    () => myJobs.find((j) => j._id === effectiveJobId) || null,
    [myJobs, effectiveJobId]
  );

  const applicantStats = (() => {
    const total = applicants.length;
    const selected = applicants.filter((a) => (a.status || "").toLowerCase() === "selected").length;
    const shortlisted = applicants.filter((a) => (a.status || "").toLowerCase() === "shortlisted").length;
    return { total, selected, shortlisted };
  })();

  const postJob = async (e) => {
    e.preventDefault();
    try {
      await apiRequest("/jobs", {
        method: "POST",
        token,
        body: {
          ...jobData,
          minCgpa: Number(jobData.minCgpa || 0),
          skillsRequired: jobData.skillsRequired.split(",").map((s) => s.trim()).filter(Boolean),
        },
      });
      setMessage("Job posted.");
      const data = await apiRequest("/jobs/mine", { token });
      setMyJobs(data.jobs);
      if (!selectedJobId && data.jobs.length) setSelectedJobId(data.jobs[0]._id);
      setJobData({ title: "", description: "", skillsRequired: "", minCgpa: "" });
    } catch (err) {
      setMessage(err.message);
    }
  };

  const loadMyJobs = useCallback(async () => {
    try {
      const data = await apiRequest("/jobs/mine", { token });
      setMyJobs(data.jobs);
    } catch (err) {
      setMessage(err.message);
    }
  }, [token]);

  const loadApplicants = useCallback(async (jobId) => {
    if (!jobId) return;
    try {
      const data = await apiRequest(`/applications/job/${jobId}`, { token });
      setApplicants(data.applications);
    } catch (err) {
      setMessage(err.message);
    }
  }, [token]);

  const shortlist = useCallback(async () => {
    if (!effectiveJobId) return;
    try {
      await apiRequest(`/ai/shortlist/${effectiveJobId}`, { method: "POST", token });
      setMessage("AI shortlist done.");
      await loadApplicants(effectiveJobId);
    } catch (err) {
      setMessage(err.message);
    }
  }, [effectiveJobId, loadApplicants, token]);

  const moveStatus = useCallback(
    async (applicationId, status) => {
      try {
        await apiRequest(`/applications/${applicationId}/status`, {
          method: "PATCH",
          token,
          body: { status },
        });
        if (effectiveJobId) await loadApplicants(effectiveJobId);
      } catch (err) {
        setMessage(err.message);
      }
    },
    [effectiveJobId, loadApplicants, token]
  );

  const loadInterviews = useCallback(async () => {
    try {
      const data = await apiRequest("/interviews/company", { token });
      setInterviews(data.interviews);
    } catch (err) {
      setMessage(err.message);
    }
  }, [token]);

  const scheduleInterview = useCallback(
    async (e) => {
      e.preventDefault();
      if (!interviewData.applicationId) {
        setMessage("Pick an applicant to schedule interview.");
        return;
      }
      if (!interviewData.scheduledAt) {
        setMessage("Select interview date/time.");
        return;
      }

      try {
        await apiRequest("/interviews", { method: "POST", token, body: interviewData });
        setMessage("Interview scheduled.");
        setInterviewData((prev) => ({
          ...prev,
          scheduledAt: "",
          meetingLink: "",
          venue: "",
          notes: "",
        }));
        await loadInterviews();
      } catch (err) {
        setMessage(err.message);
      }
    },
    [interviewData, loadInterviews, token]
  );

  const startScheduleForApplicant = useCallback((app) => {
    setInterviewData((prev) => ({
      ...prev,
      applicationId: app._id,
      round: "Round 1",
      mode: "online",
    }));
    setMessage(`Scheduling for ${app.studentId?.name || "student"}...`);
  }, []);

  const timelineForStatus = (status) => {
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

  useEffect(() => {
    if (!token) return;
    const t = setTimeout(() => {
      loadMyJobs();
      loadInterviews();
    }, 0);
    return () => clearTimeout(t);
  }, [loadInterviews, loadMyJobs, token]);
  
  useEffect(() => {
    if (!effectiveJobId) return;
    const t = setTimeout(() => {
      loadApplicants(effectiveJobId);
    }, 0);
    return () => clearTimeout(t);
  }, [effectiveJobId, loadApplicants]);

  return (
    <SidebarLayout title="Company Dashboard">
      {message ? <p className="info">{message}</p> : null}
      <section className="card">
        <div className="stats-grid">
          <div>
            <p style={{ margin: 0, opacity: 0.8 }}>Total Jobs</p>
            <p style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>{myJobs.length}</p>
          </div>
          <div>
            <p style={{ margin: 0, opacity: 0.8 }}>Applicants</p>
            <p style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>{applicantStats.total}</p>
          </div>
          <div>
            <p style={{ margin: 0, opacity: 0.8 }}>Shortlisted</p>
            <p style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>{applicantStats.shortlisted}</p>
          </div>
          <div>
            <p style={{ margin: 0, opacity: 0.8 }}>Selected</p>
            <p style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>{applicantStats.selected}</p>
          </div>
        </div>
      </section>

      <div className="grid two">
        <section className="card">
          <h3>Post Job</h3>
          <form onSubmit={postJob}>
            <input placeholder="Title" value={jobData.title} onChange={(e) => setJobData({ ...jobData, title: e.target.value })} />
            <textarea placeholder="Description" value={jobData.description} onChange={(e) => setJobData({ ...jobData, description: e.target.value })} />
            <input placeholder="Skills comma-separated" value={jobData.skillsRequired} onChange={(e) => setJobData({ ...jobData, skillsRequired: e.target.value })} />
            <input placeholder="Min CGPA" value={jobData.minCgpa} onChange={(e) => setJobData({ ...jobData, minCgpa: e.target.value })} />
            <button type="submit">Post Job</button>
          </form>
        </section>

        <section className="card">
          <h3>Jobs & Applicants</h3>
          <p style={{ margin: 0, opacity: 0.8 }}>Click a job to load applicants instantly.</p>
          {selectedJob ? (
            <p style={{ margin: 0, opacity: 0.85 }}>
              Selected: <strong>{selectedJob.title}</strong>
            </p>
          ) : null}
          <div className="table-wrap" style={{ marginTop: 10 }}>
            <table>
              <thead>
                <tr>
                  <th>Job Title</th>
                  <th>Status</th>
                  <th>Job ID</th>
                </tr>
              </thead>
              <tbody>
                {myJobs.map((j) => (
                  <tr
                    key={j._id}
                    className={j._id === effectiveJobId ? "row-selected clickable-row" : "clickable-row"}
                    onClick={() => setSelectedJobId(j._id)}
                    role="button"
                    tabIndex={0}
                  >
                    <td>{j.title}</td>
                    <td>{j.status}</td>
                    <td>{j._id}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="row">
            <button onClick={shortlist} disabled={!effectiveJobId}>
              Run AI Shortlist
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Status</th>
                  <th>AI Score</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applicants.map((a) => (
                  <tr key={a._id}>
                    <td>
                      <div style={{ fontWeight: 800 }}>{a.studentId?.name || "Unknown"}</div>
                      <div style={{ opacity: 0.75, fontSize: 12 }}>{a.studentId?.email || ""}</div>
                    </td>
                    <td>
                      <div style={{ display: "grid", gap: 6 }}>
                        <StatusBadge status={a.status} />
                        {timelineForStatus(a.status)}
                      </div>
                    </td>
                    <td>{a.aiScore}</td>
                    <td>
                      <div className="row">
                        <button onClick={() => startScheduleForApplicant(a)}>Schedule</button>
                        <button onClick={() => moveStatus(a._id, "round1")}>Round 1</button>
                        <button onClick={() => moveStatus(a._id, "round2")}>Round 2</button>
                        <button onClick={() => moveStatus(a._id, "selected")}>Select</button>
                        <button onClick={() => moveStatus(a._id, "rejected")}>Reject</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <section className="card">
        <h3>Interview Scheduler</h3>
        <form onSubmit={scheduleInterview}>
          <p style={{ margin: 0, opacity: 0.85 }}>
            Applicant:{" "}
            <strong>
              {interviewData.applicationId
                ? applicants.find((x) => x._id === interviewData.applicationId)?.studentId?.name || "Selected applicant"
                : "Not selected"}
            </strong>
          </p>
          <input placeholder="Round" value={interviewData.round} onChange={(e) => setInterviewData({ ...interviewData, round: e.target.value })} />
          <input type="datetime-local" value={interviewData.scheduledAt} onChange={(e) => setInterviewData({ ...interviewData, scheduledAt: e.target.value })} />
          <select value={interviewData.mode} onChange={(e) => setInterviewData({ ...interviewData, mode: e.target.value })}>
            <option value="online">online</option><option value="offline">offline</option>
          </select>
          <input placeholder="Meeting Link" value={interviewData.meetingLink} onChange={(e) => setInterviewData({ ...interviewData, meetingLink: e.target.value })} />
          <input placeholder="Venue" value={interviewData.venue} onChange={(e) => setInterviewData({ ...interviewData, venue: e.target.value })} />
          <textarea placeholder="Notes" value={interviewData.notes} onChange={(e) => setInterviewData({ ...interviewData, notes: e.target.value })} />
          <button type="submit">Schedule Interview</button>
        </form>
        <div className="table-wrap" style={{ marginTop: 12 }}>
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Job</th>
                <th>Round</th>
                <th>Scheduled At</th>
              </tr>
            </thead>
            <tbody>
              {interviews.map((i) => (
                <tr key={i._id}>
                  <td>{i.studentId?.name || "Unknown"}</td>
                  <td>{i.jobId?.title || "Unknown"}</td>
                  <td>{i.round}</td>
                  <td>{new Date(i.scheduledAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </SidebarLayout>
  );
}

export default CompanyDashboard;
