import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    name: v.string(),
    email: v.string(),
    tokenIdentifier: v.string(),
    imageUrl: v.optional(v.string()),
    coinBalance: v.optional(v.number()),
  })
    .index("by_token", ["tokenIdentifier"])
    .index("by_email", ["email"])
    .searchIndex("search_name", { searchField: "name" })
    .searchIndex("search_email", { searchField: "email" }),

  // Expenses
  expenses: defineTable({
    description: v.string(),
    amount: v.number(),
    category: v.optional(v.string()),
    date: v.number(), // timestamp
    paidByUserId: v.id("users"), // Reference to users table
    splitType: v.string(), // "equal", "percentage", "exact"
    splits: v.array(
      v.object({
        userId: v.id("users"), // Reference to users table
        amount: v.number(), // amount owed by this user
        paid: v.boolean(),
      })
    ),
    groupId: v.optional(v.id("groups")), // null for one-on-one expenses
    createdBy: v.id("users"), // Reference to users table
  })
    .index("by_group", ["groupId"])
    .index("by_user_and_group", ["paidByUserId", "groupId"])
    .index("by_date", ["date"]),

  // Settlements
  settlements: defineTable({
    amount: v.number(),
    note: v.optional(v.string()),
    date: v.number(), // timestamp
    paidByUserId: v.id("users"), // Reference to users table
    receivedByUserId: v.id("users"), // Reference to users table
    groupId: v.optional(v.id("groups")), // null for one-on-one settlements
    relatedExpenseIds: v.optional(v.array(v.id("expenses"))), // Which expenses this settlement covers
    createdBy: v.id("users"), // Reference to users table
  })
    .index("by_group", ["groupId"])
    .index("by_user_and_group", ["paidByUserId", "groupId"])
    .index("by_receiver_and_group", ["receivedByUserId", "groupId"])
    .index("by_date", ["date"]),

  // Groups
  groups: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    createdBy: v.id("users"), // Reference to users table
    members: v.array(
      v.object({
        userId: v.id("users"), // Reference to users table
        role: v.string(), // "admin" or "member"
        joinedAt: v.number(),
      })
    ),
  }),

  // SmartCoins transaction passbook
  coinTransactions: defineTable({
    userId: v.id("users"),
    amount: v.number(), // positive for earned, negative for redeemed
    type: v.string(), // "earn" or "redeem"
    reason: v.string(),
    referenceId: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_date", ["userId", "createdAt"]),

  // Rewards Store voucher catalog
  vouchers: defineTable({
    title: v.string(),
    brand: v.string(),
    description: v.string(),
    category: v.string(),
    coinCost: v.number(),
    isActive: v.boolean(),
  }).index("by_active", ["isActive"]),

  // User redeemed vouchers
  redeemedVouchers: defineTable({
    userId: v.id("users"),
    voucherId: v.id("vouchers"),
    voucherTitle: v.string(),
    brand: v.string(),
    couponCode: v.string(),
    coinsSpent: v.number(),
    redeemedAt: v.number(),
    status: v.string(), // "active" or "used"
  }).index("by_user", ["userId"]),

  // Scanned receipts for duplicate detection
  receiptScans: defineTable({
    userId: v.id("users"),
    fingerprint: v.string(),
    imageHash: v.optional(v.string()),
    merchant: v.optional(v.string()),
    amount: v.number(),
    receiptDate: v.optional(v.string()),
    expenseId: v.id("expenses"),
    createdAt: v.number(),
  })
    .index("by_fingerprint", ["fingerprint"])
    .index("by_image_hash", ["imageHash"]),
});
