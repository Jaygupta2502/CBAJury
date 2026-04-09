export interface User {
  username: string;
  role: "admin" | "shop_operator";
  fullName?: string;
}

export interface Beneficiary {
  id: string;
  rationCardNumber: string;
  name: string;
  aadhaarNumber: string;
  familyMembersCount: number;
  category: "APL" | "BPL" | "Antyodaya";
  mobileNumber: string;
  address: string;
}

export interface StockItem {
  commodity: string;
  quantity: number;
  unit: string;
}

export interface Distribution {
  id: string;
  rationCardNumber: string;
  beneficiaryName: string;
  date: string;
  items: { commodity: string; quantity: number }[];
}

export interface MonthlyReport {
  month: string;
  totalRice: number;
  totalWheat: number;
  totalSugar: number;
  totalKerosene: number;
  beneficiariesServed: number;
}
