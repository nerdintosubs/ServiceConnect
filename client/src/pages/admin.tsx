import { useState } from "react";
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
} from "lucide-react";
import type { User, CompanionApplication, AuditLog } from "@shared/schema";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

export default function AdminDashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("applications");
  const [statusFilter, setStatusFilter] = useState<string>("pending");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedApplication, setSelectedApplication] = useState<(CompanionApplication & { user?: User }) | null>(null);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [reviewAction, setReviewAction] = useState<"approve" | "reject">("approve");
  const [reviewNotes, setReviewNotes] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");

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
                <div className="flex items-center justify-between">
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
                <div className="flex items-center justify-between">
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
                <div className="flex items-center justify-between">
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
                <div className="flex items-center justify-between">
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
            <TabsList className="grid w-full grid-cols-3 max-w-md">
              <TabsTrigger value="applications" data-testid="tab-applications">
                <FileText className="w-4 h-4 mr-2" />
                Applications
              </TabsTrigger>
              <TabsTrigger value="users" data-testid="tab-users">
                <Users className="w-4 h-4 mr-2" />
                Users
              </TabsTrigger>
              <TabsTrigger value="logs" data-testid="tab-logs">
                <Clock className="w-4 h-4 mr-2" />
                Audit Logs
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
                              <div className="flex items-center gap-2 mt-1">
                                {getStatusBadge(app.status || "pending")}
                                <span className="text-xs text-muted-foreground">
                                  Applied: {formatDate(app.createdAt)}
                                </span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 w-full sm:w-auto">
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
                              <div className="flex items-center gap-2">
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
                              <div className="flex items-center gap-2 mt-1">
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
                  <label className="text-sm font-medium">Rejection Reason</label>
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
                <label className="text-sm font-medium">Admin Notes (optional)</label>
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

      <Footer />
    </div>
  );
}
