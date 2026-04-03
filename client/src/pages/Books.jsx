import { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, BookOpen, X } from 'lucide-react';
import { booksAPI, categoriesAPI, borrowsAPI } from '../api';
import { useAuth } from '../App';

export default function Books() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [formData, setFormData] = useState({
    title: '', author: '', isbn: '', category_id: '', total_quantity: 1, description: ''
  });
  const { user } = useAuth();

  useEffect(() => {
    loadData();
  }, [search, selectedCategory]);

  const loadData = async () => {
    try {
      const [booksData, categoriesData] = await Promise.all([
        booksAPI.getAll(search, selectedCategory),
        categoriesAPI.getAll()
      ]);
      setBooks(booksData);
      setCategories(categoriesData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingBook) {
        await booksAPI.update(editingBook.id, formData);
      } else {
        await booksAPI.create(formData);
      }
      setShowModal(false);
      setEditingBook(null);
      setFormData({ title: '', author: '', isbn: '', category_id: '', total_quantity: 1, description: '' });
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleEdit = (book) => {
    setEditingBook(book);
    setFormData({
      title: book.title,
      author: book.author,
      isbn: book.isbn || '',
      category_id: book.category_id || '',
      total_quantity: book.total_quantity,
      description: book.description || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('确定要删除这本书吗？')) return;
    try {
      await booksAPI.delete(id);
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleBorrow = async (bookId) => {
    try {
      await borrowsAPI.borrow(bookId);
      alert('借阅成功！');
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-900">图书管理</h1>
        {user?.role === 'admin' && (
          <button onClick={() => setShowModal(true)} className="btn btn-primary flex items-center gap-2">
            <Plus size={20} />
            添加图书
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="搜索图书..."
              className="input pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="input w-full sm:w-48"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="">全部分类</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Books Grid */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-600 border-t-transparent"></div>
        </div>
      ) : books.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {books.map((book) => (
            <div key={book.id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2 bg-primary-100 rounded-lg">
                  <BookOpen className="w-5 h-5 text-primary-600" />
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  book.available_quantity > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {book.available_quantity > 0 ? '可借' : '已借出'}
                </span>
              </div>
              
              <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">{book.title}</h3>
              <p className="text-sm text-gray-500 mb-2">{book.author}</p>
              <p className="text-xs text-gray-400 mb-3">{book.category_name}</p>
              
              <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                <span>ISBN: {book.isbn || '-'}</span>
                <span>{book.available_quantity}/{book.total_quantity} 可借</span>
              </div>

              <div className="flex gap-2">
                {user?.role !== 'admin' && book.available_quantity > 0 && (
                  <button
                    onClick={() => handleBorrow(book.id)}
                    className="btn btn-primary flex-1 text-sm"
                  >
                    借阅
                  </button>
                )}
                {user?.role === 'admin' && (
                  <>
                    <button onClick={() => handleEdit(book)} className="btn btn-secondary flex-1 text-sm">
                      <Edit size={16} className="inline mr-1" />
                      编辑
                    </button>
                    <button onClick={() => handleDelete(book.id)} className="btn btn-secondary text-sm text-red-600 hover:bg-red-50">
                      <Trash2 size={16} />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card text-center py-12">
          <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">暂无图书</p>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-lg font-semibold">{editingBook ? '编辑图书' : '添加图书'}</h2>
              <button onClick={() => { setShowModal(false); setEditingBook(null); }} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <div>
                <label className="label">书名 *</label>
                <input
                  type="text"
                  className="input"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="label">作者 *</label>
                <input
                  type="text"
                  className="input"
                  value={formData.author}
                  onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="label">ISBN</label>
                <input
                  type="text"
                  className="input"
                  value={formData.isbn}
                  onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
                />
              </div>
              <div>
                <label className="label">分类</label>
                <select
                  className="input"
                  value={formData.category_id}
                  onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                >
                  <option value="">选择分类</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">数量</label>
                <input
                  type="number"
                  min="1"
                  className="input"
                  value={formData.total_quantity}
                  onChange={(e) => setFormData({ ...formData, total_quantity: parseInt(e.target.value) })}
                />
              </div>
              <div>
                <label className="label">描述</label>
                <textarea
                  className="input"
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => { setShowModal(false); setEditingBook(null); }} className="btn btn-secondary flex-1">
                  取消
                </button>
                <button type="submit" className="btn btn-primary flex-1">
                  {editingBook ? '更新' : '创建'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
