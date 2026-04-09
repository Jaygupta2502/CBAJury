import { useData } from "@/context/DataContext";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { BarChart3, Printer, Download } from "lucide-react";

const ReportsPage = () => {
  const { distributions } = useData();

  const monthlyData: Record<string, { Rice: number; Wheat: number; Sugar: number; Kerosene: number; beneficiaries: Set<string> }> = {};
  distributions.forEach(d => {
    const month = d.date.substring(0, 7);
    if (!monthlyData[month]) monthlyData[month] = { Rice: 0, Wheat: 0, Sugar: 0, Kerosene: 0, beneficiaries: new Set() };
    monthlyData[month].beneficiaries.add(d.rationCardNumber);
    d.items.forEach(item => {
      if (item.commodity in monthlyData[month]) {
        (monthlyData[month] as any)[item.commodity] += item.quantity;
      }
    });
  });

  const chartData = Object.entries(monthlyData).map(([month, data]) => ({
    month,
    Rice: data.Rice,
    Wheat: data.Wheat,
    Sugar: data.Sugar,
    Kerosene: data.Kerosene,
    Beneficiaries: data.beneficiaries.size,
  }));

  const handlePrintReport = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    const rows = chartData.map(r =>
      `<tr><td>${r.month}</td><td>${r.Rice}</td><td>${r.Wheat}</td><td>${r.Sugar}</td><td>${r.Kerosene}</td><td>${r.Beneficiaries}</td></tr>`
    ).join("");
    printWindow.document.write(`
      <html><head><title>Monthly Report — PDS</title>
      <style>
        body { font-family: 'Inter', sans-serif; padding: 32px; }
        h1 { font-size: 20px; margin-bottom: 4px; }
        p { color: #666; font-size: 13px; margin-top: 0; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { text-align: left; padding: 8px 12px; font-size: 13px; border-bottom: 1px solid #e5e5e5; }
        th { background: #f5f5f5; font-weight: 600; }
        .footer { margin-top: 32px; font-size: 11px; color: #999; border-top: 1px solid #eee; padding-top: 12px; }
      </style></head><body>
        <h1>🏛 Monthly Distribution Report</h1>
        <p>Public Distribution System — Government of India</p>
        <p>Generated on: ${new Date().toLocaleDateString()}</p>
        <table>
          <thead><tr><th>Month</th><th>Rice (kg)</th><th>Wheat (kg)</th><th>Sugar (kg)</th><th>Kerosene (L)</th><th>Beneficiaries</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
        <div class="footer">This is a computer-generated report. Total distributions: ${distributions.length}</div>
      </body></html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const handleExportCSV = () => {
    const headers = "Month,Rice (kg),Wheat (kg),Sugar (kg),Kerosene (L),Beneficiaries\n";
    const csv = headers + chartData.map(r => `${r.month},${r.Rice},${r.Wheat},${r.Sugar},${r.Kerosene},${r.Beneficiaries}`).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pds-report-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl lg:text-3xl font-display font-bold text-foreground">Monthly Reports</h2>
          <p className="text-muted-foreground text-sm mt-1">Distribution analytics and export</p>
        </div>
        {chartData.length > 0 && (
          <div className="flex gap-2 no-print">
            <Button variant="outline" size="sm" onClick={handleExportCSV} className="gap-1.5">
              <Download className="w-3.5 h-3.5" /> Export CSV
            </Button>
            <Button variant="outline" size="sm" onClick={handlePrintReport} className="gap-1.5">
              <Printer className="w-3.5 h-3.5" /> Print Report
            </Button>
          </div>
        )}
      </div>

      {chartData.length === 0 ? (
        <div className="card-glass p-16 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-muted mb-4">
            <BarChart3 className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="font-display font-semibold text-lg text-foreground mb-2">No Data Yet</h3>
          <p className="text-muted-foreground text-sm max-w-sm mx-auto">
            Record ration distributions to generate monthly reports and analytics.
          </p>
        </div>
      ) : (
        <>
          {/* Chart */}
          <div className="card-glass p-6">
            <h3 className="font-display font-semibold text-lg mb-5">Distribution Overview</h3>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={chartData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 15%, 90%)" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(220, 10%, 46%)" }} />
                <YAxis tick={{ fontSize: 12, fill: "hsl(220, 10%, 46%)" }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid hsl(220, 15%, 88%)",
                    boxShadow: "0 4px 20px hsl(220, 30%, 12%, 0.1)",
                    fontSize: "13px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "13px" }} />
                <Bar dataKey="Rice" fill="hsl(220, 60%, 22%)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Wheat" fill="hsl(24, 90%, 52%)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Sugar" fill="hsl(152, 60%, 40%)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Kerosene" fill="hsl(210, 80%, 55%)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Table */}
          <div className="card-glass overflow-hidden">
            <div className="px-5 py-4 border-b border-border/50">
              <h3 className="font-display font-semibold">Detailed Breakdown</h3>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead>Month</TableHead>
                  <TableHead>Rice (kg)</TableHead>
                  <TableHead>Wheat (kg)</TableHead>
                  <TableHead>Sugar (kg)</TableHead>
                  <TableHead>Kerosene (L)</TableHead>
                  <TableHead>Beneficiaries</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {chartData.map(row => (
                  <TableRow key={row.month} className="hover:bg-muted/20">
                    <TableCell className="font-medium">{row.month}</TableCell>
                    <TableCell>{row.Rice}</TableCell>
                    <TableCell>{row.Wheat}</TableCell>
                    <TableCell>{row.Sugar}</TableCell>
                    <TableCell>{row.Kerosene}</TableCell>
                    <TableCell>
                      <span className="px-2 py-0.5 rounded-full bg-accent/10 text-accent text-xs font-semibold">{row.Beneficiaries}</span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}
    </div>
  );
};

export default ReportsPage;
