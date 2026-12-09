import mongoose from "mongoose";
import AnalyticsEvent from "../models/analyticsEvent.js";
import AnalyticsSessionDay from "../models/analyticsSessionDay.js";
import AnalyticsDaily from "../models/analyticsDaily.js";
import User from "../models/user.js";
import { sendServerError } from "../utils/safeError.js";
import { parseObjectIdInput } from "../utils/shortCode.js";
import {
  listDayKeysInclusive,
  normalizePlatform,
  normalizeSessionId,
  parseDayKey,
  sanitizeAnalyticsPath,
  sanitizeReferrer,
  utcDayKey,
} from "../utils/analyticsHelpers.js";

const defaultRange = () => {
  const to = utcDayKey();
  const fromDate = new Date(`${to}T00:00:00.000Z`);
  fromDate.setUTCDate(fromDate.getUTCDate() - 29);
  return { from: utcDayKey(fromDate), to };
};

const parseTrafficRange = (query) => {
  const defaults = defaultRange();
  const from = parseDayKey(query.from) || defaults.from;
  const to = parseDayKey(query.to) || defaults.to;
  if (from > to) {
    return { error: "from must be on or before to." };
  }
  const platform = query.platform ? normalizePlatform(query.platform) : null;
  if (query.platform && !platform) {
    return { error: "Invalid platform filter." };
  }
  const pathPrefix = String(query.pathPrefix || "")
    .trim()
    .slice(0, 100);
  const days = listDayKeysInclusive(from, to);
  if (!days.length) {
    return { error: "Invalid date range." };
  }
  return { from, to, platform, pathPrefix, days };
};

const clampDurationMs = (value) => {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(Math.round(n), 60_000);
};

const formatActiveMs = (ms) => {
  const totalSec = Math.max(0, Math.round(Number(ms || 0) / 1000));
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${seconds}s`;
  return `${seconds}s`;
};

const touchSessionDay = async ({
  day,
  platform,
  sessionId,
  userId,
  pageviewInc = 0,
  activeMsInc = 0,
}) => {
  const sessionFilter = { day, platform, sessionId };
  const existingSession = await AnalyticsSessionDay.findOne(sessionFilter)
    .select("_id user")
    .lean();

  const inc = {};
  if (pageviewInc) inc.pageviewCount = pageviewInc;
  if (activeMsInc) inc.activeMs = activeMsInc;

  if (existingSession) {
    const update = {};
    if (Object.keys(inc).length) update.$inc = inc;
    if (userId && !existingSession.user) update.$set = { user: userId };
    if (!Object.keys(update).length) return;
    await AnalyticsSessionDay.updateOne({ _id: existingSession._id }, update);
    return;
  }

  try {
    await AnalyticsSessionDay.create({
      day,
      platform,
      sessionId,
      user: userId,
      pageviewCount: pageviewInc || 0,
      activeMs: activeMsInc || 0,
    });
  } catch (error) {
    if (error?.code !== 11000) throw error;
    const update = {};
    if (Object.keys(inc).length) update.$inc = inc;
    if (userId) update.$set = { user: userId };
    if (Object.keys(update).length) {
      await AnalyticsSessionDay.updateOne(sessionFilter, update);
    }
  }
};

export const collectAnalytics = async (req, res) => {
  try {
    const platform = normalizePlatform(req.body?.platform);
    const sessionId = normalizeSessionId(req.body?.sessionId);
    const path = sanitizeAnalyticsPath(req.body?.path);
    const referrer = sanitizeReferrer(req.body?.referrer);
    const type = String(req.body?.type || "pageview")
      .toLowerCase()
      .trim();

    if (!platform || !sessionId) {
      return res.status(400).json({
        success: false,
        message: "Valid platform and sessionId are required.",
      });
    }

    if (type !== "pageview" && type !== "heartbeat") {
      return res.status(400).json({
        success: false,
        message: "Unsupported analytics event type.",
      });
    }

    const day = utcDayKey();
    const userId = req.user?._id || null;

    if (type === "heartbeat") {
      const durationMs = clampDurationMs(req.body?.durationMs);
      if (!durationMs) {
        return res.status(204).end();
      }

      await AnalyticsEvent.create({
        type: "heartbeat",
        path,
        platform,
        sessionId,
        user: userId,
        referrer: "",
        durationMs,
        day,
      });

      await touchSessionDay({
        day,
        platform,
        sessionId,
        userId,
        activeMsInc: durationMs,
      });

      return res.status(204).end();
    }

    await AnalyticsEvent.create({
      type: "pageview",
      path,
      platform,
      sessionId,
      user: userId,
      referrer,
      day,
    });

    await touchSessionDay({
      day,
      platform,
      sessionId,
      userId,
      pageviewInc: 1,
    });

    await AnalyticsDaily.updateOne(
      { day, platform, path },
      { $inc: { pageviews: 1 } },
      { upsert: true }
    );

    return res.status(204).end();
  } catch (error) {
    return sendServerError(res, error, "Failed to record analytics.");
  }
};

export const getAdminTraffic = async (req, res) => {
  try {
    const parsed = parseTrafficRange(req.query);
    if (parsed.error) {
      return res.status(400).json({ success: false, message: parsed.error });
    }
    const { from, to, platform, pathPrefix, days } = parsed;

    const dailyMatch = { day: { $gte: from, $lte: to } };
    const sessionMatch = { day: { $gte: from, $lte: to } };
    const eventMatch = {
      day: { $gte: from, $lte: to },
      type: "pageview",
      user: { $ne: null },
    };
    const heartbeatMatch = {
      day: { $gte: from, $lte: to },
      type: "heartbeat",
      user: { $ne: null },
    };
    if (platform) {
      dailyMatch.platform = platform;
      sessionMatch.platform = platform;
      eventMatch.platform = platform;
      heartbeatMatch.platform = platform;
    }
    if (pathPrefix) {
      const escaped = pathPrefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      dailyMatch.path = { $regex: `^${escaped}` };
      eventMatch.path = { $regex: `^${escaped}` };
      heartbeatMatch.path = { $regex: `^${escaped}` };
    }

    const fromDate = new Date(`${from}T00:00:00.000Z`);
    const toExclusive = new Date(`${to}T00:00:00.000Z`);
    toExclusive.setUTCDate(toExclusive.getUTCDate() + 1);

    const wauFromDate = new Date(`${to}T00:00:00.000Z`);
    wauFromDate.setUTCDate(wauFromDate.getUTCDate() - 6);
    const wauFrom = utcDayKey(wauFromDate);

    const [
      dailyRows,
      sessionRows,
      platformRows,
      topPages,
      bounceSessions,
      totalSessions,
      dauDistinct,
      wauDistinct,
      signupRows,
      topUserRows,
      userActiveRows,
      sessionsByPlatform,
    ] = await Promise.all([
      AnalyticsDaily.aggregate([
        { $match: dailyMatch },
        {
          $group: {
            _id: "$day",
            pageviews: { $sum: "$pageviews" },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      AnalyticsSessionDay.aggregate([
        { $match: sessionMatch },
        {
          $group: {
            _id: "$day",
            sessions: { $sum: 1 },
            dau: {
              $addToSet: {
                $cond: [{ $ifNull: ["$user", false] }, "$user", "$$REMOVE"],
              },
            },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      AnalyticsDaily.aggregate([
        { $match: dailyMatch },
        {
          $group: {
            _id: "$platform",
            pageviews: { $sum: "$pageviews" },
          },
        },
        { $sort: { pageviews: -1 } },
      ]),
      AnalyticsDaily.aggregate([
        { $match: dailyMatch },
        {
          $group: {
            _id: "$path",
            pageviews: { $sum: "$pageviews" },
          },
        },
        { $sort: { pageviews: -1 } },
        { $limit: 25 },
      ]),
      AnalyticsSessionDay.countDocuments({
        ...sessionMatch,
        pageviewCount: 1,
      }),
      AnalyticsSessionDay.countDocuments(sessionMatch),
      AnalyticsSessionDay.distinct("user", {
        ...sessionMatch,
        user: { $ne: null },
      }),
      AnalyticsSessionDay.distinct("user", {
        day: { $gte: wauFrom, $lte: to },
        ...(platform ? { platform } : {}),
        user: { $ne: null },
      }),
      User.aggregate([
        {
          $match: {
            createdAt: { $gte: fromDate, $lt: toExclusive },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      AnalyticsEvent.aggregate([
        { $match: eventMatch },
        {
          $group: {
            _id: "$user",
            pageviews: { $sum: 1 },
            uniquePages: { $addToSet: "$path" },
            lastSeenAt: { $max: "$createdAt" },
          },
        },
        { $sort: { pageviews: -1 } },
        { $limit: 40 },
      ]),
      AnalyticsEvent.aggregate([
        { $match: heartbeatMatch },
        {
          $group: {
            _id: "$user",
            activeMs: { $sum: "$durationMs" },
          },
        },
      ]),
      AnalyticsSessionDay.aggregate([
        { $match: sessionMatch },
        {
          $group: {
            _id: "$platform",
            sessions: { $sum: 1 },
          },
        },
      ]),
    ]);

    const activeByUser = new Map(
      userActiveRows.map((row) => [String(row._id), row.activeMs || 0])
    );
    const userIds = topUserRows.map((row) => row._id).filter(Boolean);
    const users = userIds.length
      ? await User.find({ _id: { $in: userIds } })
          .select("username name avatar status")
          .lean()
      : [];
    const userMap = new Map(users.map((user) => [String(user._id), user]));

    const topUsers = topUserRows
      .map((row) => {
        const id = String(row._id);
        const user = userMap.get(id);
        if (!user) return null;
        const activeMs = activeByUser.get(id) || 0;
        return {
          id,
          username: user.username,
          name: user.name || user.username,
          avatar: user.avatar || "",
          status: user.status || "active",
          pageviews: row.pageviews || 0,
          uniquePages: Array.isArray(row.uniquePages) ? row.uniquePages.length : 0,
          activeMs,
          activeLabel: formatActiveMs(activeMs),
          lastSeenAt: row.lastSeenAt || null,
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.activeMs - a.activeMs || b.pageviews - a.pageviews);

    const pageviewsByDay = new Map(
      dailyRows.map((row) => [row._id, row.pageviews || 0])
    );
    const sessionsByDay = new Map(
      sessionRows.map((row) => [
        row._id,
        {
          sessions: row.sessions || 0,
          dau: Array.isArray(row.dau) ? row.dau.length : 0,
        },
      ])
    );
    const signupsByDay = new Map(
      signupRows.map((row) => [row._id, row.count || 0])
    );
    const platformSessionMap = new Map(
      sessionsByPlatform.map((row) => [row._id, row.sessions || 0])
    );

    const byDay = days.map((day) => {
      const session = sessionsByDay.get(day) || { sessions: 0, dau: 0 };
      return {
        date: day,
        pageviews: pageviewsByDay.get(day) || 0,
        sessions: session.sessions,
        dau: session.dau,
        signups: signupsByDay.get(day) || 0,
      };
    });

    const totals = byDay.reduce(
      (acc, row) => {
        acc.pageviews += row.pageviews;
        acc.sessions += row.sessions;
        acc.signups += row.signups;
        return acc;
      },
      { pageviews: 0, sessions: 0, signups: 0 }
    );

    let peakDay = null;
    for (const row of byDay) {
      if (!peakDay || row.pageviews > peakDay.pageviews) {
        peakDay = row;
      }
    }

    const bounceRate =
      totalSessions > 0
        ? Math.round((bounceSessions / totalSessions) * 1000) / 10
        : 0;

    return res.json({
      success: true,
      traffic: {
        range: { from, to },
        filters: {
          platform: platform || "all",
          pathPrefix: pathPrefix || "",
        },
        totals: {
          pageviews: totals.pageviews,
          sessions: totals.sessions,
          dau: Array.isArray(dauDistinct)
            ? dauDistinct.filter(Boolean).length
            : 0,
          wau: Array.isArray(wauDistinct)
            ? wauDistinct.filter(Boolean).length
            : 0,
          signups: totals.signups,
          bounceRate,
          trackedUsers: topUsers.length,
        },
        peakDay: peakDay
          ? {
              date: peakDay.date,
              pageviews: peakDay.pageviews,
              sessions: peakDay.sessions,
            }
          : null,
        byDay,
        byPlatform: ["web", "android", "ios"].map((id) => ({
          platform: id,
          pageviews:
            platformRows.find((row) => row._id === id)?.pageviews || 0,
          sessions: platformSessionMap.get(id) || 0,
        })),
        topPages: topPages.map((row) => ({
          path: row._id,
          pageviews: row.pageviews || 0,
        })),
        topUsers,
      },
    });
  } catch (error) {
    return sendServerError(res, error, "Failed to load traffic analytics.");
  }
};

export const getAdminTrafficUser = async (req, res) => {
  try {
    const userId =
      parseObjectIdInput(req.params.userId) ||
      (mongoose.isValidObjectId(req.params.userId)
        ? req.params.userId
        : null);
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "Valid user id is required.",
      });
    }

    const parsed = parseTrafficRange(req.query);
    if (parsed.error) {
      return res.status(400).json({ success: false, message: parsed.error });
    }
    const { from, to, platform, pathPrefix } = parsed;

    const user = await User.findById(userId)
      .select("username name avatar status createdAt")
      .lean();
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const match = {
      day: { $gte: from, $lte: to },
      user: user._id,
    };
    if (platform) match.platform = platform;
    if (pathPrefix) {
      match.path = {
        $regex: `^${pathPrefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`,
      };
    }

    const [pageAgg, timeAgg, recentViews, sessionAgg] = await Promise.all([
      AnalyticsEvent.aggregate([
        { $match: { ...match, type: "pageview" } },
        {
          $group: {
            _id: "$path",
            pageviews: { $sum: 1 },
            lastSeenAt: { $max: "$createdAt" },
          },
        },
        { $sort: { pageviews: -1, lastSeenAt: -1 } },
        { $limit: 50 },
      ]),
      AnalyticsEvent.aggregate([
        { $match: { ...match, type: "heartbeat" } },
        {
          $group: {
            _id: "$path",
            activeMs: { $sum: "$durationMs" },
          },
        },
      ]),
      AnalyticsEvent.find({ ...match, type: "pageview" })
        .sort({ createdAt: -1 })
        .limit(40)
        .select("path platform createdAt day")
        .lean(),
      AnalyticsSessionDay.aggregate([
        {
          $match: {
            day: { $gte: from, $lte: to },
            user: user._id,
            ...(platform ? { platform } : {}),
          },
        },
        {
          $group: {
            _id: null,
            sessions: { $sum: 1 },
            pageviews: { $sum: "$pageviewCount" },
            activeMs: { $sum: "$activeMs" },
          },
        },
      ]),
    ]);

    const timeByPath = new Map(
      timeAgg.map((row) => [row._id, row.activeMs || 0])
    );
    const pages = pageAgg.map((row) => {
      const activeMs = timeByPath.get(row._id) || 0;
      return {
        path: row._id,
        pageviews: row.pageviews || 0,
        activeMs,
        activeLabel: formatActiveMs(activeMs),
        lastSeenAt: row.lastSeenAt || null,
      };
    });

    const totalActiveMs =
      timeAgg.reduce((sum, row) => sum + (row.activeMs || 0), 0) ||
      sessionAgg[0]?.activeMs ||
      0;
    const totalPageviews = pageAgg.reduce(
      (sum, row) => sum + (row.pageviews || 0),
      0
    );

    return res.json({
      success: true,
      user: {
        id: String(user._id),
        username: user.username,
        name: user.name || user.username,
        avatar: user.avatar || "",
        status: user.status || "active",
        createdAt: user.createdAt,
      },
      range: { from, to },
      summary: {
        pageviews: totalPageviews,
        uniquePages: pages.length,
        sessions: sessionAgg[0]?.sessions || 0,
        activeMs: totalActiveMs,
        activeLabel: formatActiveMs(totalActiveMs),
      },
      pages,
      recentViews: recentViews.map((row) => ({
        path: row.path,
        platform: row.platform,
        at: row.createdAt,
        day: row.day,
      })),
    });
  } catch (error) {
    return sendServerError(res, error, "Failed to load user traffic.");
  }
};
