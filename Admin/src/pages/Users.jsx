import { useEffect, useState } from 'react';
import { DataGrid } from '@mui/x-data-grid';
import { userRequest } from "../requestMethods";
import { 
  FaTrash, FaEdit, FaSearch, FaUserPlus, FaUsers, 
  FaUserShield, FaCheckCircle, FaTimes, FaExclamationCircle, FaSync 
} from 'react-icons/fa';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all'); // 'all' | 'Admin' | 'User'
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 10,
  });

  // Modal & Notification States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'User',
    password: ''
  });
  const [notification, setNotification] = useState(null);

  const showNotice = (text, type = "success") => {
    setNotification({ text, type });
    setTimeout(() => setNotification(null), 3500);
  };

  // Fetch all users
  const getUsers = async () => {
    try {
      setLoading(true);
      const res = await userRequest.get("/users");
      const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setUsers(list);
    } catch (error) {
      console.error("Error fetching users:", error);
      showNotice("Could not load users.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getUsers();
  }, []);

  // Open modal for Add or Edit
  const openAddModal = () => {
    setEditingUser(null);
    setFormData({ name: '', email: '', phone: '', role: 'User', password: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setFormData({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      role: user.role || 'User',
      password: ''
    });
    setIsModalOpen(true);
  };

  // Save User (Create or Update)
  const handleSaveUser = async (e) => {
    e.preventDefault();
    try {
      if (editingUser) {
        const payload = {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          role: formData.role,
          ...(formData.password ? { password: formData.password } : {})
        };
        const res = await userRequest.put(`/users/${editingUser._id}`, payload);
        const updated = res.data?.data || { ...editingUser, ...payload };
        setUsers((prev) => prev.map((u) => (u._id === editingUser._id ? updated : u)));
        showNotice("User details updated.");
      } else {
        const res = await userRequest.post("/auth/register", formData);
        const created = res.data?.data || res.data;
        if (created && created._id) {
          setUsers((prev) => [created, ...prev]);
        } else {
          getUsers();
        }
        showNotice("New user created.");
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving user:", error);
      showNotice(error.response?.data?.message || "Failed to save user.", "error");
    }
  };

  // Delete User
  const handleDeleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to remove this user?")) return;
    try {
      await userRequest.delete(`/users/${id}`);
      setUsers((prev) => prev.filter((u) => u._id !== id));
      showNotice("User removed.");
    } catch (error) {
      console.error("Error deleting user:", error);
      showNotice("Failed to delete user.", "error");
    }
  };

  const columns = [
    {
      field: "_id",
      headerName: "ID",
      width: 100,
      renderCell: (params) => (
        <span className="text-xs font-mono text-[#023020]/50">
          #{params.value?.slice(-6).toUpperCase()}
        </span>
      )
    },
    {
      field: "name",
      headerName: "Customer / Member",
      flex: 1,
      minWidth: 200,
      renderCell: (params) => (
        <div className="flex items-center space-x-3 py-1">
          <div className="w-9 h-9 bg-[#023020] text-[#D4AF37] border border-[#D4AF37]/40 rounded-sm flex items-center justify-center text-xs font-bold shrink-0">
            {params.row.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <span className="font-semibold text-[#023020]">{params.row.name || "Unnamed"}</span>
        </div>
      )
    },
    {
      field: "email",
      headerName: "Email Address",
      flex: 1,
      minWidth: 220,
      renderCell: (params) => (
        <span className="text-sm text-[#023020]/80">{params.value}</span>
      )
    },
    {
      field: "phone",
      headerName: "Phone",
      width: 150,
      renderCell: (params) => (
        <span className="text-sm text-[#023020]/80">{params.value || "—"}</span>
      )
    },
    {
      field: "role",
      headerName: "Role",
      width: 130,
      renderCell: (params) => {
        const isAdmin = params.row.role?.toLowerCase() === 'admin' || params.row.isAdmin;
        return (
          <span
            className={`px-3 py-1 rounded-sm text-xs font-bold uppercase tracking-wider ${
              isAdmin
                ? 'bg-[#023020] text-[#D4AF37] border border-[#D4AF37]/40'
                : 'bg-[#D4AF37]/15 text-[#023020]'
            }`}
          >
            {isAdmin ? 'Admin' : 'Customer'}
          </span>
        );
      }
    },
    {
      field: "status",
      headerName: "Status",
      width: 120,
      renderCell: () => (
        <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-sm text-xs font-bold uppercase tracking-wider">
          Active
        </span>
      )
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 120,
      sortable: false,
      renderCell: (params) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => openEditModal(params.row)}
            title="Edit User"
            className="p-2 bg-[#023020] text-[#D4AF37] rounded-sm hover:bg-[#05402a] transition-colors"
          >
            <FaEdit size={12} />
          </button>
          <button
            onClick={() => handleDeleteUser(params.row._id)}
            title="Delete User"
            className="p-2 bg-red-50 text-red-700 rounded-sm hover:bg-red-700 hover:text-white transition-colors"
          >
            <FaTrash size={12} />
          </button>
        </div>
      ),
    },
  ];

  // Filter users by search term and role tab
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.phone?.toLowerCase().includes(searchTerm.toLowerCase());

    const isAdmin = user.role?.toLowerCase() === 'admin' || user.isAdmin;
    const matchesRole =
      roleFilter === 'all' ||
      (roleFilter === 'Admin' && isAdmin) ||
      (roleFilter === 'User' && !isAdmin);

    return matchesSearch && matchesRole;
  });

  const adminCount = users.filter((u) => u.role?.toLowerCase() === 'admin' || u.isAdmin).length;
  const customerCount = users.length - adminCount;

  return (
    <div className="min-h-screen bg-[#FAF9F6] p-6 md:p-10 w-full relative">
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
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 pb-6 border-b border-[#023020]/10">
          <div>
            <span className="text-[#D4AF37] text-xs font-bold tracking-[0.25em] uppercase block mb-1">
              Dubois Admin Suite
            </span>
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-[#023020]">
              Users & Customers
            </h1>
            <p className="text-sm text-[#023020]/65 mt-1">
              Manage registered shoppers, staff accounts, and admin permissions.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={getUsers}
              className="inline-flex items-center px-4 py-3 border border-[#023020]/20 bg-white text-[#023020] rounded-sm text-xs font-bold uppercase tracking-wider hover:border-[#023020] transition-all"
            >
              <FaSync className={`mr-2 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              onClick={openAddModal}
              className="inline-flex items-center px-5 py-3 bg-[#023020] text-[#D4AF37] rounded-sm text-xs font-bold uppercase tracking-wider hover:bg-[#05402a] transition-all shadow-md"
            >
              <FaUserPlus className="mr-2" />
              Add User
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-white rounded-sm shadow-sm p-6 border border-[#023020]/10 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#023020]/55">Total Accounts</p>
              <p className="text-3xl font-serif font-bold text-[#023020] mt-1">{users.length}</p>
            </div>
            <div className="w-11 h-11 bg-[#023020] text-[#D4AF37] rounded-sm flex items-center justify-center">
              <FaUsers />
            </div>
          </div>

          <div className="bg-white rounded-sm shadow-sm p-6 border border-[#023020]/10 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#023020]/55">Customers</p>
              <p className="text-3xl font-serif font-bold text-[#023020] mt-1">{customerCount}</p>
            </div>
            <div className="w-11 h-11 bg-[#D4AF37]/20 text-[#023020] rounded-sm flex items-center justify-center font-serif font-bold">
              C
            </div>
          </div>

          <div className="bg-white rounded-sm shadow-sm p-6 border border-[#023020]/10 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#023020]/55">Administrators</p>
              <p className="text-3xl font-serif font-bold text-[#023020] mt-1">{adminCount}</p>
            </div>
            <div className="w-11 h-11 bg-[#023020] text-[#D4AF37] rounded-sm flex items-center justify-center">
              <FaUserShield />
            </div>
          </div>

          <div className="bg-[#023020] rounded-sm shadow-md p-6 border border-[#D4AF37]/40 flex items-center justify-between text-white">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]/80">Active Status</p>
              <p className="text-3xl font-serif font-bold text-white mt-1">{users.length}</p>
            </div>
            <div className="w-11 h-11 bg-[#D4AF37] text-[#023020] rounded-sm flex items-center justify-center">
              <FaCheckCircle />
            </div>
          </div>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-sm shadow-md border border-[#023020]/10 overflow-hidden">
          {/* Toolbar */}
          <div className="p-5 border-b border-[#023020]/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="relative w-full md:w-96">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#023020]/40 text-xs" />
              <input
                type="text"
                placeholder="Search by name, email, or phone..."
                className="w-full pl-9 pr-4 py-2.5 bg-[#FAF9F6] border border-[#023020]/15 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37] transition-colors"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Role Filter Tabs */}
            <div className="flex space-x-2 w-full md:w-auto">
              {[
                { id: 'all', label: `All (${users.length})` },
                { id: 'User', label: `Customers (${customerCount})` },
                { id: 'Admin', label: `Admins (${adminCount})` }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setRoleFilter(tab.id)}
                  className={`flex-1 md:flex-none px-4 py-2.5 rounded-sm text-xs font-bold uppercase tracking-wider transition-all ${
                    roleFilter === tab.id
                      ? 'bg-[#023020] text-[#D4AF37]'
                      : 'bg-[#FAF9F6] text-[#023020]/70 hover:text-[#023020]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* DataGrid */}
          <div className="p-4">
            {loading ? (
              <div className="flex flex-col justify-center items-center h-64">
                <div className="animate-spin rounded-full h-10 w-10 border-2 border-[#023020] border-t-[#D4AF37] mb-3"></div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#023020]/60">
                  Loading Users...
                </span>
              </div>
            ) : (
              <DataGrid
                getRowId={(row) => row._id}
                rows={filteredUsers}
                columns={columns}
                paginationModel={paginationModel}
                onPaginationModelChange={setPaginationModel}
                pageSizeOptions={[10, 20, 30, 50]}
                disableRowSelectionOnClick
                autoHeight
                rowHeight={60}
                sx={{
                  border: 'none',
                  fontFamily: 'inherit',
                  '& .MuiDataGrid-cell': {
                    borderBottom: '1px solid rgba(2, 48, 32, 0.08)',
                    display: 'flex',
                    alignItems: 'center',
                  },
                  '& .MuiDataGrid-columnHeaders': {
                    backgroundColor: '#023020',
                    color: '#D4AF37',
                    fontSize: '11px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                  },
                  '& .MuiDataGrid-columnHeaderTitle': {
                    fontWeight: 700,
                  },
                  '& .MuiDataGrid-sortIcon, & .MuiDataGrid-menuIconButton': {
                    color: '#D4AF37',
                  },
                  '& .MuiDataGrid-footerContainer': {
                    backgroundColor: '#FAF9F6',
                    borderTop: '1px solid rgba(2, 48, 32, 0.1)',
                  },
                  '& .MuiDataGrid-row:hover': {
                    backgroundColor: '#FAF9F6',
                  },
                }}
              />
            )}
          </div>
        </div>
      </div>

      {/* Add / Edit User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full rounded-sm shadow-2xl border border-[#D4AF37]/40 overflow-hidden">
            <div className="bg-[#023020] text-white p-6 flex justify-between items-center">
              <div>
                <span className="text-[#D4AF37] text-[10px] font-bold uppercase tracking-widest block">
                  Account Management
                </span>
                <h3 className="text-2xl font-serif font-bold mt-0.5">
                  {editingUser ? "Edit User" : "Create New User"}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-white/70 hover:text-[#D4AF37] p-1"
              >
                <FaTimes className="text-lg" />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Wanjiku Mwangi"
                  className="w-full px-3.5 py-2.5 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="e.g. wanjiku@gmail.com"
                  className="w-full px-3.5 py-2.5 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="e.g. 254712345678"
                  className="w-full px-3.5 py-2.5 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1">
                  Account Role
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37]"
                >
                  <option value="User">Customer (Standard)</option>
                  <option value="Admin">Administrator</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1">
                  {editingUser ? "New Password (leave blank to keep)" : "Password *"}
                </label>
                <input
                  type="password"
                  required={!editingUser}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 bg-[#FAF9F6] border border-[#023020]/20 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="pt-4 border-t border-[#023020]/10 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 px-4 border border-[#023020]/25 text-[#023020] rounded-sm font-bold text-xs uppercase tracking-wider hover:border-[#023020] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#023020] text-[#D4AF37] py-3 px-4 rounded-sm font-bold text-xs uppercase tracking-wider hover:bg-[#05402a] transition-colors shadow-md"
                >
                  {editingUser ? "Save Changes" : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;