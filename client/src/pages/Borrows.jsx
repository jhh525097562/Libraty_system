import { useState, useEffect } from 'react';
import { History, RotateCcw, Filter } from 'lucide-react';
import { borrowsAPI } from '../api';
import { useAuth } from '../App';

export default function Borrows() {
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    loadBorrows();
  }, [statusFilter]);

  const loadBorrows = async () => {
    try {
      const data = await borrowsAPI.getAll(statusFilter);
      setBorrows(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReturn = async (id) => {
    try {
      await borrowsAPI.return(id);
      alert('归还成功！');
      loadBorrows();
    } catch (err) {
      alert(err.message);
    }
  };

  const isOverdue = (dueDate) => {
    return new Date(dueDate) < new Date();
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-900">借阅记录</h1>
        
        {user?.role === 'admin' && (
          <div className="flex items-center gap-2">
            <Filter size={20} className="text-gray-400" />
            <select
              className="input w-full sm:w-48"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">全部状态</option>
              <option value="borrowed">借阅中</option>
              <option value="returned">已归还</option>
            </select>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-600 border-t-transparent"></div>
        </div>
      ) : borrows.length > 0 ? (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left p-4 text-sm font-medium text-gray-500">图书</th>
                  <th className="text-left p-4 text-sm font-medium text-gray-500">用户</th>
                  <th className="text-left p-4 text-sm font-medium text-gray-500">借阅日期</th>
                  <th className="text-left p-4 text-sm font-medium text-gray-500">应还日期</th>
                  <th className="text-left p-4 text-sm font-medium text-gray-500">状态</th>
                  <th className="text-left p-4 text-sm font-medium text-gray-500">操作</th>
                </tr>
              </thead>
              <tbody>
                {borrows.map((borrow) => (
                  <tr key={borrow.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="p-4">
                      <div>
                        <p className="font-medium text-gray-900">{borrow.book_title}</p>
                        <p className="text-sm text-gray-500">作者：{borrow.book_author}</p>
                      </div>
                    </td>
                    <td className="p-4">
                      <div>
                        <p className="font-medium text-gray-900">{borrow.username}</p>
                        <p className="text-sm text-gray-500">{borrow.email}</p>
                      </div>
                    </td>
                    <td className="p-4 text-sm text-gray-600">
                      {new Date(borrow.borrow_date).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-sm">
                      <span className={isOverdue(borrow.due_date) && borrow.status === 'borrowed' ? 'text-red-600 font-medium' : 'text-gray-600'}>
                        {new Date(borrow.due_date).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                        borrow.status === 'borrowed' 
                          ? isOverdue(borrow.due_date) 
                            ? 'bg-red-100 text-red-700' 
                            : 'bg-blue-100 text-blue-700' 
                          : 'bg-green-100 text-green-700'
                      }`}>
                        {borrow.status === 'borrowed' && isOverdue(borrow.due_date) ? '逾期' : (borrow.status === 'borrowed' ? '借阅中' : '已归还')}
                      </span>
                    </td>
                    <td className="p-4">
                      {borrow.status === 'borrowed' && (user?.role === 'admin' || user?.id === borrow.user_id) && (
                        <button
                          onClick={() => handleReturn(borrow.id)}
                          className="btn btn-primary text-sm flex items-center gap-1"
                        >
                          <RotateCcw size={16} />
                          归还
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="card text-center py-12">
          <History className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">暂无借阅记录</p>
        </div>
      )}
    </div>
  );
}
