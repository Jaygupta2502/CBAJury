import { useData } from "@/context/DataContext";
import { useState } from "react";
import { Beneficiary } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Search, Edit2, Trash2, ChevronLeft, ChevronRight, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const PAGE_SIZE = 5;
const emptyForm: Omit<Beneficiary, "id"> = { rationCardNumber: "", name: "", aadhaarNumber: "", familyMembersCount: 1, category: "BPL", mobileNumber: "", address: "" };

const BeneficiaryPage = () => {
  const { beneficiaries, addBeneficiary, updateBeneficiary, deleteBeneficiary } = useData();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Beneficiary, "id">>(emptyForm);
  const { toast } = useToast();

  const filtered = beneficiaries.filter(b =>
    b.name.toLowerCase().includes(search.toLowerCase()) ||
    b.rationCardNumber.toLowerCase().includes(search.toLowerCase()) ||
    b.aadhaarNumber.includes(search)
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const openAdd = () => { setEditId(null); setForm(emptyForm); setDialogOpen(true); };
  const openEdit = (b: Beneficiary) => {
    setEditId(b.id);
    const { id, ...rest } = b;
    setForm(rest);
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.rationCardNumber || !form.name || !form.aadhaarNumber || !form.mobileNumber) {
      toast({ title: "Validation Error", description: "Fill all required fields", variant: "destructive" });
      return;
    }
    if (editId) {
      updateBeneficiary(editId, form);
      toast({ title: "Updated", description: "Beneficiary updated successfully" });
    } else {
      addBeneficiary(form);
      toast({ title: "Added", description: "Beneficiary added successfully" });
    }
    setDialogOpen(false);
  };

  const handleDelete = (id: string) => {
    deleteBeneficiary(id);
    toast({ title: "Deleted", description: "Beneficiary removed" });
  };

  const update = (field: keyof Omit<Beneficiary, "id">, value: any) => setForm(prev => ({ ...prev, [field]: value }));

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl lg:text-3xl font-display font-bold text-foreground">Beneficiary Management</h2>
          <p className="text-muted-foreground text-sm mt-1">{beneficiaries.length} registered beneficiaries</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search name, card, Aadhaar..." className="pl-9 w-64" value={search} onChange={e => { setSearch(e.target.value); setPage(0); }} />
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gradient-accent text-accent-foreground hover:opacity-90" onClick={openAdd}>
                <Plus className="w-4 h-4 mr-2" /> Add New
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle className="font-display flex items-center gap-2">
                  <Users className="w-5 h-5 text-accent" />
                  {editId ? "Edit" : "Add"} Beneficiary
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-3 mt-2">
                <div className="grid grid-cols-2 gap-3">
                  <div><Label className="text-xs font-medium">Ration Card No. *</Label><Input placeholder="RC-2024-XXX" value={form.rationCardNumber} onChange={e => update("rationCardNumber", e.target.value)} /></div>
                  <div><Label className="text-xs font-medium">Full Name *</Label><Input placeholder="Full name" value={form.name} onChange={e => update("name", e.target.value)} /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label className="text-xs font-medium">Aadhaar Number *</Label><Input placeholder="XXXX-XXXX-XXXX" value={form.aadhaarNumber} onChange={e => update("aadhaarNumber", e.target.value)} /></div>
                  <div><Label className="text-xs font-medium">Family Members</Label><Input type="number" min={1} value={form.familyMembersCount} onChange={e => update("familyMembersCount", parseInt(e.target.value) || 1)} /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs font-medium">Category *</Label>
                    <Select value={form.category} onValueChange={v => update("category", v as Beneficiary["category"])}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="APL">APL</SelectItem>
                        <SelectItem value="BPL">BPL</SelectItem>
                        <SelectItem value="Antyodaya">Antyodaya</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div><Label className="text-xs font-medium">Mobile *</Label><Input placeholder="10 digits" maxLength={10} value={form.mobileNumber} onChange={e => update("mobileNumber", e.target.value)} /></div>
                </div>
                <div><Label className="text-xs font-medium">Address</Label><Input placeholder="Full address" value={form.address} onChange={e => update("address", e.target.value)} /></div>
                <Button className="w-full gradient-primary text-primary-foreground hover:opacity-90 mt-2" onClick={handleSave}>
                  {editId ? "Update" : "Add"} Beneficiary
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="card-glass overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30">
              <TableHead>Ration Card</TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="hidden md:table-cell">Category</TableHead>
              <TableHead className="hidden lg:table-cell">Family</TableHead>
              <TableHead className="hidden lg:table-cell">Mobile</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paged.map(b => (
              <TableRow key={b.id} className="hover:bg-muted/20">
                <TableCell className="font-mono text-sm">{b.rationCardNumber}</TableCell>
                <TableCell className="font-medium">{b.name}</TableCell>
                <TableCell className="hidden md:table-cell">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    b.category === "Antyodaya" ? "bg-destructive/10 text-destructive" :
                    b.category === "BPL" ? "bg-accent/10 text-accent" : "bg-success/10 text-success"
                  }`}>{b.category}</span>
                </TableCell>
                <TableCell className="hidden lg:table-cell">{b.familyMembersCount}</TableCell>
                <TableCell className="hidden lg:table-cell">{b.mobileNumber}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-accent/10 hover:text-accent" onClick={() => openEdit(b)}><Edit2 className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive" onClick={() => handleDelete(b.id)}><Trash2 className="w-4 h-4" /></Button>
                </TableCell>
              </TableRow>
            ))}
            {paged.length === 0 && (
              <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-12">No beneficiaries found</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
        <div className="flex items-center justify-between px-5 py-3 border-t border-border/50 bg-muted/20">
          <span className="text-sm text-muted-foreground">Showing {paged.length} of {filtered.length} entries</span>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8" disabled={page === 0} onClick={() => setPage(p => p - 1)}><ChevronLeft className="w-4 h-4" /></Button>
            <span className="flex items-center px-3 text-sm font-medium">{page + 1} / {totalPages}</span>
            <Button variant="ghost" size="icon" className="h-8 w-8" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}><ChevronRight className="w-4 h-4" /></Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BeneficiaryPage;
