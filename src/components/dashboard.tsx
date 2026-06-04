"use client";

import { BarChart3, Boxes, CircleDollarSign, Gauge, Target } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatCurrency } from "@/lib/utils";
import type { getDashboardStats } from "@/lib/collection";

type Stats = ReturnType<typeof getDashboardStats>;

export function Dashboard({ stats }: { stats: Stats }) {
  const yearEntries = Object.entries(stats.byYear).sort(([a], [b]) => Number(b) - Number(a));
  const topFranchises = Object.entries(stats.byFranchise)
    .sort(([, a], [, b]) => b.owned - a.owned || b.total - a.total)
    .slice(0, 6);

  return (
    <section className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Boxes} label="Total Items" value={String(stats.total)} detail={`${stats.missing} missing`} />
        <StatCard icon={Target} label="Owned" value={String(stats.owned)} detail={`${stats.completion}% complete`} />
        <StatCard icon={CircleDollarSign} label="Owned Value" value={formatCurrency(stats.ownedValue)} detail={`${formatCurrency(stats.spending)} spent`} />
        <StatCard icon={Gauge} label="Profit / Loss" value={formatCurrency(stats.profitLoss)} detail={`${stats.duplicateCount} duplicates`} />
      </div>

      <Card className="lg:row-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <BarChart3 className="h-4 w-4 text-primary" />
            Completion by year
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {yearEntries.map(([year, value]) => {
            const percent = value.total ? Math.round((value.owned / value.total) * 100) : 0;
            return (
              <div key={year} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{year}</span>
                  <span className="text-muted-foreground">
                    {value.owned}/{value.total}
                  </span>
                </div>
                <Progress value={percent} />
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Card className="sm:col-span-2 xl:col-span-4">
        <CardContent className="pt-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">Overall progress</p>
              <p className="text-xs text-muted-foreground">{stats.owned} owned across {stats.total} checklist releases</p>
            </div>
            <span className="text-2xl font-semibold">{stats.completion}%</span>
          </div>
          <Progress value={stats.completion} className="h-3" />
          <div className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
            {topFranchises.map(([franchise, value]) => (
              <div key={franchise} className="rounded-md border bg-background px-3 py-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-medium">{franchise}</span>
                  <span className="text-muted-foreground">{value.owned}/{value.total}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  detail,
}: {
  icon: typeof Boxes;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <Card>
      <CardContent className="pt-5">
        <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
          <Icon className="h-4 w-4" />
        </div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="mt-1 truncate text-2xl font-semibold">{value}</p>
        <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
      </CardContent>
    </Card>
  );
}
