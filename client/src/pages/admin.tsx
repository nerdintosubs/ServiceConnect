import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { 
  Shield, 
  Users, 
  FileText, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Search,
  ArrowLeft,
  TrendingUp,
  UserCheck,
  ClipboardList,
  Eye,
  BadgeCheck,
  Megaphone,
  UserPlus,
  Upload,
  Pencil,
  Trash2,
  Phone,
  Mail,
  Instagram,
  Ban,
  Send,
  Target,
  MessageSquare,
  BarChart3,
  Plus,
  RefreshCw,
} from "lucide-react";
import type { User, CompanionApplication, AuditLog, Lead, OutreachCampaign, DoNotContact } from "@shared/schema";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

const LEAD_STATUSES = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "responded", label: "Responded" },
  { value: "interested", label: "Interested" },
  { value: "converted", label: "Converted" },
  { value: "not_interested", label: "Not Interested" },
  { value: "do_not_contact", label: "Do Not Contact" },
];

const OUTREACH_CHANNELS = [
  { value: "email", label: "Email" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "instagram", label: "Instagram" },
];

const CAMPAIGN_STATUSES = [
  { value: "draft", label: "Draft" },
  { value: "active", label: "Active" },
  { value: "paused", label: "Paused" },
  { value: "completed", label: "Completed" },
];

const NICHES = [
  "boudoir",
  "fitness",
  "lifestyle",
  "fashion",
  "beauty",
  "wellness",
  "travel",
  "luxury",
  "entertainment",
  "hospitality",
];

export default function AdminDashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("applications");
  const [outreachSubTab, setOutreachSubTab] = useState("overview");
  const [statusFilter, setStatusFilter] = useState<string>("pending");
  const [leadStatusFilter, setLeadStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [leadSearchQuery, setLeadSearchQuery] = useState("");
  const [selectedApplication, setSelectedApplication] = useState<(CompanionApplication & { user?: User }) | null>(null);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [reviewAction, setReviewAction] = useState<"approve" | "reject">("approve");
  const [reviewNotes, setReviewNotes] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  
  // Outreach state
  const [leadDialogOpen, setLeadDialogOpen] = useState(false);
  const [campaignDialogOpen, setCampaignDialogOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [editingCampaign, setEditingCampaign] = useState<OutreachCampaign | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Lead form state
  const [leadForm, setLeadForm] = useState({
    name: "",
    email: "",
    phone: "",
    instagramHandle: "",
    whatsappNumber: "",
    source: "",
    niche: "",
    followerCount: "",
    notes: "",
    status: "new" as string,
  });
  
  // Campaign form state
  const [campaignForm, setCampaignForm] = useState({
    name: "",
    description: "",
    channel: "email" as string,
    status: "draft" as string,
    targetNiches: [] as string[],
    messageTemplate: "",
    followUpTemplate1: "",
    followUpTemplate2: "",
    followUpDays1: "3",
    followUpDays2: "7",
    dailyLimit: "50",
    scheduledTime: "",
  });

  const { data: currentUser, isLoading: userLoading } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    enabled: !!user,
  });

  const { data: stats, isLoading: statsLoading } = useQuery<{
    totalUsers: number;
    totalProviders: number;
    verifiedProviders: number;
    pendingApplications: number;
    totalBookings: number;
    totalRevenue: string;
  }>({
    queryKey: ["/api/admin/stats"],
    enabled: !!currentUser?.isAdmin,
  });

  const { data: applications, isLoading: applicationsLoading } = useQuery<(CompanionApplication & { user?: User })[]>({
    queryKey: ["/api/admin/applications", { status: statusFilter }],
    queryFn: async () => {
      const url = statusFilter === "all" 
        ? "/api/admin/applications" 
        : `/api/admin/applications?status=${statusFilter}`;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch applications");
      return res.json();
    },
    enabled: !!currentUser?.isAdmin,
  });

  const { data: auditLogs, isLoading: logsLoading } = useQuery<(AuditLog & { performer?: User })[]>({
    queryKey: ["/api/admin/audit-logs"],
    enabled: !!currentUser?.isAdmin && activeTab === "logs",
  });

  const { data: allUsers, isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ["/api/admin/users", searchQuery],
    enabled: !!currentUser?.isAdmin && activeTab === "users",
  });

  // Outreach queries
  const { data: leads, isLoading: leadsLoading } = useQuery<Lead[]>({
    queryKey: ["/api/admin/leads", { status: leadStatusFilter, search: leadSearchQuery }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (leadStatusFilter !== "all") params.set("status", leadStatusFilter);
      if (leadSearchQuery) params.set("search", leadSearchQuery);
      const res = await fetch(`/api/admin/leads?${params.toString()}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch leads");
      return res.json();
    },
    enabled: !!currentUser?.isAdmin && activeTab === "outreach",
  });

  const { data: campaigns, isLoading: campaignsLoading } = useQuery<OutreachCampaign[]>({
    queryKey: ["/api/admin/campaigns"],
    enabled: !!currentUser?.isAdmin && activeTab === "outreach",
  });

  const { data: dncList, isLoading: dncLoading } = useQuery<DoNotContact[]>({
    queryKey: ["/api/admin/dnc"],
    enabled: !!currentUser?.isAdmin && activeTab === "outreach" && outreachSubTab === "dnc",
  });

  const { data: outreachStats } = useQuery<{
    totalLeads: number;
    contacted: number;
    responded: number;
    converted: number;
    conversionRate: number;
  }>({
    queryKey: ["/api/admin/outreach-stats"],
    queryFn: async () => {
      const res = await fetch("/api/admin/outreach-stats", { credentials: "include" });
      if (!res.ok) {
        // Return default stats if endpoint doesn't exist yet
        const leadsData = leads || [];
        const total = leadsData.length;
        const contacted = leadsData.filter(l => l.status !== "new").length;
        const responded = leadsData.filter(l => ["responded", "interested", "converted"].includes(l.status || "")).length;
        const converted = leadsData.filter(l => l.status === "converted").length;
        return {
          totalLeads: total,
          contacted,
          responded,
          converted,
          conversionRate: total > 0 ? (converted / total) * 100 : 0,
        };
      }
      return res.json();
    },
    enabled: !!currentUser?.isAdmin && activeTab === "outreach",
  });

  const approveMutation = useMutation({
    mutationFn: async ({ id, notes }: { id: string; notes?: string }) => {
      return apiRequest("POST", `/api/admin/applications/${id}/approve`, { notes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/applications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      setReviewDialogOpen(false);
      setSelectedApplication(null);
      setReviewNotes("");
      toast({
        title: "Application Approved",
        description: "The companion has been verified and can now accept bookings.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to approve application. Please try again.",
        variant: "destructive",
      });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ id, reason, notes }: { id: string; reason: string; notes?: string }) => {
      return apiRequest("POST", `/api/admin/applications/${id}/reject`, { reason, notes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/applications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      setReviewDialogOpen(false);
      setSelectedApplication(null);
      setReviewNotes("");
      setRejectionReason("");
      toast({
        title: "Application Rejected",
        description: "The applicant has been notified of the decision.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to reject application. Please try again.",
        variant: "destructive",
      });
    },
  });

  const verifyUserMutation = useMutation({
    mutationFn: async ({ id, isVerified }: { id: string; isVerified: boolean }) => {
      return apiRequest("POST", `/api/admin/users/${id}/verify`, { isVerified });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({
        title: "User Updated",
        description: "Verification status has been updated.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update user. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Lead mutations
  const createLeadMutation = useMutation({
    mutationFn: async (data: typeof leadForm) => {
      return apiRequest("POST", "/api/admin/leads", {
        ...data,
        followerCount: data.followerCount ? parseInt(data.followerCount) : null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/leads"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/outreach-stats"] });
      setLeadDialogOpen(false);
      resetLeadForm();
      toast({
        title: "Lead Created",
        description: "New lead has been added successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create lead. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateLeadMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof leadForm }) => {
      return apiRequest("PATCH", `/api/admin/leads/${id}`, {
        ...data,
        followerCount: data.followerCount ? parseInt(data.followerCount) : null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/leads"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/outreach-stats"] });
      setLeadDialogOpen(false);
      setEditingLead(null);
      resetLeadForm();
      toast({
        title: "Lead Updated",
        description: "Lead has been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update lead. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteLeadMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/admin/leads/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/leads"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/outreach-stats"] });
      toast({
        title: "Lead Deleted",
        description: "Lead has been removed.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete lead. Please try again.",
        variant: "destructive",
      });
    },
  });

  const markContactedMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("POST", `/api/admin/leads/${id}/contacted`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/leads"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/outreach-stats"] });
      toast({
        title: "Lead Updated",
        description: "Lead marked as contacted.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update lead. Please try again.",
        variant: "destructive",
      });
    },
  });

  const addToDncMutation = useMutation({
    mutationFn: async (lead: Lead) => {
      return apiRequest("POST", "/api/admin/dnc", {
        email: lead.email,
        phone: lead.phone,
        reason: "manual_add",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/dnc"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/leads"] });
      toast({
        title: "Added to DNC",
        description: "Contact has been added to Do Not Contact list.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add to DNC list. Please try again.",
        variant: "destructive",
      });
    },
  });

  const removeDncMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/admin/dnc/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/dnc"] });
      toast({
        title: "Removed from DNC",
        description: "Contact has been removed from Do Not Contact list.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove from DNC list. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Campaign mutations
  const createCampaignMutation = useMutation({
    mutationFn: async (data: typeof campaignForm) => {
      return apiRequest("POST", "/api/admin/campaigns", {
        ...data,
        followUpDays1: parseInt(data.followUpDays1) || 3,
        followUpDays2: parseInt(data.followUpDays2) || 7,
        dailyLimit: parseInt(data.dailyLimit) || 50,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/campaigns"] });
      setCampaignDialogOpen(false);
      resetCampaignForm();
      toast({
        title: "Campaign Created",
        description: "New campaign has been created successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create campaign. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateCampaignMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof campaignForm }) => {
      return apiRequest("PATCH", `/api/admin/campaigns/${id}`, {
        ...data,
        followUpDays1: parseInt(data.followUpDays1) || 3,
        followUpDays2: parseInt(data.followUpDays2) || 7,
        dailyLimit: parseInt(data.dailyLimit) || 50,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/campaigns"] });
      setCampaignDialogOpen(false);
      setEditingCampaign(null);
      resetCampaignForm();
      toast({
        title: "Campaign Updated",
        description: "Campaign has been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update campaign. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteCampaignMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/admin/campaigns/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/campaigns"] });
      toast({
        title: "Campaign Deleted",
        description: "Campaign has been removed.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete campaign. Please try again.",
        variant: "destructive",
      });
    },
  });

  const importLeadsMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/leads/import", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to import");
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/leads"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/outreach-stats"] });
      toast({
        title: "Import Complete",
        description: `Successfully imported ${data?.count || 0} leads.`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to import leads. Check CSV format.",
        variant: "destructive",
      });
    },
  });

  const resetLeadForm = () => {
    setLeadForm({
      name: "",
      email: "",
      phone: "",
      instagramHandle: "",
      whatsappNumber: "",
      source: "",
      niche: "",
      followerCount: "",
      notes: "",
      status: "new",
    });
  };

  const resetCampaignForm = () => {
    setCampaignForm({
      name: "",
      description: "",
      channel: "email",
      status: "draft",
      targetNiches: [],
      messageTemplate: "",
      followUpTemplate1: "",
      followUpTemplate2: "",
      followUpDays1: "3",
      followUpDays2: "7",
      dailyLimit: "50",
      scheduledTime: "",
    });
  };

  const openLeadDialog = (lead?: Lead) => {
    if (lead) {
      setEditingLead(lead);
      setLeadForm({
        name: lead.name || "",
        email: lead.email || "",
        phone: lead.phone || "",
        instagramHandle: lead.instagramHandle || "",
        whatsappNumber: lead.whatsappNumber || "",
        source: lead.source || "",
        niche: lead.niche || "",
        followerCount: lead.followerCount?.toString() || "",
        notes: lead.notes || "",
        status: lead.status || "new",
      });
    } else {
      setEditingLead(null);
      resetLeadForm();
    }
    setLeadDialogOpen(true);
  };

  const openCampaignDialog = (campaign?: OutreachCampaign) => {
    if (campaign) {
      setEditingCampaign(campaign);
      setCampaignForm({
        name: campaign.name || "",
        description: campaign.description || "",
        channel: campaign.channel || "email",
        status: campaign.status || "draft",
        targetNiches: campaign.targetNiches || [],
        messageTemplate: campaign.messageTemplate || "",
        followUpTemplate1: campaign.followUpTemplate1 || "",
        followUpTemplate2: campaign.followUpTemplate2 || "",
        followUpDays1: campaign.followUpDays1?.toString() || "3",
        followUpDays2: campaign.followUpDays2?.toString() || "7",
        dailyLimit: campaign.dailyLimit?.toString() || "50",
        scheduledTime: campaign.scheduledTime || "",
      });
    } else {
      setEditingCampaign(null);
      resetCampaignForm();
    }
    setCampaignDialogOpen(true);
  };

  const handleLeadSubmit = () => {
    if (editingLead) {
      updateLeadMutation.mutate({ id: editingLead.id, data: leadForm });
    } else {
      createLeadMutation.mutate(leadForm);
    }
  };

  const handleCampaignSubmit = () => {
    if (editingCampaign) {
      updateCampaignMutation.mutate({ id: editingCampaign.id, data: campaignForm });
    } else {
      createCampaignMutation.mutate(campaignForm);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      importLeadsMutation.mutate(file);
    }
  };

  if (authLoading || userLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!currentUser?.isAdmin) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <Shield className="w-16 h-16 text-muted-foreground" />
          <h1 className="text-2xl font-semibold">Access Denied</h1>
          <p className="text-muted-foreground">You do not have admin privileges.</p>
          <Button onClick={() => setLocation("/")} data-testid="button-go-home">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Return Home
          </Button>
        </div>
        <Footer />
      </div>
    );
  }

  const handleReviewApplication = (app: CompanionApplication & { user?: User }, action: "approve" | "reject") => {
    setSelectedApplication(app);
    setReviewAction(action);
    setReviewDialogOpen(true);
  };

  const handleSubmitReview = () => {
    if (!selectedApplication) return;
    
    if (reviewAction === "approve") {
      approveMutation.mutate({ id: selectedApplication.id, notes: reviewNotes });
    } else {
      rejectMutation.mutate({ id: selectedApplication.id, reason: rejectionReason, notes: reviewNotes });
    }
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="border-amber-500/50 text-amber-500">Pending</Badge>;
      case "approved":
        return <Badge className="bg-emerald-500/20 text-emerald-400">Approved</Badge>;
      case "rejected":
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getLeadStatusBadge = (status: string | null) => {
    switch (status) {
      case "new":
        return <Badge variant="outline" className="border-blue-500/50 text-blue-400">New</Badge>;
      case "contacted":
        return <Badge variant="outline" className="border-amber-500/50 text-amber-400">Contacted</Badge>;
      case "responded":
        return <Badge className="bg-purple-500/20 text-purple-400">Responded</Badge>;
      case "interested":
        return <Badge className="bg-cyan-500/20 text-cyan-400">Interested</Badge>;
      case "converted":
        return <Badge className="bg-emerald-500/20 text-emerald-400">Converted</Badge>;
      case "not_interested":
        return <Badge variant="secondary">Not Interested</Badge>;
      case "do_not_contact":
        return <Badge variant="destructive">DNC</Badge>;
      default:
        return <Badge variant="outline">{status || "Unknown"}</Badge>;
    }
  };

  const getCampaignStatusBadge = (status: string | null) => {
    switch (status) {
      case "draft":
        return <Badge variant="outline" className="border-zinc-500/50 text-zinc-400">Draft</Badge>;
      case "active":
        return <Badge className="bg-emerald-500/20 text-emerald-400">Active</Badge>;
      case "paused":
        return <Badge variant="outline" className="border-amber-500/50 text-amber-400">Paused</Badge>;
      case "completed":
        return <Badge className="bg-blue-500/20 text-blue-400">Completed</Badge>;
      default:
        return <Badge variant="secondary">{status || "Unknown"}</Badge>;
    }
  };

  const getChannelIcon = (channel: string | null) => {
    switch (channel) {
      case "email":
        return <Mail className="w-4 h-4" />;
      case "whatsapp":
        return <MessageSquare className="w-4 h-4" />;
      case "instagram":
        return <Instagram className="w-4 h-4" />;
      default:
        return <Send className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-gradient-to-br from-rose-500/20 to-amber-500/20">
              <Shield className="w-6 h-6 text-rose-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold" data-testid="text-admin-title">Admin Dashboard</h1>
              <p className="text-muted-foreground text-sm">Manage companions, applications, and platform settings</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card data-testid="card-stat-pending">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm text-muted-foreground">Pending Applications</p>
                    <p className="text-3xl font-bold text-amber-500">{stats?.pendingApplications || 0}</p>
                  </div>
                  <div className="p-3 rounded-full bg-amber-500/10">
                    <ClipboardList className="w-6 h-6 text-amber-500" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-stat-providers">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm text-muted-foreground">Verified Companions</p>
                    <p className="text-3xl font-bold text-emerald-500">{stats?.verifiedProviders || 0}</p>
                  </div>
                  <div className="p-3 rounded-full bg-emerald-500/10">
                    <UserCheck className="w-6 h-6 text-emerald-500" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-stat-users">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Users</p>
                    <p className="text-3xl font-bold">{stats?.totalUsers || 0}</p>
                  </div>
                  <div className="p-3 rounded-full bg-primary/10">
                    <Users className="w-6 h-6 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-stat-bookings">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Bookings</p>
                    <p className="text-3xl font-bold">{stats?.totalBookings || 0}</p>
                  </div>
                  <div className="p-3 rounded-full bg-blue-500/10">
                    <TrendingUp className="w-6 h-6 text-blue-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4 max-w-lg">
              <TabsTrigger value="applications" data-testid="tab-applications">
                <FileText className="w-4 h-4 mr-2" />
                Applications
              </TabsTrigger>
              <TabsTrigger value="users" data-testid="tab-users">
                <Users className="w-4 h-4 mr-2" />
                Users
              </TabsTrigger>
              <TabsTrigger value="outreach" data-testid="tab-outreach">
                <Megaphone className="w-4 h-4 mr-2" />
                Outreach
              </TabsTrigger>
              <TabsTrigger value="logs" data-testid="tab-logs">
                <Clock className="w-4 h-4 mr-2" />
                Logs
              </TabsTrigger>
            </TabsList>

            <TabsContent value="applications" className="mt-6">
              <Card>
                <CardHeader>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <CardTitle>Companion Applications</CardTitle>
                      <CardDescription>Review and manage companion applications</CardDescription>
                    </div>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
                        <SelectValue placeholder="Filter by status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                        <SelectItem value="all">All</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardHeader>
                <CardContent>
                  {applicationsLoading ? (
                    <div className="text-center py-8 text-muted-foreground">Loading applications...</div>
                  ) : !applications?.length ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No {statusFilter !== "all" ? statusFilter : ""} applications found
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {applications.map((app) => (
                        <div
                          key={app.id}
                          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-lg border bg-card/50"
                          data-testid={`application-row-${app.id}`}
                        >
                          <div className="flex items-center gap-4">
                            <Avatar className="w-12 h-12">
                              <AvatarImage src={app.user?.profileImageUrl || undefined} />
                              <AvatarFallback className="bg-gradient-to-br from-rose-500/20 to-amber-500/20">
                                {app.user?.firstName?.[0] || "?"}{app.user?.lastName?.[0] || ""}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">
                                {app.user?.firstName} {app.user?.lastName}
                              </p>
                              <p className="text-sm text-muted-foreground">{app.user?.email}</p>
                              <div className="flex items-center gap-2 mt-1 flex-wrap">
                                {getStatusBadge(app.status || "pending")}
                                <span className="text-xs text-muted-foreground">
                                  Applied: {formatDate(app.createdAt)}
                                </span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setSelectedApplication(app)}
                              data-testid={`button-view-${app.id}`}
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              View
                            </Button>
                            {app.status === "pending" && (
                              <>
                                <Button
                                  size="sm"
                                  className="bg-emerald-600"
                                  onClick={() => handleReviewApplication(app, "approve")}
                                  data-testid={`button-approve-${app.id}`}
                                >
                                  <CheckCircle className="w-4 h-4 mr-1" />
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handleReviewApplication(app, "reject")}
                                  data-testid={`button-reject-${app.id}`}
                                >
                                  <XCircle className="w-4 h-4 mr-1" />
                                  Reject
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="users" className="mt-6">
              <Card>
                <CardHeader>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <CardTitle>User Management</CardTitle>
                      <CardDescription>View and manage all platform users</CardDescription>
                    </div>
                    <div className="relative w-full sm:w-64">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                      <Input
                        placeholder="Search users..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                        data-testid="input-search-users"
                      />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {usersLoading ? (
                    <div className="text-center py-8 text-muted-foreground">Loading users...</div>
                  ) : !allUsers?.length ? (
                    <div className="text-center py-8 text-muted-foreground">No users found</div>
                  ) : (
                    <div className="space-y-4">
                      {allUsers.map((u) => (
                        <div
                          key={u.id}
                          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-lg border bg-card/50"
                          data-testid={`user-row-${u.id}`}
                        >
                          <div className="flex items-center gap-4">
                            <Avatar className="w-12 h-12">
                              <AvatarImage src={u.profileImageUrl || undefined} />
                              <AvatarFallback className="bg-gradient-to-br from-rose-500/20 to-amber-500/20">
                                {u.firstName?.[0] || "?"}{u.lastName?.[0] || ""}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="font-medium">
                                  {u.firstName} {u.lastName}
                                </p>
                                {u.isVerified && (
                                  <BadgeCheck className="w-4 h-4 text-emerald-500" />
                                )}
                                {u.isAdmin && (
                                  <Badge className="bg-purple-500/20 text-purple-400">Admin</Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground">{u.email}</p>
                              <div className="flex items-center gap-2 mt-1 flex-wrap">
                                <Badge variant="outline" className="text-xs capitalize">
                                  {u.role || "client"}
                                </Badge>
                                <span className="text-xs text-muted-foreground">
                                  Joined: {formatDate(u.createdAt)}
                                </span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 w-full sm:w-auto">
                            {(u.role === "provider" || u.role === "both") && (
                              <Button
                                size="sm"
                                variant={u.isVerified ? "outline" : "default"}
                                onClick={() => verifyUserMutation.mutate({ id: u.id, isVerified: !u.isVerified })}
                                disabled={verifyUserMutation.isPending}
                                data-testid={`button-verify-${u.id}`}
                              >
                                {u.isVerified ? (
                                  <>
                                    <XCircle className="w-4 h-4 mr-1" />
                                    Unverify
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle className="w-4 h-4 mr-1" />
                                    Verify
                                  </>
                                )}
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="outreach" className="mt-6">
              <Tabs value={outreachSubTab} onValueChange={setOutreachSubTab} className="w-full">
                <TabsList className="grid w-full grid-cols-4 max-w-lg mb-6">
                  <TabsTrigger value="overview" data-testid="tab-outreach-overview">
                    <BarChart3 className="w-4 h-4 mr-2" />
                    Overview
                  </TabsTrigger>
                  <TabsTrigger value="leads" data-testid="tab-outreach-leads">
                    <Target className="w-4 h-4 mr-2" />
                    Leads
                  </TabsTrigger>
                  <TabsTrigger value="campaigns" data-testid="tab-outreach-campaigns">
                    <Send className="w-4 h-4 mr-2" />
                    Campaigns
                  </TabsTrigger>
                  <TabsTrigger value="dnc" data-testid="tab-outreach-dnc">
                    <Ban className="w-4 h-4 mr-2" />
                    DNC
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="overview">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                    <Card data-testid="card-outreach-total-leads">
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="text-sm text-muted-foreground">Total Leads</p>
                            <p className="text-3xl font-bold">{outreachStats?.totalLeads || leads?.length || 0}</p>
                          </div>
                          <div className="p-3 rounded-full bg-primary/10">
                            <Target className="w-5 h-5 text-primary" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card data-testid="card-outreach-contacted">
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="text-sm text-muted-foreground">Contacted</p>
                            <p className="text-3xl font-bold text-amber-500">{outreachStats?.contacted || 0}</p>
                          </div>
                          <div className="p-3 rounded-full bg-amber-500/10">
                            <Send className="w-5 h-5 text-amber-500" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card data-testid="card-outreach-responded">
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="text-sm text-muted-foreground">Responded</p>
                            <p className="text-3xl font-bold text-purple-500">{outreachStats?.responded || 0}</p>
                          </div>
                          <div className="p-3 rounded-full bg-purple-500/10">
                            <MessageSquare className="w-5 h-5 text-purple-500" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card data-testid="card-outreach-converted">
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="text-sm text-muted-foreground">Converted</p>
                            <p className="text-3xl font-bold text-emerald-500">{outreachStats?.converted || 0}</p>
                          </div>
                          <div className="p-3 rounded-full bg-emerald-500/10">
                            <UserCheck className="w-5 h-5 text-emerald-500" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card data-testid="card-outreach-rate">
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="text-sm text-muted-foreground">Conversion Rate</p>
                            <p className="text-3xl font-bold text-rose-500">{(outreachStats?.conversionRate || 0).toFixed(1)}%</p>
                          </div>
                          <div className="p-3 rounded-full bg-rose-500/10">
                            <TrendingUp className="w-5 h-5 text-rose-500" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Recent Leads</CardTitle>
                        <CardDescription>Latest leads added to the pipeline</CardDescription>
                      </CardHeader>
                      <CardContent>
                        {leadsLoading ? (
                          <div className="text-center py-4 text-muted-foreground">Loading...</div>
                        ) : !leads?.length ? (
                          <div className="text-center py-4 text-muted-foreground">No leads yet</div>
                        ) : (
                          <div className="space-y-3">
                            {leads.slice(0, 5).map((lead) => (
                              <div key={lead.id} className="flex items-center justify-between gap-4 p-3 rounded-lg border bg-card/50" data-testid={`lead-preview-${lead.id}`}>
                                <div>
                                  <p className="font-medium">{lead.name}</p>
                                  <p className="text-sm text-muted-foreground">{lead.niche || "No niche"}</p>
                                </div>
                                {getLeadStatusBadge(lead.status)}
                              </div>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Active Campaigns</CardTitle>
                        <CardDescription>Currently running outreach campaigns</CardDescription>
                      </CardHeader>
                      <CardContent>
                        {campaignsLoading ? (
                          <div className="text-center py-4 text-muted-foreground">Loading...</div>
                        ) : !campaigns?.filter(c => c.status === "active").length ? (
                          <div className="text-center py-4 text-muted-foreground">No active campaigns</div>
                        ) : (
                          <div className="space-y-3">
                            {campaigns.filter(c => c.status === "active").slice(0, 5).map((campaign) => (
                              <div key={campaign.id} className="flex items-center justify-between gap-4 p-3 rounded-lg border bg-card/50" data-testid={`campaign-preview-${campaign.id}`}>
                                <div className="flex items-center gap-3">
                                  <div className="p-2 rounded-full bg-muted">
                                    {getChannelIcon(campaign.channel)}
                                  </div>
                                  <div>
                                    <p className="font-medium">{campaign.name}</p>
                                    <p className="text-sm text-muted-foreground">
                                      {campaign.sentCount || 0} sent, {campaign.responseCount || 0} responses
                                    </p>
                                  </div>
                                </div>
                                {getCampaignStatusBadge(campaign.status)}
                              </div>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>

                <TabsContent value="leads">
                  <Card>
                    <CardHeader>
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                          <CardTitle>Lead Management</CardTitle>
                          <CardDescription>Manage potential companion leads</CardDescription>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <div className="relative w-full sm:w-64">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                            <Input
                              placeholder="Search leads..."
                              value={leadSearchQuery}
                              onChange={(e) => setLeadSearchQuery(e.target.value)}
                              className="pl-10"
                              data-testid="input-search-leads"
                            />
                          </div>
                          <Select value={leadStatusFilter} onValueChange={setLeadStatusFilter}>
                            <SelectTrigger className="w-[140px]" data-testid="select-lead-status-filter">
                              <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Status</SelectItem>
                              {LEAD_STATUSES.map((s) => (
                                <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <input
                            type="file"
                            accept=".csv"
                            ref={fileInputRef}
                            onChange={handleFileUpload}
                            className="hidden"
                            data-testid="input-import-csv"
                          />
                          <Button
                            variant="outline"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={importLeadsMutation.isPending}
                            data-testid="button-import-leads"
                          >
                            <Upload className="w-4 h-4 mr-2" />
                            Import
                          </Button>
                          <Button onClick={() => openLeadDialog()} data-testid="button-add-lead">
                            <UserPlus className="w-4 h-4 mr-2" />
                            Add Lead
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {leadsLoading ? (
                        <div className="text-center py-8 text-muted-foreground">Loading leads...</div>
                      ) : !leads?.length ? (
                        <div className="text-center py-8 text-muted-foreground">
                          No leads found. Add your first lead or import from CSV.
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full">
                            <thead>
                              <tr className="border-b">
                                <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Name</th>
                                <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Contact</th>
                                <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Source</th>
                                <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Niche</th>
                                <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Followers</th>
                                <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Status</th>
                                <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Last Contact</th>
                                <th className="text-right py-3 px-2 text-sm font-medium text-muted-foreground">Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {leads.map((lead) => (
                                <tr key={lead.id} className="border-b" data-testid={`lead-row-${lead.id}`}>
                                  <td className="py-3 px-2">
                                    <p className="font-medium">{lead.name}</p>
                                  </td>
                                  <td className="py-3 px-2">
                                    <div className="flex flex-col gap-1 text-sm text-muted-foreground">
                                      {lead.email && (
                                        <span className="flex items-center gap-1">
                                          <Mail className="w-3 h-3" /> {lead.email}
                                        </span>
                                      )}
                                      {lead.phone && (
                                        <span className="flex items-center gap-1">
                                          <Phone className="w-3 h-3" /> {lead.phone}
                                        </span>
                                      )}
                                      {lead.instagramHandle && (
                                        <span className="flex items-center gap-1">
                                          <Instagram className="w-3 h-3" /> @{lead.instagramHandle}
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                  <td className="py-3 px-2 text-sm capitalize">{lead.source || "-"}</td>
                                  <td className="py-3 px-2 text-sm capitalize">{lead.niche || "-"}</td>
                                  <td className="py-3 px-2 text-sm">{lead.followerCount?.toLocaleString() || "-"}</td>
                                  <td className="py-3 px-2">{getLeadStatusBadge(lead.status)}</td>
                                  <td className="py-3 px-2 text-sm text-muted-foreground">
                                    {lead.lastContactedAt ? formatDate(lead.lastContactedAt) : "-"}
                                  </td>
                                  <td className="py-3 px-2">
                                    <div className="flex items-center justify-end gap-1">
                                      <Button
                                        size="icon"
                                        variant="ghost"
                                        onClick={() => openLeadDialog(lead)}
                                        data-testid={`button-edit-lead-${lead.id}`}
                                      >
                                        <Pencil className="w-4 h-4" />
                                      </Button>
                                      {lead.status !== "contacted" && lead.status !== "responded" && lead.status !== "interested" && lead.status !== "converted" && (
                                        <Button
                                          size="icon"
                                          variant="ghost"
                                          onClick={() => markContactedMutation.mutate(lead.id)}
                                          disabled={markContactedMutation.isPending}
                                          data-testid={`button-mark-contacted-${lead.id}`}
                                        >
                                          <RefreshCw className="w-4 h-4" />
                                        </Button>
                                      )}
                                      <Button
                                        size="icon"
                                        variant="ghost"
                                        onClick={() => addToDncMutation.mutate(lead)}
                                        disabled={addToDncMutation.isPending || lead.status === "do_not_contact"}
                                        data-testid={`button-add-dnc-${lead.id}`}
                                      >
                                        <Ban className="w-4 h-4" />
                                      </Button>
                                      <Button
                                        size="icon"
                                        variant="ghost"
                                        onClick={() => deleteLeadMutation.mutate(lead.id)}
                                        disabled={deleteLeadMutation.isPending}
                                        data-testid={`button-delete-lead-${lead.id}`}
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="campaigns">
                  <Card>
                    <CardHeader>
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                          <CardTitle>Outreach Campaigns</CardTitle>
                          <CardDescription>Manage your outreach campaigns and templates</CardDescription>
                        </div>
                        <Button onClick={() => openCampaignDialog()} data-testid="button-create-campaign">
                          <Plus className="w-4 h-4 mr-2" />
                          Create Campaign
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {campaignsLoading ? (
                        <div className="text-center py-8 text-muted-foreground">Loading campaigns...</div>
                      ) : !campaigns?.length ? (
                        <div className="text-center py-8 text-muted-foreground">
                          No campaigns yet. Create your first outreach campaign.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {campaigns.map((campaign) => (
                            <Card key={campaign.id} className="bg-card/50" data-testid={`campaign-card-${campaign.id}`}>
                              <CardContent className="pt-6">
                                <div className="flex items-start justify-between gap-2 mb-4">
                                  <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-full bg-muted">
                                      {getChannelIcon(campaign.channel)}
                                    </div>
                                    <div>
                                      <h3 className="font-semibold">{campaign.name}</h3>
                                      <p className="text-sm text-muted-foreground capitalize">{campaign.channel}</p>
                                    </div>
                                  </div>
                                  {getCampaignStatusBadge(campaign.status)}
                                </div>
                                
                                {campaign.description && (
                                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{campaign.description}</p>
                                )}

                                <div className="grid grid-cols-3 gap-2 mb-4 text-center">
                                  <div className="p-2 rounded-lg bg-muted">
                                    <p className="text-lg font-bold">{campaign.sentCount || 0}</p>
                                    <p className="text-xs text-muted-foreground">Sent</p>
                                  </div>
                                  <div className="p-2 rounded-lg bg-muted">
                                    <p className="text-lg font-bold text-purple-500">{campaign.responseCount || 0}</p>
                                    <p className="text-xs text-muted-foreground">Responses</p>
                                  </div>
                                  <div className="p-2 rounded-lg bg-muted">
                                    <p className="text-lg font-bold text-emerald-500">{campaign.conversionCount || 0}</p>
                                    <p className="text-xs text-muted-foreground">Converted</p>
                                  </div>
                                </div>

                                {campaign.targetNiches && campaign.targetNiches.length > 0 && (
                                  <div className="flex items-center gap-1 flex-wrap mb-4">
                                    {campaign.targetNiches.slice(0, 3).map((niche) => (
                                      <Badge key={niche} variant="secondary" className="text-xs capitalize">{niche}</Badge>
                                    ))}
                                    {campaign.targetNiches.length > 3 && (
                                      <Badge variant="secondary" className="text-xs">+{campaign.targetNiches.length - 3}</Badge>
                                    )}
                                  </div>
                                )}

                                <div className="flex items-center gap-2">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => openCampaignDialog(campaign)}
                                    className="flex-1"
                                    data-testid={`button-edit-campaign-${campaign.id}`}
                                  >
                                    <Pencil className="w-4 h-4 mr-1" />
                                    Edit
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => deleteCampaignMutation.mutate(campaign.id)}
                                    disabled={deleteCampaignMutation.isPending}
                                    data-testid={`button-delete-campaign-${campaign.id}`}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="dnc">
                  <Card>
                    <CardHeader>
                      <CardTitle>Do Not Contact List</CardTitle>
                      <CardDescription>Blocked contacts that should not be contacted</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {dncLoading ? (
                        <div className="text-center py-8 text-muted-foreground">Loading DNC list...</div>
                      ) : !dncList?.length ? (
                        <div className="text-center py-8 text-muted-foreground">
                          No blocked contacts. Contacts marked as DNC will appear here.
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {dncList.map((dnc) => (
                            <div
                              key={dnc.id}
                              className="flex items-center justify-between gap-4 p-4 rounded-lg border bg-card/50"
                              data-testid={`dnc-row-${dnc.id}`}
                            >
                              <div className="flex items-center gap-4">
                                <div className="p-2 rounded-full bg-destructive/10">
                                  <Ban className="w-4 h-4 text-destructive" />
                                </div>
                                <div>
                                  {dnc.email && (
                                    <p className="flex items-center gap-2">
                                      <Mail className="w-4 h-4 text-muted-foreground" />
                                      {dnc.email}
                                    </p>
                                  )}
                                  {dnc.phone && (
                                    <p className="flex items-center gap-2 text-sm text-muted-foreground">
                                      <Phone className="w-4 h-4" />
                                      {dnc.phone}
                                    </p>
                                  )}
                                  <p className="text-xs text-muted-foreground mt-1">
                                    Reason: {dnc.reason || "Not specified"} | Added: {formatDate(dnc.createdAt)}
                                  </p>
                                </div>
                              </div>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => removeDncMutation.mutate(dnc.id)}
                                disabled={removeDncMutation.isPending}
                                data-testid={`button-remove-dnc-${dnc.id}`}
                              >
                                <Trash2 className="w-4 h-4 mr-1" />
                                Remove
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </TabsContent>

            <TabsContent value="logs" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Audit Logs</CardTitle>
                  <CardDescription>Track all admin actions on the platform</CardDescription>
                </CardHeader>
                <CardContent>
                  {logsLoading ? (
                    <div className="text-center py-8 text-muted-foreground">Loading logs...</div>
                  ) : !auditLogs?.length ? (
                    <div className="text-center py-8 text-muted-foreground">No audit logs found</div>
                  ) : (
                    <div className="space-y-3">
                      {auditLogs.map((log) => (
                        <div
                          key={log.id}
                          className="flex items-start gap-4 p-3 rounded-lg border bg-card/50"
                          data-testid={`log-row-${log.id}`}
                        >
                          <div className="p-2 rounded-full bg-muted">
                            <Clock className="w-4 h-4 text-muted-foreground" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-medium">
                                {log.performer?.firstName || "System"} {log.performer?.lastName || ""}
                              </span>
                              <Badge variant="outline" className="text-xs capitalize">
                                {log.action}
                              </Badge>
                              <span className="text-sm text-muted-foreground">on</span>
                              <Badge variant="secondary" className="text-xs">
                                {log.entity}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">
                              {formatDate(log.createdAt)}
                            </p>
                            {log.details !== null && log.details !== undefined && (
                              <pre className="text-xs mt-2 p-2 rounded bg-muted overflow-x-auto">
                                {JSON.stringify(log.details, null, 2) as string}
                              </pre>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Review Application Dialog */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {reviewAction === "approve" ? "Approve Application" : "Reject Application"}
            </DialogTitle>
            <DialogDescription>
              {reviewAction === "approve"
                ? "This will verify the companion and allow them to create services."
                : "Please provide a reason for rejecting this application."}
            </DialogDescription>
          </DialogHeader>
          
          {selectedApplication && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar>
                  <AvatarImage src={selectedApplication.user?.profileImageUrl || undefined} />
                  <AvatarFallback>
                    {selectedApplication.user?.firstName?.[0]}{selectedApplication.user?.lastName?.[0]}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">
                    {selectedApplication.user?.firstName} {selectedApplication.user?.lastName}
                  </p>
                  <p className="text-sm text-muted-foreground">{selectedApplication.user?.email}</p>
                </div>
              </div>

              {selectedApplication.bio && (
                <div className="p-3 rounded-lg bg-muted">
                  <p className="text-sm font-medium mb-1">Application Bio</p>
                  <p className="text-sm text-muted-foreground">{selectedApplication.bio}</p>
                </div>
              )}

              {reviewAction === "reject" && (
                <div className="space-y-2">
                  <Label>Rejection Reason</Label>
                  <Textarea
                    placeholder="Explain why this application is being rejected..."
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    className="min-h-[80px]"
                    data-testid="input-rejection-reason"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label>Admin Notes (optional)</Label>
                <Textarea
                  placeholder="Internal notes for other admins..."
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  data-testid="input-admin-notes"
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setReviewDialogOpen(false)}
              data-testid="button-cancel-review"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmitReview}
              disabled={approveMutation.isPending || rejectMutation.isPending || (reviewAction === "reject" && !rejectionReason)}
              className={reviewAction === "approve" ? "bg-emerald-600" : ""}
              variant={reviewAction === "reject" ? "destructive" : "default"}
              data-testid="button-submit-review"
            >
              {approveMutation.isPending || rejectMutation.isPending
                ? "Processing..."
                : reviewAction === "approve"
                ? "Approve"
                : "Reject"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Lead Dialog */}
      <Dialog open={leadDialogOpen} onOpenChange={setLeadDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingLead ? "Edit Lead" : "Add New Lead"}</DialogTitle>
            <DialogDescription>
              {editingLead ? "Update lead information" : "Add a new potential companion lead"}
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="lead-name">Name *</Label>
                <Input
                  id="lead-name"
                  value={leadForm.name}
                  onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })}
                  placeholder="Full name"
                  data-testid="input-lead-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lead-email">Email</Label>
                <Input
                  id="lead-email"
                  type="email"
                  value={leadForm.email}
                  onChange={(e) => setLeadForm({ ...leadForm, email: e.target.value })}
                  placeholder="email@example.com"
                  data-testid="input-lead-email"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="lead-phone">Phone</Label>
                <Input
                  id="lead-phone"
                  value={leadForm.phone}
                  onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
                  placeholder="+91 XXXXX XXXXX"
                  data-testid="input-lead-phone"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lead-whatsapp">WhatsApp</Label>
                <Input
                  id="lead-whatsapp"
                  value={leadForm.whatsappNumber}
                  onChange={(e) => setLeadForm({ ...leadForm, whatsappNumber: e.target.value })}
                  placeholder="+91 XXXXX XXXXX"
                  data-testid="input-lead-whatsapp"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="lead-instagram">Instagram Handle</Label>
                <Input
                  id="lead-instagram"
                  value={leadForm.instagramHandle}
                  onChange={(e) => setLeadForm({ ...leadForm, instagramHandle: e.target.value })}
                  placeholder="username"
                  data-testid="input-lead-instagram"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lead-followers">Follower Count</Label>
                <Input
                  id="lead-followers"
                  type="number"
                  value={leadForm.followerCount}
                  onChange={(e) => setLeadForm({ ...leadForm, followerCount: e.target.value })}
                  placeholder="10000"
                  data-testid="input-lead-followers"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="lead-source">Source</Label>
                <Input
                  id="lead-source"
                  value={leadForm.source}
                  onChange={(e) => setLeadForm({ ...leadForm, source: e.target.value })}
                  placeholder="instagram, referral..."
                  data-testid="input-lead-source"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lead-niche">Niche</Label>
                <Select value={leadForm.niche} onValueChange={(value) => setLeadForm({ ...leadForm, niche: value })}>
                  <SelectTrigger data-testid="select-lead-niche">
                    <SelectValue placeholder="Select niche" />
                  </SelectTrigger>
                  <SelectContent>
                    {NICHES.map((niche) => (
                      <SelectItem key={niche} value={niche} className="capitalize">{niche}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="lead-status">Status</Label>
                <Select value={leadForm.status} onValueChange={(value) => setLeadForm({ ...leadForm, status: value })}>
                  <SelectTrigger data-testid="select-lead-status">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {LEAD_STATUSES.map((s) => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="lead-notes">Notes</Label>
              <Textarea
                id="lead-notes"
                value={leadForm.notes}
                onChange={(e) => setLeadForm({ ...leadForm, notes: e.target.value })}
                placeholder="Additional notes about this lead..."
                data-testid="input-lead-notes"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setLeadDialogOpen(false)} data-testid="button-cancel-lead">
              Cancel
            </Button>
            <Button
              onClick={handleLeadSubmit}
              disabled={!leadForm.name || createLeadMutation.isPending || updateLeadMutation.isPending}
              data-testid="button-save-lead"
            >
              {createLeadMutation.isPending || updateLeadMutation.isPending ? "Saving..." : editingLead ? "Update Lead" : "Add Lead"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Campaign Dialog */}
      <Dialog open={campaignDialogOpen} onOpenChange={setCampaignDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingCampaign ? "Edit Campaign" : "Create Campaign"}</DialogTitle>
            <DialogDescription>
              {editingCampaign ? "Update campaign settings and templates" : "Set up a new outreach campaign"}
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="campaign-name">Campaign Name *</Label>
                <Input
                  id="campaign-name"
                  value={campaignForm.name}
                  onChange={(e) => setCampaignForm({ ...campaignForm, name: e.target.value })}
                  placeholder="e.g., Instagram Fitness Models Q4"
                  data-testid="input-campaign-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="campaign-channel">Channel *</Label>
                <Select value={campaignForm.channel} onValueChange={(value) => setCampaignForm({ ...campaignForm, channel: value })}>
                  <SelectTrigger data-testid="select-campaign-channel">
                    <SelectValue placeholder="Select channel" />
                  </SelectTrigger>
                  <SelectContent>
                    {OUTREACH_CHANNELS.map((ch) => (
                      <SelectItem key={ch.value} value={ch.value}>{ch.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="campaign-description">Description</Label>
              <Textarea
                id="campaign-description"
                value={campaignForm.description}
                onChange={(e) => setCampaignForm({ ...campaignForm, description: e.target.value })}
                placeholder="Campaign goals and target audience..."
                data-testid="input-campaign-description"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="campaign-status">Status</Label>
                <Select value={campaignForm.status} onValueChange={(value) => setCampaignForm({ ...campaignForm, status: value })}>
                  <SelectTrigger data-testid="select-campaign-status">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {CAMPAIGN_STATUSES.map((s) => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="campaign-daily-limit">Daily Send Limit</Label>
                <Input
                  id="campaign-daily-limit"
                  type="number"
                  value={campaignForm.dailyLimit}
                  onChange={(e) => setCampaignForm({ ...campaignForm, dailyLimit: e.target.value })}
                  placeholder="50"
                  data-testid="input-campaign-daily-limit"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Target Niches</Label>
              <div className="flex flex-wrap gap-2">
                {NICHES.map((niche) => (
                  <Badge
                    key={niche}
                    variant={campaignForm.targetNiches.includes(niche) ? "default" : "outline"}
                    className="cursor-pointer capitalize"
                    onClick={() => {
                      const updated = campaignForm.targetNiches.includes(niche)
                        ? campaignForm.targetNiches.filter(n => n !== niche)
                        : [...campaignForm.targetNiches, niche];
                      setCampaignForm({ ...campaignForm, targetNiches: updated });
                    }}
                    data-testid={`badge-niche-${niche}`}
                  >
                    {niche}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="campaign-template">Message Template *</Label>
              <Textarea
                id="campaign-template"
                value={campaignForm.messageTemplate}
                onChange={(e) => setCampaignForm({ ...campaignForm, messageTemplate: e.target.value })}
                placeholder="Hi {{name}}, I came across your profile in the {{niche}} space..."
                className="min-h-[100px]"
                data-testid="input-campaign-template"
              />
              <p className="text-xs text-muted-foreground">
                Available merge fields: {"{{name}}"}, {"{{niche}}"}, {"{{follower_count}}"}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="campaign-followup1">Follow-up 1 Template</Label>
                <Textarea
                  id="campaign-followup1"
                  value={campaignForm.followUpTemplate1}
                  onChange={(e) => setCampaignForm({ ...campaignForm, followUpTemplate1: e.target.value })}
                  placeholder="Just following up on my previous message..."
                  data-testid="input-campaign-followup1"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="campaign-followup1-days">Days After Initial</Label>
                <Input
                  id="campaign-followup1-days"
                  type="number"
                  value={campaignForm.followUpDays1}
                  onChange={(e) => setCampaignForm({ ...campaignForm, followUpDays1: e.target.value })}
                  placeholder="3"
                  data-testid="input-campaign-followup1-days"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="campaign-followup2">Follow-up 2 Template</Label>
                <Textarea
                  id="campaign-followup2"
                  value={campaignForm.followUpTemplate2}
                  onChange={(e) => setCampaignForm({ ...campaignForm, followUpTemplate2: e.target.value })}
                  placeholder="Final follow-up..."
                  data-testid="input-campaign-followup2"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="campaign-followup2-days">Days After Initial</Label>
                <Input
                  id="campaign-followup2-days"
                  type="number"
                  value={campaignForm.followUpDays2}
                  onChange={(e) => setCampaignForm({ ...campaignForm, followUpDays2: e.target.value })}
                  placeholder="7"
                  data-testid="input-campaign-followup2-days"
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setCampaignDialogOpen(false)} data-testid="button-cancel-campaign">
              Cancel
            </Button>
            <Button
              onClick={handleCampaignSubmit}
              disabled={!campaignForm.name || !campaignForm.messageTemplate || createCampaignMutation.isPending || updateCampaignMutation.isPending}
              data-testid="button-save-campaign"
            >
              {createCampaignMutation.isPending || updateCampaignMutation.isPending ? "Saving..." : editingCampaign ? "Update Campaign" : "Create Campaign"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
}
