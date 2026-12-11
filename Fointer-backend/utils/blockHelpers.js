import UserBlock from "../models/userBlock.js";

/**
 * Users this viewer must not see in feed/search/profile lists:
 * people they blocked + people who blocked them.
 */
export const getBlockedUserIds = async (userId) => {
  if (!userId) return [];
  const id = String(userId);
  const rows = await UserBlock.find({
    $or: [{ blocker: id }, { blocked: id }],
  })
    .select("blocker blocked")
    .lean();

  const ids = new Set();
  for (const row of rows) {
    const blocker = String(row.blocker);
    const blocked = String(row.blocked);
    if (blocker === id) ids.add(blocked);
    else if (blocked === id) ids.add(blocker);
  }
  return [...ids];
};

/**
 * AND `author: { $nin: blockedIds }` onto a Mongo filter.
 * Pass `{ skip: true }` for mine-only queries.
 */
export const excludeBlockedAuthors = (
  filter,
  blockedIds,
  { skip = false } = {}
) => {
  if (skip || !filter || !blockedIds?.length) return filter;

  const clause = { author: { $nin: blockedIds } };
  if (Array.isArray(filter.$and)) {
    filter.$and.push(clause);
    return filter;
  }
  if (filter.$or) {
    const base = { ...filter };
    Object.keys(filter).forEach((key) => delete filter[key]);
    filter.$and = [base, clause];
    return filter;
  }
  Object.assign(filter, clause);
  return filter;
};
