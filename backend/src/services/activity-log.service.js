import ActivityLog from "../models/ActivityLog.js";

export const createActivityLog = async ({
  actorId,
  actorRole,
  action,
  targetType,
  targetId,
  details = "",
}) => {
  if (!actorId || !action || !targetType || !targetId) return;
  await ActivityLog.create({
    actorId,
    actorRole: actorRole || "unknown",
    action,
    targetType,
    targetId: String(targetId),
    details,
  });
};
