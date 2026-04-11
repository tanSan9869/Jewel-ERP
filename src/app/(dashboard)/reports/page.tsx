import { getDashboardReports } from "@/app/actions/reports";
import { ReportsDashboard } from "@/components/reports/ReportsDashboard";

export const metadata = {
  title: "Reports & Analytics | Jewellery ERP",
};

export default async function ReportsPage() {
  const reportsData = await getDashboardReports();

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Analytics & Reports</h2>
      </div>

      <div className="mt-4">
        <ReportsDashboard reportsData={reportsData} />
      </div>
    </div>
  );
}
