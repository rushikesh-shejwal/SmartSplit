import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

const DEFAULT_VOUCHERS = [
  {
    title: "₹50 Zomato Food Treat",
    brand: "Zomato",
    description: "Flat ₹50 off on group food orders above ₹199.",
    category: "Food",
    coinCost: 100,
    isActive: true,
  },
  {
    title: "Zepto Free Delivery Pass",
    brand: "Zepto",
    description: "Free express delivery on your next 3 grocery orders.",
    category: "Shopping",
    coinCost: 80,
    isActive: true,
  },
  {
    title: "₹75 Swiggy Instamart Credit",
    brand: "Swiggy",
    description: "Save ₹75 on late-night snacks and essentials.",
    category: "Food",
    coinCost: 150,
    isActive: true,
  },
  {
    title: "₹50 Café Coffee Voucher",
    brand: "Third Wave Coffee",
    description: "Redeem for ₹50 off any cold brew or espresso drink.",
    category: "Food",
    coinCost: 100,
    isActive: true,
  },
  {
    title: "₹100 BookMyShow Ticket Off",
    brand: "BookMyShow",
    description: "₹100 discount on weekend movie bookings with friends.",
    category: "Entertainment",
    coinCost: 200,
    isActive: true,
  },
  {
    title: "₹150 Amazon Pay Gift Card",
    brand: "Amazon",
    description: "Mock ₹150 shopping voucher for college & tech gear.",
    category: "Shopping",
    coinCost: 300,
    isActive: true,
  },
];

async function getAuthenticatedUser(ctx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    throw new Error("Not authenticated");
  }

  const user = await ctx.db
    .query("users")
    .withIndex("by_token", (q) =>
      q.eq("tokenIdentifier", identity.tokenIdentifier)
    )
    .first();

  if (!user) {
    throw new Error("User not found");
  }

  return user;
}

function generateCouponCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 6; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `SMRT-${suffix}`;
}

/**
 * Awards SmartCoins to a user within the caller's Convex mutation transaction.
 * Enforces an optional daily cap for expense-logging rewards.
 */
export async function awardSmartCoins(
  ctx,
  { userId, amount, reason, referenceId, dailyExpenseCap }
) {
  if (amount <= 0) {
    return { awarded: 0, capped: false };
  }

  let coinsToAward = amount;

  if (dailyExpenseCap !== undefined) {
    const startOfToday = new Date();
    startOfToday.setUTCHours(0, 0, 0, 0);

    const todaysTransactions = await ctx.db
      .query("coinTransactions")
      .withIndex("by_user_and_date", (q) =>
        q.eq("userId", userId).gte("createdAt", startOfToday.getTime())
      )
      .collect();

    const earnedTodayFromExpenses = todaysTransactions
      .filter((tx) => tx.type === "earn" && tx.reason.startsWith("Expense:"))
      .reduce((sum, tx) => sum + tx.amount, 0);

    const remaining = Math.max(0, dailyExpenseCap - earnedTodayFromExpenses);
    coinsToAward = Math.min(amount, remaining);

    if (coinsToAward <= 0) {
      return { awarded: 0, capped: true };
    }
  }

  const user = await ctx.db.get(userId);
  if (!user) {
    return { awarded: 0, capped: false };
  }

  const currentBalance = user.coinBalance ?? 0;
  await ctx.db.patch(userId, {
    coinBalance: currentBalance + coinsToAward,
  });

  await ctx.db.insert("coinTransactions", {
    userId,
    amount: coinsToAward,
    type: "earn",
    reason,
    referenceId,
    createdAt: Date.now(),
  });

  return {
    awarded: coinsToAward,
    capped: coinsToAward < amount,
  };
}

export const seedDefaultVouchers = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("vouchers").first();
    if (existing) {
      return { seeded: false };
    }

    for (const voucher of DEFAULT_VOUCHERS) {
      await ctx.db.insert("vouchers", voucher);
    }

    return { seeded: true, count: DEFAULT_VOUCHERS.length };
  },
});

export const getRewardsDashboard = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return null;
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) =>
        q.eq("tokenIdentifier", identity.tokenIdentifier)
      )
      .first();

    if (!user) {
      return null;
    }

    const transactions = await ctx.db
      .query("coinTransactions")
      .withIndex("by_user_and_date", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(25);

    const vouchers = await ctx.db
      .query("vouchers")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .collect();

    const redeemedVouchers = await ctx.db
      .query("redeemedVouchers")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .collect();

    return {
      coinBalance: user.coinBalance ?? 0,
      transactions,
      vouchers: vouchers.sort((a, b) => a.coinCost - b.coinCost),
      redeemedVouchers,
    };
  },
});

export const redeemVoucher = mutation({
  args: {
    voucherId: v.id("vouchers"),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    const voucher = await ctx.db.get(args.voucherId);

    if (!voucher || !voucher.isActive) {
      throw new Error("Voucher is no longer available");
    }

    const currentBalance = user.coinBalance ?? 0;
    if (currentBalance < voucher.coinCost) {
      throw new Error("Not enough SmartCoins");
    }

    await ctx.db.patch(user._id, {
      coinBalance: currentBalance - voucher.coinCost,
    });

    await ctx.db.insert("coinTransactions", {
      userId: user._id,
      amount: -voucher.coinCost,
      type: "redeem",
      reason: `Redeemed: ${voucher.title}`,
      referenceId: String(voucher._id),
      createdAt: Date.now(),
    });

    const redeemedId = await ctx.db.insert("redeemedVouchers", {
      userId: user._id,
      voucherId: voucher._id,
      voucherTitle: voucher.title,
      brand: voucher.brand,
      couponCode: generateCouponCode(),
      coinsSpent: voucher.coinCost,
      redeemedAt: Date.now(),
      status: "active",
    });

    return await ctx.db.get(redeemedId);
  },
});

export const markVoucherUsed = mutation({
  args: {
    redeemedId: v.id("redeemedVouchers"),
  },
  handler: async (ctx, args) => {
    const user = await getAuthenticatedUser(ctx);
    const redeemed = await ctx.db.get(args.redeemedId);

    if (!redeemed || redeemed.userId !== user._id) {
      throw new Error("Redeemed voucher not found");
    }

    const nextStatus = redeemed.status === "active" ? "used" : "active";
    await ctx.db.patch(args.redeemedId, {
      status: nextStatus,
    });

    return { status: nextStatus };
  },
});
