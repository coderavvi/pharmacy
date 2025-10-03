require('dotenv').config();
const express = require('express');
const cors = require('cors');

const session = require('express-session');
const app = express();

const {
  database,
  bcrypt,
  generateToken,
  generateRefreshToken,
  requireRole,
} = require('./auth');

// Session-based authentication middleware
function requireAuth(req, res, next) {
  if (req.session && req.session.user) {
    req.user = req.session.user;
    return next();
  }
  return res.status(401).json({ message: 'Not authenticated' });
}

app.use(
  cors({
    origin: 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'sessionsecret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 1 week
      sameSite: 'lax',
    },
  })
);

app.get('/', (req, res) => {
  res.json({ message: 'Pharmacy Inventory API running.' });
});

// Auth: Login (session-based)
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: 'Email and password required' });
  database.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
    if (err) return res.status(500).json({ message: 'DB error' });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    if (!bcrypt.compareSync(password, user.password))
      return res.status(401).json({ message: 'Invalid credentials' });
    req.session.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
    const { password: _, ...userData } = user;
    res.json({ role: user.role, user: userData });
  });
});

// Auth: Logout (session-based)
app.post('/api/auth/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.json({ message: 'Logged out' });
  });
});

// Example protected route (for testing session)
app.get('/api/auth/me', (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ message: 'Not authenticated' });
  }
  res.json({ user: req.session.user });
});

// Example protected route (for testing)
// Example protected route (for testing session auth)
app.get('/api/protected', requireAuth, (req, res) => {
  res.json({ message: 'You are authenticated', user: req.user });
});

const Joi = require('joi');

// Admin: delete staff user
app.delete('/api/users/:id', requireAuth, requireRole('admin'), (req, res) => {
  const userId = req.params.id;
  // Prevent admin from deleting themselves or other admins
  database.get('SELECT * FROM users WHERE id = ?', [userId], (err, user) => {
    if (err) return res.status(500).json({ message: 'DB error' });
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') {
      return res.status(403).json({ message: 'Cannot delete admin user' });
    }
    database.run('DELETE FROM users WHERE id = ?', [userId], function (err) {
      if (err) return res.status(500).json({ message: 'DB error' });
      res.json({ message: 'Staff deleted' });
    });
  });
});

app.post('/api/users', requireAuth, requireRole('admin'), (req, res) => {
  const schema = Joi.object({
    name: Joi.string().required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    role: Joi.string().valid('staff').required(),
  });
  const { error, value } = schema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  const hashed = bcrypt.hashSync(value.password, 10);
  database.run(
    'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
    [value.name, value.email, hashed, value.role],
    function (err) {
      if (err) return res.status(400).json({ message: 'Email already exists' });
      database.get(
        'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
        [this.lastID],
        (err, user) => {
          if (err) return res.status(500).json({ message: 'DB error' });
          res.json({ message: 'User created', user });
        }
      );
    }
  );
});

app.get('/api/users', requireAuth, requireRole('admin'), (req, res) => {
  database.all(
    'SELECT id, name, email, role, created_at FROM users',
    [],
    (err, users) => {
      if (err) return res.status(500).json({ message: 'DB error' });
      res.json({ users });
    }
  );
});

// --- DRUGS (Admin) ---
app.post('/api/drugs', requireAuth, requireRole('admin'), (req, res) => {
  const schema = Joi.object({
    name: Joi.string().required(),
    category: Joi.string().allow(''),
    dosage: Joi.string().allow(''),
    stock: Joi.number().integer().min(0).required(),
    unit: Joi.string().allow(''),
    expiry_date: Joi.date().required(),
  });
  const { error, value } = schema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  database.run(
    'INSERT INTO drugs (name, category, dosage, stock, unit, expiry_date) VALUES (?, ?, ?, ?, ?, ?)',
    [value.name, value.category, value.dosage, value.stock, value.unit, value.expiry_date],
    function (err) {
      if (err) return res.status(500).json({ message: 'DB error' });
      database.get(
        'SELECT * FROM drugs WHERE id = ?',
        [this.lastID],
        (err, drug) => {
          if (err) return res.status(500).json({ message: 'DB error' });
          res.json({ message: 'Drug added', drug });
        }
      );
    }
  );
});

app.put('/api/drugs/:id', requireAuth, requireRole('admin'), (req, res) => {
  const schema = Joi.object({
    name: Joi.string().required(),
    category: Joi.string().allow(''),
    dosage: Joi.string().allow(''),
    stock: Joi.number().integer().min(0).required(),
    unit: Joi.string().allow(''),
    expiry_date: Joi.date().required(),
  });
  const { error, value } = schema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  database.run(
    'UPDATE drugs SET name=?, category=?, dosage=?, stock=?, unit=?, expiry_date=? WHERE id=?',
    [
      value.name,
      value.category,
      value.dosage,
      value.stock,
      value.unit,
      value.expiry_date,
      req.params.id,
    ],
    function (err) {
      if (err) return res.status(500).json({ message: 'DB error' });
      database.get(
        'SELECT * FROM drugs WHERE id = ?',
        [req.params.id],
        (err, drug) => {
          if (err) return res.status(500).json({ message: 'DB error' });
          res.json({ message: 'Drug updated', drug });
        }
      );
    }
  );
});

app.delete('/api/drugs/:id', requireAuth, requireRole('admin'), (req, res) => {
  database.run(
    'DELETE FROM drugs WHERE id = ?',
    [req.params.id],
    function (err) {
      if (err) return res.status(500).json({ message: 'DB error' });
      res.json({ message: 'Drug deleted' });
    }
  );
});

app.get('/api/drugs', requireAuth, (req, res) => {
  database.all('SELECT * FROM drugs', [], (err, drugs) => {
    if (err) return res.status(500).json({ message: 'DB error' });
    res.json({ drugs });
  });
});

// --- REQUESTS ---
// Staff: create request
app.post('/api/requests', requireAuth, requireRole('staff'), (req, res) => {
  const schema = Joi.object({
    drug_id: Joi.number().integer().required(),
    quantity_requested: Joi.number().integer().min(1).required(),
  });
  const { error, value } = schema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  database.run(
    'INSERT INTO requests (staff_id, drug_id, quantity_requested) VALUES (?, ?, ?)',
    [req.user.id, value.drug_id, value.quantity_requested],
    function (err) {
      if (err) return res.status(500).json({ message: 'DB error' });
      database.get(
        'SELECT * FROM requests WHERE id = ?',
        [this.lastID],
        (err, request) => {
          if (err) return res.status(500).json({ message: 'DB error' });
          res.json({ message: 'Request submitted', request });
        }
      );
    }
  );
});

// Admin: view all requests, staff: view own requests
app.get('/api/requests', requireAuth, (req, res) => {
  if (req.user.role === 'admin') {
    database.all(
      `
        SELECT r.*, u.name as staff_name, d.name as drug_name, d.dosage as drug_dosage
        FROM requests r
        LEFT JOIN users u ON r.staff_id = u.id
        LEFT JOIN drugs d ON r.drug_id = d.id
      `,
      [],
      (err, requests) => {
        if (err) return res.status(500).json({ message: 'DB error' });
        res.json({ requests });
      }
    );
  } else if (req.user.role === 'staff') {
    database.all(
      `
        SELECT r.*, u.name as staff_name, d.name as drug_name, d.dosage as drug_dosage
        FROM requests r
        LEFT JOIN users u ON r.staff_id = u.id
        LEFT JOIN drugs d ON r.drug_id = d.id
        WHERE r.staff_id = ?
      `,
      [req.user.id],
      (err, requests) => {
        if (err) return res.status(500).json({ message: 'DB error' });
        res.json({ requests });
      }
    );
  } else {
    res.status(403).json({ message: 'Forbidden' });
  }
});

// Admin: approve/reject request
app.put('/api/requests/:id', requireAuth, requireRole('admin'), (req, res) => {
  const schema = Joi.object({
    status: Joi.string().valid('approved', 'rejected', 'processing').required(),
  });
  const { error, value } = schema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  database.run(
    'UPDATE requests SET status=? WHERE id=?',
    [value.status, req.params.id],
    function (err) {
      if (err) return res.status(500).json({ message: 'DB error' });
      database.get(
        `SELECT r.*, u.name as staff_name, d.name as drug_name, d.dosage as drug_dosage
            FROM requests r
            LEFT JOIN users u ON r.staff_id = u.id
            LEFT JOIN drugs d ON r.drug_id = d.id
            WHERE r.id=?`,
        [req.params.id],
        (err, request) => {
          if (err) return res.status(500).json({ message: 'DB error' });
          res.json({ message: 'Request updated', request });
        }
      );
    }
  );
});

// --- DISPENSES ---
// Staff: dispense drug
app.post('/api/dispenses', requireAuth, requireRole('staff'), (req, res) => {
  const schema = Joi.object({
    drug_id: Joi.number().integer().required(),
    patient_name: Joi.string().required(),
    quantity_dispensed: Joi.number().integer().min(1).required(),
    cost: Joi.number().min(0).required(),
  });
  const { error, value } = schema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  // Check stock first
  database.get(
    'SELECT stock FROM drugs WHERE id = ?',
    [value.drug_id],
    (err, drug) => {
      if (err) return res.status(500).json({ message: 'DB error' });
      if (!drug) return res.status(404).json({ message: 'Drug not found' });
      if (Number(drug.stock) < value.quantity_dispensed) {
        return res.status(400).json({ message: 'Not enough stock' });
      }
      // Proceed to dispense and update stock
      database.run(
        'INSERT INTO dispenses (staff_id, drug_id, patient_name, quantity_dispensed, cost) VALUES (?, ?, ?, ?, ?)',
        [
          req.user.id,
          value.drug_id,
          value.patient_name,
          value.quantity_dispensed,
          value.cost,
        ],
        function (err) {
          if (err) return res.status(500).json({ message: 'DB error' });
          // Decrement stock
          database.run(
            'UPDATE drugs SET stock = stock - ? WHERE id = ?',
            [value.quantity_dispensed, value.drug_id],
            function (err2) {
              if (err2) return res.status(500).json({ message: 'DB error' });
              database.get(
                'SELECT * FROM dispenses WHERE id = ?',
                [this.lastID],
                (err, dispense) => {
                  if (err) return res.status(500).json({ message: 'DB error' });
                  res.json({ message: 'Drug dispensed', dispense });
                }
              );
            }
          );
        }
      );
    }
  );
});

// Admin: view all dispenses, staff: view own dispenses
app.get('/api/dispenses', requireAuth, (req, res) => {
  if (req.user.role === 'admin') {
    database.all('SELECT * FROM dispenses', [], (err, dispenses) => {
      if (err) return res.status(500).json({ message: 'DB error' });
      res.json({ dispenses });
    });
  } else if (req.user.role === 'staff') {
    database.all(
      'SELECT * FROM dispenses WHERE staff_id = ?',
      [req.user.id],
      (err, dispenses) => {
        if (err) return res.status(500).json({ message: 'DB error' });
        res.json({ dispenses });
      }
    );
  } else {
    res.status(403).json({ message: 'Forbidden' });
  }
});

// --- REPORTS ---
// Admin: dispensed drugs report
app.get(
  '/api/reports/dispensed',
  requireAuth,
  requireRole('admin'),
  (req, res) => {
    database.all('SELECT * FROM dispenses', [], (err, report) => {
      if (err) return res.status(500).json({ message: 'DB error' });
      res.json({ report });
    });
  }
);

// Admin: billing report
app.get(
  '/api/reports/billing',
  requireAuth,
  requireRole('admin'),
  (req, res) => {
    database.all(
      'SELECT created_at, drug_id, patient_name, cost FROM dispenses',
      [],
      (err, report) => {
        if (err) return res.status(500).json({ message: 'DB error' });
        res.json({ report });
      }
    );
  }
);

// --- Centralized error handler ---
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
