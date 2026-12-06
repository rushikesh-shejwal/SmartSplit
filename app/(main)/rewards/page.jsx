"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/convex/_generated/api";
import { useConvexMutation, useConvexQuery } from "@/hooks/use-convex-query";
import { BarLoader } from "react-spinners";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Check,
  Coins,
  Copy,
  Gift,
  History,
  Sparkles,
  Ticket,
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

export default function RewardsPage() {
  const { data, isLoading } = useConvexQuery(api.rewards.getRewardsDashboard);
  const { mutate: seedVouchers } = useConvexMutation(
    api.rewards.seedDefaultVouchers
  );
  const { mutate: redeemVoucher, isLoading: isRedeeming } = useConvexMutation(
    api.rewards.redeemVoucher
  );
  const { mutate: markVoucherUsed } = useConvexMutation(
    api.rewards.markVoucherUsed
  );

  const hasTriggeredSeed = useRef(false);
  const [copiedId, setCopiedId] = useState(null);
  const [redeemingId, setRedeemingId] = useState(null);

  useEffect(() => {
    if (
      data &&
      data.vouchers.length === 0 &&
      !hasTriggeredSeed.current
    ) {
      hasTriggeredSeed.current = true;
      seedVouchers().catch(() => {
        hasTriggeredSeed.current = false;
      });
    }
  }, [data, seedVouchers]);

  const handleRedeem = async (voucher) => {
    try {
      setRedeemingId(voucher._id);
      const redeemed = await redeemVoucher({ voucherId: voucher._id });
      toast.success(
        `Unlocked ${voucher.brand} voucher! Code: ${redeemed.couponCode}`
      );
    } catch {
      // Error toast is handled by useConvexMutation
    } finally {
      setRedeemingId(null);
    }
  };

  const handleCopyCode = async (redeemed) => {
    try {
      await navigator.clipboard.writeText(redeemed.couponCode);
      setCopiedId(redeemed._id);
      toast.success(`Copied code ${redeemed.couponCode}`);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error("Could not copy code");
    }
  };

  const handleToggleUsed = async (redeemedId) => {
    try {
      const res = await markVoucherUsed({ redeemedId });
      toast.success(
        res.status === "used" ? "Voucher marked as used" : "Voucher reactivated"
      );
    } catch {
      // Error toast is handled by useConvexMutation
    }
  };

  if (isLoading || !data) {
    return (
      <div className="container mx-auto py-12 flex justify-center">
        <BarLoader width={"100%"} color="#36d7b7" />
      </div>
    );
  }

  const { coinBalance, vouchers, redeemedVouchers, transactions } = data;

  return (
    <div className="w-full max-w-full overflow-x-hidden py-4 sm:py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-5xl gradient-title">
            SmartCoins & Rewards
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">
            Split bills, settle debts on time, and unlock simulated gift
            vouchers.
          </p>
        </div>
      </div>

      {/* Balance & Earning Rules Banner */}
      <Card className="border-amber-200 bg-gradient-to-r from-amber-50 via-yellow-50 to-emerald-50">
        <CardContent className="pt-6 flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center shrink-0">
              <Coins className="h-6 w-6 sm:h-8 sm:w-8 text-amber-600" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-medium text-amber-800">
                Available Balance
              </p>
              <p className="text-3xl sm:text-4xl font-bold text-amber-950">
                {coinBalance} <span className="text-base sm:text-lg font-medium">Coins</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge
              variant="outline"
              className="whitespace-normal text-left bg-white/80 border-emerald-300 text-emerald-800 px-3 py-1.5"
            >
              <Sparkles className="h-3.5 w-3.5 mr-1 text-emerald-600 shrink-0" />
              +25 / receipt scan • +10 / expense (₹50+)
            </Badge>
            <Badge
              variant="outline"
              className="whitespace-normal text-left bg-white/80 border-blue-300 text-blue-800 px-3 py-1.5"
            >
              <Sparkles className="h-3.5 w-3.5 mr-1 text-blue-600 shrink-0" />
              +20 Coins per debt settled
            </Badge>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="store" className="space-y-4 w-full">
        <TabsList className="grid w-full grid-cols-3 h-auto p-1">
          <TabsTrigger value="store" className="gap-1 text-xs sm:text-sm py-2 px-1 sm:px-3">
            <Gift className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
            <span className="truncate">Store ({vouchers.length})</span>
          </TabsTrigger>
          <TabsTrigger value="my-vouchers" className="gap-1 text-xs sm:text-sm py-2 px-1 sm:px-3">
            <Ticket className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
            <span className="truncate">Vouchers ({redeemedVouchers.length})</span>
          </TabsTrigger>
          <TabsTrigger value="history" className="gap-1 text-xs sm:text-sm py-2 px-1 sm:px-3">
            <History className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
            <span className="truncate">History ({transactions.length})</span>
          </TabsTrigger>
        </TabsList>

        {/* Voucher Store Tab */}
        <TabsContent value="store">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {vouchers.map((voucher) => {
              const canAfford = coinBalance >= voucher.coinCost;
              const isBusy = isRedeeming && redeemingId === voucher._id;

              return (
                <Card key={voucher._id} className="flex flex-col justify-between">
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <Badge variant="secondary">{voucher.category}</Badge>
                      <span className="text-sm font-semibold text-amber-700 flex items-center gap-1">
                        <Coins className="h-4 w-4 text-amber-600" />
                        {voucher.coinCost} Coins
                      </span>
                    </div>
                    <CardTitle className="text-lg">{voucher.title}</CardTitle>
                    <CardDescription>{voucher.brand}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {voucher.description}
                    </p>
                  </CardContent>
                  <CardFooter>
                    <Button
                      className="w-full"
                      disabled={!canAfford || isBusy}
                      onClick={() => handleRedeem(voucher)}
                    >
                      {isBusy
                        ? "Redeeming..."
                        : canAfford
                          ? "Redeem Voucher"
                          : `Need ${voucher.coinCost - coinBalance} more Coins`}
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* My Vouchers Tab */}
        <TabsContent value="my-vouchers">
          {redeemedVouchers.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-muted-foreground">
                You haven&apos;t redeemed any vouchers yet. Earn SmartCoins by
                logging expenses or settling debts!
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {redeemedVouchers.map((item) => {
                const isUsed = item.status === "used";
                return (
                  <Card
                    key={item._id}
                    className={isUsed ? "opacity-70" : undefined}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <Badge variant={isUsed ? "secondary" : "default"}>
                          {isUsed ? "Used" : "Active"}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(item.redeemedAt), "dd MMM yyyy")}
                        </span>
                      </div>
                      <CardTitle className="text-lg mt-2">
                        {item.voucherTitle}
                      </CardTitle>
                      <CardDescription>
                        {item.brand} • {item.coinsSpent} Coins
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex items-center justify-between gap-2 bg-muted/50 mx-6 mb-4 p-3 rounded-lg border border-dashed">
                      <code className="font-mono font-bold tracking-wider text-base">
                        {item.couponCode}
                      </code>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleCopyCode(item)}
                      >
                        {copiedId === item._id ? (
                          <>
                            <Check className="h-3.5 w-3.5 mr-1" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 mr-1" />
                            Copy
                          </>
                        )}
                      </Button>
                    </CardContent>
                    <CardFooter>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="w-full"
                        onClick={() => handleToggleUsed(item._id)}
                      >
                        {isUsed ? "Mark as Active" : "Mark as Used"}
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* Coin History Tab */}
        <TabsContent value="history">
          {transactions.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-muted-foreground">
                No coin activity yet. Add an expense of ₹50 or more to earn your
                first 10 SmartCoins!
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="divide-y pt-4">
                {transactions.map((tx) => {
                  const isEarn = tx.amount > 0;
                  return (
                    <div
                      key={tx._id}
                      className="py-3 flex items-center justify-between gap-4"
                    >
                      <div>
                        <p className="font-medium text-sm">{tx.reason}</p>
                        <p className="text-xs text-muted-foreground">
                          {format(
                            new Date(tx.createdAt),
                            "dd MMM yyyy, hh:mm a"
                          )}
                        </p>
                      </div>
                      <Badge
                        variant="outline"
                        className={
                          isEarn
                            ? "border-emerald-300 bg-emerald-50 text-emerald-700 font-semibold"
                            : "border-rose-300 bg-rose-50 text-rose-700 font-semibold"
                        }
                      >
                        {isEarn ? `+${tx.amount}` : tx.amount} Coins
                      </Badge>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
