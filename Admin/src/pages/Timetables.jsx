import React, { useState, useEffect } from 'react';
import { userRequest } from "../requestMethods";
import { 
  FaSearch, FaCheckCircle, FaClock, FaTrash, 
  FaEnvelope, FaSun, FaMoon, FaEye, FaTimes, FaSync, 
  FaExclamationCircle, FaChevronLeft, FaChevronRight,
  FaWhatsapp, FaFileCsv, FaFilePdf
} from 'react-icons/fa';

const AdminTimetables = () => {
  const [timetables, setTimetables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // 'all' | 'pending' | 'sent'
  const [selectedItem, setSelectedItem] = useState(null);
  const [notification, setNotification] = useState(null);

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const showNotice = (text, type = "success") => {
    setNotification({ text, type });
    setTimeout(() => {
      setNotification(null);
    }, 3500);
  };

  // Normalize status (supports both 0/1 numbers and 'pending'/'sent' strings)
  const isCompletedStatus = (status) => status === "sent" || status === 1;

  // Format Kenyan phone numbers to 2547XXXXXXXX for WhatsApp links
  const formatWhatsAppNumber = (rawPhone = "") => {
    const digits = String(rawPhone).replace(/\D/g, "");
    if (!digits) return "";
    if (digits.startsWith("0")) return "254" + digits.slice(1);
    if (!digits.startsWith("254")) return "254" + digits;
    return digits;
  };

  // Fetch timetables from backend
  const fetchTimetables = async () => {
    setLoading(true);
    try {
      const res = await userRequest.get("/timetable");
      if (res.data.success) {
        setTimetables(res.data.data);
      }
    } catch (error) {
      console.error("Error fetching timetables:", error);
      showNotice("Could not load timetable requests.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTimetables();
  }, []);

  // Reset to page 1 when search term, filter, or page size changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, itemsPerPage]);

  // Mark request as Sent (1) / Pending (0)
  const handleStatusToggle = async (item) => {
    const currentlySent = isCompletedStatus(item.status);
    const newStatus = currentlySent ? 0 : 1;

    try {
      const res = await userRequest.put(`/timetable/${item._id}`, {
        status: newStatus,
        processedAt: newStatus === 1 ? new Date() : null
      });
      if (res.data.success) {
        setTimetables(prev =>
          prev.map(t => (t._id === item._id ? { ...t, status: newStatus } : t))
        );
        if (selectedItem && selectedItem._id === item._id) {
          setSelectedItem({ ...selectedItem, status: newStatus });
        }
        showNotice(`Marked as ${newStatus === 1 ? "Sent / Done" : "Pending"}`);
      }
    } catch (error) {
      console.error("Error updating status:", error);
      showNotice("Failed to update status.", "error");
    }
  };

  // Delete request
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this timetable request?")) return;
    try {
      const res = await userRequest.delete(`/timetable/${id}`);
      if (res.data.success) {
        setTimetables(prev => prev.filter(t => t._id !== id));
        if (selectedItem && selectedItem._id === id) setSelectedItem(null);
        showNotice("Timetable request deleted.");
      }
    } catch (error) {
      console.error("Error deleting timetable:", error);
      showNotice("Failed to delete request.", "error");
    }
  };

  // Format concern labels nicely
  const formatConcern = (val) => {
    const map = {
      acne: "Acne & Pimples",
      darkSpots: "Dark Spots",
      aging: "Fine Lines & Aging",
      redness: "Redness & Barrier",
      dryness: "Dryness & Dehydration",
      oiliness: "Excess Oil & Pores"
    };
    return map[val] || val;
  };

  // Filtered list (includes phone search)
  const filteredTimetables = timetables.filter((item) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      item.name?.toLowerCase().includes(q) ||
      item.email?.toLowerCase().includes(q) ||
      item.phone?.toLowerCase().includes(q) ||
      item.skinType?.toLowerCase().includes(q);

    const itemIsSent = isCompletedStatus(item.status);
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "sent" && itemIsSent) ||
      (statusFilter === "pending" && !itemIsSent);

    return matchesSearch && matchesStatus;
  });

  // Export filtered records to CSV
  const handleExportCSV = () => {
    if (filteredTimetables.length === 0) {
      showNotice("No timetable records to export.", "error");
      return;
    }

    const headers = [
      "No.",
      "Client Name",
      "Email Address",
      "WhatsApp / Phone",
      "Skin Type",
      "Skin Concerns",
      "Morning Time",
      "Evening Time",
      "Status",
      "Submitted Date"
    ];

    const escapeCsv = (value = "") => {
      const str = String(value).replace(/"/g, '""');
      return `"${str}"`;
    };

    const rows = filteredTimetables.map((item, idx) => [
      idx + 1,
      item.name || "",
      item.email || "",
      item.phone || "N/A",
      (item.skinType || "").toUpperCase(),
      (item.concerns || []).map(formatConcern).join("; "),
      item.morningTime || "07:00 AM",
      item.eveningTime || "09:00 PM",
      isCompletedStatus(item.status) ? "Sent / Done" : "Pending",
      item.createdAt ? new Date(item.createdAt).toLocaleDateString("en-KE") : ""
    ]);

    const csvContent =
      "\uFEFF" +
      [headers.map(escapeCsv).join(","), ...rows.map(r => r.map(escapeCsv).join(","))].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `Dubois_Beauty_Timetables_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showNotice(`Exported ${filteredTimetables.length} records to CSV`);
  };

  // Export filtered records to Branded PDF
  const handleExportPDF = () => {
    if (filteredTimetables.length === 0) {
      showNotice("No timetable records to export.", "error");
      return;
    }

    const printWin = window.open("", "_blank", "width=1100,height=800");
    if (!printWin) {
      showNotice("Please allow pop-ups in your browser to export PDF.", "error");
      return;
    }

    const escapeHtml = (str = "") =>
      String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

    const tableRows = filteredTimetables
      .map(
        (item, idx) => `
        <tr>
          <td style="padding:8px;border:1px solid #d6cfc2;text-align:center;">${idx + 1}</td>
          <td style="padding:8px;border:1px solid #d6cfc2;">
            <strong>${escapeHtml(item.name)}</strong><br/>
            <span style="font-size:10px;color:#555;">${escapeHtml(item.email)}</span>
          </td>
          <td style="padding:8px;border:1px solid #d6cfc2;font-weight:600;">
            ${escapeHtml(item.phone || "Not provided")}
          </td>
          <td style="padding:8px;border:1px solid #d6cfc2;text-transform:uppercase;font-weight:700;">
            ${escapeHtml(item.skinType || "N/A")}
          </td>
          <td style="padding:8px;border:1px solid #d6cfc2;">
            ${escapeHtml((item.concerns || []).map(formatConcern).join(", ") || "None")}
          </td>
          <td style="padding:8px;border:1px solid #d6cfc2;font-size:10px;">
            AM: ${escapeHtml(item.morningTime || "7:00 AM")}<br/>
            PM: ${escapeHtml(item.eveningTime || "9:00 PM")}
          </td>
          <td style="padding:8px;border:1px solid #d6cfc2;font-weight:700;color:${
            isCompletedStatus(item.status) ? "#023020" : "#92400e"
          };">
            ${isCompletedStatus(item.status) ? "Sent / Done" : "Pending"}
          </td>
        </tr>
      `
      )
      .join("");

    printWin.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Dubois Beauty — 7-Day Timetable Leads Report</title>
          <style>
            @page { size: A4 landscape; margin: 12mm; }
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              color: #023020;
              margin: 0;
              padding: 0;
            }
            .header {
              background: #023020;
              color: #fff;
              padding: 16px 22px;
              border-bottom: 4px solid #D4AF37;
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 16px;
            }
            .brand { font-family: Georgia, serif; font-size: 22px; color: #D4AF37; margin: 0; letter-spacing: 2px; }
            table { width: 100%; border-collapse: collapse; font-size: 11px; }
            th {
              background: #023020;
              color: #D4AF37;
              padding: 9px 8px;
              text-align: left;
              font-size: 10px;
              text-transform: uppercase;
              letter-spacing: 1px;
              border: 1px solid #023020;
            }
            tr:nth-child(even) { background: #FAF9F6; }
            @media print {
              body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <h1 class="brand">DUBOIS BEAUTY</h1>
              <div style="font-size:10px;letter-spacing:2px;text-transform:uppercase;margin-top:3px;">
                7-Day Skincare Timetable Client Leads
              </div>
            </div>
            <div style="text-align:right;font-size:11px;color:#D4AF37;">
              <div><strong>Total Exported:</strong> ${filteredTimetables.length} Clients</div>
              <div><strong>Filter:</strong> ${escapeHtml(statusFilter.toUpperCase())}</div>
              <div><strong>Date:</strong> ${new Date().toLocaleDateString("en-KE")}</div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th style="width:35px;text-align:center;">#</th>
                <th>Client Name & Email</th>
                <th>WhatsApp / Phone</th>
                <th>Skin Type</th>
                <th>Concerns</th>
                <th>Schedule</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>${tableRows}</tbody>
          </table>

          <script>
            window.onload = function() {
              setTimeout(function() { window.print(); }, 250);
            };
          </script>
        </body>
      </html>
    `);
    printWin.document.close();
  };

  // Pagination Calculations
  const totalItems = filteredTimetables.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
  const paginatedTimetables = filteredTimetables.slice(startIndex, endIndex);

  const pendingCount = timetables.filter(t => !isCompletedStatus(t.status)).length;
  const sentCount = timetables.filter(t => isCompletedStatus(t.status)).length;

  return (
    <div className="min-h-screen bg-[#FAF9F6] pt-28 pb-16 px-4 sm:px-6 lg:px-10 relative">
      {/* Custom Built-In Notification Toast */}
      {notification && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-sm shadow-2xl border text-xs font-bold uppercase tracking-wider transition-all ${
            notification.type === "error"
              ? "bg-red-900 text-white border-red-400"
              : "bg-[#023020] text-[#D4AF37] border-[#D4AF37]"
          }`}
        >
          {notification.type === "error" ? <FaExclamationCircle /> : <FaCheckCircle />}
          <span>{notification.text}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        {/* Top Header + Export Buttons */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
          <div>
            <span className="text-[#D4AF37] text-xs font-bold tracking-[0.25em] uppercase block mb-1">
              Dubois Admin Suite
            </span>
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-[#023020]">
              7-Day Routine Requests
            </h1>
            <p className="text-sm text-[#023020]/65 mt-1">
              Follow up with skincare leads via WhatsApp or Email and export reports anytime.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center px-4 py-3 bg-white border border-[#023020]/20 text-[#023020] rounded-sm text-xs font-bold uppercase tracking-wider hover:border-[#023020] transition-all shadow-xs"
            >
              <FaFileCsv className="mr-2 text-emerald-700 text-sm" />
              Export CSV
            </button>

            <button
              onClick={handleExportPDF}
              className="inline-flex items-center px-4 py-3 bg-[#D4AF37] text-[#023020] rounded-sm text-xs font-bold uppercase tracking-wider hover:bg-[#c49f2c] transition-all shadow-sm"
            >
              <FaFilePdf className="mr-2 text-sm" />
              Export PDF
            </button>

            <button
              onClick={fetchTimetables}
              className="inline-flex items-center px-4 py-3 bg-[#023020] text-[#D4AF37] rounded-sm text-xs font-bold uppercase tracking-wider hover:bg-[#05402a] transition-all shadow-md"
            >
              <FaSync className={`mr-2 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white p-5 rounded-sm border border-[#023020]/10 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#023020]/50">Total Requests</p>
              <p className="text-3xl font-serif font-bold text-[#023020] mt-1">{timetables.length}</p>
            </div>
            <div className="w-11 h-11 bg-[#023020]/5 text-[#023020] rounded-sm flex items-center justify-center font-serif font-bold">
              All
            </div>
          </div>

          <div className="bg-white p-5 rounded-sm border border-[#D4AF37]/40 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#023020]/50">Waiting Follow-Up</p>
              <p className="text-3xl font-serif font-bold text-[#D4AF37] mt-1">{pendingCount}</p>
            </div>
            <div className="w-11 h-11 bg-[#D4AF37]/15 text-[#023020] rounded-sm flex items-center justify-center">
              <FaClock className="text-lg" />
            </div>
          </div>

          <div className="bg-[#023020] p-5 rounded-sm border border-[#023020] shadow-sm flex items-center justify-between text-white">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]/80">Completed / Sent</p>
              <p className="text-3xl font-serif font-bold text-white mt-1">{sentCount}</p>
            </div>
            <div className="w-11 h-11 bg-[#D4AF37] text-[#023020] rounded-sm flex items-center justify-center">
              <FaCheckCircle className="text-lg" />
            </div>
          </div>
        </div>

        {/* Search, Filter & Page Size Bar */}
        <div className="bg-white p-4 rounded-sm border border-[#023020]/10 shadow-sm mb-6 flex flex-col lg:flex-row gap-4 justify-between items-center">
          <div className="relative w-full lg:w-80">
            <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#023020]/40 text-xs" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search name, phone, email, skin..."
              className="w-full pl-9 pr-4 py-2.5 bg-[#FAF9F6] border border-[#023020]/15 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-between lg:justify-end">
            {/* Status Filter Tabs */}
            <div className="flex space-x-2">
              {[
                { id: "all", label: `All (${timetables.length})` },
                { id: "pending", label: `Pending (${pendingCount})` },
                { id: "sent", label: `Sent (${sentCount})` }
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

            {/* Rows Per Page Selector */}
            <div className="flex items-center gap-2 text-xs text-[#023020]/70">
              <span className="font-semibold uppercase tracking-wider">Show:</span>
              <select
                value={itemsPerPage}
                onChange={(e) => setItemsPerPage(Number(e.target.value))}
                className="bg-[#FAF9F6] border border-[#023020]/15 rounded-sm px-2.5 py-2 text-xs font-bold text-[#023020] focus:outline-none focus:border-[#D4AF37]"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>
        </div>

        {/* Main Table */}
        <div className="bg-white rounded-sm border border-[#023020]/10 shadow-lg overflow-hidden">
          {loading ? (
            <div className="p-16 text-center text-[#023020]/60 text-sm">
              Loading timetable requests...
            </div>
          ) : paginatedTimetables.length === 0 ? (
            <div className="p-16 text-center">
              <p className="text-lg font-serif text-[#023020] mb-1">No Timetable Requests Found</p>
              <p className="text-xs text-[#023020]/60">
                Try clearing your search or switch the filter tab above.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#023020] text-[#D4AF37] text-[11px] font-bold uppercase tracking-wider">
                      <th className="py-4 px-5">#</th>
                      <th className="py-4 px-4">Client</th>
                      <th className="py-4 px-4">WhatsApp / Phone</th>
                      <th className="py-4 px-4">Skin Type</th>
                      <th className="py-4 px-4">Concerns</th>
                      <th className="py-4 px-4">Schedule</th>
                      <th className="py-4 px-4">Status</th>
                      <th className="py-4 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#023020]/10 text-sm">
                    {paginatedTimetables.map((item, idx) => {
                      const isSent = isCompletedStatus(item.status);
                      const waNumber = formatWhatsAppNumber(item.phone);
                      return (
                        <tr key={item._id} className="hover:bg-[#FAF9F6] transition-colors">
                          <td className="py-4 px-5 text-xs font-bold text-[#023020]/40">
                            {startIndex + idx + 1}
                          </td>

                          <td className="py-4 px-4">
                            <div className="font-bold text-[#023020]">{item.name}</div>
                            <div className="text-xs text-[#023020]/60">{item.email}</div>
                            <div className="text-[10px] text-[#023020]/45 mt-0.5">
                              {item.createdAt
                                ? new Date(item.createdAt).toLocaleDateString("en-KE", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric"
                                  })
                                : "Recent"}
                            </div>
                          </td>

                          <td className="py-4 px-4 whitespace-nowrap">
                            {item.phone ? (
                              <a
                                href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                                  `Hi ${item.name}! 👋 Thank you for generating your 7-Day Skincare Timetable on Dubois Beauty. Would you like us to help you order your recommended routine products?`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Chat on WhatsApp"
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 rounded-sm hover:bg-emerald-700 hover:text-white transition-colors"
                              >
                                <FaWhatsapp className="text-sm" />
                                <span>{item.phone}</span>
                              </a>
                            ) : (
                              <span className="text-xs text-[#023020]/40 italic">No phone</span>
                            )}
                          </td>

                          <td className="py-4 px-4">
                            <span className="inline-block px-2.5 py-1 bg-[#023020]/5 text-[#023020] text-xs font-bold uppercase tracking-wider rounded-sm">
                              {item.skinType || "N/A"}
                            </span>
                          </td>

                          <td className="py-4 px-4">
                            {item.concerns && item.concerns.length > 0 ? (
                              <div className="flex flex-wrap gap-1 max-w-xs">
                                {item.concerns.map((c, cIdx) => (
                                  <span
                                    key={cIdx}
                                    className="text-[11px] bg-[#D4AF37]/15 text-[#023020] font-medium px-2 py-0.5 rounded-sm"
                                  >
                                    {formatConcern(c)}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-xs text-[#023020]/40 italic">None selected</span>
                            )}
                          </td>

                          <td className="py-4 px-4 text-xs text-[#023020]/80 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <FaSun className="text-[#D4AF37]" /> {item.morningTime || "7:00 AM"}
                            </div>
                            <div className="flex items-center gap-1.5 mt-1">
                              <FaMoon className="text-[#023020]/60" /> {item.eveningTime || "9:00 PM"}
                            </div>
                          </td>

                          <td className="py-4 px-4 whitespace-nowrap">
                            <button
                              onClick={() => handleStatusToggle(item)}
                              title="Click to toggle status"
                              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-sm text-xs font-bold uppercase tracking-wider transition-all ${
                                isSent
                                  ? "bg-[#023020] text-[#D4AF37]"
                                  : "bg-amber-100 text-amber-900 hover:bg-amber-200"
                              }`}
                            >
                              {isSent ? (
                                <>
                                  <FaCheckCircle /> Sent
                                </>
                              ) : (
                                <>
                                  <FaClock /> Pending
                                </>
                              )}
                            </button>
                          </td>

                          <td className="py-4 px-5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center space-x-2">
                              <button
                                onClick={() => setSelectedItem(item)}
                                title="View & Reply"
                                className="p-2 bg-[#023020] text-[#D4AF37] rounded-sm hover:bg-[#05402a] transition-colors"
                              >
                                <FaEye className="text-xs" />
                              </button>
                              <button
                                onClick={() => handleDelete(item._id)}
                                title="Delete Request"
                                className="p-2 bg-red-50 text-red-700 rounded-sm hover:bg-red-700 hover:text-white transition-colors"
                              >
                                <FaTrash className="text-xs" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination Controls Footer */}
              <div className="px-5 py-4 bg-[#FAF9F6] border-t border-[#023020]/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-xs text-[#023020]/70">
                  Showing <span className="font-bold text-[#023020]">{startIndex + 1}</span> to{" "}
                  <span className="font-bold text-[#023020]">{endIndex}</span> of{" "}
                  <span className="font-bold text-[#023020]">{totalItems}</span> requests
                </p>

                <div className="flex items-center space-x-1.5">
                  <button
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={safeCurrentPage === 1}
                    className="px-3 py-2 rounded-sm border border-[#023020]/20 bg-white text-[#023020] text-xs font-bold uppercase tracking-wider hover:border-[#023020] disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1"
                  >
                    <FaChevronLeft className="text-[10px]" /> Prev
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((page) => {
                      return (
                        page === 1 ||
                        page === totalPages ||
                        Math.abs(page - safeCurrentPage) <= 1
                      );
                    })
                    .map((page, index, arr) => {
                      const prevPage = arr[index - 1];
                      const showEllipsis = prevPage && page - prevPage > 1;
                      return (
                        <React.Fragment key={page}>
                          {showEllipsis && (
                            <span className="px-2 text-xs text-[#023020]/40">...</span>
                          )}
                          <button
                            onClick={() => setCurrentPage(page)}
                            className={`w-8 h-8 rounded-sm text-xs font-bold transition-all ${
                              safeCurrentPage === page
                                ? "bg-[#023020] text-[#D4AF37] shadow-sm"
                                : "bg-white border border-[#023020]/15 text-[#023020] hover:border-[#D4AF37]"
                            }`}
                          >
                            {page}
                          </button>
                        </React.Fragment>
                      );
                    })}

                  <button
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={safeCurrentPage === totalPages}
                    className="px-3 py-2 rounded-sm border border-[#023020]/20 bg-white text-[#023020] text-xs font-bold uppercase tracking-wider hover:border-[#023020] disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1"
                  >
                    Next <FaChevronRight className="text-[10px]" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Customer Detail & Reply Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white max-w-lg w-full rounded-sm shadow-2xl border border-[#D4AF37]/40 overflow-hidden">
            <div className="bg-[#023020] text-white p-6 flex justify-between items-center">
              <div>
                <span className="text-[#D4AF37] text-[10px] font-bold uppercase tracking-widest block">
                  Client Skin Profile
                </span>
                <h3 className="text-2xl font-serif font-bold mt-0.5">{selectedItem.name}</h3>
              </div>
              <button
                onClick={() => setSelectedItem(null)}
                className="text-white/70 hover:text-[#D4AF37] p-1"
              >
                <FaTimes className="text-lg" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-sm">
              <div className="grid grid-cols-2 gap-4 bg-[#FAF9F6] p-4 rounded-sm border border-[#023020]/10">
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#023020]/50 block">Email</span>
                  <span className="font-semibold text-[#023020] break-all">{selectedItem.email}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#023020]/50 block">WhatsApp / Phone</span>
                  <span className="font-bold text-[#023020]">
                    {selectedItem.phone || "Not provided"}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#023020]/50 block">Skin Type</span>
                  <span className="font-bold uppercase text-[#023020]">{selectedItem.skinType}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#023020]/50 block">Routine Times</span>
                  <span className="font-semibold text-[#023020]">
                    {selectedItem.morningTime || "7:00 AM"} • {selectedItem.eveningTime || "9:00 PM"}
                  </span>
                </div>
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#023020] block mb-2">
                  Skin Concerns to Address
                </span>
                <div className="flex flex-wrap gap-2">
                  {selectedItem.concerns && selectedItem.concerns.length > 0 ? (
                    selectedItem.concerns.map((c, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-[#023020] text-[#D4AF37] text-xs font-bold rounded-sm"
                      >
                        {formatConcern(c)}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-[#023020]/50 italic">No specific concerns listed</span>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-[#023020]/10 flex flex-col sm:flex-row gap-2.5">
                {selectedItem.phone && (
                  <a
                    href={`https://wa.me/${formatWhatsAppNumber(selectedItem.phone)}?text=${encodeURIComponent(
                      `Hi ${selectedItem.name}! 👋 Your 7-Day Skincare Timetable from Dubois Beauty (${selectedItem.skinType} skin) is ready. Would you like us to help you order your recommended products?`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      if (!isCompletedStatus(selectedItem.status)) {
                        handleStatusToggle(selectedItem);
                      }
                    }}
                    className="flex-1 bg-emerald-700 text-white py-3 px-4 rounded-sm font-bold text-xs uppercase tracking-wider hover:bg-emerald-800 transition-colors flex items-center justify-center gap-2 shadow"
                  >
                    <FaWhatsapp className="text-sm" /> Follow Up on WhatsApp
                  </a>
                )}

                <a
                  href={`mailto:${selectedItem.email}?subject=${encodeURIComponent(
                    `Your 7-Day Skincare Timetable — Dubois Beauty`
                  )}&body=${encodeURIComponent(
                    `Jambo ${selectedItem.name},\n\nThank you for using the Dubois Beauty Skincare Timetable! Based on your ${selectedItem.skinType} skin profile, we would love to help you get started with your recommended routine.\n\n`
                  )}`}
                  onClick={() => {
                    if (!isCompletedStatus(selectedItem.status)) {
                      handleStatusToggle(selectedItem);
                    }
                  }}
                  className="flex-1 bg-[#D4AF37] text-[#023020] py-3 px-4 rounded-sm font-bold text-xs uppercase tracking-wider hover:bg-[#c49f2c] transition-colors flex items-center justify-center gap-2 shadow"
                >
                  <FaEnvelope /> Send Email
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminTimetables;