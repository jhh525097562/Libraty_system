import { useState, useEffect } from 'react';
import { BookOpen, Users, History, AlertTriangle } from 'lucide-react';
import { borrowsAPI } from '../api';
import { useAuth } from '../App';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user?.role === 'admin') {
      loadStats();
    } else {
      loadUserBorrows();
    }
  }, [user]);

  const loadStats = async () => {
    try {
      const data = await borrowsAPI.getStats();
      setStats(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadUserBorrows = async () => {
    try {
      const data = await borrowsAPI.getAll();
      setStats({ userBorrows: data });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        {user?.role === 'admin' ? '控制面板' : '我的借阅'}
      </h1>

      {user?.role === 'admin' ? (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="card flex items-center gap-4">
              <div className="p-3 bg-primary-100 rounded-xl">
                <BookOpen className="w-6 h-6 text-primary-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">图书总数</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.totalBooks || 0}</p>
              </div>
            </div>

            <div className="card flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-xl">
                <BookOpen className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">可借阅</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.availableBooks || 0}</p>
              </div>
            </div>

            <div className="card flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-xl">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">用户总数</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.totalUsers || 0}</p>
              </div>
            </div>

            <div className="card flex items-center gap-4">
              <div className="p-3 bg-orange-100 rounded-xl">
                <History className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">借阅中</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.activeBorrows || 0}</p>
              </div>
            </div>
          </div>

          {/* Overdue Alert */}
          {stats?.overdueBorrows > 0 && (
            <div className="card border-orange-200 bg-orange-50 mb-8">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-orange-600" />
                <div>
                  <p className="font-medium text-orange-800">{stats.overdueBorrows} 本逾期图书</p>
                  <p className="text-sm text-orange-600">部分图书已超过归还日期</p>
                </div>
              </div>
            </div>
          )}

          {/* Top Categories */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">热门分类</h2>
            {stats?.topCategories?.length > 0 ? (
              <div className="space-y-3">
                {stats.topCategories.map((cat, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-gray-700">{cat.category_name || '未分类'}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary-600 rounded-full"
                          style={{ width: `${(cat.count / stats.activeBorrows) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-500 w-8">{cat.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">暂无借阅数据</p>
            )}
          </div>
        </>
      ) : (
        <>
          {/* User's Borrows */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">我借阅的图书</h2>
            {stats?.userBorrows?.length > 0 ? (
              <div className="space-y-4">
                {stats.userBorrows.map((borrow) => (
                  <div key={borrow.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{borrow.book_title}</p>
                      <p className="text-sm text-gray-500">作者：{borrow.book_author}</p>
                    </div>
                    <div className="text-right">
                      <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                        borrow.status === 'borrowed' 
                          ? 'bg-blue-100 text-blue-700' 
                          : 'bg-green-100 text-green-700'
                      }`}>
                        {borrow.status === 'borrowed' ? '借阅中' : '已归还'}
                      </span>
                      <p className="text-xs text-gray-500 mt-1">
                        应还: {new Date(borrow.due_date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">您还没有借阅任何图书。</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
