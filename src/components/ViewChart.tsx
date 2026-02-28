"use client";

// ─── Analytics View Chart Component ─────────────────────────

import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";

interface ViewChartProps {
    data: { date: string; totalViews: number; dailyGrowth: number }[];
}

export function ViewChart({ data }: ViewChartProps) {
    const formatted = data.map((d) => ({
        ...d,
        date: new Date(d.date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
        }),
    }));

    return (
        <div className="bg-zinc-900/80 backdrop-blur-sm border border-zinc-800/60 rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-white mb-1">View Growth</h3>
            <p className="text-sm text-zinc-500 mb-6">Last 30 days — aggregate views across all accepted clips</p>

            <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={formatted}>
                        <defs>
                            <linearGradient id="viewGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="growthGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                        <XAxis
                            dataKey="date"
                            stroke="#52525b"
                            tick={{ fill: "#71717a", fontSize: 12 }}
                        />
                        <YAxis
                            stroke="#52525b"
                            tick={{ fill: "#71717a", fontSize: 12 }}
                            tickFormatter={(v: number) =>
                                v >= 1_000_000
                                    ? `${(v / 1_000_000).toFixed(1)}M`
                                    : v >= 1_000
                                        ? `${(v / 1_000).toFixed(1)}K`
                                        : v.toString()
                            }
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: "#18181b",
                                border: "1px solid #3f3f46",
                                borderRadius: "12px",
                                color: "#fafafa",
                                fontSize: "13px",
                            }}
                            formatter={(value, name) => [
                                typeof value === "number" ? value.toLocaleString() : "0",
                                name === "totalViews" ? "Total Views" : "Daily Growth",
                            ]}
                        />
                        <Area
                            type="monotone"
                            dataKey="totalViews"
                            stroke="#6366f1"
                            strokeWidth={2}
                            fillOpacity={1}
                            fill="url(#viewGradient)"
                        />
                        <Area
                            type="monotone"
                            dataKey="dailyGrowth"
                            stroke="#10b981"
                            strokeWidth={2}
                            fillOpacity={1}
                            fill="url(#growthGradient)"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
