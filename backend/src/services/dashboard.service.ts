import { Application } from "../models/Application.js";
import { Interview } from "../models/Interview.js";
import { Reminder } from "../models/Reminder.js";
import { APPLICATION_STATUS } from "../utils/enums.js";

export async function getDashboard() {
  const statusCounts = await Application.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);

  const counts: Record<string, number> = {};
  for (const status of APPLICATION_STATUS) {
    counts[status] = 0;
  }
  let total = 0;
  for (const row of statusCounts) {
    counts[row._id] = row.count;
    total += row.count;
  }

  const interviews = counts["Interview"] + counts["Final Round"] + counts["HR"];
  const oaPending = counts["OA"];

  const recentApplications = await Application.find()
    .sort({ updatedAt: -1 })
    .limit(8)
    .select("companyName role status priority applicationDate updatedAt")
    .lean();

  const now = new Date();
  const in14Days = new Date();
  in14Days.setDate(in14Days.getDate() + 14);

  const upcomingInterviews = await Interview.find({
    date: { $gte: now, $lte: in14Days },
  })
    .sort({ date: 1 })
    .limit(10)
    .populate("applicationId", "companyName role")
    .lean();

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const in7Days = new Date();
  in7Days.setDate(in7Days.getDate() + 7);

  const upcomingFollowUps = await Reminder.find({
    nextFollowUpDate: { $gte: startOfToday, $lte: in7Days },
  })
    .sort({ nextFollowUpDate: 1 })
    .limit(10)
    .populate("applicationId", "companyName role status")
    .lean();

  const overdueFollowUps = await Reminder.find({
    nextFollowUpDate: { $lt: startOfToday },
  })
    .sort({ nextFollowUpDate: 1 })
    .limit(10)
    .populate("applicationId", "companyName role status")
    .lean();

  return {
    cards: {
      total,
      wishlist: counts["Wishlist"],
      applied: counts["Applied"],
      oaPending,
      interviews,
      offers: counts["Offer"],
      rejections: counts["Rejected"],
      ghosted: counts["Ghosted"],
    },
    statusCounts: counts,
    recentApplications,
    upcomingInterviews,
    upcomingFollowUps,
    overdueFollowUps,
  };
}

export async function getAnalytics() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    applicationsThisMonth,
    bySource,
    byStatus,
    totalAppliedLike,
    withInterviews,
    withOffers,
  ] = await Promise.all([
    Application.countDocuments({
      applicationDate: { $gte: startOfMonth },
    }),
    Application.aggregate([
      {
        $group: {
          _id: { $ifNull: ["$applicationSource", "Unknown"] },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]),
    Application.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Application.countDocuments({
      status: {
        $in: [
          "Applied",
          "OA",
          "Interview",
          "Final Round",
          "HR",
          "Offer",
          "Rejected",
          "Ghosted",
        ],
      },
    }),
    Application.countDocuments({
      status: { $in: ["Interview", "Final Round", "HR", "Offer"] },
    }),
    Application.countDocuments({ status: "Offer" }),
  ]);

  const interviewConversionRate =
    totalAppliedLike > 0
      ? Math.round((withInterviews / totalAppliedLike) * 1000) / 10
      : 0;
  const offerConversionRate =
    totalAppliedLike > 0
      ? Math.round((withOffers / totalAppliedLike) * 1000) / 10
      : 0;

  return {
    applicationsThisMonth,
    bySource: bySource.map((r) => ({ source: r._id, count: r.count })),
    byStatus: byStatus.map((r) => ({ status: r._id, count: r.count })),
    interviewConversionRate,
    offerConversionRate,
    totals: {
      appliedLike: totalAppliedLike,
      interviews: withInterviews,
      offers: withOffers,
    },
  };
}
