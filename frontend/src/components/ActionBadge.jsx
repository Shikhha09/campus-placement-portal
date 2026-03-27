const actionMeta = {
  USER_APPROVED: { label: "User Approved", className: "badge badge-action-approved" },
  STUDENT_PROFILE_UPDATED: { label: "Profile Updated", className: "badge badge-action-profile" },
  RESUME_UPLOADED: { label: "Resume Parsed", className: "badge badge-action-resume" },
  JOB_APPLIED: { label: "Job Applied", className: "badge badge-action-applied" },
  APPLICATION_STATUS_UPDATED: {
    label: "Status Updated",
    className: "badge badge-action-status",
  },
  INTERVIEW_SCHEDULED: { label: "Interview Scheduled", className: "badge badge-action-interview" },
};

function normalize(action) {
  return (action || "").toString().trim();
}

export default function ActionBadge({ action }) {
  const key = normalize(action);
  const meta = actionMeta[key] || { label: action || "Unknown", className: "badge badge-default" };
  return <span className={meta.className}>{meta.label}</span>;
}

