const statusMeta = {
  applied: { label: "Applied", className: "badge badge-applied" },
  shortlisted: { label: "Shortlisted", className: "badge badge-shortlisted" },
  round1: { label: "Round 1", className: "badge badge-round1" },
  round2: { label: "Round 2", className: "badge badge-round2" },
  selected: { label: "Selected", className: "badge badge-selected" },
  rejected: { label: "Rejected", className: "badge badge-rejected" },
};

function normalize(status) {
  return (status || "").toString().toLowerCase().trim();
}

export default function StatusBadge({ status }) {
  const key = normalize(status);
  const meta = statusMeta[key] || { label: status || "Unknown", className: "badge badge-default" };
  return <span className={meta.className}>{meta.label}</span>;
}

