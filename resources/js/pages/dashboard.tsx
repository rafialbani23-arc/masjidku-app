import { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';
import { dashboard } from '@/routes';
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
} from 'recharts';
import { Wallet, TrendingUp, TrendingDown, Landmark } from 'lucide-react';

type DashboardProps = {
    mosque: {
        name: string;
        province: string;
        city: string;
        district: string;
    };
    summary: {
        openingBalance: number;
        totalIncome: number;
        totalExpense: number;
        balance: number;
    };
    monthlyTransactions: {
        month: string;
        income: number;
        expense: number;
    }[];
};

function rupiah(value: number) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(value);
}

function compactRupiah(value: number) {
    return `Rp${new Intl.NumberFormat('id-ID', {
        notation: 'compact',
        maximumFractionDigits: 1,
    }).format(value)}`;
}

function monthLabel(month: string, full = false) {
    const [year, monthNumber] = month.split('-').map(Number);
    return new Date(year, monthNumber - 1, 1).toLocaleDateString('id-ID', {
        month: full ? 'long' : 'short',
        ...(full ? { year: 'numeric' } : {}),
    });
}

export default function Dashboard({
    mosque,
    summary,
    monthlyTransactions,
}: DashboardProps) {
    const [animate, setAnimate] = useState(false);
    useEffect(() => {
        const preference = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        );
        const update = () => setAnimate(!preference.matches);
        update();
        preference.addEventListener('change', update);
        return () => preference.removeEventListener('change', update);
    }, []);
    const hasActivity = monthlyTransactions.some(
        ({ income, expense }) => income > 0 || expense > 0,
    );
    const cards = [
        {
            title: 'Saldo Saat Ini',
            amount: summary.balance,
            description: 'Saldo awal + pemasukan - pengeluaran',
            icon: Wallet,
            color: 'emerald',
        },
        {
            title: 'Total Pemasukan',
            amount: summary.totalIncome,
            description: 'Akumulasi seluruh pemasukan',
            icon: TrendingUp,
            color: 'blue',
        },
        {
            title: 'Total Pengeluaran',
            amount: summary.totalExpense,
            description: 'Akumulasi seluruh pengeluaran',
            icon: TrendingDown,
            color: 'rose',
        },
    ];

    return (
        <>
            <Head title="Dashboard MasjidKu" />

            <main className="min-w-0 space-y-6 p-4 sm:p-6">
                <section className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
                    <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-emerald-500/10 blur-3xl" />

                    <div className="relative">
                        <div className="flex items-center gap-2 text-sm font-semibold tracking-[0.2em] text-emerald-700 uppercase dark:text-emerald-400">
                            <Landmark className="h-4 w-4" />
                            MasjidKu
                        </div>

                        <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                            Dashboard Keuangan
                        </h1>

                        <p className="mt-2 text-sm text-muted-foreground">
                            Ringkasan keuangan {mosque.name}
                        </p>

                        <p className="mt-1 text-sm text-muted-foreground">
                            {mosque.district}, {mosque.city}, {mosque.province}
                        </p>
                    </div>
                </section>

                <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
                    {cards.map((card) => {
                        const Icon = card.icon;

                        const colors = {
                            emerald: {
                                icon: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300',
                                accent: 'bg-emerald-500',
                            },
                            blue: {
                                icon: 'bg-blue-100 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300',
                                accent: 'bg-blue-500',
                            },
                            rose: {
                                icon: 'bg-rose-100 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300',
                                accent: 'bg-rose-500',
                            },
                        } as const;

                        const color = colors[card.color as keyof typeof colors];

                        return (
                            <article
                                key={card.title}
                                className="group relative min-w-0 overflow-hidden rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-sm transition-shadow duration-200 hover:shadow-lg sm:p-6"
                            >
                                <div
                                    className={`absolute inset-x-0 top-0 h-1 ${color.accent}`}
                                />

                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-medium text-muted-foreground">
                                            {card.title}
                                        </p>
                                        <p className="mt-3 text-xl font-bold tracking-tight break-words sm:text-2xl xl:text-3xl">
                                            {rupiah(card.amount)}
                                        </p>
                                    </div>

                                    <div
                                        className={`shrink-0 rounded-xl p-2.5 sm:p-3 ${color.icon}`}
                                    >
                                        <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                                    </div>
                                </div>

                                <p className="mt-4 text-xs text-muted-foreground">
                                    {card.description}
                                </p>
                            </article>
                        );
                    })}
                </section>

                <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Informasi Saldo
                    </h2>
                    <div className="mt-4 flex flex-col items-start gap-1 border-b border-gray-100 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 dark:border-gray-800">
                        <span className="text-sm text-gray-600 dark:text-gray-300">
                            Saldo awal
                        </span>
                        <span className="font-semibold text-gray-900 dark:text-white">
                            {rupiah(summary.openingBalance)}
                        </span>
                    </div>
                    <div className="flex flex-col items-start gap-1 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                        <span className="text-sm text-gray-600 dark:text-gray-300">
                            Saldo akhir
                        </span>
                        <span className="font-bold text-emerald-700 dark:text-emerald-400">
                            {rupiah(summary.balance)}
                        </span>
                    </div>
                </section>

                <section
                    className="min-w-0 overflow-hidden rounded-2xl border border-border bg-card p-3 text-card-foreground shadow-sm sm:p-6"
                    aria-labelledby="finance-chart-title"
                >
                    <h2
                        id="finance-chart-title"
                        className="text-lg font-semibold"
                    >
                        Grafik Pemasukan & Pengeluaran
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Perbandingan enam bulan terakhir · pilih batang untuk
                        melihat nominal lengkap.
                    </p>

                    {hasActivity ? (
                        <>
                            <div className="mt-6 h-72 w-full min-w-0 sm:h-80">
                                <ResponsiveContainer
                                    width="100%"
                                    height="100%"
                                    minWidth={0}
                                >
                                    <BarChart
                                        data={monthlyTransactions}
                                        margin={{
                                            top: 12,
                                            right: 4,
                                            left: 0,
                                            bottom: 8,
                                        }}
                                        barCategoryGap="20%"
                                        barGap={3}
                                        maxBarSize={40}
                                        accessibilityLayer
                                    >
                                        <CartesianGrid
                                            vertical={false}
                                            stroke="var(--border)"
                                            strokeDasharray="3 5"
                                        />
                                        <XAxis
                                            dataKey="month"
                                            tickFormatter={(value) =>
                                                monthLabel(String(value))
                                            }
                                            tick={{
                                                fill: 'var(--muted-foreground)',
                                                fontSize: 11,
                                            }}
                                            axisLine={false}
                                            tickLine={false}
                                            interval={0}
                                            tickMargin={10}
                                        />
                                        <YAxis
                                            domain={[0, 'auto']}
                                            tickFormatter={compactRupiah}
                                            tick={{
                                                fill: 'var(--muted-foreground)',
                                                fontSize: 11,
                                            }}
                                            axisLine={false}
                                            tickLine={false}
                                            width={66}
                                            tickCount={5}
                                        />
                                        <Tooltip
                                            formatter={(value) =>
                                                rupiah(Number(value))
                                            }
                                            labelFormatter={(value) =>
                                                monthLabel(String(value), true)
                                            }
                                            contentStyle={{
                                                backgroundColor:
                                                    'var(--popover)',
                                                color: 'var(--popover-foreground)',
                                                border: '1px solid var(--border)',
                                                borderRadius: 12,
                                                fontSize: 12,
                                            }}
                                            labelStyle={{
                                                color: 'var(--popover-foreground)',
                                                fontWeight: 600,
                                            }}
                                            wrapperStyle={{ maxWidth: '100%' }}
                                            cursor={{
                                                fill: 'var(--muted)',
                                                opacity: 0.4,
                                            }}
                                        />
                                        <Legend
                                            iconType="circle"
                                            iconSize={9}
                                            wrapperStyle={{
                                                fontSize: 12,
                                                paddingTop: 16,
                                            }}
                                        />
                                        <Bar
                                            dataKey="income"
                                            name="Pemasukan"
                                            fill="#10b981"
                                            radius={[5, 5, 0, 0]}
                                            isAnimationActive={animate}
                                            animationDuration={450}
                                        />
                                        <Bar
                                            dataKey="expense"
                                            name="Pengeluaran"
                                            fill="#ef4444"
                                            radius={[5, 5, 0, 0]}
                                            isAnimationActive={animate}
                                            animationDuration={450}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                            <details className="mt-4 text-sm">
                                <summary className="cursor-pointer text-muted-foreground">
                                    Lihat rincian nominal per bulan
                                </summary>
                                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                    {monthlyTransactions.map((row) => (
                                        <dl
                                            key={row.month}
                                            className="min-w-0 rounded-lg border border-border p-3"
                                        >
                                            <dt className="font-medium">
                                                {monthLabel(row.month, true)}
                                            </dt>
                                            <dd className="mt-2 text-xs break-words">
                                                Pemasukan: {rupiah(row.income)}
                                            </dd>
                                            <dd className="mt-1 text-xs break-words">
                                                Pengeluaran:{' '}
                                                {rupiah(row.expense)}
                                            </dd>
                                        </dl>
                                    ))}
                                </div>
                            </details>
                        </>
                    ) : (
                        <div
                            className="flex min-h-64 flex-col items-center justify-center gap-2 px-4 text-center"
                            role="status"
                        >
                            <Landmark
                                className="h-8 w-8 text-muted-foreground"
                                aria-hidden="true"
                            />
                            <p className="font-medium">
                                Belum ada aktivitas keuangan dalam enam bulan
                                terakhir.
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Transaksi pemasukan dan pengeluaran akan tampil
                                sesuai tanggal transaksi yang dicatat.
                            </p>
                        </div>
                    )}
                </section>
            </main>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
