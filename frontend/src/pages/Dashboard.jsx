import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const Dashboard = ({ token, setToken }) => {
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  
  // Search State
  const [searchQuery, setSearchQuery] = useState('');

  // Form State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [packageId, setPackageId] = useState(1);
  
  // Decide if current session user is admin
  // Since we don't persist user obj, we check the list or decode token.
  // Ideally backend returns "me" info, but here we can check the first user if role = 'admin' etc.
  // A better way is to decode the JWT token on client side or store user in localStorage on login.
  // For simplicity, let's decode the base64 token parts: ID:ROLE:TIME:SALT
  const getRoleFromToken = () => {
      try {
          const decoded = atob(token);
          const parts = decoded.split(':');
          return parts[1] || 'user';
      } catch (e) {
          return 'user';
      }
  };
  const userRole = getRoleFromToken();
  const isAdmin = userRole === 'admin';

  useEffect(() => {
    if (activeTab === 'users') {
      fetchUsers();
    }
  }, [activeTab, searchQuery]); // Refetch on search

  const fetchUsers = async () => {
    try {
      let url = '/api/users';
      if (searchQuery) {
          url += `?username=${searchQuery}`;
      }
      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(response.data);
    } catch (error) {
      toast.error('获取用户列表失败');
      if (error.response?.status === 401) setToken(null);
    }
  };

  const handleLogout = () => {
    setToken(null);
    toast.info('已退出登录');
  };

  const openAddModal = () => {
    setEditMode(false);
    setUsername('');
    setPassword('');
    setExpiryDate('');
    setPackageId(1);
    setShowModal(true);
  };
  
  const openEditModal = (user) => {
    setEditMode(true);
    setCurrentUser(user);
    setUsername(user.username);
    setPassword(''); // Password not pre-filled for security
    setExpiryDate(user.expiry_date ? user.expiry_date.substring(0, 16) : ''); // Format for datetime-local
    setPackageId(user.package_id);
    setShowModal(true);
  };

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Strict Validation
    if (!username || !packageId || !expiryDate || (!editMode && !password)) {
        toast.error('所有字段都是必填项');
        return;
    }

    try {
      const payload = {
        username,
        role: 'user',
        package_id: packageId,
        expiry_date: expiryDate ? expiryDate.replace('T', ' ') : null
      };
      
      if (!editMode) {
        payload.password = password;
        await axios.post('/api/users', payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('用户创建成功');
      } else {
        if (password) payload.password = password;
        await axios.put(`/api/users/${currentUser.id}`, payload, {
           headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('用户更新成功');
      }
      setShowModal(false);
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || '操作失败');
    }
  };

  const confirmDelete = (user) => {
      setUserToDelete(user);
      setShowDeleteModal(true);
  };

  const executeDelete = async () => {
      if (!userToDelete) return;
      try {
          await axios.delete(`/api/users/${userToDelete.id}`, {
              headers: { Authorization: `Bearer ${token}` }
          });
          toast.success('用户已删除');
          fetchUsers();
          setShowDeleteModal(false);
          setUserToDelete(null);
      } catch (error) {
          toast.error('删除失败');
      }
  };

  return (
    <div className="flex h-screen bg-gray-100 font-sans">
      {/* Sidebar - Same */}
      <aside className="w-64 bg-white border-r border-gray-200">
        <div className="h-16 flex items-center justify-center border-b border-gray-200">
          <h1 className="text-xl font-bold text-indigo-600">Longmao 管理后台</h1>
        </div>
        <nav className="mt-6 px-4 space-y-2">
          <button
            onClick={() => setActiveTab('users')}
            className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${activeTab === 'users' ? 'bg-indigo-50 text-indigo-600 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <svg className="w-5 h-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
            用户管理
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center px-4 py-3 rounded-lg text-red-500 hover:bg-red-50 transition-colors mt-auto"
          >
            <svg className="w-5 h-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            退出登录
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-gray-800">用户列表</h2>
            <div className="flex space-x-4">
                {isAdmin && (
                    <div className="relative">
                        <input 
                            type="text" 
                            placeholder="搜索用户名..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                        <svg className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                )}
                {isAdmin && (
                    <button
                    onClick={openAddModal}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg shadow-md transition-transform active:scale-95 flex items-center"
                    >
                    <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                    添加用户
                    </button>
                )}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-gray-600 uppercase text-xs font-semibold">
                <tr>
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">用户名</th>
                  <th className="px-6 py-4">角色</th>
                  <th className="px-6 py-4">套餐 ID</th>
                  <th className="px-6 py-4">到期时间</th>
                  <th className="px-6 py-4">API Key</th>
                  <th className="px-6 py-4 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-gray-500">#{user.id}</td>
                    <td className="px-6 py-4 font-medium text-gray-900">{user.username}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${user.role === 'admin' ? 'bg-purple-100 text-purple-600' : 'bg-green-100 text-green-600'}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500">{user.package_id}</td>
                    <td className="px-6 py-4 text-gray-500">
                        {user.expiry_date ? (
                            <span className={new Date(user.expiry_date) < new Date() ? 'text-red-500 font-bold' : 'text-gray-600'}>
                                {user.expiry_date}
                            </span>
                        ) : '-'}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-gray-400 truncate max-w-[150px]" title={user.api_key}>
                      {user.api_key || '-'}
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                       {/* Only Admin can edit/delete, or maybe user can edit themselves if required, but usually admin only */}
                       {isAdmin && user.role !== 'admin' && (
                           <>
                            <button 
                                onClick={() => openEditModal(user)}
                                className="text-indigo-600 hover:text-indigo-800 font-medium text-sm"
                            > 编辑 </button>
                            <button 
                                onClick={() => confirmDelete(user)}
                                className="text-red-600 hover:text-red-800 font-medium text-sm"
                            > 删除 </button>
                           </>
                       )}
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                    <tr>
                        <td colSpan="7" className="px-6 py-12 text-center text-gray-400">
                            暂无用户。
                        </td>
                    </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-8 transform transition-all scale-100">
            <h3 className="text-xl font-bold text-gray-800 mb-6">{editMode ? '编辑用户' : '创建新用户'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">用户名 <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  required
                  disabled={editMode} // Username immutable for simplicity
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">密码 <span className="text-red-500">*</span> {editMode && '(留空保持不变)'}</label>
                <input
                  type="text"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  required={!editMode}
                  placeholder={editMode ? "新密码" : ""}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">套餐 ID <span className="text-red-500">*</span></label>
                    <input
                      type="number"
                      value={packageId}
                      onChange={(e) => setPackageId(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      required
                    />
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">到期时间 <span className="text-red-500">*</span></label>
                    <input
                      type="datetime-local"
                      value={expiryDate}
                      onChange={(e) => setExpiryDate(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      required
                    />
                 </div>
              </div>

              <div className="flex justify-end space-x-3 mt-8">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium shadow-md"
                >
                  {editMode ? '保存修改' : '创建用户'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 transform transition-all scale-100 text-center">
                <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                    <svg className="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                </div>
                <h3 className="text-lg font-bold text-gray-800 mb-2">确认删除?</h3>
                <p className="text-gray-500 mb-6">该操作无法撤销，确定要删除用户 <b>{userToDelete?.username}</b> 吗？</p>
                <div className="flex justify-center space-x-3">
                    <button
                        type="button"
                        onClick={() => setShowDeleteModal(false)}
                        className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium"
                    >
                        取消
                    </button>
                    <button
                        type="button"
                        onClick={executeDelete}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium shadow-md"
                    >
                        确认删除
                    </button>
                </div>
            </div>
          </div>
      )}
    </div>
  );
};

export default Dashboard;
