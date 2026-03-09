import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "@/lib/api";
import { ALL_COUNTRIES } from "@/lib/countries";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Users,
  MessageSquare,
  BookOpen,
  Settings,
  Plus,
  Trash2,
  Pencil,
  Loader2,
  Database,
  LogOut,
  Globe,
  Quote,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface WaitingUser {
  waitingListId: number;
  email: string;
  phoneNumber: string;
  courseId: number;
  course_id?: number;
}

interface UserFeedback {
  id?: number;
  country: number;
  message: string;
}

interface Course {
  id: string;
  courseId?: number; // Some endpoints might use courseId
  name: string;
  description: string;
  level: string;
}

const AdminDashboard = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [waitingList, setWaitingList] = useState<WaitingUser[]>([]);
  const [feedback, setFeedback] = useState<UserFeedback[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCountry, setSelectedCountry] = useState<string>("all");
  const [selectedCourse, setSelectedCourse] = useState<string>("all");

  // Form states for adding/editing courses
  const [newCourse, setNewCourse] = useState({ name: "", description: "", level: "" });
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Real API calls (proxied to staging) with pagination
      const wlRes = await apiFetch("api/external/waiting-list?pageNumber=1&pageSize=10");
      const fbRes = await apiFetch("api/external/feedback?pageNumber=1&pageSize=10");

      // External API calls (proxied)
      const coursesRes = await apiFetch("api/external/courses/get-courses");

      if (wlRes.ok) {
        const data = await wlRes.json();
        console.log("Waiting list data:", data);
        const list = Array.isArray(data) ? data : (data.items || data.results || []);
        setWaitingList(Array.isArray(list) ? list : []);
      }
      if (fbRes.ok) {
        const data = await fbRes.json();
        console.log("Feedback data:", data);
        const list = Array.isArray(data) ? data : (data.items || data.results || []);
        setFeedback(Array.isArray(list) ? list : []);
      }
      if (coursesRes.ok) {
        const data = await coursesRes.json();
        const list = Array.isArray(data) ? data : (data.data || data.items || data.results || []);
        setCourses(Array.isArray(list) ? list : []);
      }
    } catch (error) {
      console.error("Failed to fetch admin data:", error);
      toast.error("Failed to load some dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateCourse = async () => {
    try {
      const res = await apiFetch("api/external/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCourse),
      });
      if (res.ok) {
        toast.success("Course created successfully");
        setNewCourse({ name: "", description: "", level: "" });
        setIsDialogOpen(false);
        fetchData();
      } else {
        toast.error("Failed to create course");
      }
    } catch (error) {
      toast.error("Network error creating course");
    }
  };

  const handleUpdateCourse = async () => {
    if (!editingCourse) return;
    try {
      const res = await apiFetch(`api/external/courses/${editingCourse.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingCourse),
      });
      if (res.ok) {
        toast.success("Course updated successfully");
        setEditingCourse(null);
        fetchData();
      } else {
        toast.error("Failed to update course");
      }
    } catch (error) {
      toast.error("Network error updating course");
    }
  };

  const handleDeleteCourse = async (id: string) => {
    if (!confirm("Are you sure you want to delete this course?")) return;
    try {
      const res = await apiFetch(`api/external/courses/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Course deleted successfully");
        fetchData();
      } else {
        toast.error("Failed to delete course");
      }
    } catch (error) {
      toast.error("Network error deleting course");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/signin");
    toast.success("Logged out successfully");
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-logo-blue" />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-8 font-poppins">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 font-poppins">Admin Dashboard</h1>
        <div className="flex gap-4 items-center">
          <Button onClick={handleLogout} variant="outline" size="sm" className="border-red-200 text-red-600 hover:text-red-700 hover:bg-red-50 font-bold rounded-xl transition-all duration-300">
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>

      <Tabs defaultValue="waiting-list" className="w-full">
        <TabsList className="grid grid-cols-3 mb-10 bg-slate-100/50 p-1.5 rounded-2xl h-auto gap-2 border border-slate-200/60 shadow-sm font-poppins">
          <TabsTrigger
            value="waiting-list"
            className="flex items-center gap-2 py-3 px-6 font-semibold rounded-xl transition-all data-[state=active]:bg-white data-[state=active]:text-logo-blue data-[state=active]:shadow-sm border border-transparent data-[state=active]:border-slate-200 font-poppins"
          >
            <Users className="h-4 w-4" />
            Waiting List ({waitingList.length})
          </TabsTrigger>
          <TabsTrigger
            value="feedback"
            className="flex items-center gap-2 py-3 px-6 font-semibold rounded-xl transition-all data-[state=active]:bg-white data-[state=active]:text-logo-blue data-[state=active]:shadow-sm border border-transparent data-[state=active]:border-slate-200 font-poppins"
          >
            <MessageSquare className="h-4 w-4" />
            Feedback ({feedback.length})
          </TabsTrigger>
          <TabsTrigger
            value="courses"
            className="flex items-center gap-2 py-3 px-6 font-semibold rounded-xl transition-all data-[state=active]:bg-white data-[state=active]:text-logo-blue data-[state=active]:shadow-sm border border-transparent data-[state=active]:border-slate-200 font-poppins"
          >
            <BookOpen className="h-4 w-4" />
            Courses ({courses.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="waiting-list" className="animate-in fade-in slide-in-from-left-4 duration-500">
          <Card className="border border-slate-200 shadow-sm rounded-3xl overflow-hidden bg-white border-t-4 border-t-logo-blue">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50 pb-6 border-b border-slate-100">
              <div>
                <CardTitle className="text-xl font-bold text-slate-900 font-poppins flex items-center gap-3">
                  <Users className="h-5 w-5 text-logo-blue" />
                  Waiting List ({waitingList.length})
                </CardTitle>
                <CardDescription className="font-medium text-slate-500">Users who have registered interest in the platform.</CardDescription>
              </div>
              <div className="flex items-center gap-2 min-w-[200px]">
                <BookOpen className="h-4 w-4 text-muted-foreground" />
                <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                  <SelectTrigger className="w-full bg-white border-slate-200 rounded-xl font-semibold text-slate-700 shadow-sm focus:ring-logo-blue/20 transition-all duration-300 font-poppins">
                    <SelectValue placeholder="Filter by course" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-slate-200 shadow-lg font-poppins">
                    <SelectItem value="all" className="font-semibold font-poppins">All Courses</SelectItem>
                    {courses.filter(course => course && (course.id || course.courseId)).map(course => (
                      <SelectItem key={course.id || course.courseId} value={String(course.id || course.courseId)} className="font-medium font-poppins">
                        {course.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <Table className="border-collapse font-poppins">
                <TableHeader>
                  <TableRow className="border-b border-slate-100 bg-slate-50/30 hover:bg-slate-50/30">
                    <TableHead className="py-4 px-6 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-poppins">Email</TableHead>
                    <TableHead className="py-4 px-6 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-poppins">Phone Number</TableHead>
                    <TableHead className="py-4 px-6 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-poppins">Course Name</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {waitingList
                    .filter(user => {
                      if (!user) return false;
                      const courseId = user.courseId || user.course_id;
                      return selectedCourse === "all" || String(courseId) === selectedCourse;
                    })
                    .slice(0, 3)
                    .map((user, index) => {
                      const courseId = user.courseId || (user as any).course_id;
                      const courseName = courses.find(c =>
                        String(c.id) === String(courseId) ||
                        String(c.courseId) === String(courseId)
                      )?.name || `Course ID: ${courseId}`;
                      return (
                        <TableRow key={user.waitingListId || `user-${index}`} className="group hover:bg-slate-50/50 transition-colors border-b border-slate-100/60">
                          <TableCell className="py-4 px-6 font-semibold text-slate-900 font-poppins text-sm">{user.email}</TableCell>
                          <TableCell className="py-4 px-6 font-medium text-slate-600 font-poppins text-sm">{user.phoneNumber}</TableCell>
                          <TableCell className="py-4 px-6">
                            <Badge variant="outline" className="border-slate-200 bg-slate-50 text-slate-600 font-bold px-3 py-1 rounded-lg text-[10px] uppercase tracking-wider font-poppins">
                              {courseName}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  {waitingList.length === 0 && (
                    <TableRow key="no-waiting-list">
                      <TableCell colSpan={3} className="text-center py-4 text-muted-foreground">No users in the waiting list.</TableCell>
                    </TableRow>
                  )}
                  {waitingList.length > 0 && waitingList.filter(user => user && (selectedCourse === "all" || String(user.courseId) === selectedCourse)).length === 0 && (
                    <TableRow key="no-filtered-results">
                      <TableCell colSpan={3} className="text-center py-4 text-muted-foreground">No matches for the selected course.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="feedback" className="animate-in fade-in slide-in-from-right-4 duration-500">
          <Card className="border border-slate-200 shadow-sm rounded-3xl overflow-hidden bg-white border-t-4 border-t-logo-gold">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50 pb-6 border-b border-slate-100 px-6 sm:px-8">
              <div>
                <CardTitle className="text-xl font-bold text-slate-900 font-poppins flex items-center gap-3">
                  <MessageSquare className="h-5 w-5 text-logo-gold" />
                  User Feedback ({feedback.length})
                </CardTitle>
                <CardDescription className="font-medium text-slate-500">Direct messages and location data submitted by users worldwide.</CardDescription>
              </div>
              <div className="flex items-center gap-2 min-w-[200px]">
                <Globe className="h-4 w-4 text-muted-foreground" />
                <Select value={selectedCountry} onValueChange={setSelectedCountry}>
                  <SelectTrigger className="w-full bg-white border-slate-200 rounded-xl font-semibold text-slate-700 shadow-sm focus:ring-logo-gold/20 transition-all duration-300 font-poppins">
                    <SelectValue placeholder="Filter by country" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-slate-200 shadow-lg font-poppins">
                  <SelectItem value="all" className="font-semibold font-poppins">All Countries</SelectItem>
                  {Array.from(new Set(feedback.filter(f => f && f.country).map(f => String(f.country))))
                    .map(countryId => {
                      const country = ALL_COUNTRIES.find(c => c.id === countryId);
                      return country ? (
                        <SelectItem key={country.id} value={country.id} className="font-medium font-poppins">
                          {country.name}
                        </SelectItem>
                      ) : null;
                    })
                    .filter(Boolean)}
                </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="px-6 sm:px-8 pb-8">
              <div className="grid gap-6">
                {feedback
                  .filter(fb => fb && (selectedCountry === "all" || String(fb.country) === selectedCountry))
                  .length > 0 ? (
                  feedback
                    .filter(fb => fb && (selectedCountry === "all" || String(fb.country) === selectedCountry))
                    .slice(0, 3)
                    .map((fb, index) => {
                      const countryName = ALL_COUNTRIES.find(c => c.id === String(fb.country))?.name || `Country ID: ${fb.country}`;
                      return (
                        <Card key={fb.id || `fb-${index}`} className="border border-slate-100 hover:border-slate-200 transition-all duration-300 shadow-sm bg-white rounded-2xl group">
                          <CardContent className="p-6">
                            <div className="flex items-start gap-6">
                              <Avatar className="h-12 w-12 border border-slate-100 shadow-sm shrink-0 bg-slate-50">
                                <AvatarFallback className="bg-slate-100 text-slate-400">
                                  <Users className="h-6 w-6" />
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1 min-w-0 space-y-2">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-center gap-3">
                                    <span className="font-bold text-base text-slate-900 font-poppins tracking-tight">Anonymous User</span>
                                    <Badge variant="secondary" className="bg-slate-100 text-slate-600 hover:bg-slate-200 border-none font-bold text-[10px] px-3 py-1 rounded-full uppercase tracking-wider font-poppins">
                                      <Globe className="h-3 w-3 mr-1.5 inline" />
                                      {countryName}
                                    </Badge>
                                  </div>
                                </div>
                                <div className="relative">
                                  <Quote className="absolute -left-2 -top-2 h-4 w-4 text-slate-100 rotate-180" />
                                  <p className="text-sm text-slate-600 leading-relaxed pl-4 font-poppins font-medium">
                                    "{fb.message}"
                                  </p>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })
                ) : (
                  <Card className="border-dashed border-2 bg-muted/10">
                    <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                      <div className="h-12 w-12 rounded-full bg-muted/50 flex items-center justify-center mb-4">
                        <MessageSquare className="h-6 w-6 text-muted-foreground/40" />
                      </div>
                      <p className="text-muted-foreground font-medium">No feedback entries yet.</p>
                      <p className="text-xs text-muted-foreground/60 max-w-[200px] mt-1">Submitted user feedback will be displayed here.</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="courses" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Card className="border border-slate-200 shadow-sm rounded-3xl overflow-hidden bg-white border-t-4 border-t-logo-blue">
            <CardHeader className="flex flex-row items-center justify-between bg-slate-50/50 pb-6 border-b border-slate-100 px-6 sm:px-8">
              <div>
                <CardTitle className="text-xl font-bold text-slate-900 font-poppins flex items-center gap-3">
                  <BookOpen className="h-5 w-5 text-logo-blue" />
                  Course Management ({courses.length})
                </CardTitle>
                <CardDescription className="font-medium text-slate-500">Add, edit or remove courses from the platform.</CardDescription>
              </div>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="lg" className="bg-logo-blue hover:bg-logo-blue/90 text-white font-bold rounded-2xl shadow-sm transition-all h-auto py-3 px-8 uppercase tracking-widest text-[11px] font-poppins">
                    <Plus className="h-4 w-4 mr-2" />
                    New Course
                  </Button>
                </DialogTrigger>
                <DialogContent className="rounded-3xl border-slate-200 font-poppins">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-bold text-slate-900 font-poppins">Add New Course</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 py-4 font-poppins">
                    <div className="grid gap-2 font-poppins">
                      <Label htmlFor="name" className="text-logo-blue font-semibold font-poppins">Course Name</Label>
                      <Input
                        id="name"
                        value={newCourse.name}
                        onChange={(e) => setNewCourse({ ...newCourse, name: e.target.value })}
                        className="border-slate-200 focus:border-logo-blue focus:ring-logo-blue/20 rounded-xl font-poppins"
                      />
                    </div>
                  </div>
                  <DialogFooter className="font-poppins">
                    <Button onClick={handleCreateCourse} className="font-poppins">Create Course</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <Table className="border-collapse font-poppins">
                <TableHeader>
                  <TableRow className="border-b border-slate-100 bg-slate-50/50 hover:bg-slate-50/50">
                    <TableHead className="py-4 px-6 text-xs font-bold uppercase tracking-wider text-slate-500 font-poppins">Name</TableHead>
                    <TableHead className="py-4 px-6 text-xs font-bold uppercase tracking-wider text-slate-500 text-right font-poppins">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {courses.filter(Boolean).slice(0, 3).map((course, index) => (
                    <TableRow key={course.id || course.courseId || `course-${index}`} className="group hover:bg-slate-50/50 transition-colors border-b border-slate-100/60">
                      <TableCell className="py-4 px-6">
                        {editingCourse && (editingCourse.id === course.id || editingCourse.courseId === course.courseId) ? (
                          <Input
                            className="rounded-lg border-slate-200 font-semibold text-sm"
                            value={editingCourse.name}
                            onChange={(e) => setEditingCourse({ ...editingCourse, name: e.target.value })}
                          />
                        ) : (
                          <span className="font-bold text-slate-900 font-poppins text-sm">{course.name}</span>
                        )}
                      </TableCell>
                      <TableCell className="py-4 px-6 text-right space-x-1">
                        {editingCourse && (editingCourse.id === course.id || editingCourse.courseId === course.courseId) ? (
                          <>
                            <Button size="icon" variant="ghost" onClick={handleUpdateCourse} className="hover:bg-green-50 rounded-full h-9 w-9">
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            </Button>
                            <Button size="icon" variant="ghost" onClick={() => setEditingCourse(null)} className="hover:bg-red-50 rounded-full h-9 w-9">
                              <X className="h-4 w-4 text-red-600" />
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button size="icon" variant="ghost" onClick={() => setEditingCourse(course)} className="hover:bg-logo-blue/10 rounded-full h-9 w-9 group-hover:bg-logo-blue/10">
                              <Pencil className="h-4 w-4 text-logo-blue" />
                            </Button>
                            <Button size="icon" variant="ghost" onClick={() => handleDeleteCourse(course.id || String(course.courseId))} className="hover:bg-red-50 rounded-full h-9 w-9 group-hover:bg-red-50">
                              <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                          </>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  {courses.length === 0 && (
                    <TableRow key="no-courses">
                      <TableCell colSpan={2} className="text-center py-4 text-muted-foreground">No courses found.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

// Helper components for the edit mode
const CheckCircle = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const X = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

export default AdminDashboard;
