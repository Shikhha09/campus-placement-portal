const roleMeta = {
  admin: { label: "Admin", className: "badge badge-role-admin" },
  company: { label: "Company", className: "badge badge-role-company" },
  student: { label: "Student", className: "badge badge-role-student" },
};

function normalize(role) {
  return (role || "").toString().toLowerCase().trim();
}

export default function RoleBadge({ role }) {
  const key = normalize(role);
  const meta = roleMeta[key] || { label: role || "Unknown", className: "badge badge-default" };
  return <span className={meta.className}>{meta.label}</span>;
}

