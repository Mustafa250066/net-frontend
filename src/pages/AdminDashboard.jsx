import React, { useState, useEffect, useCallback, useRef } from "react";
import * as XLSX from 'xlsx';
import { useNavigate } from "react-router-dom";
import { axiosInstance, API } from "../App";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Plus, Trash2, Edit, LogOut, Key, Home, Eye, EyeOff, Menu, X, ChevronLeft, ChevronRight, FileText, FileCheck2, Search, Info, LayoutDashboard, Library, Layers, Clapperboard, Film } from "lucide-react";
import { toast } from "sonner";
import convertToDirectUrl from '../lib/convert';
import formatDuration from "@/lib/formatDuration";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [shows, setShows] = useState([]);
  const [seasons, setSeasons] = useState([]);
  const [episodes, setEpisodes] = useState([]);
  const [movies, setMovies] = useState([]);
  const [listTotals, setListTotals] = useState({
    shows: 0,
    seasons: 0,
    episodes: 0,
    movies: 0,
  });
  const [relatedShows, setRelatedShows] = useState([]);
  const [relatedSeasons, setRelatedSeasons] = useState([]);
  const [referenceShows, setReferenceShows] = useState([]);
  const [referenceSeasons, setReferenceSeasons] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  const fetchSequence = useRef(0);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Pagination State
  const [currentShowPage, setCurrentShowPage] = useState(1);
  const [currentSeasonPage, setCurrentSeasonPage] = useState(1);
  const [currentEpisodePage, setCurrentEpisodePage] = useState(1);
  const [currentMoviePage, setCurrentMoviePage] = useState(1);
  const ITEMS_PER_PAGE = 9;

  useEffect(() => {
    const totalPages = Math.max(1, Math.ceil(listTotals.shows / ITEMS_PER_PAGE));
    if (currentShowPage > totalPages) setCurrentShowPage(totalPages);
  }, [listTotals.shows, currentShowPage]);

  useEffect(() => {
    const totalPages = Math.max(1, Math.ceil(listTotals.seasons / ITEMS_PER_PAGE));
    if (currentSeasonPage > totalPages) setCurrentSeasonPage(totalPages);
  }, [listTotals.seasons, currentSeasonPage]);

  useEffect(() => {
    const totalPages = Math.max(1, Math.ceil(listTotals.episodes / ITEMS_PER_PAGE));
    if (currentEpisodePage > totalPages) setCurrentEpisodePage(totalPages);
  }, [listTotals.episodes, currentEpisodePage]);

  useEffect(() => {
    const totalPages = Math.max(1, Math.ceil(listTotals.movies / ITEMS_PER_PAGE));
    if (currentMoviePage > totalPages) setCurrentMoviePage(totalPages);
  }, [listTotals.movies, currentMoviePage]);

  // Modals
  const [showDialog, setShowDialog] = useState(false);
  const [selectedShowDetails, setSelectedShowDetails] = useState(null);
  const [selectedMovieDetails, setSelectedMovieDetails] = useState(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState(null);
  const [showDetailsCounts, setShowDetailsCounts] = useState(null);
  const [showDetailsLoading, setShowDetailsLoading] = useState(false);
  const showDetailsRequest = useRef(0);
  const [seasonDialog, setSeasonDialog] = useState(false);
  const [episodeDialog, setEpisodeDialog] = useState(false);
  const [movieDialog, setMovieDialog] = useState(false);
  const [passwordDialog, setPasswordDialog] = useState(false);
  const [bulkDialog, setBulkDialog] = useState(false);
  const [bulkType, setBulkType] = useState(""); // "shows", "seasons", "episodes", "movies"
  const [bulkForm, setBulkForm] = useState({ show_id: "", season_id: "" });
  const [bulkFile, setBulkFile] = useState(null);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Edit states
  const [editingShow, setEditingShow] = useState(null);
  const [editingSeason, setEditingSeason] = useState(null);
  const [editingEpisode, setEditingEpisode] = useState(null);
  const [editingMovie, setEditingMovie] = useState(null);
  const [selectedSeasons, setSelectedSeasons] = useState([]);
  const [selectedEpisodes, setSelectedEpisodes] = useState([]);
  const [selectedMovies, setSelectedMovies] = useState([]);
  const [bulkReport, setBulkReport] = useState(null);
  const [reportDialog, setReportDialog] = useState(false);

  // Search State
  const [adminSearchQuery, setAdminSearchQuery] = useState("");
  const [adminSearchFilters, setAdminSearchFilters] = useState(["shows", "seasons", "episodes", "movies"]);
  const [activeTab, setActiveTab] = useState("overview");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");

  // Forms
  const [showForm, setShowForm] = useState({
    name: "",
    description: "",
    poster_url: "",
  });
  const [seasonForm, setSeasonForm] = useState({
    show_id: "",
    season_number: "",
    name: "",
  });
  const [episodeForm, setEpisodeForm] = useState({
    show_id: "",
    season_id: "",
    episode_number: "",
    title: "",
    description: "",
    video_url: "",
    duration: "",
    thumbnail_url: "",
  });
  const [passwordForm, setPasswordForm] = useState({
    current_password: "",
    new_password: "",
  });
  const [movieForm, setMovieForm] = useState({
    show_id: "",
    title: "",
    description: "",
    video_url: "",
    duration: "",
    thumbnail_url: "",
    poster_url: "",
  });

  const filteredShows = activeTab === "search" ? shows : [];
  const filteredSeasons = activeTab === "search" ? seasons : [];
  const filteredEpisodes = activeTab === "search" ? episodes : [];
  const filteredMovies = activeTab === "search" ? movies : [];
  const totalSearchCount =
    listTotals.shows + listTotals.seasons + listTotals.episodes + listTotals.movies;
  const hasSearchResults = totalSearchCount > 0;
  const searchPending =
    activeTab === "search" &&
    (dataLoading || adminSearchQuery.trim() !== debouncedSearchQuery);
  const displayShows = Array.from(
    new Map([...shows, ...relatedShows].map((show) => [show.id, show])).values()
  );
  const displaySeasons = Array.from(
    new Map([...seasons, ...relatedSeasons].map((season) => [season.id, season])).values()
  );
  const totalShowPages = Math.max(1, Math.ceil(listTotals.shows / ITEMS_PER_PAGE));
  const totalSeasonPages = Math.max(1, Math.ceil(listTotals.seasons / ITEMS_PER_PAGE));
  const totalEpisodePages = Math.max(1, Math.ceil(listTotals.episodes / ITEMS_PER_PAGE));
  const totalMoviePages = Math.max(1, Math.ceil(listTotals.movies / ITEMS_PER_PAGE));

  const toggleSearchFilter = (filter) => {
    setAdminSearchFilters(prev => 
      prev.includes(filter) ? prev.filter(f => f !== filter) : [...prev, filter]
    );
  };

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedSearchQuery(adminSearchQuery.trim()), 300);
    return () => clearTimeout(timeout);
  }, [adminSearchQuery]);

  useEffect(() => {
    setCurrentShowPage(1);
    setCurrentSeasonPage(1);
    setCurrentEpisodePage(1);
    setCurrentMoviePage(1);
  }, [debouncedSearchQuery, adminSearchFilters]);

  const checkAuth = async () => {
    const token = localStorage.getItem("adminToken");
    if (!token) return;

    try {
      await axiosInstance.get("/auth/verify");
      setIsAuthenticated(true);
    } catch (error) {
      localStorage.removeItem("adminToken");
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(`${API}/auth/login`, loginForm);
      localStorage.setItem("adminToken", response.data.access_token);
      setIsAuthenticated(true);
      toast.success("Login successful");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    setIsAuthenticated(false);
    navigate("/");
    setMobileMenuOpen(false);
  };

  const fetchAllData = useCallback(async () => {
    const requestId = ++fetchSequence.current;
    const pageByType = {
      shows: currentShowPage,
      seasons: currentSeasonPage,
      episodes: currentEpisodePage,
      movies: currentMoviePage,
    };
    const types = activeTab === "search"
      ? adminSearchFilters
      : activeTab === "overview"
        ? ["shows", "seasons", "episodes", "movies"]
        : [activeTab];
    if (activeTab === "search" && !debouncedSearchQuery) {
      setShows([]);
      setSeasons([]);
      setEpisodes([]);
      setMovies([]);
      setListTotals({ shows: 0, seasons: 0, episodes: 0, movies: 0 });
      setRelatedShows([]);
      setRelatedSeasons([]);
      setDataLoading(false);
      return;
    }

    setDataLoading(true);
    try {
      const responses = await Promise.all(types.map(async (type) => {
        const params = {
          page: pageByType[type],
          limit: ITEMS_PER_PAGE,
        };
        if (activeTab === "search") params.search = debouncedSearchQuery;
        const response = await axios.get(`${API}/${type}`, { params });
        return [type, response.data];
      }));
      if (requestId !== fetchSequence.current) return;

      const responseByType = Object.fromEntries(responses);
      for (const [type, result] of responses) {
        const items = type === "seasons"
          ? result.items.sort((a, b) => a.season_number - b.season_number)
          : result.items;
        if (type === "shows") setShows(items);
        if (type === "seasons") setSeasons(items);
        if (type === "episodes") setEpisodes(items);
        if (type === "movies") setMovies(items);
      }
      if (activeTab === "search") {
        for (const type of ["shows", "seasons", "episodes", "movies"]) {
          if (!responseByType[type]) {
            if (type === "shows") setShows([]);
            if (type === "seasons") setSeasons([]);
            if (type === "episodes") setEpisodes([]);
            if (type === "movies") setMovies([]);
          }
        }
      }
      setListTotals((previous) => {
        const next = { ...previous };
        for (const [type, result] of responses) next[type] = result.total;
        if (activeTab === "search") {
          for (const type of ["shows", "seasons", "episodes", "movies"]) {
            if (!responseByType[type]) next[type] = 0;
          }
        }
        return next;
      });

      const results = responses.flatMap(([, result]) => result.items);
      const showIds = [...new Set([
        ...results.filter((item) => item.name).map((item) => item.id),
        ...results.map((item) => item.show_id).filter(Boolean),
      ])];
      const seasonIds = [...new Set(results.map((item) => item.season_id).filter(Boolean))];
      const makeIdsUrl = (ids) => {
        const params = new URLSearchParams();
        ids.forEach((id) => params.append("ids", id));
        return params.toString();
      };
      const [relatedShowResponse, relatedSeasonResponse] = await Promise.all([
        showIds.length
          ? axios.get(`${API}/shows?${makeIdsUrl(showIds)}`)
          : Promise.resolve({ data: [] }),
        seasonIds.length
          ? axios.get(`${API}/seasons?${makeIdsUrl(seasonIds)}`)
          : Promise.resolve({ data: [] }),
      ]);
      if (requestId !== fetchSequence.current) return;
      setRelatedShows(relatedShowResponse.data);
      setRelatedSeasons(relatedSeasonResponse.data);
    } catch (error) {
      if (requestId !== fetchSequence.current) return;
      toast.error("Failed to load data");
    } finally {
      if (requestId === fetchSequence.current) setDataLoading(false);
    }
  }, [
    activeTab,
    adminSearchFilters,
    currentEpisodePage,
    currentMoviePage,
    currentSeasonPage,
    currentShowPage,
    debouncedSearchQuery,
  ]);

  const seasonAlreadyExists = async (showId, seasonNumber, excludeId) => {
    const response = await axios.get(`${API}/seasons`, {
      params: { show_id: showId, season_number: seasonNumber },
    });
    return response.data.some((season) => season.id !== excludeId);
  };

  const episodeAlreadyExists = async (seasonId, episodeNumber, excludeId) => {
    const response = await axios.get(`${API}/episodes`, {
      params: { season_id: seasonId, episode_number: episodeNumber },
    });
    return response.data.some((episode) => episode.id !== excludeId);
  };

  useEffect(() => {
    if (isAuthenticated) fetchAllData();
  }, [isAuthenticated, fetchAllData]);

  // Show Operations
  const handleCreateShow = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axiosInstance.post("/shows", showForm);
      toast.success("Show created successfully");
      const report = {
        type: "shows",
        counts: { success: 1, duplicate: 0, error: 0 },
        items: [{ row: 1, name: showForm.name, status: "Success" }]
      };
      setBulkReport(report);
      setTimeout(() => setBulkReport(p => p === report ? null : p), 60000);
      setShowDialog(false);
      setShowForm({ name: "", description: "", poster_url: "" });
      setReferenceShows([]);
      fetchAllData();
    } catch (error) {
      const msg = error.response?.data?.detail || "Server error";
      toast.error("Failed to create show");
      const report = {
        type: "shows",
        counts: { success: 0, duplicate: 0, error: 1 },
        items: [{ row: 1, name: showForm.name || "Unknown Show", status: "Error", message: msg }]
      };
      setBulkReport(report);
      setTimeout(() => setBulkReport(p => p === report ? null : p), 60000);
    } finally {
      setLoading(false);
    }
  };

  const handleEditShow = (show) => {
    setEditingShow(show);
    setShowForm({
      name: show.name,
      description: show.description || "",
      poster_url: show.poster_url || "",
    });
    setShowDialog(true);
  };

  const handleCloseShowDialog = () => {
    setShowDialog(false);
    setShowForm({ name: "", description: "", poster_url: "" });
    setEditingShow(null);
  };

  const handleUpdateShow = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axiosInstance.put(`/shows/${editingShow.id}`, showForm);
      toast.success("Show updated successfully");
      setShowDialog(false);
      setShowForm({ name: "", description: "", poster_url: "" });
      setEditingShow(null);
      setReferenceShows([]);
      fetchAllData();
    } catch (error) {
      toast.error("Failed to update show");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteShow = (showId) => {
    setDeleteConfirmation({ type: "show", id: showId });
  };

  const performDeleteShow = async (showId) => {
    setLoading(true);
    try {
      await axiosInstance.delete(`/shows/${showId}`);
      toast.success("Show deleted successfully");
      setReferenceShows([]);
      setReferenceSeasons([]);
      fetchAllData();
    } catch (error) {
      toast.error("Failed to delete show");
    } finally {
      setLoading(false);
    }
  };

  const openShowDetails = async (show) => {
    const requestId = ++showDetailsRequest.current;
    setSelectedShowDetails(show);
    setShowDetailsCounts(null);
    setShowDetailsLoading(true);

    try {
      const params = { show_id: show.id, page: 1, limit: 1 };
      const [seasonsResponse, episodesResponse, moviesResponse] = await Promise.all([
        axios.get(`${API}/seasons`, { params }),
        axios.get(`${API}/episodes`, { params }),
        axios.get(`${API}/movies`, { params }),
      ]);

      if (requestId !== showDetailsRequest.current) return;
      setShowDetailsCounts({
        seasons: seasonsResponse.data.total,
        episodes: episodesResponse.data.total,
        movies: moviesResponse.data.total,
      });
    } catch (error) {
      if (requestId !== showDetailsRequest.current) return;
      toast.error("Failed to load show details");
    } finally {
      if (requestId === showDetailsRequest.current) setShowDetailsLoading(false);
    }
  };

  // Season Operations
  const handleCreateSeason = async (e) => {
    e.preventDefault();

    if (!seasonForm.show_id) {
      toast.error("Please select a show before creating the season.");
      return;
    }
    const seasonNumber = parseInt(seasonForm.season_number);
    if (isNaN(seasonNumber) || seasonNumber <= 0) {
      toast.error("Season number must be a positive number");
      return;
    }

    let duplicateSeason;
    try {
      duplicateSeason = await seasonAlreadyExists(seasonForm.show_id, seasonNumber);
    } catch (error) {
      toast.error("Could not verify whether this season already exists");
      return;
    }
    if (duplicateSeason) {
      toast.error(`Season ${seasonNumber} already exists for this show`);
      const report = {
        type: "seasons",
        counts: { success: 0, duplicate: 1, error: 0 },
        items: [{ row: 1, name: `Season ${seasonNumber}`, status: "Duplicate", message: "Already exists for this show" }]
      };
      setBulkReport(report);
      setTimeout(() => setBulkReport(p => p === report ? null : p), 60000);
      return;
    }

    setLoading(true);
    try {
      await axiosInstance.post("/seasons", {
        ...seasonForm,
        season_number: seasonNumber,
      });
      toast.success("Season created successfully");
      const report = {
        type: "seasons",
        counts: { success: 1, duplicate: 0, error: 0 },
        items: [{ row: 1, name: `Season ${seasonNumber}`, status: "Success" }]
      };
      setBulkReport(report);
      setTimeout(() => setBulkReport(p => p === report ? null : p), 60000);
      setSeasonDialog(false);
      setSeasonForm({ show_id: "", season_number: "", name: "" });
      setEditingSeason(null);
      fetchAllData();
    } catch (error) {
      const msg = error.response?.data?.detail || "Server error";
      toast.error("Failed to create season");
      const report = {
        type: "seasons",
        counts: { success: 0, duplicate: 0, error: 1 },
        items: [{ row: 1, name: `Season ${seasonNumber}`, status: "Error", message: msg }]
      };
      setBulkReport(report);
      setTimeout(() => setBulkReport(p => p === report ? null : p), 60000);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseSeasonDialog = () => {
    setSeasonDialog(false);
    setSeasonForm({ show_id: "", season_number: "", name: "" });
    setEditingSeason(null);
  };

  const handleEditSeason = (season) => {
    setEditingSeason(season);
    setSeasonForm({
      show_id: season.show_id,
      season_number: season.season_number.toString(),
      name: season.name || "",
    });
    setSeasonDialog(true);
  };

  const handleUpdateSeason = async (e) => {
    e.preventDefault();

    if (!seasonForm.show_id) {
      toast.error("Please select a show before updating the season.");
      return;
    }
    const seasonNumber = parseInt(seasonForm.season_number);
    if (isNaN(seasonNumber) || seasonNumber <= 0) {
      toast.error("Season number must be a positive number");
      return;
    }

    let duplicateSeason;
    try {
      duplicateSeason = await seasonAlreadyExists(
        seasonForm.show_id,
        seasonNumber,
        editingSeason.id
      );
    } catch (error) {
      toast.error("Could not verify whether this season already exists");
      return;
    }
    if (duplicateSeason) {
      toast.error(`Season ${seasonNumber} already exists for this show`);
      return;
    }

    setLoading(true);
    try {
      await axiosInstance.put(`/seasons/${editingSeason.id}`, {
        ...seasonForm,
        season_number: seasonNumber,
      });
      toast.success("Season updated successfully");
      setSeasonDialog(false);
      setSeasonForm({ show_id: "", season_number: "", name: "" });
      setEditingSeason(null);
      fetchAllData();
    } catch (error) {
      toast.error("Failed to update season");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSeason = (seasonId) => {
    setDeleteConfirmation({ type: "season", id: seasonId });
  };

  const performDeleteSeason = async (seasonId) => {
    setLoading(true);
    try {
      await axiosInstance.delete(`/seasons/${seasonId}`);
      toast.success("Season deleted successfully");
      fetchAllData();
    } catch (error) {
      toast.error("Failed to delete season");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEpisode = async (e) => {
    e.preventDefault();

    // Client-side validation
    if (!episodeForm.show_id) {
      toast.error("Please select a show before saving the episode.");
      return;
    }

    if (!episodeForm.season_id) {
      toast.error("Please select a season before saving the episode.");
      return;
    }

    if (!episodeForm.episode_number) {
      toast.error("Please enter an episode number.");
      return;
    }

    if (!episodeForm.video_url) {
      toast.error("Please enter a video URL.");
      return;
    }

    const episodeNumber = parseInt(episodeForm.episode_number);
    if (isNaN(episodeNumber) || episodeNumber <= 0) {
      toast.error("Episode number must be a positive number");
      return;
    }

    let duplicateEpisode;
    try {
      duplicateEpisode = await episodeAlreadyExists(
        episodeForm.season_id,
        episodeNumber
      );
    } catch (error) {
      toast.error("Could not verify whether this episode already exists");
      return;
    }
    if (duplicateEpisode) {
      toast.error(`Episode ${episodeNumber} already exists for this season`);
      const report = {
        type: "episodes",
        counts: { success: 0, duplicate: 1, error: 0 },
        items: [{ row: 1, name: episodeForm.title || `Episode ${episodeNumber}`, status: "Duplicate", message: "Already exists for this season" }]
      };
      setBulkReport(report);
      setTimeout(() => setBulkReport(p => p === report ? null : p), 60000);
      return;
    }

    setLoading(true);
    try {
      const episodeData = {
        ...episodeForm,
        episode_number: episodeNumber,
        duration: episodeForm.duration ? parseInt(episodeForm.duration) : null,
      };
      await axiosInstance.post("/episodes", episodeData);
      toast.success("Episode created successfully");
      const report = {
        type: "episodes",
        counts: { success: 1, duplicate: 0, error: 0 },
        items: [{ row: 1, name: episodeForm.title || `Episode ${episodeNumber}`, status: "Success" }]
      };
      setBulkReport(report);
      setTimeout(() => setBulkReport(p => p === report ? null : p), 60000);
      setEpisodeDialog(false);
      setEpisodeForm({
        show_id: "",
        season_id: "",
        episode_number: "",
        title: "",
        description: "",
        video_url: "",
        duration: "",
        thumbnail_url: "",
      });
      setEditingEpisode(null);
      fetchAllData();
    } catch (error) {
      const msg = error.response?.data?.detail || "Server error";
      toast.error("Failed to create episode");
      const report = {
        type: "episodes",
        counts: { success: 0, duplicate: 0, error: 1 },
        items: [{ row: 1, name: episodeForm.title || `Episode ${episodeNumber}`, status: "Error", message: msg }]
      };
      setBulkReport(report);
      setTimeout(() => setBulkReport(p => p === report ? null : p), 60000);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseEpisodeDialog = () => {
    setEpisodeDialog(false);
    setEpisodeForm({
      show_id: "",
      season_id: "",
      episode_number: "",
      title: "",
      description: "",
      video_url: "",
      duration: "",
      thumbnail_url: "",
    });
    setEditingEpisode(null);
  };

  const handleEditEpisode = (episode) => {
    setEditingEpisode(episode);
    setEpisodeForm({
      show_id: episode.show_id,
      season_id: episode.season_id,
      episode_number: episode.episode_number.toString(),
      title: episode.title,
      description: episode.description || "",
      video_url: episode.video_url,
      duration: episode.duration ? episode.duration.toString() : "",
      thumbnail_url: episode.thumbnail_url || "",
    });
    setEpisodeDialog(true);
  };

  const handleUpdateEpisode = async (e) => {
    e.preventDefault();

    // Validation
    if (!episodeForm.show_id) {
      toast.error("Please select a show before updating the episode.");
      return;
    }

    if (!episodeForm.season_id) {
      toast.error("Please select a season before updating the episode.");
      return;
    }

    if (!episodeForm.episode_number) {
      toast.error("Please enter an episode number.");
      return;
    }

    if (!episodeForm.video_url) {
      toast.error("Please enter a video URL.");
      return;
    }

    const episodeNumber = parseInt(episodeForm.episode_number);
    if (isNaN(episodeNumber) || episodeNumber <= 0) {
      toast.error("Episode number must be a positive number");
      return;
    }

    let duplicateEpisode;
    try {
      duplicateEpisode = await episodeAlreadyExists(
        episodeForm.season_id,
        episodeNumber,
        editingEpisode.id
      );
    } catch (error) {
      toast.error("Could not verify whether this episode already exists");
      return;
    }
    if (duplicateEpisode) {
      toast.error(`Episode ${episodeNumber} already exists for this season`);
      return;
    }

    setLoading(true);
    try {
      const episodeData = {
        ...episodeForm,
        episode_number: episodeNumber,
        duration: episodeForm.duration ? parseInt(episodeForm.duration) : null,
      };

      await axiosInstance.put(`/episodes/${editingEpisode.id}`, episodeData);
      toast.success("Episode updated successfully");
      setEpisodeDialog(false);
      setEditingEpisode(null);
      setEpisodeForm({
        show_id: "",
        season_id: "",
        episode_number: "",
        title: "",
        description: "",
        video_url: "",
        duration: "",
        thumbnail_url: "",
      });
      fetchAllData();
    } catch (error) {
      toast.error("Failed to update episode");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEpisode = (episodeId) => {
    setDeleteConfirmation({ type: "episode", id: episodeId });
  };

  const performDeleteEpisode = async (episodeId) => {
    setLoading(true);
    try {
      await axiosInstance.delete(`/episodes/${episodeId}`);
      toast.success("Episode deleted successfully");
      fetchAllData();
    } catch (error) {
      toast.error("Failed to delete episode");
    } finally {
      setLoading(false);
    }
  };

  // Movie Operations
  const handleCreateMovie = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const movieData = {
        ...movieForm,
        show_id: movieForm.show_id?.trim() || null,
        duration: movieForm.duration ? Number(movieForm.duration) : null,
      };
      await axiosInstance.post("/movies", movieData);
      toast.success("Movie created successfully");
      const report = {
        type: "movies",
        counts: { success: 1, duplicate: 0, error: 0 },
        items: [{ row: 1, name: movieForm.title, status: "Success" }]
      };
      setBulkReport(report);
      setTimeout(() => setBulkReport(p => p === report ? null : p), 60000);
      setMovieDialog(false);
      setMovieForm({
        show_id: "",
        title: "",
        description: "",
        video_url: "",
        duration: "",
        thumbnail_url: "",
        poster_url: "",
      });
      setEditingMovie(null);
      fetchAllData();
    } catch (error) {
      const msg = error.response?.data?.detail || "Server error";
      toast.error("Failed to create movie");
      const report = {
        type: "movies",
        counts: { success: 0, duplicate: 0, error: 1 },
        items: [{ row: 1, name: movieForm.title || "Unknown Movie", status: "Error", message: msg }]
      };
      setBulkReport(report);
      setTimeout(() => setBulkReport(p => p === report ? null : p), 60000);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseMovieDialog = () => {
    setMovieDialog(false);
    setMovieForm({
      show_id: "",
      title: "",
      description: "",
      video_url: "",
      duration: "",
      thumbnail_url: "",
      poster_url: "",
    });
    setEditingMovie(null);
  };

  const handleEditMovie = (movie) => {
    setEditingMovie(movie);
    setMovieForm({
      show_id: movie.show_id,
      title: movie.title,
      description: movie.description || "",
      video_url: movie.video_url,
      duration: movie.duration ? movie.duration.toString() : "",
      thumbnail_url: movie.thumbnail_url || "",
      poster_url: movie.poster_url || "",
    });
    setMovieDialog(true);
  };

  const handleUpdateMovie = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const movieData = {
        ...movieForm,
        show_id: movieForm.show_id?.trim() || null,
        duration: movieForm.duration ? Number(movieForm.duration) : null,
      };
      await axiosInstance.put(`/movies/${editingMovie.id}`, movieData);
      toast.success("Movie updated successfully");
      setMovieDialog(false);
      setMovieForm({
        show_id: "",
        title: "",
        description: "",
        video_url: "",
        duration: "",
        thumbnail_url: "",
        poster_url: "",
      });
      setEditingMovie(null);
      fetchAllData();
    } catch (error) {
      toast.error("Failed to update movie");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMovie = (movieId) => {
    setDeleteConfirmation({ type: "movie", id: movieId });
  };

  const performDeleteMovie = async (movieId) => {
    setLoading(true);
    try {
      await axiosInstance.delete(`/movies/${movieId}`);
      toast.success("Movie deleted successfully");
      fetchAllData();
    } catch (error) {
      toast.error("Failed to delete movie");
    } finally {
      setLoading(false);
    }
  };

  // Password Change
  const handleChangePassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axiosInstance.post("/auth/change-password", passwordForm);
      toast.success("Password changed successfully");
      setPasswordDialog(false);
      setPasswordForm({ current_password: "", new_password: "" });
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  // Bulk Delete logic
  const handleBulkDelete = (type) => {
    let ids = [];
    if (type === "seasons") ids = selectedSeasons;
    else if (type === "episodes") ids = selectedEpisodes;
    else if (type === "movies") ids = selectedMovies;

    if (ids.length === 0) return;
    setDeleteConfirmation({ type, ids: [...ids] });
  };

  const performBulkDelete = async (type, ids) => {
    setLoading(true);
    let success = 0;
    let fail = 0;

    for (const id of ids) {
      try {
        await axiosInstance.delete(`/${type}/${id}`);
        success++;
      } catch (err) {
        fail++;
      }
    }

    toast.success(`Bulk delete finished. Success: ${success}, Failed: ${fail}`);
    
    // Clear selection
    if (type === "seasons") setSelectedSeasons([]);
    else if (type === "episodes") setSelectedEpisodes([]);
    else if (type === "movies") setSelectedMovies([]);

    fetchAllData();
    setLoading(false);
  };

  const confirmDelete = async () => {
    if (!deleteConfirmation || loading || bulkLoading) return;
    const target = deleteConfirmation;

    if (target.ids) {
      await performBulkDelete(target.type, target.ids);
    } else if (target.type === "show") {
      await performDeleteShow(target.id);
    } else if (target.type === "season") {
      await performDeleteSeason(target.id);
    } else if (target.type === "episode") {
      await performDeleteEpisode(target.id);
    } else if (target.type === "movie") {
      await performDeleteMovie(target.id);
    }

    setDeleteConfirmation(null);
  };

  // ------------------------------------------
  // BUG FIX 1: getCellValue Updated Logic
  // This handles trailing/leading spaces from Excel center formatting
  // ------------------------------------------
  const getCellValue = (item, keys) => {
    for (const key of keys) {
      if (item[key] !== undefined && item[key] !== null) {
        return String(item[key]).trim();
      }
      const foundKey = Object.keys(item).find(
        (k) => k.trim().toLowerCase() === key.toLowerCase()
      );
      if (foundKey && item[foundKey] !== undefined && item[foundKey] !== null) {
        return String(item[foundKey]).trim();
      }
    }
    return "";
  };

  const handleBulkUpload = async (e) => {
    e.preventDefault();
    if (!bulkFile) {
      toast.error("Please select an Excel file");
      return;
    }

    // Validation for dropdowns
    if (bulkType === "seasons") {
      if (!bulkForm.show_id) {
        toast.error("Please select a show for bulk upload");
        return;
      }
    } else if (bulkType === "episodes") {
      if (!bulkForm.show_id) {
        toast.error("Please select a show first");
        return;
      }
      if (!bulkForm.season_id) {
        toast.error("Please select a season for bulk upload");
        return;
      }
    }

    setBulkLoading(true);
    setUploadProgress(0);
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);

        if (data.length === 0) {
          toast.error("Excel file is empty");
          setBulkLoading(false);
          return;
        }

        const reportItems = [];
        let sCount = 0;
        let dCount = 0;
        let eCount = 0;

        for (let i = 0; i < data.length; i++) {
          const item = data[i];
          const rowNum = i + 2; 
          let itemName = getCellValue(item, ['name', 'title', 'show name', 'show_name']) || `Row ${rowNum}`;
          
          try {
            if (bulkType === "shows") {
              const showData = {
                name: getCellValue(item, ['name', 'title', 'show name', 'show_name']),
                description: getCellValue(item, ['description', 'summary', 'desc']),
                poster_url: getCellValue(item, ['poster_url', 'poster', 'image', 'url']),
              };
              if (!showData.name) {
                reportItems.push({ row: rowNum, name: "Unknown", status: "Error", message: "Show name is missing" });
                eCount++;
                continue;
              }
              await axiosInstance.post("/shows", showData);
              reportItems.push({ row: rowNum, name: showData.name, status: "Success" });
              sCount++;
            } else if (bulkType === "seasons") {
              const seasonNumberStr = getCellValue(item, ['season_number', 'season', 'number']);
              const seasonNumber = parseInt(seasonNumberStr);
              if (isNaN(seasonNumber)) {
                reportItems.push({ row: rowNum, name: itemName, status: "Error", message: "Invalid season number" });
                eCount++;
                continue;
              }

              const duplicate = await seasonAlreadyExists(bulkForm.show_id, seasonNumber);
              if (duplicate) {
                reportItems.push({ row: rowNum, name: `Season ${seasonNumber}`, status: "Duplicate", message: "Already exists for this show" });
                dCount++;
                continue;
              }

              await axiosInstance.post("/seasons", {
                show_id: bulkForm.show_id,
                season_number: seasonNumber,
                name: getCellValue(item, ['name', 'title']),
              });
              reportItems.push({ row: rowNum, name: `Season ${seasonNumber}`, status: "Success" });
              sCount++;
            } else if (bulkType === "episodes") {
              const epNumberStr = getCellValue(item, ['episode_number', 'episode', 'number']);
              const epNumber = parseInt(epNumberStr);
              const videoUrl = getCellValue(item, ['video_url', 'url', 'video', 'link']);
              const title = getCellValue(item, ['title', 'name']) ?? "";
              
              if (isNaN(epNumber)) {
                reportItems.push({ row: rowNum, name: "Unknown", status: "Error", message: "Invalid episode number" });
                eCount++;
                continue;
              }
              if (!videoUrl) {
                reportItems.push({ row: rowNum, name: title, status: "Error", message: "Video URL is missing" });
                eCount++;
                continue;
              }

              const duplicate = await episodeAlreadyExists(
                bulkForm.season_id,
                epNumber
              );
              if (duplicate) {
                reportItems.push({ row: rowNum, name: title, status: "Duplicate", message: "Already exists in this season" });
                dCount++;
                continue;
              }

              await axiosInstance.post("/episodes", {
                show_id: bulkForm.show_id,
                season_id: bulkForm.season_id,
                episode_number: epNumber,
                title: title,
                description: getCellValue(item, ['description', 'summary', 'desc']),
                video_url: videoUrl,
                duration: parseInt(getCellValue(item, ['duration', 'time', 'length'])) || null,
                thumbnail_url: getCellValue(item, ['thumbnail_url', 'thumbnail', 'thumb']),
              });
              reportItems.push({ row: rowNum, name: title, status: "Success" });
              sCount++;
            } else if (bulkType === "movies") {
              const title = getCellValue(item, ['title', 'name']);
              const videoUrl = getCellValue(item, ['video_url', 'url', 'video', 'link']);
              
              if (!title) {
                reportItems.push({ row: rowNum, name: "Unknown", status: "Error", message: "Movie title is missing" });
                eCount++;
                continue;
              }
              if (!videoUrl) {
                reportItems.push({ row: rowNum, name: title, status: "Error", message: "Video URL is missing" });
                eCount++;
                continue;
              }

              await axiosInstance.post("/movies", {
                show_id: bulkForm.show_id === "none"
                  ? null
                  : (bulkForm.show_id?.trim() || null),
                title: title,
                description: getCellValue(item, ['description', 'summary', 'desc']),
                video_url: videoUrl,
                duration: parseInt(getCellValue(item, ['duration', 'time', 'length'])) || null,
                thumbnail_url: getCellValue(item, ['thumbnail_url', 'thumbnail', 'thumb']),
                poster_url: getCellValue(item, ['poster_url', 'poster', 'image']),
              });
              reportItems.push({ row: rowNum, name: title, status: "Success" });
              sCount++;
            }
          } catch (err) {
            const errorMsg = err.response?.data?.detail || "Server error";
            reportItems.push({ row: rowNum, name: itemName, status: "Error", message: errorMsg });
            eCount++;
          }
          setUploadProgress(Math.round(((i + 1) / data.length) * 100));
        }

        // Store report and set clear timer
        const currentReport = {
          type: bulkType,
          items: reportItems,
          counts: { success: sCount, duplicate: dCount, error: eCount }
        };
        setBulkReport(currentReport);
        
        // Clear after 1 min (60,000ms)
        setTimeout(() => {
          setBulkReport(prev => (prev === currentReport ? null : prev));
        }, 60000);

        toast.success(`${sCount} saved, ${dCount} duplicates, ${eCount} errors. Click 'View Report' for details.`);
        
        setTimeout(() => {
          handleCloseBulkDialog();
          fetchAllData();
        }, 500);
      } catch (error) {
        toast.error("Failed to parse Excel file");
      } finally {
        setBulkLoading(false);
      }
    };
    reader.readAsBinaryString(bulkFile);
  };

  const handleCloseBulkDialog = () => {
    setBulkDialog(false);
    setBulkType("");
    setBulkForm({ show_id: "", season_id: "" });
    setBulkFile(null);
    setBulkLoading(false);
    setUploadProgress(0);
  };

  const handleOpenBulkDialog = (type) => {
    setBulkType(type);
    setBulkDialog(true);
    setUploadProgress(0);
  };

  // Filter seasons by show
  const getSeasonsByShow = (showId) => {
    return seasons.filter((s) => s.show_id === showId);
  };

  const loadReferenceShows = async () => {
    if (referenceShows.length) return referenceShows;
    try {
      const response = await axios.get(`${API}/shows`);
      setReferenceShows(response.data);
      return response.data;
    } catch (error) {
      toast.error("Failed to load shows for the form");
      return [];
    }
  };

  const referenceSeasonSequence = useRef(0);
  const loadReferenceSeasons = async (showId) => {
    const requestId = ++referenceSeasonSequence.current;
    if (!showId) {
      setReferenceSeasons([]);
      return [];
    }
    try {
      const response = await axios.get(`${API}/seasons`, { params: { show_id: showId } });
      if (requestId === referenceSeasonSequence.current) {
        setReferenceSeasons(response.data);
      }
      return response.data;
    } catch (error) {
      toast.error("Failed to load seasons for the form");
      return [];
    }
  };

  useEffect(() => {
    const needsShows = seasonDialog || episodeDialog || movieDialog ||
      (bulkDialog && bulkType !== "shows");
    if (needsShows) loadReferenceShows();
  }, [seasonDialog, episodeDialog, movieDialog, bulkDialog, bulkType]);

  useEffect(() => {
    const showId = seasonDialog
      ? seasonForm.show_id
      : episodeDialog
        ? episodeForm.show_id
        : bulkDialog && (bulkType === "episodes" || bulkType === "seasons")
          ? bulkForm.show_id
          : "";
    loadReferenceSeasons(showId);
  }, [
    seasonDialog,
    seasonForm.show_id,
    episodeDialog,
    episodeForm.show_id,
    bulkDialog,
    bulkType,
    bulkForm.show_id,
  ]);

  // Helper function to truncate text
  const truncateText = (text, maxLength = 50) => {
    if (!text) return "";
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  // Helper to render pagination items
  const renderPaginationItems = (currentPage, totalPages, setPage) => {
    const items = [];
    
    const addPage = (pageNumber) => {
      items.push(
        <PaginationItem key={pageNumber}>
          <PaginationLink
            onClick={() => {
              if (loading || bulkLoading) return;
              setPage(pageNumber);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            isActive={currentPage === pageNumber}
            className={loading || bulkLoading ? "pointer-events-none opacity-50" : "cursor-pointer hover:bg-[#e50914] hover:text-white transition-colors border-gray-700"}
          >
            {pageNumber}
          </PaginationLink>
        </PaginationItem>
      );
    };

    const addEllipsis = (key) => {
      items.push(
        <PaginationItem key={`ellipsis-${key}`}>
          <PaginationEllipsis />
        </PaginationItem>
      );
    };

    if (totalPages <= 4) {
      for (let i = 1; i <= totalPages; i++) {
        addPage(i);
      }
    } else {
      let start = Math.max(1, currentPage - 1);
      let end = Math.min(totalPages, currentPage + 1);
      
      // Ensure we show at least 3 pages if we are at the very beginning
      if (currentPage === 1 && totalPages >= 3) {
        end = 3;
      }

      for (let i = start; i <= end; i++) {
        addPage(i);
      }

      if (end < totalPages) {
        if (end < totalPages - 1) {
          addEllipsis('end');
        }
        addPage(totalPages);
      }
    }
    
    return items;
  };

  const renderCategoryPagination = (currentPage, totalPages, setPage) => {
    if (totalPages <= 1) return null;
    return (
      <Pagination>
        <PaginationContent className="flex-wrap justify-center">
          <PaginationItem>
            <PaginationPrevious
              onClick={() => setPage((page) => Math.max(1, page - 1))}
              className={currentPage === 1 || dataLoading ? "pointer-events-none opacity-50" : "cursor-pointer"}
            />
          </PaginationItem>
          {renderPaginationItems(currentPage, totalPages, setPage)}
          <PaginationItem>
            <PaginationNext
              onClick={() => setPage((page) => Math.min(totalPages, page + 1))}
              className={currentPage === totalPages || dataLoading ? "pointer-events-none opacity-50" : "cursor-pointer"}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    );
  };

  // Login Screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-[#0a0a0a] to-[#1a1a1a] flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1
              className="text-3xl sm:text-4xl font-bold text-[#e50914] mb-2"
              style={{ fontFamily: "Space Grotesk, sans-serif" }}
            >
              Admin Login
            </h1>
            <p className="text-gray-400 text-sm sm:text-base">Enter your credentials to continue</p>
          </div>

          <form
            onSubmit={handleLogin}
            className="bg-[#1a1a1a] p-6 sm:p-8 rounded-lg border border-gray-800"
          >
            <div className="space-y-4">
              <div>
                <Label htmlFor="username">Username</Label>
                <Input
                  data-testid="login-username"
                  id="username"
                  type="text"
                  value={loginForm.username}
                  onChange={(e) =>
                    setLoginForm({ ...loginForm, username: e.target.value })
                  }
                  required
                  className="mt-1"
                  placeholder="Admin username"
                />
              </div>
              <div>
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    data-testid="login-password"
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={loginForm.password}
                    onChange={(e) =>
                      setLoginForm({ ...loginForm, password: e.target.value })
                    }
                    required
                    className="mt-1 pr-10"
                    placeholder="Admin password"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent group"
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? (
                      <EyeOff
                        className="h-4 w-4 text-gray-500 group-hover:text-white transition-colors"
                        aria-hidden="true"
                      />
                    ) : (
                      <Eye
                        className="h-4 w-4 text-gray-500 group-hover:text-white transition-colors"
                        aria-hidden="true"
                      />
                    )}
                  </Button>
                </div>
              </div>
            </div>

            <Button
              data-testid="login-submit-btn"
              type="submit"
              className="w-full mt-6 bg-[#e50914] hover:bg-[#f40612]"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </Button>

            <Button
              data-testid="back-home-btn"
              type="button"
              onClick={() => navigate("/")}
              variant="ghost"
              className="w-full mt-2"
            >
              Back to Home
            </Button>
          </form>
        </div>
      </div>
    );
  }

  // Admin Dashboard
  return (
    <div className="min-h-screen bg-black">
      <aside className="hidden md:flex fixed inset-y-0 left-0 z-50 w-64 flex-col border-r border-gray-800 bg-[#111111]">
        <div className="h-16 flex items-center px-5 border-b border-gray-800">
          <h1 className="text-lg font-bold text-[#e50914]">FlixPort Admin</h1>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {[
            { id: "overview", label: "Dashboard", icon: LayoutDashboard },
            { id: "shows", label: "Shows", icon: Library },
            { id: "seasons", label: "Seasons", icon: Layers },
            { id: "episodes", label: "Episodes", icon: Clapperboard },
            { id: "movies", label: "Movies", icon: Film },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                disabled={loading || bulkLoading}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === item.id
                    ? "bg-[#e50914] text-white"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                } disabled:opacity-50`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
          {adminSearchQuery && activeTab === "search" && (
            <button
              onClick={() => setActiveTab("search")}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium bg-[#e50914] text-white"
            >
              <Search className="h-4 w-4" />
              Search results
              <span className="ml-auto text-xs">{totalSearchCount}</span>
            </button>
          )}
        </nav>
        <div className="p-3 border-t border-gray-800 space-y-1">
          <Button variant="ghost" size="sm" onClick={() => navigate("/")} className="w-full justify-start text-gray-400 hover:text-white hover:bg-white/5">
            <Home className="mr-2 h-4 w-4" /> Home
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setPasswordDialog(true)} className="w-full justify-start text-gray-400 hover:text-white hover:bg-white/5">
            <Key className="mr-2 h-4 w-4" /> Change Password
          </Button>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="w-full justify-start text-red-400 hover:text-white hover:bg-[#e50914]">
            <LogOut className="mr-2 h-4 w-4" /> Logout
          </Button>
        </div>
      </aside>

      <header className="md:hidden bg-[#111111] border-b border-gray-800 sticky top-0 z-50">
        <div className="px-4 py-3 flex items-center justify-between">
          <h1 className="text-lg font-bold text-[#e50914]">FlixPort Admin</h1>
          <Button variant="ghost" size="sm" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
        {mobileMenuOpen && (
          <nav className="px-3 pb-3 flex flex-col gap-1">
            {[
              { id: "overview", label: "Dashboard" },
              { id: "shows", label: "Shows" },
              { id: "seasons", label: "Seasons" },
              { id: "episodes", label: "Episodes" },
              { id: "movies", label: "Movies" },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`px-3 py-2 rounded-lg text-sm ${activeTab === item.id ? "bg-[#e50914] text-white" : "bg-[#1a1a1a] text-gray-400"}`}
              >
                {item.label}
              </button>
            ))}
            {adminSearchQuery && activeTab === "search" && (
              <button
                onClick={() => {
                  setActiveTab("search");
                  setMobileMenuOpen(false);
                }}
                className="flex items-center justify-between px-3 py-2 rounded-lg text-sm bg-[#e50914] text-white"
              >
                <span className="flex items-center gap-2"><Search className="h-4 w-4" /> Search results</span>
                <span>{totalSearchCount}</span>
              </button>
            )}
            <button onClick={() => navigate("/")} className="w-full text-left px-3 py-2 rounded-lg text-sm bg-[#1a1a1a] text-gray-400 hover:bg-white/5">Home</button>
            <button onClick={() => setPasswordDialog(true)} className="w-full text-left px-3 py-2 rounded-lg text-sm bg-[#1a1a1a] text-gray-400 hover:bg-white/5">Change Password</button>
            <button onClick={handleLogout} className="w-full text-left px-3 py-2 rounded-lg text-sm bg-[#1a1a1a] text-red-400 hover:bg-red-500/20">Logout</button>
          </nav>
        )}
      </header>

      {/* Content */}
      <div className="md:ml-64 max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6">
        {/* Global Dialogs */}
        <AlertDialog
          open={Boolean(deleteConfirmation)}
          onOpenChange={(open) => {
            if (loading || bulkLoading) return;
            if (!open) setDeleteConfirmation(null);
          }}
        >
          <AlertDialogContent className="border-gray-800 bg-[#1a1a1a] text-white">
            <AlertDialogHeader>
              <AlertDialogTitle>
                {deleteConfirmation?.ids
                  ? `Delete ${deleteConfirmation.ids.length} ${deleteConfirmation.type}?`
                  : `Delete ${deleteConfirmation?.type}?`}
              </AlertDialogTitle>
              <AlertDialogDescription className="text-gray-400">
                {deleteConfirmation?.ids
                  ? `This will permanently delete the selected ${deleteConfirmation.type}. This action cannot be undone.`
                  : deleteConfirmation?.type === "show"
                    ? "This will permanently delete this show and all of its seasons, episodes, and movies. This action cannot be undone."
                    : deleteConfirmation?.type === "season"
                      ? "This will permanently delete this season and all of its episodes. This action cannot be undone."
                      : `This will permanently delete this ${deleteConfirmation?.type}. This action cannot be undone.`}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel
                disabled={loading || bulkLoading}
                className="border-gray-700 bg-transparent text-white hover:bg-white/10 hover:text-white"
              >
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={(event) => {
                  event.preventDefault();
                  confirmDelete();
                }}
                disabled={loading || bulkLoading}
                className="bg-[#e50914] text-white hover:bg-[#b00710]"
              >
                {loading ? "Deleting..." : "Delete"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Dialog
          open={showDialog}
          onOpenChange={(open) => {
            if (loading || bulkLoading) return;
            if (!open) handleCloseShowDialog();
            else setShowDialog(true);
          }}
        >
          <DialogContent
            onPointerDownOutside={(e) => { if (loading || bulkLoading) e.preventDefault(); }}
            onEscapeKeyDown={(e) => { if (loading || bulkLoading) e.preventDefault(); }}
            className="bg-[#1a1a1a] border-gray-800 w-[95vw] sm:max-w-lg mx-auto rounded-lg overflow-hidden"
          >
            <DialogHeader>
              <DialogTitle className="text-lg sm:text-xl">
                {editingShow ? "Edit Show" : "Add New Show"}
              </DialogTitle>
            </DialogHeader>
            <form
              onSubmit={editingShow ? handleUpdateShow : handleCreateShow}
              className="space-y-4 max-w-full overflow-hidden"
            >
              <div>
                <Label>Show Name *</Label>
                <Input
                  data-testid="show-name-input"
                  value={showForm.name}
                  onChange={(e) =>
                    setShowForm({ ...showForm, name: e.target.value })
                  }
                  required
                  placeholder="E.g. Stranger Things"
                  disabled={loading || bulkLoading}
                />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea
                  data-testid="show-description-input"
                  value={showForm.description}
                  onChange={(e) =>
                    setShowForm({
                      ...showForm,
                      description: e.target.value,
                    })
                  }
                  rows={3}
                  placeholder="Brief description of the show..."
                  disabled={loading || bulkLoading}
                />
              </div>
              <div>
                <Label>Poster URL</Label>
                <Input
                  data-testid="show-poster-input"
                  value={showForm.poster_url}
                  onChange={(e) =>
                    setShowForm({
                      ...showForm,
                      poster_url: e.target.value,
                    })
                  }
                  placeholder="https://example.com/poster.jpg"
                  disabled={loading || bulkLoading}
                />
              </div>
              <Button
                data-testid="create-show-btn"
                type="submit"
                className="w-full bg-[#e50914] hover:bg-[#f40612]"
                disabled={loading || bulkLoading}
              >
                {loading ? "Saving..." : (editingShow ? "Update Show" : "Create Show")}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog
          open={seasonDialog}
          onOpenChange={(open) => {
            if (loading || bulkLoading) return;
            if (!open) handleCloseSeasonDialog();
            else setSeasonDialog(true);
          }}
        >
          <DialogContent
            onPointerDownOutside={(e) => { if (loading || bulkLoading) e.preventDefault(); }}
            onEscapeKeyDown={(e) => { if (loading || bulkLoading) e.preventDefault(); }}
            className="bg-[#1a1a1a] border-gray-800 w-[95vw] sm:max-w-lg mx-auto rounded-lg overflow-hidden"
          >
            <DialogHeader>
              <DialogTitle className="text-lg sm:text-xl">
                {editingSeason ? "Edit Season" : "Add New Season"}
              </DialogTitle>
            </DialogHeader>
            <form
              onSubmit={
                editingSeason ? handleUpdateSeason : handleCreateSeason
              }
              className="space-y-4 max-w-full overflow-hidden"
            >
              <div>
                <Label>Select Show *</Label>
                <Select
                  value={seasonForm.show_id}
                  onValueChange={(value) =>
                    setSeasonForm({ ...seasonForm, show_id: value })
                  }
                  required
                  disabled={loading || bulkLoading}
                >
                  <SelectTrigger data-testid="season-show-select" className="w-full">
                    <div className="truncate text-left w-full">
                      <SelectValue placeholder="Select a show" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    {referenceShows.map((show) => (
                      <SelectItem key={show.id} value={show.id} className="truncate" title={show.name}>
                        {truncateText(show.name, 40)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Season Number *</Label>
                <Input
                  data-testid="season-number-input"
                  type="number"
                  value={seasonForm.season_number}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value.length <= 12) {
                      setSeasonForm({
                        ...seasonForm,
                        season_number: value,
                      });
                    }
                  }}
                  required
                  placeholder="1, 2, 3..."
                  disabled={loading || bulkLoading}
                />
              </div>
              <div>
                <Label>Season Name (Optional)</Label>
                <Input
                  data-testid="season-name-input"
                  value={seasonForm.name}
                  onChange={(e) =>
                    setSeasonForm({ ...seasonForm, name: e.target.value })
                  }
                  placeholder="E.g. Season 1: The Beginning"
                  disabled={loading || bulkLoading}
                />
              </div>
              <Button
                data-testid="create-season-btn"
                type="submit"
                className="w-full bg-[#e50914] hover:bg-[#f40612]"
                disabled={loading || bulkLoading}
              >
                {loading ? "Saving..." : (editingSeason ? "Update Season" : "Create Season")}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog
          open={episodeDialog}
          onOpenChange={(open) => {
            if (loading || bulkLoading) return;
            if (!open) handleCloseEpisodeDialog();
            else setEpisodeDialog(true);
          }}
        >
          <DialogContent
            onPointerDownOutside={(e) => { if (loading || bulkLoading) e.preventDefault(); }}
            onEscapeKeyDown={(e) => { if (loading || bulkLoading) e.preventDefault(); }}
            className="bg-[#1a1a1a] border-gray-800 w-[95vw] sm:max-w-2xl mx-auto max-h-[90vh] overflow-y-auto rounded-lg overflow-x-hidden"
          >
            <DialogHeader>
              <DialogTitle className="text-lg sm:text-xl">
                {editingEpisode ? "Edit Episode" : "Add New Episode"}
              </DialogTitle>
            </DialogHeader>
            <form
              onSubmit={
                editingEpisode ? handleUpdateEpisode : handleCreateEpisode
              }
              className="space-y-4 max-w-full overflow-hidden"
            >
              <div>
                <Label>Select Show *</Label>
                <Select
                  value={episodeForm.show_id}
                  onValueChange={(value) =>
                    setEpisodeForm({
                      ...episodeForm,
                      show_id: value,
                      season_id: "",
                    })
                  }
                  required
                  disabled={loading || bulkLoading}
                >
                  <SelectTrigger data-testid="episode-show-select" className="w-full">
                    <div className="truncate text-left w-full">
                      <SelectValue placeholder="Select a show" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    {referenceShows.map((show) => (
                      <SelectItem key={show.id} value={show.id} className="truncate" title={show.name}>
                        {truncateText(show.name, 40)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Select Season *</Label>
                <Select
                  value={episodeForm.season_id}
                  onValueChange={(value) =>
                    setEpisodeForm({ ...episodeForm, season_id: value })
                  }
                  required
                  disabled={!episodeForm.show_id || loading || bulkLoading}
                >
                  <SelectTrigger data-testid="episode-season-select" className="w-full">
                    <div className="truncate text-left w-full">
                      <SelectValue placeholder="Select a season" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    {referenceSeasons.filter((season) => season.show_id === episodeForm.show_id).map(
                      (season) => (
                        <SelectItem key={season.id} value={season.id} className="truncate" title={`Season ${season.season_number}${season.name ? ` - ${season.name}` : ''}`}>
                          Season {season.season_number}
                          {season.name && ` - ${truncateText(season.name, 30)}`}
                        </SelectItem>
                      )
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Episode Number *</Label>
                <Input
                  data-testid="episode-number-input"
                  type="number"
                  value={episodeForm.episode_number}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value.length <= 12) {
                      setEpisodeForm({
                        ...episodeForm,
                        episode_number: value,
                      });
                    }
                  }}
                  required
                  placeholder="1, 2, 3..."
                  disabled={loading || bulkLoading}
                />
              </div>
              <div>
                <Label>Episode Title (Optional)</Label>
                <Input
                  data-testid="episode-title-input"
                  value={episodeForm.title}
                  onChange={(e) =>
                    setEpisodeForm({
                      ...episodeForm,
                      title: e.target.value,
                    })
                  }
                  placeholder="E.g. Chapter One: The Vanishing of Will Byers"
                  disabled={loading || bulkLoading}
                />
              </div>
              <div>
                <Label>Video URL *</Label>
                <Input
                  data-testid="episode-video-url-input"
                  value={episodeForm.video_url}
                  onChange={(e) =>
                    setEpisodeForm({
                      ...episodeForm,
                      video_url: e.target.value,
                    })
                  }
                  placeholder="https://..."
                  required
                  disabled={loading || bulkLoading}
                />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea
                  data-testid="episode-description-input"
                  value={episodeForm.description}
                  onChange={(e) =>
                    setEpisodeForm({
                      ...episodeForm,
                      description: e.target.value,
                    })
                  }
                  rows={3}
                  placeholder="Episode summary..."
                  disabled={loading || bulkLoading}
                />
              </div>
              <div>
                <Label>Duration (in minutes)</Label>
                <Input
                  data-testid="episode-duration-input"
                  type="number"
                  value={episodeForm.duration}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value.length <= 12) {
                      setEpisodeForm({
                        ...episodeForm,
                        duration: value,
                      });
                    }
                  }}
                  placeholder="45"
                  disabled={loading || bulkLoading}
                />
              </div>
              <div>
                <Label>Thumbnail URL</Label>
                <Input
                  data-testid="episode-thumbnail-input"
                  value={episodeForm.thumbnail_url}
                  onChange={(e) =>
                    setEpisodeForm({
                      ...episodeForm,
                      thumbnail_url: e.target.value,
                    })
                  }
                  placeholder="https://..."
                  disabled={loading || bulkLoading}
                />
              </div>
              <Button
                data-testid="create-episode-btn"
                type="submit"
                className="w-full bg-[#e50914] hover:bg-[#f40612]"
                disabled={loading || bulkLoading}
              >
                {loading ? "Saving..." : (editingEpisode ? "Update Episode" : "Create Episode")}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog
          open={movieDialog}
          onOpenChange={(open) => {
            if (loading || bulkLoading) return;
            if (!open) handleCloseMovieDialog();
            else setMovieDialog(true);
          }}
        >
          <DialogContent
            onPointerDownOutside={(e) => { if (loading || bulkLoading) e.preventDefault(); }}
            onEscapeKeyDown={(e) => { if (loading || bulkLoading) e.preventDefault(); }}
            className="bg-[#1a1a1a] border-gray-800 w-[95vw] sm:max-w-2xl mx-auto max-h-[90vh] overflow-y-auto rounded-lg overflow-x-hidden"
          >
            <DialogHeader>
              <DialogTitle className="text-lg sm:text-xl">
                {editingMovie ? "Edit Movie" : "Add New Movie"}
              </DialogTitle>
            </DialogHeader>
            <form
              onSubmit={
                editingMovie ? handleUpdateMovie : handleCreateMovie
              }
              className="space-y-4 max-w-full overflow-hidden"
            >
              <div>
                <Label>Select Show</Label>
                <Select
                  value={movieForm.show_id || "none"}
                  onValueChange={(value) =>
                    setMovieForm({
                      ...movieForm,
                      show_id: value === "none" ? "" : value,
                    })
                  }
                  disabled={loading || bulkLoading}
                >
                  <SelectTrigger data-testid="movie-show-select" className="w-full">
                    <div className="truncate text-left w-full">
                      <SelectValue />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Standalone Movie</SelectItem>
                    {referenceShows.map((show) => (
                      <SelectItem key={show.id} value={show.id} className="truncate" title={show.name}>
                        {truncateText(show.name, 40)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Movie Title *</Label>
                <Input
                  data-testid="movie-title-input"
                  value={movieForm.title}
                  onChange={(e) =>
                    setMovieForm({ ...movieForm, title: e.target.value })
                  }
                  required
                  placeholder="E.g. Extraction"
                  disabled={loading || bulkLoading}
                />
              </div>
              <div>
                <Label>Video URL *</Label>
                <Input
                  data-testid="movie-video-url-input"
                  value={movieForm.video_url}
                  onChange={(e) =>
                    setMovieForm({
                      ...movieForm,
                      video_url: e.target.value,
                    })
                  }
                  placeholder="https://..."
                  required
                  disabled={loading || bulkLoading}
                />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea
                  data-testid="movie-description-input"
                  value={movieForm.description}
                  onChange={(e) =>
                    setMovieForm({
                      ...movieForm,
                      description: e.target.value,
                    })
                  }
                  rows={3}
                  placeholder="Movie summary..."
                  disabled={loading || bulkLoading}
                />
              </div>
              <div>
                <Label>Duration (in minutes)</Label>
                <Input
                  data-testid="movie-duration-input"
                  type="number"
                  value={movieForm.duration}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value.length <= 12) {
                      setMovieForm({ ...movieForm, duration: value });
                    }
                  }}
                  placeholder="120"
                  disabled={loading || bulkLoading}
                />
              </div>
              <div>
                <Label>Thumbnail URL</Label>
                <Input
                  data-testid="movie-thumbnail-input"
                  value={movieForm.thumbnail_url}
                  onChange={(e) =>
                    setMovieForm({
                      ...movieForm,
                      thumbnail_url: e.target.value,
                    })
                  }
                  placeholder="https://..."
                  disabled={loading || bulkLoading}
                />
              </div>
              <div>
                <Label>Poster URL</Label>
                <Input
                  data-testid="movie-poster-input"
                  value={movieForm.poster_url}
                  onChange={(e) =>
                    setMovieForm({
                      ...movieForm,
                      poster_url: e.target.value,
                    })
                  }
                  placeholder="https://..."
                  disabled={loading || bulkLoading}
                />
              </div>
              <Button
                data-testid="create-movie-btn"
                type="submit"
                className="w-full bg-[#e50914] hover:bg-[#f40612]"
                disabled={loading || bulkLoading}
              >
                {loading ? "Saving..." : (editingMovie ? "Update Movie" : "Create Movie")}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        {/* Bulk Upload Dialog */}
        <Dialog
          open={bulkDialog}
          onOpenChange={(open) => {
            if (loading || bulkLoading) return;
            if (!open) handleCloseBulkDialog();
          }}
        >
          <DialogContent
            onPointerDownOutside={(e) => { if (loading || bulkLoading) e.preventDefault(); }}
            onEscapeKeyDown={(e) => { if (loading || bulkLoading) e.preventDefault(); }}
            className="bg-[#1a1a1a] border-gray-800 w-[95vw] sm:max-w-lg mx-auto rounded-lg shadow-2xl overflow-hidden"
          >
            <DialogHeader className="mb-4">
              <DialogTitle className="text-xl font-bold text-[#e50914] capitalize">
                Bulk Upload {bulkType}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleBulkUpload} className="space-y-6 max-w-full overflow-hidden">
              {bulkType === "seasons" && (
                <div className="space-y-2">
                  <Label className="text-gray-300">Select Show *</Label>
                  <Select
                    value={bulkForm.show_id}
                    onValueChange={(value) => setBulkForm({ ...bulkForm, show_id: value })}
                    required
                    disabled={loading || bulkLoading}
                  >
                    <SelectTrigger className="w-full overflow-hidden">
                      <div className="truncate text-left w-full">
                        <SelectValue placeholder="Select a show" />
                      </div>
                    </SelectTrigger>
                    <SelectContent>
                      {referenceShows.map((show) => (
                        <SelectItem key={show.id} value={show.id} className="truncate" title={show.name}>
                          {truncateText(show.name, 40)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              {bulkType === "episodes" && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-gray-300">Select Show *</Label>
                    <Select
                      value={bulkForm.show_id}
                      onValueChange={(value) => setBulkForm({ ...bulkForm, show_id: value, season_id: "" })}
                      required
                      disabled={loading || bulkLoading}
                    >
                      <SelectTrigger className="w-full overflow-hidden">
                        <div className="truncate text-left w-full">
                          <SelectValue placeholder="Select a show" />
                        </div>
                      </SelectTrigger>
                      <SelectContent>
                        {referenceShows.map((show) => (
                          <SelectItem key={show.id} value={show.id} className="truncate" title={show.name}>
                            {truncateText(show.name, 40)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-300">Select Season *</Label>
                    <Select
                      value={bulkForm.season_id}
                      onValueChange={(value) => setBulkForm({ ...bulkForm, season_id: value })}
                      required
                      disabled={!bulkForm.show_id || loading || bulkLoading}
                    >
                      <SelectTrigger className="w-full disabled:opacity-50 overflow-hidden">
                        <div className="truncate text-left w-full">
                          <SelectValue placeholder="Select a season" />
                        </div>
                      </SelectTrigger>
                      <SelectContent>
                        {referenceSeasons.filter((season) => season.show_id === bulkForm.show_id).map((season) => (
                          <SelectItem key={season.id} value={season.id} className="truncate" title={`Season ${season.season_number}${season.name ? ` - ${season.name}` : ''}`}>
                            Season {season.season_number} {season.name && `- ${truncateText(season.name, 30)}`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
              {bulkType === "movies" && (
                <div className="space-y-2">
                  <Label className="text-gray-300">Select Show (Optional)</Label>
                  <Select
                    value={bulkForm.show_id || "none"}
                    onValueChange={(value) => setBulkForm({ ...bulkForm, show_id: value === "none" ? "" : value })}
                    disabled={loading || bulkLoading}
                  >
                    <SelectTrigger className="w-full overflow-hidden">
                      <div className="truncate text-left w-full">
                        <SelectValue placeholder="Select a show or Single Movie" />
                      </div>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Standalone Movie</SelectItem>
                      {referenceShows.map((show) => (
                        <SelectItem key={show.id} value={show.id} className="truncate" title={show.name}>
                          {truncateText(show.name, 40)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <Label className="text-gray-300">Select Excel File *</Label>
                  {bulkLoading && <span className="text-xs font-medium text-[#e50914] animate-pulse">{uploadProgress}% Complete</span>}
                </div>
                <Input
                  type="file"
                  accept=".xlsx, .xls"
                  onChange={(e) => setBulkFile(e.target.files[0])}
                  required
                  disabled={loading || bulkLoading}
                  className="mt-1 h-auto p-1.5 bg-[#2a2a2a] border-gray-700 text-gray-300 file:bg-[#3d3d3d] file:text-white file:border-0 file:rounded-md file:px-4 file:py-1.5 file:mr-4 file:cursor-pointer hover:file:bg-[#4d4d4d] transition-all disabled:opacity-50"
                />

                {bulkLoading && (
                  <div className="space-y-2 pt-2">
                    <Progress value={uploadProgress} className="h-2 bg-gray-800" />
                  </div>
                )}

                <div className="bg-[#2a2a2a]/50 p-4 rounded-md border border-gray-800 mt-2">
                  <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2 text-center">Required Columns (Flexible Matching):</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {bulkType === "shows" && (
                      <>
                        <div className="text-[11px] text-gray-400 text-left">• name / title</div>
                        <div className="text-[11px] text-gray-400 text-left">• description</div>
                        <div className="text-[11px] text-gray-400 text-left col-span-2">• poster_url</div>
                      </>
                    )}
                    {bulkType === "seasons" && (
                      <>
                        <div className="text-[11px] text-gray-400 text-left">• season_number</div>
                        <div className="text-[11px] text-gray-400 text-left">• name / title</div>
                      </>
                    )}
                    {bulkType === "episodes" && (
                      <>
                        <div className="text-[11px] text-gray-400 text-left">• episode_number</div>
                        <div className="text-[11px] text-gray-400 text-left">• title / name</div>
                        <div className="text-[11px] text-gray-400 text-left">• video_url</div>
                        <div className="text-[11px] text-gray-400 text-left">• duration</div>
                      </>
                    )}
                    {bulkType === "movies" && (
                      <>
                        <div className="text-[11px] text-gray-400 text-left">• title / name</div>
                        <div className="text-[11px] text-gray-400 text-left">• video_url</div>
                        <div className="text-[11px] text-gray-400 text-left">• poster_url</div>
                        <div className="text-[11px] text-gray-400 text-left">• duration</div>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <Button
                type="submit"
                className="w-full bg-[#e50914] hover:bg-[#b00710] text-white font-bold h-12 rounded-md shadow-lg transition-all active:scale-[0.98]"
                disabled={loading || bulkLoading}
              >
                {bulkLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Processing...</span>
                  </div>
                ) : (
                  "Upload & Save"
                )}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        {/* Show Details Dialog */}
        <Dialog
          open={Boolean(selectedMovieDetails)}
          onOpenChange={(open) => {
            if (!open) setSelectedMovieDetails(null);
          }}
        >
          <DialogContent className="bg-[#1a1a1a] text-white border-gray-800 w-[95vw] sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl">
            {selectedMovieDetails && (() => {
              const movieShow = displayShows.find((show) => show.id === selectedMovieDetails.show_id);
              const imageUrl = selectedMovieDetails.thumbnail_url || selectedMovieDetails.poster_url;

              return (
                <>
                  <DialogHeader className="border-b border-gray-800 pb-4">
                    <DialogTitle className="text-xl sm:text-2xl font-bold">
                      {selectedMovieDetails.title}
                    </DialogTitle>
                    <DialogDescription className="text-gray-400">
                      {movieShow?.name || "Standalone movie"}
                    </DialogDescription>
                  </DialogHeader>

                  <div className="space-y-5 pt-1">
                    <div className="flex justify-center rounded-lg border border-gray-800 bg-black/40 p-4">
                      <div className="flex flex-col items-center gap-3">
                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Artwork</p>
                        {imageUrl ? (
                          <img
                            src={convertToDirectUrl(imageUrl)}
                            alt={`${selectedMovieDetails.title} artwork`}
                            className="h-56 w-40 rounded-md object-cover shadow-lg"
                          />
                        ) : (
                          <div className="flex h-56 w-40 items-center justify-center rounded-md border border-gray-800 bg-[#111111]">
                            <Film className="h-10 w-10 text-gray-600" />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="rounded-lg border border-gray-800 bg-[#111111] p-4">
                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Collection</p>
                        <p className="mt-2 text-sm font-medium text-gray-200">
                          {movieShow?.name || "Standalone movie"}
                        </p>
                      </div>
                      <div className="rounded-lg border border-gray-800 bg-[#111111] p-4">
                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Duration</p>
                        <p className="mt-2 text-sm font-medium text-gray-200">
                          {selectedMovieDetails.duration
                            ? formatDuration(selectedMovieDetails.duration)
                            : "Not specified"}
                        </p>
                      </div>
                    </div>

                    <section>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">Description</h3>
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-300">
                        {selectedMovieDetails.description || "No description available."}
                      </p>
                    </section>

                    <div className="border-t border-gray-800 pt-3 text-xs text-gray-500">
                      Added: {selectedMovieDetails.created_at
                        ? new Date(selectedMovieDetails.created_at).toLocaleDateString()
                        : "Date unavailable"}
                    </div>
                  </div>
                </>
              );
            })()}
          </DialogContent>
        </Dialog>

        {/* Show Details Dialog */}
        <Dialog
          open={Boolean(selectedShowDetails)}
          onOpenChange={(open) => {
            if (open) return;
            showDetailsRequest.current += 1;
            setSelectedShowDetails(null);
            setShowDetailsCounts(null);
            setShowDetailsLoading(false);
          }}
        >
          <DialogContent className="bg-[#1a1a1a] text-white border-gray-800 w-[95vw] sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl">
            <DialogHeader className="border-b border-gray-800 pb-4">
              <DialogTitle className="text-xl sm:text-2xl font-bold">
                {selectedShowDetails?.name}
              </DialogTitle>
              
            </DialogHeader>

            {selectedShowDetails && (
              <div className="space-y-5 pt-1">
                <div className="flex justify-center rounded-lg border border-gray-800 bg-black/40 p-4">
                  {selectedShowDetails.poster_url ? (
                    <img
                      src={convertToDirectUrl(selectedShowDetails.poster_url)}
                      alt={`${selectedShowDetails.name} poster`}
                      className="h-56 w-40 rounded-md object-cover shadow-lg"
                    />
                  ) : (
                    <div className="flex h-56 w-40 items-center justify-center rounded-md border border-gray-800 bg-[#111111]">
                      <Library className="h-10 w-10 text-gray-600" />
                    </div>
                  )}
                </div>

                <section className="space-y-4">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">Description</h3>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-300">
                      {selectedShowDetails.description || "No description available."}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {[
                      { label: "Seasons", value: showDetailsCounts?.seasons, icon: Layers },
                      { label: "Episodes", value: showDetailsCounts?.episodes, icon: Clapperboard },
                      { label: "Movies", value: showDetailsCounts?.movies, icon: Film },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <div key={item.label} className="flex items-center gap-3 rounded-lg border border-gray-800 bg-[#111111] p-4">
                          <div className="rounded-md bg-[#e50914]/10 p-2 text-[#e50914]">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">{item.label}</p>
                            <p className="text-lg font-semibold">
                              {showDetailsLoading ? "…" : item.value ?? "—"}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-col gap-1 border-t border-gray-800 pt-3 text-xs text-gray-500 sm:flex-row sm:justify-between">
                    <span>Show ID: {selectedShowDetails.id}</span>
                    <span>
                      Added: {selectedShowDetails.created_at
                        ? new Date(selectedShowDetails.created_at).toLocaleDateString()
                        : "Date unavailable"}
                    </span>
                  </div>
                </section>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Bulk Report Dialog */}
        <Dialog open={reportDialog} onOpenChange={setReportDialog}>
          <DialogContent className="bg-[#1a1a1a] text-white border-gray-800 max-w-4xl max-h-[90vh] overflow-hidden flex flex-col rounded-lg shadow-2xl">
            <DialogHeader className="pb-4 border-b border-gray-800">
              <DialogTitle className="text-xl font-bold flex items-center gap-2 text-white">
                <FileCheck2 className="h-5 w-5 text-green-500" />
                Bulk Upload Report - {bulkReport?.type?.toUpperCase()}
              </DialogTitle>
              <DialogDescription className="text-gray-400 mt-1">
                Summary: <span className="text-green-500 font-semibold">{bulkReport?.counts.success} Saved</span>, 
                <span className="text-yellow-500 font-semibold mx-2">{bulkReport?.counts.duplicate} Duplicates</span>, 
                <span className="text-red-500 font-semibold">{bulkReport?.counts.error} Errors</span>
              </DialogDescription>
            </DialogHeader>
            
            <div className="flex-1 overflow-auto mt-4 border border-gray-800 rounded-md">
              <table className="w-full text-sm text-left">
                <thead className="bg-black text-gray-400 sticky top-0">
                  <tr>
                    <th className="px-4 py-3 font-medium w-16 text-center border-b border-gray-800">Row</th>
                    <th className="px-4 py-3 font-medium border-b border-gray-800">Item Name</th>
                    <th className="px-4 py-3 font-medium w-24 text-center border-b border-gray-800">Status</th>
                    <th className="px-4 py-3 font-medium border-b border-gray-800">Message</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {bulkReport?.items.map((item, idx) => (
                    <tr key={idx} className="hover:bg-white/5 transition-colors">
                      <td className="px-4 py-3 text-gray-500 font-mono text-center">{item.row}</td>
                      <td className="px-4 py-3 font-medium truncate max-w-[200px]" title={item.name}>{item.name}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          item.status === "Success" ? "bg-green-500/20 text-green-500" :
                          item.status === "Duplicate" ? "bg-yellow-500/20 text-yellow-500" :
                          "bg-red-500/20 text-red-500"
                        }`}>
                          {item.status}
                        </span>
                      </td>
                      <td className={`px-4 py-3 text-xs ${item.status === 'Error' ? 'text-red-400' : 'text-gray-400'}`}>
                        {item.message || "-"}
                      </td>
                    </tr>
                  ))}
                  {(!bulkReport || bulkReport.items.length === 0) && (
                    <tr>
                      <td colSpan="4" className="px-4 py-8 text-center text-gray-500 italic">
                        No data available in this report.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            
            <div className="mt-6 flex justify-end">
              <Button 
                onClick={() => setReportDialog(false)} 
                className="bg-[#e50914] hover:bg-[#b00710] text-white px-8 font-semibold shadow-lg transition-all active:scale-95"
              >
                Close Report
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Change Password Dialog */}
        <Dialog
          open={passwordDialog}
          onOpenChange={(open) => {
            if (loading || bulkLoading) return;
            setPasswordDialog(open);
          }}
        >
          <DialogContent
            onPointerDownOutside={(e) => { if (loading || bulkLoading) e.preventDefault(); }}
            onEscapeKeyDown={(e) => { if (loading || bulkLoading) e.preventDefault(); }}
            className="bg-[#1a1a1a] border-gray-800 w-[95vw] max-w-md mx-auto rounded-lg shadow-2xl"
          >
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-white">Change Password</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <Label>Current Password</Label>
                <div className="relative">
                  <Input
                    data-testid="current-password-input"
                    type={showPassword ? "text" : "password"}
                    value={passwordForm.current_password}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        current_password: e.target.value,
                      })
                    }
                    required
                    className="pr-10"
                    placeholder="Enter current password"
                    disabled={loading || bulkLoading}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent group"
                    onClick={() => setShowPassword((prev) => !prev)}
                    disabled={loading || bulkLoading}
                  >
                    {showPassword ? (
                      <EyeOff
                        className="h-4 w-4 text-gray-500 group-hover:text-white transition-colors"
                        aria-hidden="true"
                      />
                    ) : (
                      <Eye
                        className="h-4 w-4 text-gray-500 group-hover:text-white transition-colors"
                        aria-hidden="true"
                      />
                    )}
                  </Button>
                </div>
              </div>
              <div>
                <Label>New Password</Label>
                <div className="relative">
                  <Input
                    data-testid="new-password-input"
                    type={showNewPassword ? "text" : "password"}
                    value={passwordForm.new_password}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        new_password: e.target.value,
                      })
                    }
                    required
                    className="pr-10"
                    placeholder="Enter new password"
                    disabled={loading || bulkLoading}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent group"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    disabled={loading || bulkLoading}
                  >
                    {showNewPassword ? (
                      <EyeOff
                        className="h-4 w-4 text-gray-500 group-hover:text-white transition-colors"
                        aria-hidden="true"
                      />
                    ) : (
                      <Eye
                        className="h-4 w-4 text-gray-500 group-hover:text-white transition-colors"
                        aria-hidden="true"
                      />
                    )}
                  </Button>
                </div>
              </div>
              <Button
                data-testid="change-password-submit-btn"
                type="submit"
                className="w-full bg-[#e50914] hover:bg-[#f40612]"
                disabled={loading || bulkLoading}
              >
                {loading ? "Changing..." : "Change Password"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        <Tabs
          value={activeTab}
          onValueChange={(val) => {
            if (loading || bulkLoading) return;
            setActiveTab(val);
          }}
          className="w-full"
        >
          {/* Sticky Search and Filters */}
          <div className="sticky top-[52px] md:top-0 z-40 bg-black/95 backdrop-blur-sm -mx-3 sm:-mx-4 md:-mx-6 lg:-mx-8 px-3 sm:px-4 md:px-6 lg:px-8 py-4 border-b border-gray-800">
          {/* Search and Filters Section */}
          <div className="mb-4 bg-[#1a1a1a] border border-gray-800 rounded-lg p-3 sm:p-4">
            <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center">
              <div className="relative flex-1 group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 group-focus-within:text-[#e50914] transition-colors" />
                <Input
                  placeholder="Search shows, seasons, episodes, and movies..."
                  className="pl-10 bg-black border-gray-700 focus:border-[#e50914] h-10 text-sm sm:text-base placeholder:text-gray-600"
                  value={adminSearchQuery}
                  onChange={(e) => {
                    setAdminSearchQuery(e.target.value);
                    if (e.target.value) setActiveTab("search");
                    else setActiveTab("overview");
                  }}
                  disabled={loading || bulkLoading}
                />
                {adminSearchQuery && (
                  <button 
                    onClick={() => {
                      if (loading || bulkLoading) return;
                      setAdminSearchQuery("");
                        setActiveTab("overview");
                    }}
                    disabled={loading || bulkLoading}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-white/10 text-gray-500 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar scrollbar-hide">
                <div className="flex gap-2 bg-black border border-gray-800 p-2 rounded-md">
                  {["shows", "seasons", "episodes", "movies"].map((filter) => (
                    <button
                      key={filter}
                      onClick={() => {
                        if (loading || bulkLoading) return;
                        toggleSearchFilter(filter);
                      }}
                      disabled={loading || bulkLoading}
                      className={`px-3 py-1.5 rounded text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap ${
                        adminSearchFilters.includes(filter)
                          ? "bg-[#e50914] text-white"
                          : "text-gray-500 hover:text-gray-300 hover:bg-gray-800"
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    if (loading || bulkLoading) return;
                    setAdminSearchFilters(["shows", "seasons", "episodes", "movies"]);
                  }}
                  className="text-xs text-gray-400 hover:text-black h-9"
                  disabled={loading || bulkLoading}
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          </div>

        </div>

          <TabsContent value="overview" className="mt-4 sm:mt-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold">Overview</h2>
              </div>
              <Button
                onClick={() => fetchAllData()}
                variant="outline"
                size="sm"
                disabled={loading || bulkLoading || dataLoading}
                className="border-gray-700"
              >
                Refresh
              </Button>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {dataLoading && listTotals.shows + listTotals.seasons + listTotals.episodes + listTotals.movies === 0
                ? Array.from({ length: 4 }, (_, index) => (
                  <div key={index} className="bg-[#151515] border border-gray-800 rounded-xl p-4 sm:p-5" aria-hidden="true">
                    <div className="mb-6 flex items-center justify-between">
                      <Skeleton className="h-4 w-16 bg-gray-800" />
                      <Skeleton className="h-4 w-4 rounded-full bg-gray-800" />
                    </div>
                    <Skeleton className="h-8 w-20 bg-gray-800" />
                  </div>
                ))
                : [
                { label: "Shows", value: listTotals.shows, icon: Library },
                { label: "Seasons", value: listTotals.seasons, icon: Layers },
                { label: "Episodes", value: listTotals.episodes, icon: Clapperboard },
                { label: "Movies", value: listTotals.movies, icon: Film },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <button
                    key={stat.label}
                    onClick={() => setActiveTab(stat.label.toLowerCase())}
                    className="text-left bg-[#151515] border border-gray-800 rounded-xl p-4 sm:p-5 hover:border-gray-700 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <span className="text-gray-500 text-xs sm:text-sm">{stat.label}</span>
                      <Icon className="h-4 w-4 text-[#e50914]" />
                    </div>
                    <p className="text-2xl sm:text-3xl font-bold">{stat.value}</p>
                  </button>
                );
              })}
            </div>
          </TabsContent>

          {/* Search Results Tab Content */}
          <TabsContent value="search" className="mt-4 sm:mt-6 animate-in fade-in duration-300">
            {!hasSearchResults ? (
              searchPending ? (
                <div role="status" aria-label="Searching catalog" className="space-y-4">
                  <div className="flex items-center gap-3 text-gray-400">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-gray-700 border-t-[#e50914]" />
                    <span className="text-sm">Searching catalog…</span>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: 6 }, (_, index) => (
                      <div key={index} className="rounded-lg border border-gray-800 bg-[#1a1a1a] p-3 sm:p-4" aria-hidden="true">
                        <Skeleton className="mb-3 h-40 w-full bg-gray-800 sm:h-48" />
                        <Skeleton className="mb-2 h-5 w-3/4 bg-gray-800" />
                        <Skeleton className="h-4 w-full bg-gray-800" />
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 sm:py-20 bg-[#1a1a1a] rounded-lg border border-dashed border-gray-800">
                  <Search className="h-10 w-10 text-gray-700 mb-4" />
                  <h3 className="text-lg sm:text-xl font-bold text-gray-400">No matches found</h3>
                  <p className="text-gray-600 mt-2 text-sm sm:text-base">Try a different name or adjust your filters.</p>
                </div>
              )
            ) : (
              <div className="space-y-10">
                {/* Shows Results */}
                {listTotals.shows > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-gray-800 pb-2">
                       <h2 className="text-lg sm:text-xl font-bold text-[#e50914]">Matched Shows ({listTotals.shows})</h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                      {filteredShows.map((show) => {
                        const hasPoster = show.poster_url && show.poster_url.trim() !== "";
                        return (
                          <div key={show.id} className="bg-[#1a1a1a] border border-gray-800 rounded-lg p-3 sm:p-4 hover:border-gray-700 transition-colors">
                            {hasPoster ? (
                              <img
                                src={convertToDirectUrl(show.poster_url)}
                                alt={show.name}
                                className="w-full h-40 sm:h-48 object-cover rounded-lg mb-3"
                              />
                            ) : (
                              <div className="w-full h-40 sm:h-48 bg-gray-800 rounded-lg mb-3 flex items-center justify-center">
                                <Search className="h-8 w-8 text-gray-600" />
                              </div>
                            )}
                            <h3 className="text-base sm:text-lg font-semibold mb-2 line-clamp-1 break-words">{show.name}</h3>
                            {show.description && <p className="text-xs sm:text-sm text-gray-400 mb-3 line-clamp-2 break-words">{show.description}</p>}
                            <div className="flex gap-2">
                              <Button onClick={() => handleEditShow(show)} variant="outline" size="sm" className="flex-1 text-xs" disabled={loading || bulkLoading}>Edit</Button>
                              <Button onClick={() => handleDeleteShow(show.id)} variant="destructive" size="sm" className="flex-1 text-xs" disabled={loading || bulkLoading}>Delete</Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    {renderCategoryPagination(currentShowPage, totalShowPages, setCurrentShowPage)}
                  </div>
                )}

                {/* Seasons Results */}
                {listTotals.seasons > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-gray-800 pb-2">
                       <div className="flex items-center gap-3">
                          <h2 className="text-lg sm:text-xl font-bold text-[#e50914]">Matched Seasons ({listTotals.seasons})</h2>
                          {selectedSeasons.filter(id => filteredSeasons.some(fs => fs.id === id)).length > 0 && (
                            <Button
                              onClick={() => handleBulkDelete("seasons")}
                              variant="destructive"
                              size="sm"
                              className="bg-red-600 hover:bg-red-700 h-8 text-[10px] sm:text-xs px-3"
                              disabled={loading || bulkLoading}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete Selected ({selectedSeasons.filter(id => filteredSeasons.some(fs => fs.id === id)).length})
                            </Button>
                          )}
                       </div>
                    </div>
                    <div className="space-y-4">
                      {displayShows
                        .filter(show => filteredSeasons.some(s => s.show_id === show.id))
                        .map((show) => {
                          const showSeasons = filteredSeasons.filter(s => s.show_id === show.id);
                          return (
                            <div key={show.id} className="bg-[#1a1a1a] border border-gray-800 rounded-lg p-3 sm:p-4 overflow-hidden">
                              <h3 className="text-lg font-semibold mb-3 border-l-2 border-[#e50914] pl-3 break-words line-clamp-1">{truncateText(show.name, 100)}</h3>
                              <div className="space-y-2">
                                {showSeasons.map((season) => (
                                  <div key={season.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 p-3 border border-gray-800 rounded-lg group hover:bg-black/40 transition-all">
                                    <div className="flex items-center gap-3 flex-1 min-w-0">
                                      <input
                                        type="checkbox"
                                        className={`h-4 w-4 rounded border-gray-700 bg-black text-[#e50914] focus:ring-[#e50914] cursor-pointer shrink-0 transition-opacity ${selectedSeasons.includes(season.id) ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                                        checked={selectedSeasons.includes(season.id)}
                                        onChange={() => {
                                          if (loading || bulkLoading) return;
                                          if (selectedSeasons.includes(season.id)) {
                                            setSelectedSeasons(selectedSeasons.filter(id => id !== season.id));
                                          } else {
                                            setSelectedSeasons([...selectedSeasons, season.id]);
                                          }
                                        }}
                                        disabled={loading || bulkLoading}
                                      />
                                      <span className="text-sm sm:text-base truncate">
                                        Season {season.season_number} {season.name && `- ${season.name}`}
                                      </span>
                                    </div>
                                    <div className="flex gap-2 flex-shrink-0 justify-end">
                                      <Button onClick={() => handleEditSeason(season)} size="sm" variant="outline" className="h-8 px-3" disabled={loading || bulkLoading}><Edit className="h-3.5 w-3.5" /></Button>
                                      <Button onClick={() => handleDeleteSeason(season.id)} size="sm" variant="destructive" className="h-8 px-3" disabled={loading || bulkLoading}><Trash2 className="h-3.5 w-3.5" /></Button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                    </div>
                    {renderCategoryPagination(currentSeasonPage, totalSeasonPages, setCurrentSeasonPage)}
                  </div>
                )}

                {/* Episodes Results */}
                {listTotals.episodes > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-gray-800 pb-2">
                       <div className="flex items-center gap-3">
                          <h2 className="text-lg sm:text-xl font-bold text-[#e50914]">Matched Episodes ({listTotals.episodes})</h2>
                          {selectedEpisodes.filter(id => filteredEpisodes.some(fe => fe.id === id)).length > 0 && (
                            <Button
                              onClick={() => handleBulkDelete("episodes")}
                              variant="destructive"
                              size="sm"
                              className="bg-red-600 hover:bg-red-700 h-8 text-[10px] sm:text-xs px-3"
                              disabled={loading || bulkLoading}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete Selected ({selectedEpisodes.filter(id => filteredEpisodes.some(fe => fe.id === id)).length})
                            </Button>
                          )}
                       </div>
                    </div>
                    <div className="grid grid-cols-1 gap-6">
                      {displayShows
                        .filter(show => filteredEpisodes.some(e => e.show_id === show.id))
                        .map(show => {
                          const showMatchedSeasons = displaySeasons.filter(s =>
                            s.show_id === show.id && 
                            filteredEpisodes.some(e => e.season_id === s.id)
                          );

                          return showMatchedSeasons.map(season => {
                            const groupEpisodes = filteredEpisodes.filter(e => 
                              e.show_id === show.id && 
                              e.season_id === season.id
                            );
                            const groupEpisodeIds = groupEpisodes.map(e => e.id);
                            const isAllSelected = groupEpisodeIds.every(id => selectedEpisodes.includes(id));

                            return (
                              <div key={season.id} className="bg-[#1a1a1a] border border-gray-800 rounded-lg overflow-hidden shadow-sm">
                                <div className="bg-black/40 px-4 py-3 border-b border-gray-800 flex items-center justify-between">
                                  <div className="flex items-center gap-3 flex-1 min-w-0">
                                     <input
                                      type="checkbox"
                                      className="h-4 w-4 rounded border-gray-700 bg-black text-[#e50914] focus:ring-[#e50914] cursor-pointer shrink-0"
                                      checked={isAllSelected}
                                      onChange={() => {
                                        if (loading || bulkLoading) return;
                                        if (isAllSelected) {
                                          setSelectedEpisodes(selectedEpisodes.filter(id => !groupEpisodeIds.includes(id)));
                                        } else {
                                          setSelectedEpisodes([...new Set([...selectedEpisodes, ...groupEpisodeIds])]);
                                        }
                                      }}
                                      disabled={loading || bulkLoading}
                                    />
                                    <h3 className="text-sm sm:text-base font-bold truncate line-clamp-1 break-words">
                                      {show.name} - Season {season.season_number} {season.name && ` - ${truncateText(season.name)}`}
                                      <span className="ml-2 text-[10px] sm:text-xs text-gray-500 font-medium">({groupEpisodes.length} episodes)</span>
                                    </h3>
                                  </div>
                                  <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    className="h-7 text-[13px] text-gray-400 hover:text-black"
                                    onClick={() => {
                                      if (loading || bulkLoading) return;
                                      if (isAllSelected) {
                                        setSelectedEpisodes(selectedEpisodes.filter(id => !groupEpisodeIds.includes(id)));
                                      } else {
                                        setSelectedEpisodes([...new Set([...selectedEpisodes, ...groupEpisodeIds])]);
                                      }
                                    }}
                                    disabled={loading || bulkLoading}
                                  >
                                    {isAllSelected ? "Deselect All" : "Select All"}
                                  </Button>
                                </div>
                                <div className="p-4 space-y-3">
                                  {groupEpisodes.map((episode) => (
                                    <div key={episode.id} className="bg-[#1a1a1a] border border-gray-800 rounded-lg p-3 group hover:bg-black/40 transition-all">
                                      <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
                                        <div className="flex-1 min-w-0 w-full">
                                          <div className="flex items-center gap-3 mb-1">
                                            <input
                                              type="checkbox"
                                              className={`h-4 w-4 rounded border-gray-700 bg-black text-[#e50914] focus:ring-[#e50914] cursor-pointer shrink-0 transition-opacity ${selectedEpisodes.includes(episode.id) ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                                              checked={selectedEpisodes.includes(episode.id)}
                                              onChange={() => {
                                                if (loading || bulkLoading) return;
                                                if (selectedEpisodes.includes(episode.id)) {
                                                  setSelectedEpisodes(selectedEpisodes.filter(id => id !== episode.id));
                                                } else {
                                                  setSelectedEpisodes([...selectedEpisodes, episode.id]);
                                                }
                                              }}
                                              disabled={loading || bulkLoading}
                                            />
                                            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest leading-none">Episode {episode.episode_number}</span>
                                          </div>
                                          <h4 className="text-sm sm:text-base font-semibold mb-1 truncate break-words line-clamp-1">{episode.title || "Untitled Episode"}</h4>
                                          {episode.description && <p className="text-xs text-gray-400 line-clamp-1 break-words mb-1">{episode.description}</p>}
                                          <p className="text-[10px] text-gray-500 truncate">URL: {truncateText(episode.video_url, 20)}</p>
                                        </div>
                                        <div className="flex gap-2 flex-shrink-0">
                                          <Button onClick={() => handleEditEpisode(episode)} size="sm" variant="outline" className="h-8" disabled={loading || bulkLoading}><Edit className="h-3.5 w-3.5" /></Button>
                                          <Button onClick={() => handleDeleteEpisode(episode.id)} size="sm" variant="destructive" className="h-8" disabled={loading || bulkLoading}><Trash2 className="h-3.5 w-3.5" /></Button>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          });
                        })}
                    </div>
                    {renderCategoryPagination(currentEpisodePage, totalEpisodePages, setCurrentEpisodePage)}
                  </div>
                )}

                {/* Movies Results */}
                {listTotals.movies > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-gray-800 pb-2">
                       <div className="flex items-center gap-3">
                          <h2 className="text-lg sm:text-xl font-bold text-[#e50914]">Matched Movies ({listTotals.movies})</h2>
                          {selectedMovies.filter(id => filteredMovies.some(fm => fm.id === id)).length > 0 && (
                            <Button
                              onClick={() => handleBulkDelete("movies")}
                              variant="destructive"
                              size="sm"
                              className="bg-red-600 hover:bg-red-700 h-8 text-[10px] sm:text-xs px-3"
                              disabled={loading || bulkLoading}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete Selected ({selectedMovies.filter(id => filteredMovies.some(fm => fm.id === id)).length})
                            </Button>
                          )}
                       </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                      {filteredMovies.map((movie) => {
                        const hasPoster = movie.poster_url && movie.poster_url.trim() !== "";
                        return (
                          <div key={movie.id} className="bg-[#1a1a1a] border border-gray-800 rounded-lg p-3 sm:p-4 group hover:border-gray-700 transition-colors">
                            <div className="flex items-center gap-3 mb-3">
                              <input
                                type="checkbox"
                                className={`h-4 w-4 rounded border-gray-700 bg-black text-[#e50914] focus:ring-[#e50914] cursor-pointer shrink-0 transition-opacity ${selectedMovies.includes(movie.id) ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                                checked={selectedMovies.includes(movie.id)}
                                onChange={() => {
                                  if (loading || bulkLoading) return;
                                  if (selectedMovies.includes(movie.id)) {
                                    setSelectedMovies(selectedMovies.filter(id => id !== movie.id));
                                  } else {
                                    setSelectedMovies([...selectedMovies, movie.id]);
                                  }
                                }}
                                disabled={loading || bulkLoading}
                              />
                              <h3 className="text-base font-semibold truncate flex-1 break-words">{movie.title}</h3>
                            </div>
                            {hasPoster ? (
                               <img src={convertToDirectUrl(movie.poster_url)} alt={truncateText(movie.title, 30)} className="w-full h-32 object-cover rounded mb-3" />
                            ) : (
                               <div className="w-full h-32 bg-gray-800 rounded mb-3 flex items-center justify-center">
                                 <Search className="h-8 w-8 text-gray-600" />
                               </div>
                            )}
                            <div className="flex gap-2">
                              <Button onClick={() => handleEditMovie(movie)} size="sm" variant="outline" className="flex-1 text-xs" disabled={loading || bulkLoading}>Edit</Button>
                              <Button onClick={() => handleDeleteMovie(movie.id)} size="sm" variant="destructive" className="flex-1 text-xs" disabled={loading || bulkLoading}>Delete</Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    {renderCategoryPagination(currentMoviePage, totalMoviePages, setCurrentMoviePage)}
                  </div>
                )}
              </div>
            )}
          </TabsContent>

          {/* Shows Tab */}
          <TabsContent value="shows" className="mt-4 sm:mt-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
                  <h2 className="text-xl sm:text-2xl font-bold">Manage Shows</h2>
                  {bulkReport?.type === "shows" && (
                    <Button
                      onClick={() => setReportDialog(true)}
                      variant="outline"
                      size="sm"
                      className="text-gray-400 hover:text-black h-8 sm:h-9"
                      disabled={loading || bulkLoading}
                    >
                      <FileText className="mr-2 h-4 w-4" />
                      View Report
                    </Button>
                  )}
                </div>
                <div className="flex bg-[#1a1a1a] p-1 rounded-lg border border-gray-800 shadow-sm w-full sm:w-auto">
                  <Button
                    data-testid="add-show-btn"
                    onClick={() => setShowDialog(true)}
                    className="bg-[#e50914] hover:bg-[#b00710] h-9 px-4 rounded-md text-sm font-semibold transition-all active:scale-95 flex-1 sm:flex-none"
                    disabled={loading || bulkLoading}
                  >
                    <Plus className="mr-2 h-4 w-4" /> Add Show
                  </Button>
                  <Button
                    onClick={() => handleOpenBulkDialog("shows")}
                    variant="ghost"
                    className="h-9 px-4 rounded-md text-sm font-medium hover:bg-white/10 hover:text-white transition-all active:scale-95 text-gray-300 flex-1 sm:flex-none"
                    disabled={loading || bulkLoading}
                  >
                    Bulk Upload
                  </Button>
                </div>
              </div>

            {/* Responsive Show Table */}
            <div className="space-y-6">
              <div className="overflow-hidden rounded-xl border border-gray-800 bg-[#151515]">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[900px] text-left">
                    <thead className="bg-[#111111] text-xs uppercase tracking-wider text-gray-500">
                      <tr>
                        <th className="px-4 py-3 font-medium">Poster</th>
                        <th className="px-4 py-3 font-medium">Title</th>
                        <th className="px-4 py-3 font-medium">Description</th>
                        <th className="px-4 py-3 font-medium">Added</th>
                        <th className="px-4 py-3 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800">
                      {dataLoading && shows.length === 0 && Array.from({ length: 5 }, (_, index) => (
                        <tr key={`loading-show-${index}`} aria-hidden="true">
                          <td className="px-4 py-3"><Skeleton className="h-16 w-12 bg-gray-800" /></td>
                          <td className="px-4 py-3"><Skeleton className="h-4 w-36 bg-gray-800" /></td>
                          <td className="px-4 py-3"><Skeleton className="h-4 w-64 bg-gray-800" /></td>
                          <td className="px-4 py-3"><Skeleton className="h-4 w-24 bg-gray-800" /></td>
                          <td className="px-4 py-3"><Skeleton className="ml-auto h-8 w-24 bg-gray-800" /></td>
                        </tr>
                      ))}
                      {shows.map((show) => {
                        const hasPoster = show.poster_url && show.poster_url.trim() !== "";
                        return (
                          <tr key={show.id} className="group hover:bg-white/[0.025] transition-colors">
                            <td className="px-4 py-3">
                              {hasPoster ? (
                                <img src={convertToDirectUrl(show.poster_url)} alt={`${show.name} poster`} className="w-12 h-16 rounded-md object-cover bg-gray-900" />
                              ) : (
                                <div className="w-12 h-16 rounded-md bg-gray-900 border border-gray-800 flex items-center justify-center" aria-label="No poster">
                                  <Library className="h-5 w-5 text-gray-600" />
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <button
                                onClick={() => handleEditShow(show)}
                                className="block max-w-[220px] text-sm font-semibold text-white truncate hover:text-[#e50914]"
                                title={show.name}
                              >
                                {show.name}
                              </button>
                            </td>
                            <td className="px-4 py-3 max-w-[360px]">
                              <p className="text-sm text-gray-400 line-clamp-2">{show.description || "No description"}</p>
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-sm text-gray-400">
                                {show.created_at && !Number.isNaN(Date.parse(show.created_at))
                                  ? new Date(show.created_at).toLocaleDateString()
                                  : "—"}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex justify-end gap-2">
                                <Button
                                  data-testid={`show-details-${show.id}`}
                                  onClick={() => openShowDetails(show)}
                                  variant="outline"
                                  size="sm"
                                  aria-label={`View details for ${show.name}`}
                                  title="View details"
                                  disabled={loading || bulkLoading}
                                >
                                  <Info className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  data-testid={`edit-show-${show.id}`}
                                  onClick={() => handleEditShow(show)}
                                  variant="outline"
                                  size="sm"
                                  disabled={loading || bulkLoading}
                                >
                                  <Edit className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  data-testid={`delete-show-${show.id}`}
                                  onClick={() => handleDeleteShow(show.id)}
                                  variant="destructive"
                                  size="sm"
                                  disabled={loading || bulkLoading}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                {!dataLoading && shows.length === 0 && (
                  <div className="text-center py-10 text-gray-400">
                    No shows found.
                  </div>
                )}
              </div>

              {totalShowPages > 1 && (
                <Pagination>
                  <PaginationContent className="flex-wrap justify-center">
                    <PaginationItem>
                      <PaginationPrevious
                        onClick={() => {
                          if (loading || bulkLoading) return;
                          setCurrentShowPage(prev => Math.max(1, prev - 1));
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={currentShowPage === 1 || loading || bulkLoading ? "pointer-events-none opacity-50" : "cursor-pointer hover:bg-[#e50914] transition-colors"}
                      />
                    </PaginationItem>
                    {renderPaginationItems(currentShowPage, totalShowPages, setCurrentShowPage)}
                    <PaginationItem>
                      <PaginationNext
                        onClick={() => {
                          if (loading || bulkLoading) return;
                          setCurrentShowPage(prev => Math.min(totalShowPages, prev + 1));
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={currentShowPage === totalShowPages || loading || bulkLoading ? "pointer-events-none opacity-50" : "cursor-pointer hover:bg-[#e50914] transition-colors"}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              )}
            </div>

          </TabsContent>

          {/* Seasons Tab */}
          <TabsContent value="seasons" className="mt-4 sm:mt-6">
            {(() => {
              const showsWithSeasons = displayShows.filter((show) => getSeasonsByShow(show.id).length > 0);
              showsWithSeasons.sort((showA, showB) => {
                const latestSeasonDate = (showId) => Math.max(
                  ...getSeasonsByShow(showId).map((season) => {
                    const createdAt = Date.parse(season.created_at);
                    return Number.isNaN(createdAt) ? 0 : createdAt;
                  }),
                );
                return latestSeasonDate(showB.id) - latestSeasonDate(showA.id);
              });

              return (
                <>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
                      <h2 className="text-xl sm:text-2xl font-bold">Manage Seasons</h2>
                      {bulkReport?.type === "seasons" && (
                        <Button
                          onClick={() => setReportDialog(true)}
                          variant="outline"
                          size="sm"
                          className="text-gray-400 hover:text-black h-8 sm:h-9"
                          disabled={loading || bulkLoading}
                        >
                          <FileText className="mr-2 h-4 w-4" />
                          View Report
                        </Button>
                      )}
                      {selectedSeasons.length > 0 && (
                        <Button
                          onClick={() => handleBulkDelete("seasons")}
                          variant="destructive"
                          size="sm"
                          className="bg-red-600 hover:bg-red-700 h-8 sm:h-9"
                          disabled={loading || bulkLoading}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete Selected ({selectedSeasons.length})
                        </Button>
                      )}
                    </div>
                    <div className="flex bg-[#1a1a1a] p-1 rounded-lg border border-gray-800 shadow-sm w-full sm:w-auto">
                      <Button
                        data-testid="add-season-btn"
                        onClick={() => setSeasonDialog(true)}
                        className="bg-[#e50914] hover:bg-[#b00710] h-9 px-4 rounded-md text-sm font-semibold transition-all active:scale-95 flex-1 sm:flex-none"
                        disabled={loading || bulkLoading}
                      >
                        <Plus className="mr-2 h-4 w-4" /> Add Season
                      </Button>
                      <Button
                        onClick={() => handleOpenBulkDialog("seasons")}
                        variant="ghost"
                        className="h-9 px-4 rounded-md text-sm font-medium hover:bg-white/10 hover:text-white transition-all active:scale-95 text-gray-300 flex-1 sm:flex-none"
                        disabled={loading || bulkLoading}
                      >
                        Bulk Upload
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-3 sm:space-y-4">
                      {dataLoading && showsWithSeasons.length === 0 ? (
                        <div className="space-y-3" role="status" aria-label="Loading seasons">
                          {Array.from({ length: 4 }, (_, index) => (
                            <div key={index} className="space-y-3 rounded-lg border border-gray-800 bg-[#1a1a1a] p-4" aria-hidden="true">
                              <Skeleton className="h-5 w-48 bg-gray-800" />
                              <Skeleton className="h-12 w-full bg-gray-800" />
                            </div>
                          ))}
                        </div>
                      ) : showsWithSeasons.length === 0 ? (
                        <div className="text-center py-8 sm:py-12">
                          <p className="text-gray-400">No seasons found. Click "Add Season" to create one.</p>
                        </div>
                      ) : (
                        showsWithSeasons.map((show) => {
                            const showSeasons = getSeasonsByShow(show.id);
                            return (
                              <div
                                key={show.id}
                                className="bg-[#1a1a1a] border border-gray-800 rounded-lg p-3 sm:p-4 overflow-hidden"
                              >
                                <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 line-clamp-1 break-words" title={show.name}>
                                  {truncateText(show.name, 50)}
                                </h3>
                                <div className="space-y-2">
                                  {showSeasons.map((season) => (
                                      <div
                                        key={season.id}
                                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 bg-[#1a1a1a] p-3 rounded border border-gray-800 group transition-all"
                                      >
                                        <div className="flex items-center gap-3 flex-1 min-w-0">
                                          <input
                                            type="checkbox"
                                            className={`h-4 w-4 rounded border-gray-700 bg-black text-[#e50914] focus:ring-[#e50914] cursor-pointer shrink-0 transition-opacity ${selectedSeasons.includes(season.id) ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                                            checked={selectedSeasons.includes(season.id)}
                                            onChange={() => {
                                              if (loading || bulkLoading) return;
                                              if (selectedSeasons.includes(season.id)) {
                                                setSelectedSeasons(selectedSeasons.filter(id => id !== season.id));
                                              } else {
                                                setSelectedSeasons([...selectedSeasons, season.id]);
                                              }
                                            }}
                                            disabled={loading || bulkLoading}
                                          />
                                          <span className="text-sm sm:text-base truncate flex-1" title={`Season ${season.season_number}${season.name ? ` - ${season.name}` : ''}`}>
                                            Season {season.season_number}
                                            {season.name && ` - ${truncateText(season.name, 30)}`}
                                          </span>
                                        </div>
                                      <div className="flex gap-2 flex-shrink-0 justify-end">
                                        <Button
                                          data-testid={`edit-season-${season.id}`}
                                          onClick={() => handleEditSeason(season)}
                                          variant="outline"
                                          size="sm"
                                          className="h-8 sm:h-9"
                                          disabled={loading || bulkLoading}
                                        >
                                          <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
                                        </Button>
                                        <Button
                                          data-testid={`delete-season-${season.id}`}
                                          onClick={() => handleDeleteSeason(season.id)}
                                          variant="destructive"
                                          size="sm"
                                          className="h-8 sm:h-9"
                                          disabled={loading || bulkLoading}
                                        >
                                          <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                                        </Button>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          })
                      )}
                    </div>

                    {totalSeasonPages > 1 && (
                      <Pagination>
                        <PaginationContent className="flex-wrap justify-center">
                          <PaginationItem>
                            <PaginationPrevious
                              onClick={() => {
                                if (loading || bulkLoading) return;
                                setCurrentSeasonPage(prev => Math.max(1, prev - 1));
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className={currentSeasonPage === 1 || loading || bulkLoading ? "pointer-events-none opacity-50" : "cursor-pointer hover:bg-[#e50914] transition-colors"}
                            />
                          </PaginationItem>
                          {renderPaginationItems(currentSeasonPage, totalSeasonPages, setCurrentSeasonPage)}
                          <PaginationItem>
                            <PaginationNext
                              onClick={() => {
                                if (loading || bulkLoading) return;
                                setCurrentSeasonPage(prev => Math.min(totalSeasonPages, prev + 1));
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className={currentSeasonPage === totalSeasonPages || loading || bulkLoading ? "pointer-events-none opacity-50" : "cursor-pointer hover:bg-[#e50914] transition-colors"}
                            />
                          </PaginationItem>
                        </PaginationContent>
                      </Pagination>
                    )}
                  </div>
                </>
              );
            })()}
          </TabsContent>

          {/* Episodes Tab */}
          <TabsContent value="episodes" className="mt-4 sm:mt-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
                <h2 className="text-xl sm:text-2xl font-bold">Manage Episodes</h2>
                {bulkReport?.type === "episodes" && (
                  <Button
                    onClick={() => setReportDialog(true)}
                    variant="outline"
                    size="sm"
                    className="text-gray-400 hover:text-black h-8 sm:h-9"
                    disabled={loading || bulkLoading}
                  >
                    <FileText className="mr-2 h-4 w-4" />
                    View Report
                  </Button>
                )}
                {selectedEpisodes.length > 0 && (
                  <Button
                    onClick={() => handleBulkDelete("episodes")}
                    variant="destructive"
                    size="sm"
                    className="bg-red-600 hover:bg-red-700 h-8 sm:h-9"
                    disabled={loading || bulkLoading}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Selected ({selectedEpisodes.length})
                  </Button>
                )}
                {episodes.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (loading || bulkLoading) return;
                      const pageItems = episodes.map(e => e.id);
                      const allSelected = pageItems.every(id => selectedEpisodes.includes(id));
                      if (allSelected) {
                        setSelectedEpisodes(selectedEpisodes.filter(id => !pageItems.includes(id)));
                      } else {
                        setSelectedEpisodes([...new Set([...selectedEpisodes, ...pageItems])]);
                      }
                    }}
                    className="text-xs text-gray-400 hover:text-black text-[13px]"
                    disabled={loading || bulkLoading}
                  >
                    {episodes.length > 0 && episodes.every(e => selectedEpisodes.includes(e.id)) ? "Deselect Page" : "Select Page"}
                  </Button>
                )}
              </div>
              <div className="flex bg-[#1a1a1a] p-1 rounded-lg border border-gray-800 shadow-sm w-full sm:w-auto">
                <Button
                  data-testid="add-episode-btn"
                  onClick={() => setEpisodeDialog(true)}
                  className="bg-[#e50914] hover:bg-[#b00710] h-9 px-4 rounded-md text-sm font-semibold transition-all active:scale-95 flex-1 sm:flex-none"
                  disabled={loading || bulkLoading}
                >
                  <Plus className="mr-2 h-4 w-4" /> Add Episode
                </Button>
                <Button
                  onClick={() => handleOpenBulkDialog("episodes")}
                  variant="ghost"
                  className="h-9 px-4 rounded-md text-sm font-medium hover:bg-white/10 hover:text-white transition-all active:scale-95 text-gray-300 flex-1 sm:flex-none"
                  disabled={loading || bulkLoading}
                >
                  Bulk Upload
                </Button>
              </div>
            </div>
            {/* Episode mapping */}
            <div className="space-y-6">
              <div className="space-y-3 sm:space-y-4">
                {dataLoading && episodes.length === 0 && (
                  <div className="space-y-3" role="status" aria-label="Loading episodes">
                    {Array.from({ length: 5 }, (_, index) => (
                      <div key={index} className="rounded-lg border border-gray-800 bg-[#1a1a1a] p-4" aria-hidden="true">
                        <Skeleton className="mb-3 h-5 w-1/3 bg-gray-800" />
                        <Skeleton className="h-4 w-2/3 bg-gray-800" />
                      </div>
                    ))}
                  </div>
                )}
                {episodes.map((episode) => {
                    const show = displayShows.find((s) => s.id === episode.show_id);
                    const season = displaySeasons.find((s) => s.id === episode.season_id);
                    return (
                      <div
                        key={episode.id}
                        className="bg-[#1a1a1a] border border-gray-800 rounded-lg p-3 sm:p-4 overflow-hidden group transition-all"
                      >
                        <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
                          <div className="flex-1 min-w-0 w-full">
                            <div className="flex items-center gap-3 mb-1">
                              <input
                                type="checkbox"
                                className={`h-4 w-4 rounded border-gray-700 bg-black text-[#e50914] focus:ring-[#e50914] cursor-pointer shrink-0 transition-opacity ${selectedEpisodes.includes(episode.id) ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                                checked={selectedEpisodes.includes(episode.id)}
                                onChange={() => {
                                  if (loading || bulkLoading) return;
                                  if (selectedEpisodes.includes(episode.id)) {
                                    setSelectedEpisodes(selectedEpisodes.filter(id => id !== episode.id));
                                  } else {
                                    setSelectedEpisodes([...selectedEpisodes, episode.id]);
                                  }
                                }}
                                disabled={loading || bulkLoading}
                              />
                              <p className="text-xs sm:text-sm text-gray-400 truncate flex-1" title={`${show?.name} - Season ${season?.season_number}`}>
                                {show?.name} - Season {season?.season_number} {season?.name && ` - ${truncateText(season?.name)}`}
                              </p>
                            </div>
                            <h3 className="text-sm sm:text-base md:text-lg font-semibold mb-2 break-words" title={`Episode ${episode.episode_number}: ${episode.title}`}>
                              Episode {episode.episode_number}: {truncateText(episode.title, 50)/*founding */}
                            </h3>
                            {episode.description && (
                              <p className="text-xs sm:text-sm text-gray-400 mb-2 break-words line-clamp-2">
                                {episode.description}
                              </p>
                            )}
                            <p className="text-xs sm:text-sm text-gray-500 truncate" title={episode.video_url}>
                              URL: {truncateText(episode.video_url, 60)}
                            </p>
                          </div>
                          <div className="flex gap-2 flex-shrink-0">
                            <Button
                              data-testid={`edit-episode-${episode.id}`}
                              onClick={() => handleEditEpisode(episode)}
                              variant="outline"
                              size="sm"
                              className="h-8 sm:h-9"
                              disabled={loading || bulkLoading}
                            >
                              <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
                            </Button>
                            <Button
                              data-testid={`delete-episode-${episode.id}`}
                              onClick={() => handleDeleteEpisode(episode.id)}
                              variant="destructive"
                              size="sm"
                              className="h-8 sm:h-9"
                              disabled={loading || bulkLoading}
                            >
                              <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                {!dataLoading && episodes.length === 0 && (
                  <div className="text-center py-8 sm:py-12">
                    <p className="text-gray-400">No episodes found. Click "Add Episode" to create one.</p>
                  </div>
                )}
              </div>

              {totalEpisodePages > 1 && (
                <Pagination>
                  <PaginationContent className="flex-wrap justify-center">
                    <PaginationItem>
                      <PaginationPrevious
                        onClick={() => {
                          if (loading || bulkLoading) return;
                          setCurrentEpisodePage(prev => Math.max(1, prev - 1));
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={currentEpisodePage === 1 || loading || bulkLoading ? "pointer-events-none opacity-50" : "cursor-pointer hover:bg-[#e50914] transition-colors"}
                      />
                    </PaginationItem>
                    {renderPaginationItems(currentEpisodePage, totalEpisodePages, setCurrentEpisodePage)}
                    <PaginationItem>
                      <PaginationNext
                        onClick={() => {
                          if (loading || bulkLoading) return;
                          setCurrentEpisodePage(prev => Math.min(totalEpisodePages, prev + 1));
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={currentEpisodePage === totalEpisodePages || loading || bulkLoading ? "pointer-events-none opacity-50" : "cursor-pointer hover:bg-[#e50914] transition-colors"}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              )}
            </div>
          </TabsContent>

          {/* Movies Tab */}
          <TabsContent value="movies" className="mt-4 sm:mt-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
                <h2 className="text-xl sm:text-2xl font-bold">Manage Movies</h2>
                {bulkReport?.type === "movies" && (
                  <Button
                    onClick={() => setReportDialog(true)}
                    variant="outline"
                    size="sm"
                    className="text-gray-400 hover:text-black h-8 sm:h-9"
                    disabled={loading || bulkLoading}
                  >
                    <FileText className="mr-2 h-4 w-4" />
                    View Report
                  </Button>
                )}
                {selectedMovies.length > 0 && (
                  <Button
                    onClick={() => handleBulkDelete("movies")}
                    variant="destructive"
                    size="sm"
                    className="bg-red-600 hover:bg-red-700 h-8 sm:h-9"
                    disabled={loading || bulkLoading}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Selected ({selectedMovies.length})
                  </Button>
                )}
                {movies.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (loading || bulkLoading) return;
                      const pageItems = movies.map(m => m.id);
                      const allSelected = pageItems.every(id => selectedMovies.includes(id));
                      if (allSelected) {
                        setSelectedMovies(selectedMovies.filter(id => !pageItems.includes(id)));
                      } else {
                        setSelectedMovies([...new Set([...selectedMovies, ...pageItems])]);
                      }
                    }}
                    className="text-xs text-gray-400 hover:text-black text-[13px]"
                    disabled={loading || bulkLoading}
                  >
                    {movies.length > 0 && movies.every(m => selectedMovies.includes(m.id)) ? "Deselect Page" : "Select Page"}
                  </Button>
                )}
              </div>
              <div className="flex bg-[#1a1a1a] p-1 rounded-lg border border-gray-800 shadow-sm w-full sm:w-auto">
                <Button
                  data-testid="add-movie-btn"
                  onClick={() => setMovieDialog(true)}
                  className="bg-[#e50914] hover:bg-[#b00710] h-9 px-4 rounded-md text-sm font-semibold transition-all active:scale-95 flex-1 sm:flex-none"
                  disabled={loading || bulkLoading}
                >
                  <Plus className="mr-2 h-4 w-4" /> Add Movie
                </Button>
                <Button
                  onClick={() => handleOpenBulkDialog("movies")}
                  variant="ghost"
                  className="h-9 px-4 rounded-md text-sm font-medium hover:bg-white/10 hover:text-white transition-all active:scale-95 text-gray-300 flex-1 sm:flex-none"
                  disabled={loading || bulkLoading}
                >
                  Bulk Upload
                </Button>
              </div>
            </div>

            <div className="space-y-6">
              <div className="overflow-hidden rounded-xl border border-gray-800 bg-[#151515]">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1000px] text-left">
                    <thead className="bg-[#111111] text-xs uppercase tracking-wider text-gray-500">
                      <tr>
                        <th className="px-4 py-3 font-medium">Poster</th>
                        <th className="px-4 py-3 font-medium">Title</th>
                        <th className="px-4 py-3 font-medium">Collection</th>
                        <th className="px-4 py-3 font-medium">Description</th>
                        <th className="px-4 py-3 font-medium">Duration</th>
                        <th className="px-4 py-3 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800">
                      {dataLoading && movies.length === 0 && Array.from({ length: 5 }, (_, index) => (
                        <tr key={`loading-movie-${index}`} aria-hidden="true">
                          <td className="px-4 py-3"><Skeleton className="h-16 w-12 bg-gray-800" /></td>
                          <td className="px-4 py-3"><Skeleton className="h-4 w-36 bg-gray-800" /></td>
                          <td className="px-4 py-3"><Skeleton className="h-4 w-28 bg-gray-800" /></td>
                          <td className="px-4 py-3"><Skeleton className="h-4 w-56 bg-gray-800" /></td>
                          <td className="px-4 py-3"><Skeleton className="h-4 w-16 bg-gray-800" /></td>
                          <td className="px-4 py-3"><Skeleton className="ml-auto h-8 w-20 bg-gray-800" /></td>
                        </tr>
                      ))}
                      {movies.map((movie) => {
                        const show = displayShows.find((item) => item.id === movie.show_id);
                        const posterUrl = movie.poster_url || movie.thumbnail_url;
                        return (
                          <tr key={movie.id} className="group hover:bg-white/[0.025] transition-colors">
                            <td className="px-4 py-3">
                              {posterUrl ? (
                                <img
                                  src={convertToDirectUrl(posterUrl)}
                                  alt={`${movie.title} poster`}
                                  className="h-16 w-12 rounded-md bg-gray-900 object-cover"
                                />
                              ) : (
                                <div className="flex h-16 w-12 items-center justify-center rounded-md border border-gray-800 bg-gray-900" aria-label="No poster">
                                  <Film className="h-5 w-5 text-gray-600" />
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <button
                                onClick={() => handleEditMovie(movie)}
                                className="max-w-[220px] truncate text-left text-sm font-semibold text-white hover:text-[#e50914]"
                                title={movie.title}
                              >
                                {movie.title}
                              </button>
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-sm text-gray-400">{show?.name || "Standalone movie"}</span>
                            </td>
                            <td className="max-w-[340px] px-4 py-3">
                              <p className="line-clamp-2 text-sm text-gray-400">{movie.description || "No description"}</p>
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-400">
                              {movie.duration ? formatDuration(movie.duration) : "—"}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex justify-end gap-2">
                                <Button
                                  data-testid={`movie-details-${movie.id}`}
                                  onClick={() => setSelectedMovieDetails(movie)}
                                  variant="outline"
                                  size="sm"
                                  aria-label={`View details for ${movie.title}`}
                                  title="View details"
                                  disabled={loading || bulkLoading}
                                >
                                  <Info className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  data-testid={`edit-movie-${movie.id}`}
                                  onClick={() => handleEditMovie(movie)}
                                  variant="outline"
                                  size="sm"
                                  aria-label={`Edit ${movie.title}`}
                                  disabled={loading || bulkLoading}
                                >
                                  <Edit className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  data-testid={`delete-movie-${movie.id}`}
                                  onClick={() => handleDeleteMovie(movie.id)}
                                  variant="destructive"
                                  size="sm"
                                  aria-label={`Delete ${movie.title}`}
                                  disabled={loading || bulkLoading}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                {!dataLoading && movies.length === 0 && (
                  <div className="py-10 text-center text-gray-400">
                    No movies found. Click "Add Movie" to create one.
                  </div>
                )}
              </div>

              {totalMoviePages > 1 && (
                <Pagination>
                  <PaginationContent className="flex-wrap justify-center">
                    <PaginationItem>
                      <PaginationPrevious
                        onClick={() => {
                          if (loading || bulkLoading) return;
                          setCurrentMoviePage(prev => Math.max(1, prev - 1));
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={currentMoviePage === 1 || loading || bulkLoading ? "pointer-events-none opacity-50" : "cursor-pointer hover:bg-[#e50914] transition-colors"}
                      />
                    </PaginationItem>
                    {renderPaginationItems(currentMoviePage, totalMoviePages, setCurrentMoviePage)}
                    <PaginationItem>
                      <PaginationNext
                        onClick={() => {
                          if (loading || bulkLoading) return;
                          setCurrentMoviePage(prev => Math.min(totalMoviePages, prev + 1));
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={currentMoviePage === totalMoviePages || loading || bulkLoading ? "pointer-events-none opacity-50" : "cursor-pointer hover:bg-[#e50914] transition-colors"}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;