import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { Beneficiary, Distribution } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Truck, CheckCircle, Fingerprint, ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import AadhaarVerification from "@/components/AadhaarVerification";
import DistributionReceipt from "@/components/DistributionReceipt";

const DistributionPage = () => {
  const { beneficiaries, stock, distributions, addDistribution } = useData();
  const [selectedCard, setSelectedCard] = useState("");
  const [items, setItems] = useState<Record<string, string>>({ Rice: "", Wheat: "", Sugar: "", Kerosene: "" });
  const [showVerification, setShowVerification] = useState(false);
  const [pendingDistribution, setPendingDistribution] = useState<Omit<Distribution, "id"> | null>(null);
  const { toast } = useToast();

  const selectedBeneficiary = beneficiaries.find(b => b.rationCardNumber === selectedCard);

  const handleDistribute = () => {
    if (!selectedBeneficiary) {
      toast({ title: "Error", description: "Select a valid ration card", variant: "destructive" });
      return;
    }
    const distItems = Object.entries(items)
      .filter(([, v]) => parseFloat(v) > 0)
      .map(([commodity, v]) => ({ commodity, quantity: parseFloat(v) }));

    if (distItems.length === 0) {
      toast({ title: "Error", description: "Enter at least one commodity quantity", variant: "destructive" });
      return;
    }

    for (const item of distItems) {
      const s = stock.find(st => st.commodity === item.commodity);
      if (s && item.quantity > s.quantity) {
        toast({ title: "Insufficient Stock", description: `Not enough ${item.commodity}`, variant: "destructive" });
        return;
      }
    }

    const dist: Omit<Distribution, "id"> = {
      rationCardNumber: selectedCard,
      beneficiaryName: selectedBeneficiary.name,
      date: new Date().toISOString().split("T")[0],
      items: distItems,
    };

    setPendingDistribution(dist);
    setShowVerification(true);
  };

  const onVerified = () => {
    if (pendingDistribution) {
      addDistribution(pendingDistribution);
      setItems({ Rice: "", Wheat: "", Sugar: "", Kerosene: "" });
      setSelectedCard("");
      setPendingDistribution(null);
      setShowVerification(false);
      toast({ title: "✓ Distribution Complete", description: "Aadhaar verified. Ration distributed & stock updated." });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <h2 className="text-2xl lg:text-3xl font-display font-bold text-foreground">Ration Distribution</h2>

      {/* Aadhaar Verification Modal */}
      {selectedBeneficiary && (
        <AadhaarVerification
          open={showVerification}
          aadhaarNumber={selectedBeneficiary.aadhaarNumber}
          beneficiaryName={selectedBeneficiary.name}
          onVerified={onVerified}
          onCancel={() => { setShowVerification(false); setPendingDistribution(null); }}
        />
      )}

      {/* Distribution Form */}
      <div className="card-glass p-6">
        <h3 className="font-display font-semibold text-lg mb-5 flex items-center gap-2">
          <Truck className="w-5 h-5 text-accent" /> Record New Distribution
        </h3>

        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium">Ration Card Number</Label>
              <Select value={selectedCard} onValueChange={setSelectedCard}>
                <SelectTrigger><SelectValue placeholder="Select beneficiary..." /></SelectTrigger>
                <SelectContent>
                  {beneficiaries.map(b => (
                    <SelectItem key={b.id} value={b.rationCardNumber}>
                      {b.rationCardNumber} — {b.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedBeneficiary && (
              <div className="p-4 rounded-xl bg-muted/30 border border-border/50 animate-fade-in">
                <div className="flex items-center gap-2 mb-1">
                  <ShieldCheck className="w-4 h-4 text-success" />
                  <span className="font-semibold text-sm">{selectedBeneficiary.name}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {selectedBeneficiary.category} · {selectedBeneficiary.familyMembersCount} members · Aadhaar: {selectedBeneficiary.aadhaarNumber}
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {["Rice", "Wheat", "Sugar", "Kerosene"].map(c => {
              const s = stock.find(st => st.commodity === c);
              return (
                <div key={c} className="space-y-1.5">
                  <Label className="text-xs font-medium">{c} <span className="text-muted-foreground">(avail: {s?.quantity ?? 0} {s?.unit})</span></Label>
                  <Input type="number" min={0} placeholder="0" value={items[c]} onChange={e => setItems(prev => ({ ...prev, [c]: e.target.value }))} />
                </div>
              );
            })}
          </div>

          <Button className="gradient-accent text-accent-foreground hover:opacity-90 px-6" onClick={handleDistribute}>
            <Fingerprint className="w-4 h-4 mr-2" /> Verify & Distribute
          </Button>
        </div>
      </div>

      {/* Distribution History */}
      {distributions.length > 0 && (
        <div className="card-glass overflow-hidden">
          <div className="px-5 py-4 border-b border-border/50 flex items-center justify-between">
            <h3 className="font-display font-semibold">Distribution History</h3>
            <span className="text-xs text-muted-foreground">{distributions.length} records</span>
          </div>
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30">
                <TableHead>Date</TableHead>
                <TableHead>Card No.</TableHead>
                <TableHead>Beneficiary</TableHead>
                <TableHead className="hidden md:table-cell">Items</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {distributions.slice().reverse().map(d => (
                <TableRow key={d.id} className="hover:bg-muted/20">
                  <TableCell className="text-sm font-medium">{d.date}</TableCell>
                  <TableCell className="font-mono text-xs">{d.rationCardNumber}</TableCell>
                  <TableCell className="text-sm">{d.beneficiaryName}</TableCell>
                  <TableCell className="text-xs text-muted-foreground hidden md:table-cell">{d.items.map(i => `${i.commodity}: ${i.quantity}`).join(", ")}</TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-success/10 text-success text-xs font-medium">
                      <CheckCircle className="w-3 h-3" /> Verified
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <DistributionReceipt distribution={d} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};

export default DistributionPage;
