import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { Users, Package, Wheat, TrendingUp, Store, ShieldCheck, Activity, BarChart3, ArrowUpRight, Droplets, Fuel } from "lucide-react";

const AdminDashboard = () => {
  const { user } = useAuth();
  const { beneficiaries, stock, distributions } = useData();

  const riceStock = stock.find(s => s.commodity === "Rice")?.quantity ?? 0;
  const wheatStock = stock.find(s => s.commodity === "Wheat")?.quantity ?? 0;
  const sugarStock = stock.find(s => s.commodity === "Sugar")?.quantity ?? 0;
  const keroseneStock = stock.find(s => s.commodity === "Kerosene")?.quantity ?? 0;
  const totalDistributions = distributions.length;
  const uniqueBeneficiariesServed = new Set(distributions.map(d => d.rationCardNumber)).size;

  const bplCount = beneficiaries.filter(b => b.category === "BPL").length;
  const aplCount = beneficiaries.filter(b => b.category === "APL").length;
  const antyodayaCount = beneficiaries.filter(b => b.category === "Antyodaya").length;

  const metricCards = [
    { title: "Total Beneficiaries", value: beneficiaries.length, subtitle: `APL: ${aplCount} · BPL: ${bplCount} · AAY: ${antyodayaCount}`, icon: Users, gradient: "gradient-primary", glow: "" },
    { title: "Distributions Made", value: totalDistributions, subtitle: `${uniqueBeneficiariesServed} unique beneficiaries served`, icon: TrendingUp, gradient: "gradient-accent", glow: "hover:shadow-[var(--shadow-glow-accent)]" },
    { title: "Active Shops", value: 1, subtitle: "All shops operational", icon: Store, gradient: "gradient-success", glow: "hover:shadow-[var(--shadow-glow-success)]" },
    { title: "System Status", value: "Online", subtitle: "All services running", icon: Activity, gradient: "gradient-info", glow: "" },
  ];

  const stockCards = [
    { commodity: "Rice", qty: riceStock, unit: "kg", icon: Package, color: "text-primary", bg: "bg-primary/10" },
    { commodity: "Wheat", qty: wheatStock, unit: "kg", icon: Wheat, color: "text-accent", bg: "bg-accent/10" },
    { commodity: "Sugar", qty: sugarStock, unit: "kg", icon: Droplets, color: "text-success", bg: "bg-success/10" },
    { commodity: "Kerosene", qty: keroseneStock, unit: "L", icon: Fuel, color: "text-info", bg: "bg-info/10" },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl lg:text-3xl font-display font-bold text-foreground">
            Admin Dashboard
          </h2>
          <p className="text-muted-foreground mt-1">System-wide overview · Public Distribution System</p>
        </div>
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-success/10 text-success text-sm font-medium">
          <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
          System Online
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metricCards.map((card, i) => (
          <div key={i} className={`card-metric bg-card ${card.glow}`} style={{ animationDelay: `${i * 100}ms` }}>
            <div className="flex items-start justify-between relative z-10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{card.title}</p>
                <p className="text-3xl font-display font-bold text-foreground mt-2 animate-count-up">{card.value}</p>
                <p className="text-xs text-muted-foreground mt-1.5">{card.subtitle}</p>
              </div>
              <div className={`p-3 rounded-2xl ${card.gradient} shadow-lg`}>
                <card.icon className="w-5 h-5 text-primary-foreground" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Stock Overview */}
      <div className="card-glass p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display font-bold text-lg flex items-center gap-2">
            <Package className="w-5 h-5 text-accent" /> Stock Overview
          </h3>
          <span className="text-xs text-muted-foreground">All quantities across registered shops</span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stockCards.map((s, i) => (
            <div key={i} className="p-4 rounded-xl bg-background border border-border/50 hover:border-accent/30 transition-colors">
              <div className="flex items-center gap-3 mb-3">
                <div className={`p-2 rounded-lg ${s.bg}`}>
                  <s.icon className={`w-4 h-4 ${s.color}`} />
                </div>
                <span className="font-medium text-sm">{s.commodity}</span>
              </div>
              <p className="text-2xl font-display font-bold text-foreground">{s.qty.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">{s.unit} available</p>
            </div>
          ))}
        </div>
      </div>

      {/* Category breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card-glass p-6">
          <h3 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-accent" /> Beneficiary Categories
          </h3>
          <div className="space-y-3">
            {[
              { label: "Below Poverty Line (BPL)", count: bplCount, total: beneficiaries.length, color: "bg-accent" },
              { label: "Above Poverty Line (APL)", count: aplCount, total: beneficiaries.length, color: "bg-success" },
              { label: "Antyodaya Anna Yojana", count: antyodayaCount, total: beneficiaries.length, color: "bg-destructive" },
            ].map((cat, i) => (
              <div key={i} className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-foreground font-medium">{cat.label}</span>
                  <span className="text-muted-foreground">{cat.count} ({cat.total > 0 ? Math.round(cat.count / cat.total * 100) : 0}%)</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className={`h-full ${cat.color} rounded-full transition-all duration-700`} style={{ width: `${cat.total > 0 ? (cat.count / cat.total * 100) : 0}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card-glass p-6">
          <h3 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-accent" /> Recent Activity
          </h3>
          {distributions.length === 0 ? (
            <p className="text-muted-foreground text-sm py-8 text-center">No distributions recorded yet</p>
          ) : (
            <div className="space-y-3">
              {distributions.slice(-5).reverse().map((d, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-background border border-border/50">
                  <div className="p-2 rounded-lg gradient-accent">
                    <ArrowUpRight className="w-3.5 h-3.5 text-accent-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{d.beneficiaryName}</p>
                    <p className="text-xs text-muted-foreground">{d.items.map(i => i.commodity).join(", ")}</p>
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">{d.date}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
