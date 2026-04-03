const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, 'library.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      email TEXT,
      role TEXT DEFAULT 'user',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Categories table
  db.run(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT
    )
  `);

  // Books table
  db.run(`
    CREATE TABLE IF NOT EXISTS books (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      isbn TEXT UNIQUE,
      category_id INTEGER,
      total_quantity INTEGER DEFAULT 1,
      available_quantity INTEGER DEFAULT 1,
      description TEXT,
      cover_image TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    )
  `);

  // Borrows table
  db.run(`
    CREATE TABLE IF NOT EXISTS borrows (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      book_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      borrow_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      due_date DATETIME,
      return_date DATETIME,
      status TEXT DEFAULT 'borrowed',
      FOREIGN KEY (book_id) REFERENCES books(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // Insert default admin user (password: admin123)
  const hashedPassword = bcrypt.hashSync('admin123', 10);
  
  db.run(`INSERT OR IGNORE INTO users (username, password, email, role) VALUES (?, ?, ?, ?)`, 
    ['admin', hashedPassword, 'admin@library.com', 'admin']);
    
  // Insert default categories (Chinese)
  const categories = [
    ['小说', '各类小说书籍'],
    ['非虚构', '非虚构类书籍'],
    ['科学技术', '科学技术类书籍'],
    ['历史', '历史类书籍'],
    ['文学', '文学作品'],
    ['儿童', '儿童书籍'],
    ['教育', '教育类书籍'],
    ['艺术', '艺术类书籍']
  ];
  
  categories.forEach(([name, desc], index) => {
    db.run(`INSERT OR IGNORE INTO categories (id, name, description) VALUES (?, ?, ?)`, 
      [index + 1, name, desc]);
  });

  // Insert sample books (Chinese)
  const books = [
    ['红楼梦', '曹雪芹', '978-7-5322-0156-9', 1, 3, 3, '中国古典四大名著之一'],
    ['西游记', '吴承恩', '978-7-5322-0157-6', 1, 3, 3, '中国古典四大名著之一'],
    ['水浒传', '施耐庵', '978-7-5322-0158-3', 1, 3, 3, '中国古典四大名著之一'],
    ['三国演义', '罗贯中', '978-7-5322-0159-0', 1, 3, 3, '中国古典四大名著之一'],
    ['活着', '余华', '978-7-5309-2021-5', 1, 2, 2, '一部感人至深的小说'],
    ['平凡的世界', '路遥', '978-7-5304-0156-4', 1, 2, 2, '茅盾文学奖作品'],
    ['人类简史', '尤瓦尔·赫拉利', '978-7-5426-5037-3', 2, 2, 2, '从动物到上帝'],
    ['未来简史', '尤瓦尔·赫拉利', '978-7-5426-5038-0', 2, 2, 2, '从人类到神人'],
    ['时间简史', '史蒂芬·霍金', '978-7-5357-2573-5', 3, 2, 2, '探索宇宙的起源'],
    ['浪潮之巅', '吴军', '978-7-1154-2871-3', 4, 2, 2, 'IT行业兴衰史'],
    ['失控', '凯文·凯利', '978-7-5354-7086-7', 4, 2, 2, '全人类的最终命运'],
    ['万历十五年', '黄仁宇', '978-7-5322-1514-6', 5, 2, 2, '明代历史的转折点'],
    ['显微镜下的大明', '马伯庸', '978-7-5322-5548-7', 5, 2, 2, '明代基层政治故事'],
    ['围城', '钱钟书', '978-7-5322-1597-0', 6, 3, 3, '中国现代文学经典'],
    ['我们仨', '杨绛', '978-7-5322-4904-2', 6, 2, 2, '温馨的家庭回忆'],
    ['三体', '刘慈欣', '978-7-5356-7074-9', 7, 3, 3, '亚洲雨果奖获奖作品'],
    ['流浪地球', '刘慈欣', '978-7-5356-7906-5', 7, 2, 2, '科幻小说'],
    ['少年王阳明', '王勉', '978-7-5322-1234-5', 8, 2, 2, '王阳明传记']
  ];
  
  books.forEach(([title, author, isbn, category_id, total, available, description]) => {
    db.run(`INSERT OR IGNORE INTO books (title, author, isbn, category_id, total_quantity, available_quantity, description) VALUES (?, ?, ?, ?, ?, ?, ?)`, 
      [title, author, isbn, category_id, total, available, description]);
  });
});

module.exports = db;