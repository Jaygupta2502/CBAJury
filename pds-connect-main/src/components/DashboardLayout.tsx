import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { LogOut, LayoutDashboard, Users, Package, Truck, BarChart3, Menu, X, ShieldCheck, Store } from "lucide-react";
import { useState } from "react";
import AdminDashboard from "@/pages/AdminDashboard";
import OperatorDashboard from "@/pages/OperatorDashboard";
import BeneficiaryPage from "@/pages/BeneficiaryPage";
import StockPage from "@/pages/StockPage";
import DistributionPage from "@/pages/DistributionPage";
import ReportsPage from "@/pages/ReportsPage";

const adminNav = [
  { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "/dashboard/beneficiaries", label: "Beneficiaries", icon: Users },
  { path: "/dashboard/stock", label: "Stock Management", icon: Package },
  { path: "/dashboard/distribution", label: "Distribution", icon: Truck },
  { path: "/dashboard/reports", label: "Reports", icon: BarChart3 },
];

const operatorNav = [
  { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "/dashboard/beneficiaries", label: "Beneficiaries", icon: Users },
  { path: "/dashboard/stock", label: "Stock", icon: Package },
  { path: "/dashboard/distribution", label: "Distribution", icon: Truck },
  { path: "/dashboard/reports", label: "Reports", icon: BarChart3 },
];

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isAdmin = user?.role === "admin";
  const navItems = isAdmin ? adminNav : operatorNav;

  const handleLogout = () => { logout(); navigate("/"); };

  const renderPage = () => {
    switch (location.pathname) {
      case "/dashboard":
        return isAdmin ? <AdminDashboard /> : <OperatorDashboard />;
      case "/dashboard/beneficiaries":
        return <BeneficiaryPage />;
      case "/dashboard/stock":
        return <StockPage />;
      case "/dashboard/distribution":
        return <DistributionPage />;
      case "/dashboard/reports":
        return <ReportsPage />;
      default:
        return isAdmin ? <AdminDashboard /> : <OperatorDashboard />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="h-16 gradient-header flex items-center justify-between px-4 lg:px-6 z-30 relative" style={{ boxShadow: "0 4px 24px hsl(220 60% 12% / 0.4)" }}>
        <div className="flex items-center gap-3">
          <button className="lg:hidden text-primary-foreground p-1.5 rounded-lg hover:bg-primary-foreground/10 transition-colors" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg gradient-accent hidden sm:block">
              <ShieldCheck className="w-4 h-4 text-accent-foreground" />
            </div>
            <h1 className="text-primary-foreground font-display font-bold text-base lg:text-lg">Digital Ration Shop — PDS</h1>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 text-sm">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-foreground/10">
              {isAdmin ? <ShieldCheck className="w-3.5 h-3.5 text-accent" /> : <Store className="w-3.5 h-3.5 text-accent" />}
              <span className="text-primary-foreground font-medium">{user?.fullName}</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase gradient-accent text-accent-foreground">{isAdmin ? "Admin" : "Operator"}</span>
            </div>
          </div>
          <Button variant="ghost" size="sm" className="text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/10" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-1" /> <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className={`
          fixed lg:static inset-y-0 left-0 top-16 z-20 w-64 gradient-sidebar transform transition-transform duration-300 overflow-y-auto
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0
        `} style={{ boxShadow: "4px 0 24px hsl(220 60% 12% / 0.15)" }}>
          <div className="p-4 pt-6">
            <p className="text-[10px] font-bold uppercase tracking-widest text-sidebar-foreground/40 mb-3 px-3">Navigation</p>
            <nav className="space-y-1">
              {navItems.map(item => {
                const active = location.pathname === item.path;
                return (
                  <button
                    key={item.path}
                    onClick={() => { navigate(item.path); setSidebarOpen(false); }}
                    className={`
                      w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                      ${active
                        ? "gradient-accent text-accent-foreground shadow-lg shadow-accent/20"
                        : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
                      }
                    `}
                  >
                    <item.icon className="w-[18px] h-[18px]" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Sidebar Footer */}
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-sidebar-border/30">
            <div className="text-[10px] text-sidebar-foreground/30 text-center">
              Govt. of India · PDS v2.0
            </div>
          </div>
        </aside>

        {/* Overlay */}
        {sidebarOpen && <div className="fixed inset-0 top-16 bg-foreground/30 backdrop-blur-sm z-10 lg:hidden" onClick={() => setSidebarOpen(false)} />}

        {/* Main Content */}
        <main className="flex-1 p-4 lg:p-8 overflow-auto">
          <div className="max-w-7xl mx-auto">
            {renderPage()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
