import { useState } from "react";
import { Beneficiary, StockItem, Distribution } from "@/types";

const initialStock: StockItem[] = [
  { commodity: "Rice", quantity: 5000, unit: "kg" },
  { commodity: "Wheat", quantity: 3500, unit: "kg" },
  { commodity: "Sugar", quantity: 1200, unit: "kg" },
  { commodity: "Kerosene", quantity: 800, unit: "litres" },
];

const initialBeneficiaries: Beneficiary[] = [
  { id: "1", rationCardNumber: "RC-2024-001", name: "Ramesh Kumar", aadhaarNumber: "1234-5678-9012", familyMembersCount: 4, category: "BPL", mobileNumber: "9876543210", address: "Village Chandpur, Block Sadar" },
  { id: "2", rationCardNumber: "RC-2024-002", name: "Sita Devi", aadhaarNumber: "2345-6789-0123", familyMembersCount: 6, category: "Antyodaya", mobileNumber: "9876543211", address: "Ward 5, Nagar Palika" },
  { id: "3", rationCardNumber: "RC-2024-003", name: "Arvind Singh", aadhaarNumber: "3456-7890-1234", familyMembersCount: 3, category: "APL", mobileNumber: "9876543212", address: "Mohalla Ganesh, Tahsil Road" },
];

export function useAppData() {
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>(initialBeneficiaries);
  const [stock, setStock] = useState<StockItem[]>(initialStock);
  const [distributions, setDistributions] = useState<Distribution[]>([]);

  const addBeneficiary = (b: Omit<Beneficiary, "id">) => {
    setBeneficiaries(prev => [...prev, { ...b, id: Date.now().toString() }]);
  };

  const updateBeneficiary = (id: string, data: Partial<Beneficiary>) => {
    setBeneficiaries(prev => prev.map(b => b.id === id ? { ...b, ...data } : b));
  };

  const deleteBeneficiary = (id: string) => {
    setBeneficiaries(prev => prev.filter(b => b.id !== id));
  };

  const updateStock = (commodity: string, quantity: number) => {
    setStock(prev => prev.map(s => s.commodity === commodity ? { ...s, quantity } : s));
  };

  const addDistribution = (d: Omit<Distribution, "id">) => {
    setDistributions(prev => [...prev, { ...d, id: Date.now().toString() }]);
    // Update stock
    d.items.forEach(item => {
      setStock(prev => prev.map(s => s.commodity === item.commodity ? { ...s, quantity: Math.max(0, s.quantity - item.quantity) } : s));
    });
  };

  return { beneficiaries, stock, distributions, addBeneficiary, updateBeneficiary, deleteBeneficiary, updateStock, addDistribution };
}
