import React, { useState, useEffect } from "react";
import { DataGrid } from "@mui/x-data-grid";
import {
  FaUser,
  FaImage,
  FaCalendar,
  FaPhone,
  FaEnvelope,
  FaEye,
  FaTrash,
  FaStethoscope,
  FaClipboardList,
  FaAllergies,
  FaHeart,
  FaGlobeAmericas,
  FaBrain,
  FaUtensils,
  FaNotesMedical,
  FaSearch,
  FaSync,
  FaCheckCircle,
  FaClock,
  FaTimes,
  FaExclamationCircle,
  FaWhatsapp,
  FaExpand,
  FaShieldAlt,
} from "react-icons/fa";
import { userRequest } from "../requestMethods";

const ClinicAssessments = () => {
  const [assessments, setAssessments] = useState([]);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [lightboxImg, setLightboxImg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusUpdateLoading, setStatusUpdateLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [notification, setNotification] = useState(null);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 10,
  });

  const showNotice = (text, type = "success") => {
    setNotification({ text, type });
    setTimeout(() => setNotification(null), 3500);
  };

  useEffect(() => {
    fetchAssessments();
  }, []);

  const fetchAssessments = async () => {
    try {
      setLoading(true);
      const response = await userRequest.get("/clinic");
      if (response.data.success) {
        setAssessments(response.data.data || []);
      } else if (Array.isArray(response.data)) {
        setAssessments(response.data);
      }
    } catch (error) {
      console.error("Error fetching assessments:", error);
      showNotice("Could not load skin assessments.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (assessment) => {
    setSelectedAssessment(assessment);
    setOpenDialog(true);
  };

  const handleStatusUpdate = async (assessmentId, newStatus) => {
    setStatusUpdateLoading(true);
    try {
      const response = await userRequest.put(`/clinic/${assessmentId}`, {
        status: newStatus,
      });

      if (response.data.success || response.status === 200) {
        setAssessments((prev) =>
          prev.map((a) =>
            a._id === assessmentId ? { ...a, status: newStatus } : a
          )
        );
        setSelectedAssessment((prev) =>
          prev ? { ...prev, status: newStatus } : null
        );
        showNotice(`Status updated to ${newStatus.replace("_", " ").toUpperCase()}`);
      }
    } catch (error) {
      console.error("Error updating status:", error);
      showNotice("Failed to update status.", "error");
    } finally {
      setStatusUpdateLoading(false);
    }
  };

  const handleDeleteAssessment = async (assessmentId) => {
    if (
      window.confirm(
        "Are you sure you want to delete this skin assessment? This cannot be undone."
      )
    ) {
      try {
        const response = await userRequest.delete(`/clinic/${assessmentId}`);
        if (response.data.success || response.status === 200) {
          setAssessments((prev) => prev.filter((a) => a._id !== assessmentId));
          setOpenDialog(false);
          showNotice("Assessment deleted.");
        }
      } catch (error) {
        console.error("Error deleting assessment:", error);
        showNotice("Failed to delete assessment.", "error");
      }
    }
  };

  const getStatusBadge = (status) => {
    const map = {
      pending: {
        label: "Pending",
        style: "bg-amber-50 text-amber-800 border border-amber-200",
      },
      under_review: {
        label: "Under Review",
        style: "bg-[#D4AF37]/20 text-[#023020] border border-[#D4AF37]/50",
      },
      completed: {
        label: "Completed",
        style: "bg-emerald-50 text-emerald-800 border border-emerald-200",
      },
      cancelled: {
        label: "Cancelled",
        style: "bg-red-50 text-red-800 border border-red-200",
      },
    };
    return map[status] || map.pending;
  };

  const filteredAssessments = assessments.filter((a) => {
    const matchesSearch =
      a.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.phone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.skinType?.toLowerCase().includes(searchTerm.toLowerCase());

    const currentStatus = a.status || "pending";
    const matchesStatus = statusFilter === "all" || currentStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const columns = [
    {
      field: "name",
      headerName: "Client",
      flex: 1.2,
      minWidth: 210,
      renderCell: (params) => (
        <div className="flex items-center gap-3 py-1">
          <div className="w-9 h-9 bg-[#023020] text-[#D4AF37] border border-[#D4AF37]/40 rounded-sm flex items-center justify-center text-xs font-bold shrink-0">
            {params.value?.charAt(0)?.toUpperCase() || <FaUser />}
          </div>
          <div className="min-w-0">
            <div className="font-bold text-[#023020] truncate">{params.value}</div>
            <div className="text-xs text-[#023020]/60 truncate">
              {params.row.email}
            </div>
          </div>
        </div>
      ),
    },
    {
      field: "phone",
      headerName: "Phone",
      width: 145,
      renderCell: (params) => (
        <div className="flex items-center gap-2 text-[#023020]/80 text-xs font-medium">
          <FaPhone className="text-[#D4AF37]" size={11} />
          <span>{params.value || "—"}</span>
        </div>
      ),
    },
    {
      field: "skinType",
      headerName: "Skin Type",
      width: 145,
      renderCell: (params) => (
        <span className="px-2.5 py-1 bg-[#023020]/5 text-[#023020] text-xs font-bold uppercase tracking-wider rounded-sm">
          {params.value || "Not set"}
        </span>
      ),
    },
    {
      field: "concerns",
      headerName: "Concerns",
      flex: 1,
      minWidth: 200,
      renderCell: (params) => (
        <div className="flex flex-wrap gap-1">
          {params.value?.slice(0, 2).map((concern, index) => (
            <span
              key={index}
              className="px-2 py-0.5 bg-[#D4AF37]/15 text-[#023020] font-medium rounded-sm text-[11px]"
            >
              {concern}
            </span>
          ))}
          {params.value?.length > 2 && (
            <span className="px-2 py-0.5 bg-[#FAF9F6] border border-[#023020]/15 text-[#023020]/70 rounded-sm text-[11px] font-bold">
              +{params.value.length - 2}
            </span>
          )}
        </div>
      ),
    },
    {
      field: "images",
      headerName: "Photos",
      width: 90,
      renderCell: (params) => (
        <div className="flex items-center gap-1.5 text-[#023020] font-bold text-xs">
          <FaImage className="text-[#D4AF37]" size={13} />
          <span>{params.value?.length || 0}</span>
        </div>
      ),
    },
    {
      field: "status",
      headerName: "Status",
      width: 145,
      renderCell: (params) => {
        const badge = getStatusBadge(params.value || "pending");
        return (
          <span
            className={`px-3 py-1 rounded-sm text-xs font-bold uppercase tracking-wider ${badge.style}`}
          >
            {badge.label}
          </span>
        );
      },
    },
    {
      field: "createdAt",
      headerName: "Submitted",
      width: 120,
      renderCell: (params) => (
        <div className="flex items-center gap-1.5 text-[#023020]/65 text-xs">
          <FaCalendar className="text-[#D4AF37]" size={11} />
          <span>
            {params.value
              ? new Date(params.value).toLocaleDateString("en-KE", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })
              : "—"}
          </span>
        </div>
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 115,
      sortable: false,
      renderCell: (params) => (
        <button
          onClick={() => handleViewDetails(params.row)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#023020] text-[#D4AF37] rounded-sm hover:bg-[#05402a] transition-colors text-xs font-bold uppercase tracking-wider"
        >
          <FaEye size={11} />
          <span>Review</span>
        </button>
      ),
    },
  ];

  const totalCount = assessments.length;
  const pendingCount = assessments.filter(
    (a) => (a.status || "pending") === "pending"
  ).length;
  const inReviewCount = assessments.filter(
    (a) => a.status === "under_review"
  ).length;
  const completedCount = assessments.filter(
    (a) => a.status === "completed"
  ).length;

  const InfoTile = ({ icon, title, value }) => (
    <div className="flex items-start gap-3 p-3.5 bg-[#FAF9F6] rounded-sm border border-[#023020]/10">
      <div className="text-[#D4AF37] mt-0.5 shrink-0">{icon}</div>
      <div className="min-w-0">
        <div className="text-[10px] font-bold uppercase tracking-wider text-[#023020]/50">
          {title}
        </div>
        <div className="text-sm font-semibold text-[#023020] break-words mt-0.5">
          {value || "Not provided"}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF9F6] p-6 md:p-10 w-full relative">
      {notification && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-sm shadow-2xl border text-xs font-bold uppercase tracking-wider transition-all ${
            notification.type === "error"
              ? "bg-red-900 text-white border-red-400"
              : "bg-[#023020] text-[#D4AF37] border-[#D4AF37]"
          }`}
        >
          {notification.type === "error" ? (
            <FaExclamationCircle />
          ) : (
            <FaCheckCircle />
          )}
          <span>{notification.text}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 pb-6 border-b border-[#023020]/10">
          <div>
            <span className="text-[#D4AF37] text-xs font-bold tracking-[0.25em] uppercase block mb-1">
              Dermatology Desk • Dubois Beauty
            </span>
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-[#023020]">
              Skin Clinic Assessments
            </h1>
            <p className="text-sm text-[#023020]/65 mt-1">
              Review client skin photos, 6-question intake answers, safety checks, and send personalized plans.
            </p>
          </div>

          <button
            onClick={fetchAssessments}
            className="self-start sm:self-auto inline-flex items-center px-5 py-3 bg-[#023020] text-[#D4AF37] rounded-sm text-xs font-bold uppercase tracking-wider hover:bg-[#05402a] transition-all shadow-md"
          >
            <FaSync className={`mr-2 ${loading ? "animate-spin" : ""}`} />
            Refresh Cases
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-white rounded-sm p-6 shadow-sm border border-[#023020]/10 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#023020]/55">
                Total Cases
              </p>
              <p className="text-3xl font-serif font-bold text-[#023020] mt-1">
                {totalCount}
              </p>
            </div>
            <div className="w-11 h-11 bg-[#023020] text-[#D4AF37] rounded-sm flex items-center justify-center">
              <FaClipboardList className="text-lg" />
            </div>
          </div>

          <div className="bg-white rounded-sm p-6 shadow-sm border border-[#023020]/10 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#023020]/55">
                Pending Review
              </p>
              <p className="text-3xl font-serif font-bold text-amber-700 mt-1">
                {pendingCount}
              </p>
            </div>
            <div className="w-11 h-11 bg-amber-50 text-amber-700 border border-amber-200 rounded-sm flex items-center justify-center">
              <FaClock className="text-lg" />
            </div>
          </div>

          <div className="bg-white rounded-sm p-6 shadow-sm border border-[#023020]/10 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#023020]/55">
                In Progress
              </p>
              <p className="text-3xl font-serif font-bold text-[#023020] mt-1">
                {inReviewCount}
              </p>
            </div>
            <div className="w-11 h-11 bg-[#D4AF37]/20 text-[#023020] rounded-sm flex items-center justify-center">
              <FaStethoscope className="text-lg" />
            </div>
          </div>

          <div className="bg-[#023020] rounded-sm p-6 shadow-md border border-[#D4AF37]/40 flex items-center justify-between text-white">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]/80">
                Completed
              </p>
              <p className="text-3xl font-serif font-bold text-white mt-1">
                {completedCount}
              </p>
            </div>
            <div className="w-11 h-11 bg-[#D4AF37] text-[#023020] rounded-sm flex items-center justify-center">
              <FaCheckCircle className="text-lg" />
            </div>
          </div>
        </div>

        {/* Main Table Card */}
        <div className="bg-white rounded-sm shadow-md border border-[#023020]/10 overflow-hidden">
          <div className="p-5 border-b border-[#023020]/10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div className="relative w-full lg:w-96">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#023020]/40 text-xs" />
              <input
                type="text"
                placeholder="Search by client name, email, phone, or skin type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-[#FAF9F6] border border-[#023020]/15 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37] transition-colors"
              />
            </div>

            <div className="flex flex-wrap gap-2 w-full lg:w-auto">
              {[
                { id: "all", label: `All (${totalCount})` },
                { id: "pending", label: `Pending (${pendingCount})` },
                { id: "under_review", label: `In Review (${inReviewCount})` },
                { id: "completed", label: `Completed (${completedCount})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3.5 py-2.5 rounded-sm text-xs font-bold uppercase tracking-wider transition-all ${
                    statusFilter === tab.id
                      ? "bg-[#023020] text-[#D4AF37]"
                      : "bg-[#FAF9F6] text-[#023020]/70 hover:text-[#023020]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4">
            <DataGrid
              rows={filteredAssessments}
              columns={columns}
              paginationModel={paginationModel}
              onPaginationModelChange={setPaginationModel}
              pageSizeOptions={[10, 25, 50]}
              loading={loading}
              disableRowSelectionOnClick
              getRowId={(row) => row._id}
              autoHeight
              rowHeight={68}
              sx={{
                border: "none",
                fontFamily: "inherit",
                "& .MuiDataGrid-cell": {
                  borderBottom: "1px solid rgba(2, 48, 32, 0.08)",
                  display: "flex",
                  alignItems: "center",
                },
                "& .MuiDataGrid-columnHeaders": {
                  backgroundColor: "#023020",
                  color: "#D4AF37",
                  fontSize: "11px",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                },
                "& .MuiDataGrid-columnHeaderTitle": {
                  fontWeight: 700,
                },
                "& .MuiDataGrid-sortIcon, & .MuiDataGrid-menuIconButton": {
                  color: "#D4AF37",
                },
                "& .MuiDataGrid-footerContainer": {
                  backgroundColor: "#FAF9F6",
                  borderTop: "1px solid rgba(2, 48, 32, 0.1)",
                },
                "& .MuiDataGrid-row:hover": {
                  backgroundColor: "#FAF9F6",
                },
              }}
            />
          </div>
        </div>

        {/* Assessment Details Modal */}
        {openDialog && selectedAssessment && (
          <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white max-w-4xl w-full rounded-sm shadow-2xl border border-[#D4AF37]/40 overflow-hidden my-8">
              {/* Modal Header */}
              <div className="bg-[#023020] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 bg-[#D4AF37] text-[#023020] rounded-sm flex items-center justify-center font-serif font-bold text-xl shrink-0">
                    {selectedAssessment.name?.charAt(0)?.toUpperCase() || <FaUser />}
                  </div>
                  <div>
                    <span className="text-[#D4AF37] text-[10px] font-bold uppercase tracking-widest block">
                      Patient Dossier • #
                      {selectedAssessment._id?.slice(-6).toUpperCase()}
                    </span>
                    <h2 className="text-2xl font-serif font-bold text-white">
                      {selectedAssessment.name}
                    </h2>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 self-end sm:self-auto">
                  {selectedAssessment.phone && (
                    <a
                      href={`https://wa.me/${selectedAssessment.phone.replace(
                        /\D/g,
                        ""
                      )}?text=${encodeURIComponent(
                        `Jambo ${selectedAssessment.name}, this is the Dubois Skin Clinic team regarding your skin assessment.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-700 text-white rounded-sm text-xs font-bold uppercase tracking-wider hover:bg-emerald-600 transition-colors"
                    >
                      <FaWhatsapp size={14} />
                      <span>WhatsApp</span>
                    </a>
                  )}
                  <a
                    href={`mailto:${selectedAssessment.email}?subject=${encodeURIComponent(
                      `Your Personal Skin Plan — Dubois Skin Clinic`
                    )}&body=${encodeURIComponent(
                      `Jambo ${selectedAssessment.name},\n\nThank you for trusting Dubois Skin Clinic with your skin journey. After reviewing your photos and skin profile, here is your personalized skincare plan:\n\n`
                    )}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#D4AF37] text-[#023020] rounded-sm text-xs font-bold uppercase tracking-wider hover:bg-[#c49f2c] transition-colors"
                  >
                    <FaEnvelope size={12} />
                    <span>Email Plan</span>
                  </a>
                  <button
                    onClick={() => handleDeleteAssessment(selectedAssessment._id)}
                    title="Delete Assessment"
                    className="p-2 bg-red-900/60 text-red-200 rounded-sm hover:bg-red-700 hover:text-white transition-colors"
                  >
                    <FaTrash size={13} />
                  </button>
                  <button
                    onClick={() => setOpenDialog(false)}
                    className="p-2 text-white/70 hover:text-[#D4AF37] transition-colors"
                  >
                    <FaTimes size={18} />
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-6 md:p-8 max-h-[78vh] overflow-y-auto space-y-6 bg-[#FAF9F6]">
                {/* Safety Alert Banner */}
                {(selectedAssessment.isPregnantOrBreastfeeding === "yes" ||
                  selectedAssessment.usingPrescriptionCreams) && (
                  <div className="bg-[#FFF8E6] border-2 border-[#D4AF37] p-4 rounded-sm flex items-start gap-3">
                    <FaShieldAlt className="text-[#7A4A00] text-lg shrink-0 mt-0.5" />
                    <div className="text-xs text-[#2A220F] space-y-1">
                      <p className="font-black uppercase tracking-wider text-[#7A4A00]">
                        Safety Check Alert — Review Before Recommending Actives
                      </p>
                      {selectedAssessment.isPregnantOrBreastfeeding === "yes" && (
                        <p>
                          <strong>Pregnant / Breastfeeding:</strong> Yes (avoid Retinol & strong exfoliating acids).
                        </p>
                      )}
                      {selectedAssessment.usingPrescriptionCreams && (
                        <p>
                          <strong>Prescription Creams:</strong>{" "}
                          {selectedAssessment.usingPrescriptionCreams}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Status Management Bar */}
                <div className="bg-white p-5 rounded-sm border border-[#023020]/10 shadow-xs">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#D4AF37] block">
                        Review Progress
                      </span>
                      <h3 className="text-base font-serif font-bold text-[#023020]">
                        Update Case Status
                      </h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {["pending", "under_review", "completed", "cancelled"].map(
                        (status) => {
                          const isActive =
                            (selectedAssessment.status || "pending") === status;
                          return (
                            <button
                              key={status}
                              disabled={statusUpdateLoading}
                              onClick={() =>
                                handleStatusUpdate(selectedAssessment._id, status)
                              }
                              className={`px-3.5 py-2 rounded-sm text-xs font-bold uppercase tracking-wider transition-all ${
                                isActive
                                  ? "bg-[#023020] text-[#D4AF37] shadow"
                                  : "bg-[#FAF9F6] border border-[#023020]/15 text-[#023020]/70 hover:border-[#D4AF37]"
                              }`}
                            >
                              {status.replace("_", " ")}
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>
                </div>

                {/* Uploaded Skin Photos */}
                <div className="bg-white p-6 rounded-sm border border-[#023020]/10 shadow-xs">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#023020] mb-4 flex items-center gap-2">
                    <FaImage className="text-[#D4AF37]" />
                    Submitted Skin Photos ({selectedAssessment.images?.length || 0})
                  </h3>
                  {selectedAssessment.images?.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {selectedAssessment.images.map((image, index) => (
                        <div
                          key={index}
                          onClick={() => setLightboxImg(image)}
                          className="group relative border border-[#023020]/15 rounded-sm overflow-hidden cursor-pointer shadow-xs"
                        >
                          <img
                            src={image}
                            alt={`Skin view ${index + 1}`}
                            className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-[#023020]/0 group-hover:bg-[#023020]/30 transition-colors flex items-center justify-center">
                            <span className="opacity-0 group-hover:opacity-100 bg-[#023020] text-[#D4AF37] p-2 rounded-sm text-xs">
                              <FaExpand />
                            </span>
                          </div>
                          <div className="bg-[#023020] text-[#D4AF37] text-[10px] font-bold uppercase tracking-wider py-1.5 text-center">
                            Photo {index + 1}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[#023020]/50 italic">
                      No photos attached to this case.
                    </p>
                  )}
                </div>

                {/* Client Details & 6-Question Intake Grid */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-white p-6 rounded-sm border border-[#023020]/10 shadow-xs space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#023020] mb-3 flex items-center gap-2">
                      <FaUser className="text-[#D4AF37]" />
                      Client Information
                    </h3>
                    <InfoTile
                      icon={<FaUser size={13} />}
                      title="Full Name"
                      value={selectedAssessment.name}
                    />
                    <InfoTile
                      icon={<FaEnvelope size={13} />}
                      title="Email Address"
                      value={selectedAssessment.email}
                    />
                    <InfoTile
                      icon={<FaPhone size={13} />}
                      title="Phone Number"
                      value={selectedAssessment.phone}
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <InfoTile
                        icon={<FaCalendar size={13} />}
                        title="Age Range"
                        value={
                          selectedAssessment.ageBracket
                            ? `${selectedAssessment.ageBracket} yrs`
                            : selectedAssessment.age
                        }
                      />
                      <InfoTile
                        icon={<FaStethoscope size={13} />}
                        title="Skin Type"
                        value={selectedAssessment.skinType}
                      />
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-sm border border-[#023020]/10 shadow-xs space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#023020] mb-3 flex items-center gap-2">
                      <FaClipboardList className="text-[#D4AF37]" />
                      6-Question Intake & Safety
                    </h3>
                    <InfoTile
                      icon={<FaStethoscope size={13} />}
                      title="Q1. 1-Hour Wash Test"
                      value={selectedAssessment.washTest}
                    />
                    <InfoTile
                      icon={<FaShieldAlt size={13} />}
                      title="Q2. Sensitivity (Sting/Burn/Itch)"
                      value={selectedAssessment.sensitivity}
                    />
                    <InfoTile
                      icon={<FaShieldAlt size={13} />}
                      title="Q6. Pregnant / Breastfeeding"
                      value={selectedAssessment.isPregnantOrBreastfeeding?.replace(
                        /_/g,
                        " "
                      )}
                    />
                    <InfoTile
                      icon={<FaAllergies size={13} />}
                      title="Allergies"
                      value={selectedAssessment.allergies || "None reported"}
                    />
                    <InfoTile
                      icon={<FaNotesMedical size={13} />}
                      title="Prescription Creams"
                      value={
                        selectedAssessment.usingPrescriptionCreams ||
                        "None reported"
                      }
                    />
                  </div>
                </div>

                {/* Skin Concerns, Current Routine & Extra Notes */}
                <div className="bg-white p-6 rounded-sm border border-[#023020]/10 shadow-xs space-y-5">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#023020] mb-3">
                      Q3. Reported Skin Concerns (
                      {selectedAssessment.concerns?.length || 0})
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedAssessment.concerns?.length > 0 ? (
                        selectedAssessment.concerns.map((concern, index) => (
                          <span
                            key={index}
                            className="px-3 py-1.5 bg-[#023020] text-[#D4AF37] text-xs font-bold rounded-sm"
                          >
                            {concern}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-[#023020]/50 italic">
                          None specified
                        </span>
                      )}
                    </div>
                  </div>

                  {selectedAssessment.currentRoutine && (
                    <div className="pt-4 border-t border-[#023020]/10">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#023020] mb-2 flex items-center gap-2">
                        <FaNotesMedical className="text-[#D4AF37]" />
                        Q4. Current Skincare Products & Hair Oils
                      </h3>
                      <p className="text-sm text-[#023020]/85 bg-[#FAF9F6] p-4 rounded-sm border border-[#023020]/10 leading-relaxed">
                        {selectedAssessment.currentRoutine}
                      </p>
                    </div>
                  )}

                  {selectedAssessment.notes && (
                    <div className="pt-4 border-t border-[#023020]/10">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#023020] mb-2 flex items-center gap-2">
                        <FaHeart className="text-[#D4AF37]" />
                        Client Notes
                      </h3>
                      <p className="text-sm text-[#023020]/85 bg-[#FAF9F6] p-4 rounded-sm border border-[#023020]/10 leading-relaxed">
                        {selectedAssessment.notes}
                      </p>
                    </div>
                  )}

                  {(selectedAssessment.environment ||
                    selectedAssessment.stressLevel ||
                    selectedAssessment.diet ||
                    selectedAssessment.goals) && (
                    <div className="pt-4 border-t border-[#023020]/10 grid sm:grid-cols-2 gap-3">
                      {selectedAssessment.environment && (
                        <InfoTile
                          icon={<FaGlobeAmericas size={13} />}
                          title="Environment / Area"
                          value={selectedAssessment.environment}
                        />
                      )}
                      {selectedAssessment.stressLevel && (
                        <InfoTile
                          icon={<FaBrain size={13} />}
                          title="Stress Level"
                          value={selectedAssessment.stressLevel}
                        />
                      )}
                      {selectedAssessment.diet && (
                        <InfoTile
                          icon={<FaUtensils size={13} />}
                          title="Usual Diet"
                          value={selectedAssessment.diet}
                        />
                      )}
                      {selectedAssessment.goals && (
                        <InfoTile
                          icon={<FaHeart size={13} />}
                          title="Skin Goals"
                          value={selectedAssessment.goals}
                        />
                      )}
                    </div>
                  )}
                </div>

                {/* Expert Notes & Recommendations */}
                {(selectedAssessment.expertNotes ||
                  selectedAssessment.recommendations?.length > 0) && (
                  <div className="bg-[#023020] text-white p-6 rounded-sm border border-[#D4AF37]/40 space-y-4">
                    <h3 className="text-sm font-serif font-bold text-[#D4AF37]">
                      Dermatologist Notes & Recommendations
                    </h3>
                    {selectedAssessment.expertNotes && (
                      <p className="text-sm text-white/90 bg-white/5 p-4 rounded-sm border border-[#D4AF37]/20">
                        {selectedAssessment.expertNotes}
                      </p>
                    )}
                    {selectedAssessment.recommendations?.length > 0 && (
                      <div className="grid sm:grid-cols-2 gap-3">
                        {selectedAssessment.recommendations.map((rec, index) => (
                          <div
                            key={index}
                            className="bg-white/5 p-4 rounded-sm border border-[#D4AF37]/20"
                          >
                            <div className="font-bold text-[#D4AF37] text-sm">
                              {rec.product}
                            </div>
                            <div className="text-[10px] uppercase tracking-wider text-white/60 mb-1">
                              {rec.category}
                            </div>
                            <p className="text-xs text-white/85">{rec.reason}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Fullscreen Photo Lightbox */}
        {lightboxImg && (
          <div
            onClick={() => setLightboxImg(null)}
            className="fixed inset-0 z-[60] bg-black/85 flex items-center justify-center p-4 cursor-zoom-out"
          >
            <button
              onClick={() => setLightboxImg(null)}
              className="absolute top-6 right-6 text-white hover:text-[#D4AF37] text-2xl"
            >
              <FaTimes />
            </button>
            <img
              src={lightboxImg}
              alt="Enlarged skin view"
              className="max-h-[88vh] max-w-[92vw] object-contain rounded-sm border-2 border-[#D4AF37]"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ClinicAssessments;