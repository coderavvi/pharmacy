const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

const dbPath = path.join(__dirname, 'pharmacy.db');
const db = new sqlite3.Database(dbPath);

const adminPassword = bcrypt.hashSync('admin123', 10);

// Create tables
const schema = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT CHECK(role IN ('admin','staff')) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS drugs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  category TEXT,
  dosage TEXT,
  stock INTEGER NOT NULL,
  unit TEXT,
  expiry_date DATE NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  staff_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  drug_id INTEGER NOT NULL REFERENCES drugs(id) ON DELETE CASCADE,
  quantity_requested INTEGER NOT NULL,
  status TEXT CHECK(status IN ('pending','approved','rejected')) DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS dispenses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  staff_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  drug_id INTEGER NOT NULL REFERENCES drugs(id) ON DELETE CASCADE,
  patient_name TEXT NOT NULL,
  quantity_dispensed INTEGER NOT NULL,
  cost REAL NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT CHECK(type IN ('billing','stock')) NOT NULL,
  data TEXT NOT NULL,
  generated_by INTEGER REFERENCES users(id),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`;

db.exec(schema, (err) => {
  if (err) throw err;
  // Ensure 'unit' column exists on drugs table (migrate if needed)
  db.all("PRAGMA table_info('drugs')", (err, cols) => {
    if (err) throw err;
    const hasUnit = cols && cols.some((c) => c.name === 'unit');
    if (!hasUnit) {
      db.run("ALTER TABLE drugs ADD COLUMN unit TEXT", (err) => {
        if (err) console.warn('Could not add unit column:', err.message);
      });
    }

    // Seed admin user
  db.run(
    `INSERT OR IGNORE INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
    ['Admin', 'admin@pharmacy.com', adminPassword, 'admin'],
    (err) => {
      if (err) throw err;
      // Seed sample staff users
      const staffUsers = [
        [
          'John Doe',
          'john@pharmacy.com',
          bcrypt.hashSync('password123', 10),
          'staff',
        ],
        [
          'Jane Smith',
          'jane@pharmacy.com',
          bcrypt.hashSync('password123', 10),
          'staff',
        ],
        [
          'Alice Brown',
          'alice@pharmacy.com',
          bcrypt.hashSync('password123', 10),
          'staff',
        ],
      ];
      staffUsers.forEach((user) => {
        db.run(
          `INSERT OR IGNORE INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
          user
        );
      });
      // Seed sample drugs
      const drugs = [
        ['Paracetamol', 'Analgesic', '500mg', 100, 'tablets', '2026-12-31'],
        ['Amoxicillin', 'Antibiotic', '250mg', 50, 'capsules', '2026-06-30'],
        ['Ibuprofen', 'NSAID', '200mg', 80, 'tablets', '2027-01-15'],
        ['Cetirizine', 'Antihistamine', '10mg', 60, 'tablets', '2026-09-01'],
        ['Loratadine', 'Antihistamine', '10mg', 40, 'tablets', '2027-03-10'],
        ['Metformin', 'Antidiabetic', '500mg', 70, 'tablets', '2027-05-20'],
        ['Aspirin', 'NSAID', '100mg', 120, 'tablets', '2026-11-11'],
        ['Ciprofloxacin', 'Antibiotic', '500mg', 30, 'tablets', '2026-08-15'],
      ];
      drugs.forEach((drug) => {
        db.run(
          `INSERT OR IGNORE INTO drugs (name, category, dosage, stock, unit, expiry_date) VALUES (?, ?, ?, ?, ?, ?)`,
          drug
        );
      });
      console.log('Database initialized and seeded.');
      db.close();
    }
  );
    });
    });
