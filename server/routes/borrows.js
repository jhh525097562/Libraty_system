const express = require('express');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all borrows (with filters)
router.get('/', authenticateToken, (req, res) => {
  const { status, user_id } = req.query;
  let query = `
    SELECT br.*, b.title as book_title, b.author as book_author, u.username, u.email
    FROM borrows br
    JOIN books b ON br.book_id = b.id
    JOIN users u ON br.user_id = u.id
    WHERE 1=1
  `;
  const params = [];
  
  if (status) {
    query += ' AND br.status = ?';
    params.push(status);
  }
  
  if (user_id) {
    query += ' AND br.user_id = ?';
    params.push(user_id);
  }
  
  // Non-admin users can only see their own borrows
  if (req.user.role !== 'admin') {
    query += ' AND br.user_id = ?';
    params.push(req.user.id);
  }
  
  query += ' ORDER BY br.borrow_date DESC';
  
  db.all(query, params, (err, borrows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(borrows);
  });
});

// Borrow a book
router.post('/', authenticateToken, (req, res) => {
  const { book_id, duration_days } = req.body;
  const user_id = req.user.id;
  const duration = duration_days || 14; // Default 14 days
  
  // Check book availability
  db.get('SELECT * FROM books WHERE id = ? AND available_quantity > 0', [book_id], (err, book) => {
    if (err || !book) {
      return res.status(400).json({ error: 'Book not available' });
    }
    
    // Check if user already has this book borrowed
    db.get(
      'SELECT * FROM borrows WHERE user_id = ? AND book_id = ? AND status = ?',
      [user_id, book_id, 'borrowed'],
      (err, existingBorrow) => {
        if (err || existingBorrow) {
          return res.status(400).json({ error: 'You already have this book borrowed' });
        }
        
        // Create borrow record
        const borrowDate = new Date();
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + duration);
        
        db.run(
          `INSERT INTO borrows (book_id, user_id, borrow_date, due_date, status) 
           VALUES (?, ?, ?, ?, ?)`,
          [book_id, user_id, borrowDate.toISOString(), dueDate.toISOString(), 'borrowed'],
          function(err) {
            if (err) {
              return res.status(400).json({ error: err.message });
            }
            
            // Update book availability
            db.run(
              'UPDATE books SET available_quantity = available_quantity - 1 WHERE id = ?',
              [book_id],
              (err) => {
                if (err) {
                  return res.status(500).json({ error: err.message });
                }
                res.json({ id: this.lastID, message: 'Book borrowed successfully' });
              }
            );
          }
        );
      }
    );
  });
});

// Return a book
router.put('/:id/return', authenticateToken, (req, res) => {
  db.get('SELECT * FROM borrows WHERE id = ?', [req.params.id], (err, borrow) => {
    if (err || !borrow) {
      return res.status(404).json({ error: 'Borrow record not found' });
    }
    
    // Check permission (admin or owner)
    if (req.user.role !== 'admin' && borrow.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    
    if (borrow.status === 'returned') {
      return res.status(400).json({ error: 'Book already returned' });
    }
    
    const returnDate = new Date();
    
    db.run(
      'UPDATE borrows SET return_date = ?, status = ? WHERE id = ?',
      [returnDate.toISOString(), 'returned', req.params.id],
      (err) => {
        if (err) {
          return res.status(400).json({ error: err.message });
        }
        
        // Update book availability
        db.run(
          'UPDATE books SET available_quantity = available_quantity + 1 WHERE id = ?',
          [borrow.book_id],
          (err) => {
            if (err) {
              return res.status(500).json({ error: err.message });
            }
            res.json({ message: 'Book returned successfully' });
          }
        );
      }
    );
  });
});

// Get statistics (admin only)
router.get('/stats', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  
  const stats = {};
  
  db.get('SELECT COUNT(*) as total FROM books', [], (err, row) => {
    stats.totalBooks = row.total;
    
    db.get('SELECT SUM(available_quantity) as available FROM books', [], (err, row) => {
      stats.availableBooks = row.available || 0;
      
      db.get('SELECT COUNT(*) as total FROM users', [], (err, row) => {
        stats.totalUsers = row.total;
        
        db.get("SELECT COUNT(*) as borrowed FROM borrows WHERE status = 'borrowed'", [], (err, row) => {
          stats.activeBorrows = row.borrowed;
          
          db.get(`
            SELECT COUNT(*) as overdue 
            FROM borrows 
            WHERE status = 'borrowed' AND due_date < datetime('now')
          `, [], (err, row) => {
            stats.overdueBorrows = row.overdue;
            
            db.all(`
              SELECT b.category_name, COUNT(br.id) as count
              FROM borrows br
              JOIN (SELECT b.id, c.name as category_name FROM books b 
                    JOIN categories c ON b.category_id = c.id) b 
              ON br.book_id = b.id
              GROUP BY b.category_name
              ORDER BY count DESC
              LIMIT 5
            `, [], (err, rows) => {
              stats.topCategories = rows;
              res.json(stats);
            });
          });
        });
      });
    });
  });
});

module.exports = router;
