import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { Users, Package, Wheat, TrendingUp, Clock, CheckCircle2, Droplets, Fuel } from "lucide-react";

const OperatorDashboard = () => {
  const { user } = useAuth();
  const { beneficiaries, stock, distributions } = useData();

  const riceStock = stock.find(s => s.commodity === "Rice")?.quantity ?? 0;
  const wheatStock = stock.find(s => s.commodity === "Wheat")?.quantity ?? 0;
  const sugarStock = stock.find(s => s.commodity === "Sugar")?.quantity ?? 0;
  const keroseneStock = stock.find(s => s.commodity === "Kerosene")?.quantity ?? 0;

  const todayStr = new Date().toISOString().split("T")[0];
  const todayDistributions = distributions.filter(d => d.date === todayStr);

  const cards = [
    { title: "Registered Beneficiaries", value: beneficiaries.length, icon: Users, gradient: "gradient-primary", subtitle: "In your shop area" },
    { title: "Today's Distributions", value: todayDistributions.length, icon: Clock, gradient: "gradient-accent", subtitle: todayStr },
    { title: "Total Distributions", value: distributions.length, icon: TrendingUp, gradient: "gradient-success", subtitle: "All time" },
    { title: "Verified Today", value: todayDistributions.length, icon: CheckCircle2, gradient: "gradient-info", subtitle: "Aadhaar verified" },
  ];

  const stockItems = [
    { commodity: "Rice", qty: riceStock, unit: "kg", icon: Package, color: "text-primary", bg: "bg-primary/10", warn: riceStock < 500 },
    { commodity: "Wheat", qty: wheatStock, unit: "kg", icon: Wheat, color: "text-accent", bg: "bg-accent/10", warn: wheatStock < 500 },
    { commodity: "Sugar", qty: sugarStock, unit: "kg", icon: Droplets, color: "text-success", bg: "bg-success/10", warn: sugarStock < 200 },
    { commodity: "Kerosene", qty: keroseneStock, unit: "L", icon: Fuel, color: "text-info", bg: "bg-info/10", warn: keroseneStock < 100 },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl lg:text-3xl font-display font-bold text-foreground">
          Shop Dashboard
        </h2>
        <p className="text-muted-foreground mt-1">Welcome back, {user?.fullName} · Fair Price Shop</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, i) => (
          <div key={i} className="card-metric bg-card" style={{ animationDelay: `${i * 100}ms` }}>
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

      {/* Stock Status */}
      <div className="card-glass p-6">
        <h3 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
          <Package className="w-5 h-5 text-accent" /> Your Shop Stock
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stockItems.map((s, i) => (
            <div key={i} className={`p-4 rounded-xl bg-background border transition-colors ${s.warn ? "border-destructive/40 bg-destructive/5" : "border-border/50 hover:border-accent/30"}`}>
              <div className="flex items-center gap-3 mb-3">
                <div className={`p-2 rounded-lg ${s.bg}`}>
                  <s.icon className={`w-4 h-4 ${s.color}`} />
                </div>
                <span className="font-medium text-sm">{s.commodity}</span>
                {s.warn && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-destructive/10 text-destructive font-semibold">LOW</span>}
              </div>
              <p className="text-2xl font-display font-bold text-foreground">{s.qty.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">{s.unit} remaining</p>
            </div>
          ))}
        </div>
      </div>

      {/* Recent distributions */}
      {distributions.length > 0 && (
        <div className="card-glass p-6">
          <h3 className="font-display font-bold text-lg mb-4">Recent Distributions</h3>
          <div className="space-y-2">
            {distributions.slice(-5).reverse().map((d, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-background border border-border/50 hover:border-accent/20 transition-colors">
                <div className="p-2 rounded-lg gradient-accent shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5 text-accent-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{d.beneficiaryName}</p>
                  <p className="text-xs text-muted-foreground">{d.rationCardNumber} · {d.items.map(i => `${i.commodity}: ${i.quantity}`).join(", ")}</p>
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap">{d.date}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default OperatorDashboard;
