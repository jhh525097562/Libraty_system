const express = require('express');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all books (with optional search)
router.get('/', (req, res) => {
  const { search, category_id } = req.query;
  let query = `
    SELECT b.*, c.name as category_name 
    FROM books b 
    LEFT JOIN categories c ON b.category_id = c.id
    WHERE 1=1
  `;
  const params = [];
  
  if (search) {
    query += ' AND (b.title LIKE ? OR b.author LIKE ? OR b.isbn LIKE ?)';
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm, searchTerm);
  }
  
  if (category_id) {
    query += ' AND b.category_id = ?';
    params.push(category_id);
  }
  
  db.all(query, params, (err, books) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(books);
  });
});

// Get single book
router.get('/:id', (req, res) => {
  db.get(`
    SELECT b.*, c.name as category_name 
    FROM books b 
    LEFT JOIN categories c ON b.category_id = c.id
    WHERE b.id = ?
  `, [req.params.id], (err, book) => {
    if (err || !book) {
      return res.status(404).json({ error: 'Book not found' });
    }
    res.json(book);
  });
});

// Create book (admin only)
router.post('/', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  
  const { title, author, isbn, category_id, total_quantity, description, cover_image } = req.body;
  
  db.run(
    `INSERT INTO books (title, author, isbn, category_id, total_quantity, available_quantity, description, cover_image) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [title, author, isbn, category_id, total_quantity || 1, total_quantity || 1, description, cover_image],
    function(err) {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      res.json({ id: this.lastID, title, author });
    }
  );
});

// Update book (admin only)
router.put('/:id', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  
  const { title, author, isbn, category_id, total_quantity, description, cover_image } = req.body;
  
  db.run(
    `UPDATE books SET title = ?, author = ?, isbn = ?, category_id = ?, 
     total_quantity = ?, available_quantity = ?, description = ?, cover_image = ?
     WHERE id = ?`,
    [title, author, isbn, category_id, total_quantity, total_quantity, description, cover_image, req.params.id],
    function(err) {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      res.json({ message: 'Book updated successfully' });
    }
  );
});

// Delete book (admin only)
router.delete('/:id', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  
  db.run('DELETE FROM books WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    res.json({ message: 'Book deleted successfully' });
  });
});

module.exports = router;
