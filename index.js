const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());
app.use(cors());

mongoose.connect('mongodb://localhost:27017/startup-benefits')
  .then(() => console.log("Database Connected!"))
  .catch(err => console.error("DB Error:", err));


// User Schema (Registration)
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    isVerified: { type: Boolean, default: false } 
});

const User = mongoose.model('User', userSchema);


const dealSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    accessLevel: { type: String, enum: ['public', 'locked'], default: 'public' } 
});

const Deal = mongoose.model('Deal', dealSchema);

// --- APIs (Backend Routes) ---


app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ name, email, password: hashedPassword });
        await newUser.save();
        res.status(201).json({ message: "User Registered Successfully" });
    } catch (err) {
        res.status(400).json({ error: "Email already exists or invalid data" });
    }
});

// 2. Login API (JWT )
app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ error: "Invalid Credentials" });
    }
    const token = jwt.sign({ id: user._id }, 'SECRET_KEY_123', { expiresIn: '1h' });
    res.json({ token, user: { name: user.name, email: user.email } });
});

// 3. Get All Deals
app.get('/api/deals', async (req, res) => {
    const deals = await Deal.find();
    res.json(deals);
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));