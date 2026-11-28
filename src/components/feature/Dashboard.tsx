import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import DashboardService, { type CertificationScope } from "../../services/dashboard.service";
import {
  Users,
  Building2,
  Award,
  FileCheck,
  TrendingUp,
  XCircle,
} from "lucide-react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler,
} from "chart.js";
import { Bar, Pie, Line } from "react-chartjs-2";
import { Skeleton } from "primereact/skeleton";

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  ChartTooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler,
);

// Types
interface MonthlyUser {
  month: string;
  count: number;
}

interface StatusSummary {
  total: number;
  statuses: Record<string, number>;
}

interface ScopeSummary {
  certificationRequest: StatusSummary;
  certification: StatusSummary;
}

interface AdminDashboardResponse extends ScopeSummary {
  scope: CertificationScope;
  user: {
    total: number;
    active: number;
    inactive: number;
    registrationsLastSixMonths: MonthlyUser[];
  };
  company: {
    total: number;
    active: number;
    inactive: number;
  };
}

const metricTones = {
  request: "bg-sky-50 text-sky-700 ring-sky-100",
  certification: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  company: "bg-violet-50 text-violet-700 ring-violet-100",
} as const;

const metricGrid = "grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-5";
const metricSurface = "min-w-0 rounded-2xl border border-slate-200 bg-white shadow-sm";

interface DashboardMetricProps {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  tone: keyof typeof metricTones;
}

const DashboardMetric = ({ label, value, icon: Icon, tone }: DashboardMetricProps) => (
  <div className={`${metricSurface} grid grid-cols-1 grid-rows-[auto_1fr] gap-3 px-4 py-3.5 motion-safe:transition-[border-color,box-shadow] hover:border-slate-300 hover:shadow-md`}>
    <dt className="row-start-2 self-start border-t border-slate-100 pt-2.5 text-sm font-medium leading-snug text-slate-600 [overflow-wrap:anywhere]">
      {label}
    </dt>
    <dd className="row-start-1 flex items-center justify-between gap-2">
      <span className="min-w-0 text-2xl leading-none font-semibold break-all text-slate-950 tabular-nums sm:text-3xl">
        {value.toLocaleString()}
      </span>
      <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-xl ring-1 ring-inset ${metricTones[tone]}`}>
        <Icon className="size-[18px]" aria-hidden={true} />
      </span>
    </dd>
  </div>
);

export const Dashboard: React.FC<{ scope: CertificationScope }> = ({ scope }) => {
  const { t, i18n } = useTranslation();
  const requestChartStatuses = [
    "UNDER_REVIEW",
    "REJECTED",
    "AUTHORITY_DECISION",
    "SUBMITTED",
    "CONTRACT_PENDING",
    "INSPECTION_PAYMENT_PENDING",
  ];
  const [dashboardData, setDashboardData] =
    React.useState<AdminDashboardResponse | null>(null);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchDashboardData = async (): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const response = await DashboardService.getDashboardData(scope);
      const dto: AdminDashboardResponse = response.data.data;
      if (dto?.scope !== scope) {
        setError(t("dashboard.errors.unableToFetch"));
        return;
      }
      setDashboardData(dto);
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : t("dashboard.errors.fetchFailed");
      setError(errorMessage);
      console.error("Failed to fetch dashboard data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Chart configurations
  const getUserGrowthChartData = () => {
    if (!dashboardData) return { labels: [], datasets: [] };

    return {
      labels: dashboardData.user.registrationsLastSixMonths.map((item) => item.month),
      datasets: [
        {
          label: t("dashboard.charts.users"),
          data: dashboardData.user.registrationsLastSixMonths.map((item) => item.count),
          borderColor: "#6366F1",
          backgroundColor: "rgba(99, 102, 241, 0.1)",
          fill: true,
          tension: 0.4,
          pointBackgroundColor: "#6366F1",
          pointBorderColor: "#fff",
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
        },
      ],
    };
  };

  const getUserStatusChartData = () => {
    if (!dashboardData) return { labels: [], datasets: [] };

    return {
      labels: [t("dashboard.status.active"), t("dashboard.status.inactive")],
      datasets: [
        {
          data: [
            dashboardData.user.active,
            dashboardData.user.inactive,
          ],
          backgroundColor: ["#10B981", "#6B7280"],
          borderColor: ["#fff", "#fff"],
          borderWidth: 1,
        },
      ],
    };
  };

  const getCompanyStatusChartData = () => {
    if (!dashboardData) return { labels: [], datasets: [] };

    return {
      labels: [t("dashboard.status.active"), t("dashboard.status.inactive")],
      datasets: [
        {
          data: [
            dashboardData.company.active,
            dashboardData.company.inactive,
          ],
          backgroundColor: ["#10B981", "#6B7280"],
          borderColor: ["#fff", "#fff"],
          borderWidth: 1,
        },
      ],
    };
  };

  const getRequestStatusChartData = () => {
    if (!dashboardData) return { labels: [], datasets: [] };

    return {
      labels: requestChartStatuses.map((status) =>
        t(
          `dashboard.status.${status}`,
          t(`certificationRequest.statusOptions.${status}`, status.replaceAll("_", " ")),
        ),
      ),
      datasets: [
        {
          label: t("dashboard.charts.numberOfRequests"),
          data: requestChartStatuses.map(
            (status) => dashboardData.certificationRequest.statuses[status] ?? 0,
          ),
          backgroundColor: "#3B82F6",
          borderRadius: 8,
        },
      ],
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom" as const,
        labels: {
          boxWidth: 12,
          padding: 15,
          font: {
            size: 11,
          },
        },
      },
      tooltip: {
        backgroundColor: "#fff",
        titleColor: "#1F2937",
        bodyColor: "#6B7280",
        borderColor: "#E5E7EB",
        borderWidth: 1,
        padding: 8,
        callbacks: {
          label: function (context: any) {
            let label = context.dataset.label || "";
            if (label) label += ": ";
            label += context.parsed.y ?? context.parsed;
            return label;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: "#F3F4F6",
        },
        ticks: {
          font: {
            size: 11,
          },
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: {
            size: 11,
          },
        },
      },
    },
  };

  const lineChartOptions = {
    ...chartOptions,
    plugins: {
      ...chartOptions.plugins,
      tooltip: {
        ...chartOptions.plugins.tooltip,
        callbacks: {
          label: function (context: any) {
            return `${t("dashboard.charts.users")}: ${context.parsed.y}`;
          },
        },
      },
    },
  };

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom" as const,
        labels: {
          boxWidth: 12,
          padding: 15,
          font: {
            size: 11,
          },
        },
      },
      tooltip: {
        backgroundColor: "#fff",
        titleColor: "#1F2937",
        bodyColor: "#6B7280",
        borderColor: "#E5E7EB",
        borderWidth: 1,
        padding: 8,
        callbacks: {
          label: function (context: any) {
            const label = context.label || "";
            const value = context.parsed;
            const total = context.dataset.data.reduce(
              (a: number, b: number) => a + b,
              0,
            );
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: ${value} (${percentage}%)`;
          },
        },
      },
    },
  };

  const LoadingSkeleton = () => (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="px-3 py-3 md:px-6 md:py-6 max-w-8xl w mx-auto">
        {/* Header Skeleton */}
        <div className="mb-6">
          <Skeleton width="200px" height="32px" />
        </div>

        <div aria-hidden="true" className={`${metricGrid} mb-6`}>
          {Array.from({ length: 8 }, (_, index) => (
            <div key={index} className={`${metricSurface} px-4 py-3.5`}>
              <div className="flex items-center justify-between gap-2">
                <Skeleton width="2rem" height="1.75rem" />
                <Skeleton width="2.25rem" height="2.25rem" borderRadius="0.75rem" />
              </div>
              <div className="mt-3 border-t border-slate-100 pt-2.5">
                <Skeleton width="75%" height="0.875rem" />
              </div>
            </div>
          ))}
        </div>

        {/* Charts Row Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
          {[1, 2].map((item) => (
            <div key={item} className="bg-white rounded-xl border border-gray-100 p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Skeleton shape="circle" size="28px" />
                  <Skeleton width="100px" height="20px" />
                </div>
                <Skeleton width="80px" height="16px" />
              </div>
              <Skeleton height="280px" />
            </div>
          ))}
        </div>

        {/* Status Distribution Skeletons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2].map((item) => (
            <div key={item} className="bg-white rounded-xl border border-gray-100 p-4">
              <div className="flex items-center gap-2 mb-4">
                <Skeleton shape="circle" size="28px" />
                <Skeleton width="120px" height="20px" />
              </div>
              <Skeleton height="280px" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  if (loading) {
    return <LoadingSkeleton />;
  }

  if (error || !dashboardData) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-6 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-sm p-6 text-center max-w-sm">
          <XCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-gray-800 mb-1">
            {t("dashboard.errors.loadFailed")}
          </h3>
          <p className="text-gray-500 text-sm mb-4">
            {error || t("dashboard.errors.unableToFetch")}
          </p>
          <button
            onClick={fetchDashboardData}
            className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors"
          >
            {t("dashboard.buttons.tryAgain")}
          </button>
        </div>
      </div>
    );
  }

  const companyStatsCards = [
    { title: t("dashboard.cards.totalCompanies"), value: dashboardData.company.total },
    { title: t("dashboard.status.active"), value: dashboardData.company.active },
    { title: t("dashboard.status.inactive"), value: dashboardData.company.inactive },
  ];

  const { certificationRequest, certification } = dashboardData;
  const summaries = [
    {
      key: "certificationRequest",
      title: t("dashboard.cards.certificationRequests"),
      summary: certificationRequest,
      icon: FileCheck,
      tone: "request" as const,
      headingClass: "text-blue-700",
    },
    {
      key: "certification",
      title: t("dashboard.cards.certifications"),
      summary: certification,
      icon: Award,
      tone: "certification" as const,
      headingClass: "text-emerald-700",
    },
  ];

  return (
    <div className="app-dashboard min-h-screen bg-gray-50">
      <div className="px-3 py-3 md:px-6 md:py-6 max-w-8xl w mx-auto">
        {/* Header Section */}
        <div className="mb-6">
          <div className={`${i18n.language === "ps" || i18n.language === "dr" ? "border-r-4 pr-4" : "border-l-4 pl-4"} border-indigo-500`}>
            <h1 className="text-2xl font-bold text-gray-800">
              {t(`dashboard.scopeTitles.${scope}`)}
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {t("dashboard.subtitle")}
            </p>
          </div>
        </div>

        <section className="mb-6 space-y-6">
          {summaries.map(({ key, title, summary, icon, tone, headingClass }) => (
            <div key={key}>
              <h2 className={`mb-2 text-sm font-semibold ${headingClass}`}>
                {title} ({summary.total.toLocaleString()})
              </h2>
              <dl className={metricGrid}>
                {Object.entries(summary.statuses).map(([status, count]) => {
                  const label = t(
                    key === "certificationRequest"
                      ? `certificationRequest.statusOptions.dashboard.${status}`
                      : `certification.statusOptions.${status}`,
                    t(`${key}.statusOptions.${status}`, status.replaceAll("_", " ")),
                  );
                  return (
                    <DashboardMetric key={status} label={label} value={count} icon={icon} tone={tone} />
                  );
                })}
              </dl>
            </div>
          ))}
        </section>

        <section className="mb-6">
          <h2 className="mb-2 text-sm font-semibold text-violet-700">
            {t("dashboard.cards.totalCompanies")}
          </h2>
          <dl className={metricGrid}>
            {companyStatsCards.map((stat) => (
              <DashboardMetric
                key={stat.title}
                label={stat.title}
                value={stat.value}
                icon={Building2}
                tone="company"
              />
            ))}
          </dl>
        </section>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
          {/* User Growth Line Chart */}
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-indigo-50 rounded-lg">
                  <TrendingUp className="w-4 h-4 text-indigo-600" />
                </div>
                <h3 className="text-sm font-semibold text-gray-700">
                  {t("dashboard.charts.userGrowth")}
                </h3>
              </div>
              <span className="text-xs text-gray-400">
                {t("dashboard.charts.last6Months")}
              </span>
            </div>
            <div style={{ height: "280px" }}>
              <Line
                data={getUserGrowthChartData()}
                options={lineChartOptions}
              />
            </div>
          </div>

          {/* Request Status Bar Chart */}
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-1.5 bg-blue-50 rounded-lg">
                <FileCheck className="w-4 h-4 text-blue-600" />
              </div>
              <h3 className="text-sm font-semibold text-gray-700">
                {t("dashboard.charts.requestStatusOverview")}
              </h3>
            </div>
            <div style={{ height: "280px" }}>
              <Bar data={getRequestStatusChartData()} options={chartOptions} />
            </div>
          </div>
        </div>

        {/* Status Distribution Charts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* User Distribution Pie Chart */}
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-1.5 bg-emerald-50 rounded-lg">
                <Users className="w-4 h-4 text-emerald-600" />
              </div>
              <h3 className="text-sm font-semibold text-gray-700">
                {t("dashboard.charts.userDistribution")}
              </h3>
            </div>
            <div style={{ height: "280px" }}>
              <Pie data={getUserStatusChartData()} options={pieChartOptions} />
            </div>
          </div>

          {/* Company Distribution Pie Chart */}
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-1.5 bg-purple-50 rounded-lg">
                <Building2 className="w-4 h-4 text-purple-600" />
              </div>
              <h3 className="text-sm font-semibold text-gray-700">
                {t("dashboard.charts.companyDistribution")}
              </h3>
            </div>
            <div style={{ height: "280px" }}>
              <Pie
                data={getCompanyStatusChartData()}
                options={pieChartOptions}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
