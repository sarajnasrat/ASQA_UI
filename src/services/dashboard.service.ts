import httpClient from "../api/httpClient";

export type CertificationScope = "NATIONAL" | "INTERNATIONAL";

const dashboardPaths: Record<CertificationScope, string> = {
  NATIONAL: "/dashboard/national",
  INTERNATIONAL: "/dashboard/international",
};

const DashboardService = {
  getDashboardData(scope: CertificationScope) {
    return httpClient.get(dashboardPaths[scope]);
  },
};

export default DashboardService;
