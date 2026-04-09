import { useData } from "@/context/DataContext";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Package, Save, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const icons: Record<string, string> = { Rice: "🍚", Wheat: "🌾", Sugar: "🍬", Kerosene: "⛽" };
const thresholds: Record<string, number> = { Rice: 500, Wheat: 500, Sugar: 200, Kerosene: 100 };

const StockPage = () => {
  const { stock, updateStock } = useData();
  const [editValues, setEditValues] = useState<Record<string, string>>({});
  const { toast } = useToast();

  const handleUpdate = (commodity: string) => {
    const val = parseFloat(editValues[commodity]);
    if (isNaN(val) || val < 0) {
      toast({ title: "Invalid", description: "Enter a valid quantity", variant: "destructive" });
      return;
    }
    updateStock(commodity, val);
    setEditValues(prev => ({ ...prev, [commodity]: "" }));
    toast({ title: "Stock Updated", description: `${commodity} stock set to ${val}` });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl lg:text-3xl font-display font-bold text-foreground">Stock Management</h2>
        <p className="text-muted-foreground text-sm mt-1">Current inventory levels for your shop</p>
      </div>

      {/* Stock Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stock.map((s, i) => {
          const isLow = s.quantity < (thresholds[s.commodity] ?? 100);
          return (
            <div key={s.commodity} className={`card-metric bg-card text-center ${isLow ? "border-destructive/30" : ""}`} style={{ animationDelay: `${i * 100}ms` }}>
              <span className="text-5xl block mb-2">{icons[s.commodity] || "📦"}</span>
              <h3 className="font-display font-bold text-lg text-foreground">{s.commodity}</h3>
              <p className={`text-3xl font-display font-bold mt-1 ${isLow ? "text-destructive" : "text-accent"}`}>{s.quantity.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">{s.unit}</p>
              {isLow && (
                <div className="mt-3 flex items-center justify-center gap-1 text-xs text-destructive font-medium">
                  <AlertTriangle className="w-3 h-3" /> Low Stock Alert
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Update Form */}
      <div className="card-glass p-6">
        <h3 className="font-display font-semibold text-lg mb-5 flex items-center gap-2">
          <Package className="w-5 h-5 text-accent" /> Update Stock Quantities
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {stock.map(s => (
            <div key={s.commodity} className="flex items-end gap-3 p-3 rounded-xl bg-background border border-border/50">
              <div className="flex-1 space-y-1.5">
                <Label className="text-sm font-medium flex items-center gap-2">
                  <span>{icons[s.commodity]}</span> {s.commodity}
                  <span className="text-xs text-muted-foreground">({s.unit}) · Current: {s.quantity}</span>
                </Label>
                <Input
                  type="number"
                  min={0}
                  placeholder={`Set new quantity...`}
                  value={editValues[s.commodity] || ""}
                  onChange={e => setEditValues(prev => ({ ...prev, [s.commodity]: e.target.value }))}
                />
              </div>
              <Button className="gradient-primary text-primary-foreground hover:opacity-90 shrink-0" onClick={() => handleUpdate(s.commodity)}>
                <Save className="w-4 h-4 mr-1" /> Update
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StockPage;
