"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, type FormEvent } from "react";
import { BookCover } from "@/components/BookCover";
import type { UserProfile } from "@/lib/auth/session";

export interface AdminSection {
  id: string;
  name: string;
  slug: string;
}

export interface AdminMood {
  id: string;
  name: string;
}

export interface AdminBook {
  id: string;
  title: string;
  author: string;
  description: string;
  content: string;
  cover_url: string | null;
  pdf_url: string | null;
  section_id: string;
  section_name: string;
  series: string | null;
  published_year: number | null;
  page_count: number | null;
  rating: number | null;
  mood_ids: string[];
  mood_names: string[];
}

export interface AdminVideo {
  id: string;
  title: string;
  description: string;
  video_url: string;
  thumbnail_url: string | null;
  category: string;
  duration_minutes: number | null;
}

export interface AdminBookRequest {
  id: string;
  title: string;
  author: string;
  category: string;
  notes: string;
  status: "pending" | "approved" | "added" | "declined";
  created_at: string;
}

interface AdminClientProps {
  profile: UserProfile;
  sections: AdminSection[];
  moods: AdminMood[];
  initialBooks: AdminBook[];
  initialVideos: AdminVideo[];
  initialRequests: AdminBookRequest[];
  totalUsers: number;
}

export function AdminClient({
  profile,
  sections,
  moods,
  initialBooks,
  initialVideos,
  initialRequests,
  totalUsers,
}: AdminClientProps) {
  const router = useRouter();
  const formTopRef = useRef<HTMLDivElement>(null);
  const [adminTab, setAdminTab] = useState<"books" | "videos" | "requests">(
    "books"
  );

  // Book form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [sectionId, setSectionId] = useState<string>(sections[0]?.id ?? "");
  const [series, setSeries] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [pdfUrl, setPdfUrl] = useState("");
  const [pdfFileName, setPdfFileName] = useState<string | null>(null);
  const [publishedYear, setPublishedYear] = useState("");
  const [pageCount, setPageCount] = useState("");
  const [rating, setRating] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [selectedMoodIds, setSelectedMoodIds] = useState<string[]>([]);

  // Video form state
  const [videoTitle, setVideoTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoCategory, setVideoCategory] = useState("General");
  const [videoDuration, setVideoDuration] = useState("");
  const [videoDescription, setVideoDescription] = useState("");
  const [isAddingVideo, setIsAddingVideo] = useState(false);

  // UI state
  const [isUploading, setIsUploading] = useState(false);
  const [isUploadingPdf, setIsUploadingPdf] = useState(false);
  const [isDraggingCover, setIsDraggingCover] = useState(false);
  const [isDraggingPdf, setIsDraggingPdf] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterSectionId, setFilterSectionId] = useState("all");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const selectedSection = sections.find((s) => s.id === sectionId);
  const isComicsSelected = selectedSection?.slug === "comics";

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return initialBooks.filter((book) => {
      if (filterSectionId !== "all" && book.section_id !== filterSectionId) {
        return false;
      }
      if (q) {
        const matchTitle = book.title.toLowerCase().includes(q);
        const matchAuthor = book.author.toLowerCase().includes(q);
        const matchSeries = (book.series ?? "").toLowerCase().includes(q);
        if (!matchTitle && !matchAuthor && !matchSeries) return false;
      }
      return true;
    });
  }, [initialBooks, searchQuery, filterSectionId]);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setAuthor("");
    setSectionId(sections[0]?.id ?? "");
    setSeries("");
    setCoverUrl("");
    setPdfUrl("");
    setPdfFileName(null);
    setPublishedYear("");
    setPageCount("");
    setRating("");
    setDescription("");
    setContent("");
    setSelectedMoodIds([]);
    setErrorMsg(null);
  }

  function startEditing(book: AdminBook) {
    setAdminTab("books");
    setEditingId(book.id);
    setTitle(book.title);
    setAuthor(book.author);
    setSectionId(book.section_id);
    setSeries(book.series ?? "");
    setCoverUrl(book.cover_url ?? "");
    setPdfUrl(book.pdf_url ?? "");
    setPdfFileName(book.pdf_url ? "Attached PDF" : null);
    setPublishedYear(
      book.published_year !== null ? String(book.published_year) : ""
    );
    setPageCount(book.page_count !== null ? String(book.page_count) : "");
    setRating(book.rating !== null ? String(book.rating) : "");
    setDescription(book.description ?? "");
    setContent(book.content ?? "");
    setSelectedMoodIds(book.mood_ids);
    setErrorMsg(null);
    setSuccessMsg(null);
    formTopRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  function toggleMood(moodId: string) {
    setSelectedMoodIds((prev) =>
      prev.includes(moodId)
        ? prev.filter((id) => id !== moodId)
        : [...prev, moodId]
    );
  }

  async function uploadCoverFile(file: File) {
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/admin/upload-cover", {
        method: "POST",
        body: formData,
      });

      const data = (await response.json()) as {
        ok?: boolean;
        coverUrl?: string;
        error?: string;
      };

      if (!response.ok || !data.coverUrl) {
        setErrorMsg(data.error ?? "Failed to upload cover image.");
        return;
      }

      setCoverUrl(data.coverUrl);
      setSuccessMsg("Cover image uploaded.");
    } catch {
      setErrorMsg("Unable to upload image. Please try again.");
    } finally {
      setIsUploading(false);
    }
  }

  async function handleCoverUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    await uploadCoverFile(file);
    event.target.value = "";
  }

  async function uploadPdfFile(file: File) {
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsUploadingPdf(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/admin/upload-pdf", {
        method: "POST",
        body: formData,
      });

      const data = (await response.json()) as {
        ok?: boolean;
        pdfUrl?: string;
        fileName?: string;
        error?: string;
      };

      if (!response.ok || !data.pdfUrl) {
        setErrorMsg(data.error ?? "Failed to upload PDF file.");
        return;
      }

      setPdfUrl(data.pdfUrl);
      setPdfFileName(data.fileName ?? file.name);
      setSuccessMsg(`PDF "${data.fileName ?? file.name}" uploaded.`);
    } catch {
      setErrorMsg("Unable to upload PDF. Please try again.");
    } finally {
      setIsUploadingPdf(false);
    }
  }

  async function handlePdfUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    await uploadPdfFile(file);
    event.target.value = "";
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!title.trim()) {
      setErrorMsg("Please enter a book title.");
      return;
    }
    if (!author.trim()) {
      setErrorMsg("Please enter the author's name.");
      return;
    }
    if (!sectionId) {
      setErrorMsg("Please choose a category.");
      return;
    }

    setIsSaving(true);
    try {
      const endpoint = editingId
        ? `/api/admin/books/${editingId}`
        : "/api/admin/books";
      const method = editingId ? "PATCH" : "POST";

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          author: author.trim(),
          sectionId,
          series: series.trim() || null,
          coverUrl: coverUrl.trim() || null,
          pdfUrl: pdfUrl.trim() || null,
          publishedYear: publishedYear.trim() ? Number(publishedYear) : null,
          pageCount: pageCount.trim() ? Number(pageCount) : null,
          rating: rating.trim() ? Number(rating) : null,
          description: description.trim(),
          content: content.trim() || null,
          moodIds: selectedMoodIds,
        }),
      });

      const data = (await response.json()) as { ok?: boolean; error?: string };

      if (!response.ok || !data.ok) {
        setErrorMsg(data.error ?? "Could not save book.");
        return;
      }

      const message = editingId
        ? `"${title.trim()}" updated successfully.`
        : `"${title.trim()}" added to the library.`;
      resetForm();
      setSuccessMsg(message);
      router.refresh();
    } catch {
      setErrorMsg("Unable to reach the server. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(book: AdminBook) {
    setErrorMsg(null);
    setSuccessMsg(null);
    setDeletingId(book.id);

    try {
      const response = await fetch(`/api/admin/books/${book.id}`, {
        method: "DELETE",
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };

      if (!response.ok || !data.ok) {
        setErrorMsg(data.error ?? "Could not remove book.");
        return;
      }

      if (editingId === book.id) {
        resetForm();
      }
      setConfirmDeleteId(null);
      setSuccessMsg(`"${book.title}" removed from the library.`);
      router.refresh();
    } catch {
      setErrorMsg("Unable to reach the server. Please try again.");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleAddVideo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!videoTitle.trim() || !videoUrl.trim()) {
      setErrorMsg("Please enter a video title and URL.");
      return;
    }

    setIsAddingVideo(true);
    try {
      const response = await fetch("/api/admin/videos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: videoTitle.trim(),
          videoUrl: videoUrl.trim(),
          category: videoCategory.trim() || "General",
          durationMinutes: videoDuration.trim() ? Number(videoDuration) : null,
          description: videoDescription.trim(),
        }),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) {
        setErrorMsg(data.error ?? "Could not add video.");
        return;
      }
      setVideoTitle("");
      setVideoUrl("");
      setVideoDuration("");
      setVideoDescription("");
      setSuccessMsg("Video added to the library.");
      router.refresh();
    } finally {
      setIsAddingVideo(false);
    }
  }

  async function handleDeleteVideo(id: string) {
    setErrorMsg(null);
    setSuccessMsg(null);
    const response = await fetch(`/api/admin/videos?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (response.ok) {
      setSuccessMsg("Video removed.");
      router.refresh();
    }
  }

  async function handleRequestStatus(
    id: string,
    status: "pending" | "approved" | "added" | "declined"
  ) {
    const response = await fetch("/api/admin/book-requests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (response.ok) {
      setSuccessMsg(`Request marked as ${status}.`);
      router.refresh();
    }
  }

  async function handleDeleteRequest(id: string) {
    const response = await fetch(
      `/api/admin/book-requests?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (response.ok) {
      setSuccessMsg("Request deleted.");
      router.refresh();
    }
  }

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-center justify-between px-5 py-5">
        <Link href="/dashboard" className="inline-flex items-center gap-2.5">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1a62f5] text-white shadow-sm shadow-[#1a62f5]/30"
            aria-hidden="true"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 19.5C10.2 18.4 7.8 18 5.2 18.3C4.8 18.35 4.5 18.03 4.5 17.63V6.8C4.5 6.45 4.76 6.16 5.1 6.11C7.8 5.72 10.2 6.25 12 7.6C13.8 6.25 16.2 5.72 18.9 6.11C19.24 6.16 19.5 6.45 19.5 6.8V17.63C19.5 18.03 19.2 18.35 18.8 18.3C16.2 18 13.8 18.4 12 19.5Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M12 7.6V19.5"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="text-[16px] font-bold tracking-tight text-[#111827]">
            Online Library
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation"
          className="rounded-lg p-1.5 text-[#6b7280] hover:bg-[#f3f5f9] lg:hidden"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <nav aria-label="Admin navigation" className="flex-1 space-y-1 px-3 py-2">
        <Link
          href="/dashboard"
          onClick={() => setMobileMenuOpen(false)}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#7b8499] transition hover:bg-[#f4f7fc] hover:text-[#111827]"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#8a94a6]">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 3l9 7.5v10a1 1 0 0 1-1 1h-5.5v-6.5h-5V21.5H4a1 1 0 0 1-1-1v-10L12 3z" />
            </svg>
          </span>
          <span>Discover</span>
        </Link>

        <Link
          href="/categories"
          onClick={() => setMobileMenuOpen(false)}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#7b8499] transition hover:bg-[#f4f7fc] hover:text-[#111827]"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#8a94a6]">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
            </svg>
          </span>
          <span>Category</span>
        </Link>

        <Link
          href="/admin"
          aria-current="page"
          onClick={() => setMobileMenuOpen(false)}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#111827]"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1a62f5] text-white shadow-sm shadow-[#1a62f5]/35">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </span>
          <span>Admin Panel</span>
        </Link>

        <div className="my-4 border-t border-[#eef1f6]" />

        <Link
          href="/profile"
          onClick={() => setMobileMenuOpen(false)}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#7b8499] transition hover:bg-[#f4f7fc] hover:text-[#111827]"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#8a94a6]">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </span>
          <span>Profile</span>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#7b8499] transition hover:bg-red-50 hover:text-red-600"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#8a94a6]">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </span>
          <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
        </button>
      </nav>
    </div>
  );

  return (
    <div className="flex min-h-dvh w-full bg-[#f4f7fc] text-[#111827]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[224px] shrink-0 border-r border-[#e8edf5] bg-white lg:block">
        <div className="sticky top-0 h-dvh overflow-y-auto">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0b1b3d]/45 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-[260px] max-w-[80vw] shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[#e8edf5] bg-white px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#f4f7fc] text-[#111827] hover:bg-[#e7eefb] lg:hidden"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="7" x2="21" y2="7" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="17" x2="21" y2="17" />
              </svg>
            </button>
            <div>
              <h1 className="text-lg font-bold text-[#111827]">Admin Panel</h1>
              <p className="text-xs text-[#6b7280]">
                Signed in as @{profile.username}
              </p>
            </div>
          </div>

          <Link
            href="/dashboard"
            className="rounded-xl border border-[#d9e2f2] bg-[#f4f7fc] px-3.5 py-2 text-xs font-semibold text-[#111827] transition hover:border-[#1a62f5] hover:text-[#1a62f5]"
          >
            View Library →
          </Link>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 p-4 sm:p-6">
          {/* Summary Stats */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            <div className="rounded-2xl bg-white p-4 shadow-sm shadow-[#111e3a]/[0.04]">
              <p className="text-xs font-medium text-[#6b7280]">Total Books</p>
              <p className="mt-1 text-2xl font-bold text-[#111827]">
                {initialBooks.length}
              </p>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm shadow-[#111e3a]/[0.04]">
              <p className="text-xs font-medium text-[#6b7280]">Videos</p>
              <p className="mt-1 text-2xl font-bold text-[#111827]">
                {initialVideos.length}
              </p>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm shadow-[#111e3a]/[0.04]">
              <p className="text-xs font-medium text-[#6b7280]">Book Requests</p>
              <p className="mt-1 text-2xl font-bold text-[#111827]">
                {initialRequests.length}
              </p>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm shadow-[#111e3a]/[0.04]">
              <p className="text-xs font-medium text-[#6b7280]">Users</p>
              <p className="mt-1 text-2xl font-bold text-[#111827]">
                {totalUsers}
              </p>
            </div>
          </div>

          {/* Admin Section Tabs */}
          <div className="flex flex-wrap gap-2 rounded-2xl bg-white p-2.5 shadow-sm shadow-[#111e3a]/[0.04]">
            <button
              type="button"
              onClick={() => setAdminTab("books")}
              className={`cursor-pointer rounded-xl px-4 py-2 text-sm font-semibold transition ${
                adminTab === "books"
                  ? "bg-[#1a62f5] text-white"
                  : "text-[#556075] hover:bg-[#f4f7fc]"
              }`}
            >
              Books ({initialBooks.length})
            </button>
            <button
              type="button"
              onClick={() => setAdminTab("videos")}
              className={`cursor-pointer rounded-xl px-4 py-2 text-sm font-semibold transition ${
                adminTab === "videos"
                  ? "bg-[#1a62f5] text-white"
                  : "text-[#556075] hover:bg-[#f4f7fc]"
              }`}
            >
              Videos ({initialVideos.length})
            </button>
            <button
              type="button"
              onClick={() => setAdminTab("requests")}
              className={`cursor-pointer rounded-xl px-4 py-2 text-sm font-semibold transition ${
                adminTab === "requests"
                  ? "bg-[#1a62f5] text-white"
                  : "text-[#556075] hover:bg-[#f4f7fc]"
              }`}
            >
              Book Requests ({initialRequests.length})
            </button>
          </div>

          {/* Alerts */}
          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
            >
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div
              role="status"
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
            >
              {successMsg}
            </div>
          )}

          {adminTab === "books" && (
            <>
          {/* Add / Edit Book Form */}
          <section
            ref={formTopRef}
            aria-labelledby="book-form-heading"
            className="rounded-2xl bg-white p-5 shadow-sm shadow-[#111e3a]/[0.04] sm:p-6"
          >
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2
                  id="book-form-heading"
                  className="text-base font-bold text-[#111827] sm:text-lg"
                >
                  {editingId ? "Edit Book" : "Add a New Book"}
                </h2>
                <p className="text-xs text-[#6b7280]">
                  {editingId
                    ? "Update any detail below and save your changes."
                    : "Books you add appear immediately on the Dashboard, Categories, and Section pages."}
                </p>
              </div>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="cursor-pointer rounded-lg border border-[#d9e2f2] px-3 py-1.5 text-xs font-semibold text-[#556075] hover:bg-[#f4f7fc]"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="admin-book-title"
                    className="mb-1.5 block text-xs font-semibold text-[#374151]"
                  >
                    Title *
                  </label>
                  <input
                    id="admin-book-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Tintin in Tibet"
                    className="w-full rounded-xl border border-[#dce2ec] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#1a62f5] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-book-author"
                    className="mb-1.5 block text-xs font-semibold text-[#374151]"
                  >
                    Author *
                  </label>
                  <input
                    id="admin-book-author"
                    type="text"
                    required
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="e.g. Hergé"
                    className="w-full rounded-xl border border-[#dce2ec] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#1a62f5] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="admin-book-category"
                    className="mb-1.5 block text-xs font-semibold text-[#374151]"
                  >
                    Category *
                  </label>
                  <select
                    id="admin-book-category"
                    value={sectionId}
                    onChange={(e) => setSectionId(e.target.value)}
                    className="w-full cursor-pointer rounded-xl border border-[#dce2ec] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#1a62f5] focus:bg-white focus:outline-none"
                  >
                    {sections.map((sec) => (
                      <option key={sec.id} value={sec.id}>
                        {sec.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="admin-book-series"
                      className="block text-xs font-semibold text-[#374151]"
                    >
                      Series (optional)
                    </label>
                    {isComicsSelected && (
                      <button
                        type="button"
                        onClick={() => setSeries("tintin")}
                        className="cursor-pointer text-[11px] font-semibold text-[#187dac] hover:underline"
                      >
                        Set &ldquo;tintin&rdquo;
                      </button>
                    )}
                  </div>
                  <input
                    id="admin-book-series"
                    type="text"
                    value={series}
                    onChange={(e) => setSeries(e.target.value)}
                    placeholder={
                      isComicsSelected
                        ? 'Type "tintin" to show in Tintin gallery'
                        : "Optional series name"
                    }
                    className="w-full rounded-xl border border-[#dce2ec] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#1a62f5] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Drag & Drop Book PDF Upload */}
              <div className="space-y-2.5">
                <label
                  htmlFor="admin-pdf-file"
                  className="block text-xs font-semibold text-[#374151]"
                >
                  Upload Book PDF (Drag &amp; Drop or click — max 25 MB)
                </label>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingPdf(true);
                  }}
                  onDragLeave={() => setIsDraggingPdf(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDraggingPdf(false);
                    const dropped = e.dataTransfer.files?.[0];
                    if (dropped) void uploadPdfFile(dropped);
                  }}
                  className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-6 text-center transition ${
                    isDraggingPdf
                      ? "border-[#1a62f5] bg-[#edf3ff]"
                      : "border-[#c7d3e8] bg-[#f8fafd] hover:border-[#1a62f5]/70"
                  }`}
                >
                  <svg
                    className="h-8 w-8 text-[#1a62f5]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <path d="M12 18v-6" />
                    <path d="M9 15l3-3 3 3" />
                  </svg>

                  <p className="mt-2 text-sm font-semibold text-[#111827]">
                    {isUploadingPdf
                      ? "Uploading PDF to Supabase Storage..."
                      : isDraggingPdf
                        ? "Drop your PDF file here"
                        : "Drag & drop a book PDF here"}
                  </p>
                  <p className="mt-0.5 text-xs text-[#6b7280]">
                    or click to choose a .pdf file from your computer (up to 25 MB)
                  </p>

                  <input
                    id="admin-pdf-file"
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={handlePdfUpload}
                    disabled={isUploadingPdf}
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  />
                </div>

                {pdfUrl && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs">
                    <span className="font-semibold text-emerald-800">
                      PDF Ready: {pdfFileName ?? "Uploaded PDF"}
                    </span>
                    <div className="flex items-center gap-3">
                      <a
                        href={pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[#1a62f5] hover:underline"
                      >
                        Open PDF ↗
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setPdfUrl("");
                          setPdfFileName(null);
                        }}
                        className="cursor-pointer font-semibold text-red-600 hover:underline"
                      >
                        Remove PDF
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Cover Upload (Drag & Drop) + URL */}
              <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="admin-cover-file"
                      className="mb-1.5 block text-xs font-semibold text-[#374151]"
                    >
                      Upload Book Cover (Drag &amp; Drop or click — max 20 MB)
                    </label>
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDraggingCover(true);
                      }}
                      onDragLeave={() => setIsDraggingCover(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDraggingCover(false);
                        const dropped = e.dataTransfer.files?.[0];
                        if (dropped) void uploadCoverFile(dropped);
                      }}
                      className={`relative flex items-center justify-center rounded-xl border-2 border-dashed px-4 py-4 text-center transition ${
                        isDraggingCover
                          ? "border-[#1a62f5] bg-[#edf3ff]"
                          : "border-[#c7d3e8] bg-[#f8fafd] hover:border-[#1a62f5]/70"
                      }`}
                    >
                      <p className="text-xs font-medium text-[#4b5565]">
                        {isUploading
                          ? "Uploading cover image..."
                          : isDraggingCover
                            ? "Drop cover image here"
                            : "Drag & drop cover image (JPG, PNG, WebP) or click to browse"}
                      </p>
                      <input
                        id="admin-cover-file"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handleCoverUpload}
                        disabled={isUploading}
                        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-cover-url"
                      className="mb-1.5 block text-xs font-semibold text-[#374151]"
                    >
                      Or paste Cover Image URL
                    </label>
                    <input
                      id="admin-cover-url"
                      type="url"
                      value={coverUrl}
                      onChange={(e) => setCoverUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full rounded-xl border border-[#dce2ec] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#1a62f5] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Live Cover Preview */}
                <div className="flex flex-col items-center justify-center">
                  <span className="mb-1.5 text-[11px] font-semibold text-[#6b7280]">
                    Preview
                  </span>
                  <BookCover
                    title={title || "Book Title"}
                    author={author || "Author"}
                    coverUrl={coverUrl || null}
                    className="h-32 w-22 rounded-lg border border-[#e4e7ec] shadow-sm"
                  />
                </div>
              </div>

              {/* Pages, Year, Rating */}
              <div className="grid grid-cols-3 gap-3 sm:gap-4">
                <div>
                  <label
                    htmlFor="admin-book-pages"
                    className="mb-1.5 block text-xs font-semibold text-[#374151]"
                  >
                    Pages
                  </label>
                  <input
                    id="admin-book-pages"
                    type="number"
                    min={1}
                    value={pageCount}
                    onChange={(e) => setPageCount(e.target.value)}
                    placeholder="e.g. 64"
                    className="w-full rounded-xl border border-[#dce2ec] bg-[#f8fafd] px-3 py-2.5 text-sm text-[#111827] focus:border-[#1a62f5] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-book-year"
                    className="mb-1.5 block text-xs font-semibold text-[#374151]"
                  >
                    Year
                  </label>
                  <input
                    id="admin-book-year"
                    type="number"
                    min={0}
                    max={3000}
                    value={publishedYear}
                    onChange={(e) => setPublishedYear(e.target.value)}
                    placeholder="e.g. 1960"
                    className="w-full rounded-xl border border-[#dce2ec] bg-[#f8fafd] px-3 py-2.5 text-sm text-[#111827] focus:border-[#1a62f5] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-book-rating"
                    className="mb-1.5 block text-xs font-semibold text-[#374151]"
                  >
                    Rating (0–5)
                  </label>
                  <input
                    id="admin-book-rating"
                    type="number"
                    min={0}
                    max={5}
                    step={0.1}
                    value={rating}
                    onChange={(e) => setRating(e.target.value)}
                    placeholder="e.g. 4.8"
                    className="w-full rounded-xl border border-[#dce2ec] bg-[#f8fafd] px-3 py-2.5 text-sm text-[#111827] focus:border-[#1a62f5] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Moods Multi-Select */}
              <div>
                <span className="mb-2 block text-xs font-semibold text-[#374151]">
                  Moods (optional)
                </span>
                <div className="flex flex-wrap gap-2">
                  {moods.map((mood) => {
                    const checked = selectedMoodIds.includes(mood.id);
                    return (
                      <button
                        key={mood.id}
                        type="button"
                        onClick={() => toggleMood(mood.id)}
                        aria-pressed={checked}
                        className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                          checked
                            ? "border-[#1a62f5] bg-[#1a62f5] text-white"
                            : "border-[#dce2ec] bg-[#f8fafd] text-[#4b5565] hover:border-[#1a62f5]"
                        }`}
                      >
                        {mood.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Description */}
              <div>
                <label
                  htmlFor="admin-book-description"
                  className="mb-1.5 block text-xs font-semibold text-[#374151]"
                >
                  Description / Summary
                </label>
                <textarea
                  id="admin-book-description"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Write a short summary about this book..."
                  className="w-full rounded-xl border border-[#dce2ec] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#1a62f5] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Full Book Text / Reader Content */}
              <div>
                <label
                  htmlFor="admin-book-content"
                  className="mb-1.5 block text-xs font-semibold text-[#374151]"
                >
                  Book Text / Story Content (optional — shown inside the built-in reader)
                </label>
                <textarea
                  id="admin-book-content"
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Paste chapters or full text here so readers can read it directly in the app..."
                  className="w-full rounded-xl border border-[#dce2ec] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#1a62f5] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={isSaving || isUploading || isUploadingPdf}
                  className="cursor-pointer rounded-xl bg-[#1a62f5] px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#1a62f5]/30 transition hover:bg-[#1554d6] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSaving
                    ? editingId
                      ? "Saving..."
                      : "Adding..."
                    : editingId
                      ? "Save Changes"
                      : "Add Book"}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="cursor-pointer rounded-xl border border-[#dce2ec] bg-white px-4 py-2.5 text-sm font-semibold text-[#4b5565] hover:bg-[#f4f7fc]"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </section>

          {/* Manage Existing Books */}
          <section
            aria-labelledby="manage-books-heading"
            className="rounded-2xl bg-white p-5 shadow-sm shadow-[#111e3a]/[0.04] sm:p-6"
          >
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2
                id="manage-books-heading"
                className="text-base font-bold text-[#111827] sm:text-lg"
              >
                All Books ({filteredBooks.length})
              </h2>

              <div className="flex flex-wrap gap-2.5">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title, author, series..."
                  className="w-full rounded-xl border border-[#dce2ec] bg-[#f8fafd] px-3.5 py-2 text-xs text-[#111827] focus:border-[#1a62f5] focus:bg-white focus:outline-none sm:w-56"
                />
                <select
                  aria-label="Filter books by category"
                  value={filterSectionId}
                  onChange={(e) => setFilterSectionId(e.target.value)}
                  className="cursor-pointer rounded-xl border border-[#dce2ec] bg-[#f8fafd] px-3 py-2 text-xs font-medium text-[#111827] focus:border-[#1a62f5] focus:outline-none"
                >
                  <option value="all">All Categories</option>
                  {sections.map((sec) => (
                    <option key={sec.id} value={sec.id}>
                      {sec.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredBooks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#d8e0ee] bg-[#f8fafd] p-8 text-center">
                <p className="text-sm font-semibold text-[#111827]">
                  {initialBooks.length === 0
                    ? "No books in the database yet"
                    : "No books match your search"}
                </p>
                <p className="mt-1 text-xs text-[#6b7280]">
                  {initialBooks.length === 0
                    ? "Use the form above to add your first book."
                    : "Try clearing your search or category filter."}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#eef1f6]">
                {filteredBooks.map((book) => (
                  <div
                    key={book.id}
                    className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <BookCover
                        title={book.title}
                        author={book.author}
                        coverUrl={book.cover_url}
                        className="h-16 w-12 shrink-0 rounded-lg border border-[#e4e7ec]"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#111827]">
                          {book.title}
                        </p>
                        <p className="truncate text-xs text-[#6b7280]">
                          {book.author}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full bg-[#edf3ff] px-2 py-0.5 text-[11px] font-semibold text-[#1a62f5]">
                            {book.section_name}
                          </span>
                          {book.series && (
                            <span className="rounded-full bg-[#e3f1f8] px-2 py-0.5 text-[11px] font-semibold text-[#187dac]">
                              {book.series}
                            </span>
                          )}
                          {book.pdf_url && (
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                              PDF
                            </span>
                          )}
                          {book.page_count && (
                            <span className="text-[11px] text-[#6b7280]">
                              {book.page_count} pages
                            </span>
                          )}
                          {book.rating !== null && (
                            <span className="text-[11px] font-semibold text-amber-600">
                              ★ {book.rating.toFixed(1)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <Link
                        href={`/books/${book.id}`}
                        className="rounded-lg border border-[#dce2ec] px-3 py-1.5 text-xs font-semibold text-[#374151] transition hover:bg-[#f4f7fc]"
                      >
                        View
                      </Link>
                      <button
                        type="button"
                        onClick={() => startEditing(book)}
                        className="cursor-pointer rounded-lg border border-[#c7d9ff] bg-[#edf3ff] px-3 py-1.5 text-xs font-semibold text-[#1a62f5] transition hover:bg-[#1a62f5] hover:text-white"
                      >
                        Edit
                      </button>

                      {confirmDeleteId === book.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDelete(book)}
                            disabled={deletingId === book.id}
                            className="cursor-pointer rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                          >
                            {deletingId === book.id
                              ? "Removing..."
                              : "Confirm Remove"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="cursor-pointer rounded-lg border border-[#dce2ec] px-2.5 py-1.5 text-xs font-semibold text-[#556075] hover:bg-[#f4f7fc]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(book.id)}
                          className="cursor-pointer rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-600 hover:text-white"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
            </>
          )}

          {/* VIDEOS TAB */}
          {adminTab === "videos" && (
            <div className="space-y-6">
              <section className="rounded-2xl bg-white p-5 shadow-sm shadow-[#111e3a]/[0.04] sm:p-6">
                <h2 className="text-base font-bold text-[#111827] sm:text-lg">
                  Add a Video
                </h2>
                <p className="mt-1 text-xs text-[#6b7280]">
                  Paste a YouTube, Vimeo, or direct MP4 video link to publish it
                  on the Videos page.
                </p>

                <form onSubmit={handleAddVideo} className="mt-5 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="admin-video-title"
                        className="mb-1.5 block text-xs font-semibold text-[#374151]"
                      >
                        Video Title *
                      </label>
                      <input
                        id="admin-video-title"
                        type="text"
                        required
                        value={videoTitle}
                        onChange={(e) => setVideoTitle(e.target.value)}
                        placeholder="e.g. Behind the Adventures of Tintin"
                        className="w-full rounded-xl border border-[#dce2ec] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#1a62f5] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="admin-video-url"
                        className="mb-1.5 block text-xs font-semibold text-[#374151]"
                      >
                        Video URL *
                      </label>
                      <input
                        id="admin-video-url"
                        type="url"
                        required
                        value={videoUrl}
                        onChange={(e) => setVideoUrl(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="w-full rounded-xl border border-[#dce2ec] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#1a62f5] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="admin-video-cat"
                        className="mb-1.5 block text-xs font-semibold text-[#374151]"
                      >
                        Category
                      </label>
                      <input
                        id="admin-video-cat"
                        type="text"
                        value={videoCategory}
                        onChange={(e) => setVideoCategory(e.target.value)}
                        placeholder="e.g. Comics, Author Talk, Storytelling"
                        className="w-full rounded-xl border border-[#dce2ec] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#1a62f5] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="admin-video-dur"
                        className="mb-1.5 block text-xs font-semibold text-[#374151]"
                      >
                        Duration (minutes, optional)
                      </label>
                      <input
                        id="admin-video-dur"
                        type="number"
                        min={1}
                        value={videoDuration}
                        onChange={(e) => setVideoDuration(e.target.value)}
                        placeholder="e.g. 12"
                        className="w-full rounded-xl border border-[#dce2ec] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#1a62f5] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-video-desc"
                      className="mb-1.5 block text-xs font-semibold text-[#374151]"
                    >
                      Description
                    </label>
                    <textarea
                      id="admin-video-desc"
                      rows={2}
                      value={videoDescription}
                      onChange={(e) => setVideoDescription(e.target.value)}
                      placeholder="Short note about this video..."
                      className="w-full rounded-xl border border-[#dce2ec] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#1a62f5] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isAddingVideo}
                    className="cursor-pointer rounded-xl bg-[#1a62f5] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1554d6] disabled:opacity-60"
                  >
                    {isAddingVideo ? "Adding..." : "Add Video"}
                  </button>
                </form>
              </section>

              <section className="rounded-2xl bg-white p-5 shadow-sm shadow-[#111e3a]/[0.04] sm:p-6">
                <h2 className="mb-4 text-base font-bold text-[#111827]">
                  Published Videos ({initialVideos.length})
                </h2>
                {initialVideos.length === 0 ? (
                  <p className="text-sm text-[#6b7280]">No videos added yet.</p>
                ) : (
                  <ul className="divide-y divide-[#eef1f6]">
                    {initialVideos.map((vid) => (
                      <li
                        key={vid.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#111827]">
                            {vid.title}
                          </p>
                          <p className="truncate text-xs text-[#6b7280]">
                            {vid.category} · {vid.video_url}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteVideo(vid.id)}
                          className="cursor-pointer rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-600 hover:text-white"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          )}

          {/* BOOK REQUESTS TAB */}
          {adminTab === "requests" && (
            <section className="rounded-2xl bg-white p-5 shadow-sm shadow-[#111e3a]/[0.04] sm:p-6">
              <h2 className="mb-4 text-base font-bold text-[#111827] sm:text-lg">
                Reader Book Requests ({initialRequests.length})
              </h2>
              {initialRequests.length === 0 ? (
                <p className="text-sm text-[#6b7280]">
                  No book requests submitted yet.
                </p>
              ) : (
                <ul className="divide-y divide-[#eef1f6]">
                  {initialRequests.map((req) => (
                    <li
                      key={req.id}
                      className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#111827]">
                          {req.title}
                        </p>
                        <p className="text-xs text-[#6b7280]">
                          {req.author ? `by ${req.author} · ` : ""}
                          {req.category} · Status:{" "}
                          <span className="font-semibold capitalize text-[#111827]">
                            {req.status}
                          </span>
                        </p>
                        {req.notes && (
                          <p className="mt-1 text-xs text-[#4b5565]">
                            {req.notes}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleRequestStatus(req.id, "approved")}
                          className="cursor-pointer rounded-lg bg-[#edf3ff] px-2.5 py-1.5 text-xs font-semibold text-[#1a62f5] hover:bg-[#dce8ff]"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRequestStatus(req.id, "added")}
                          className="cursor-pointer rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                        >
                          Mark Added
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRequestStatus(req.id, "declined")}
                          className="cursor-pointer rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-100"
                        >
                          Decline
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRequest(req.id)}
                          className="cursor-pointer rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-600 hover:text-white"
                        >
                          Delete
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
