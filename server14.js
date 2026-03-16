const express = require('express');
const mongoose = require('mongoose');
const methodOverride = require('method-override');
require('dotenv').config(); 

const app = express();

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method')); 

mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/productDB')
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('Connection error:', err));

const Product = mongoose.model('Product', {
    name: String,
    price: Number,
    category: String
});

const User = mongoose.model('User', {
    name: String,
    email : String,
    age: Number,
    isActive: { type: Boolean, default: true }
});

app.get('/add-product', (req, res) => {
    res.render('addProduct');
});

app.post('/products', async (req, res) => {
    try {
        await Product.create(req.body);
        res.redirect('/products-list'); 
    } catch (err) {
        res.status(500).send("Error saving product");
    }
});

app.get('/products-list', async (req, res) => {
    try {
        const products = await Product.find();
        res.render('viewProduct', { products });
    } catch (err) {
        res.status(500).send("Error fetching products");
    }
});

app.get('/products/edit/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).send("Product not found");
        res.render('editProduct', { product });
    } catch (err) {
        res.status(400).send("Invalid ID format");
    }
});

app.put('/products/:id', async (req, res) => {
    try {
        await Product.findByIdAndUpdate(req.params.id, req.body);
        res.redirect('/products-list');
    } catch (err) {
        res.status(500).send("Error updating product");
    }
});

app.delete('/products/:id', async (req, res) => {
    try {
        await Product.findByIdAndDelete(req.params.id);
        res.redirect('/products-list');
    } catch (err) {
        res.status(500).send("Error deleting product");
    }
});


app.get("/user", (req, res) => {
    res.render("addUser");
});
app.post("/users", async (req, res) => {
    try {
        const user = new User({
            name: req.body.name,
            email: req.body.email,
            age: req.body.age,
            isActive: req.body.isActive === "true"
        });

        await user.save();

        res.redirect("/users/active");
    } catch (err) {
        res.status(500).send("Error adding user");
    }
});

app.get('/users/active', async (req, res) => {
    try {
        const activeUsers = await User.find({ isActive: true });
        res.render('users', { users: activeUsers, title: "Active Users" });
    } catch (err) {
        res.status(500).send("Error fetching active users");
    }
});

app.get('/users/age/:min', async (req, res) => {
    try {
        const minAge = parseInt(req.params.min);
        const users = await User.find({ age: { $gt: minAge } });
        res.render('users', { users: users, title: `Users older than ${minAge}` });
    } catch (err) {
        res.status(500).send("Error fetching users by age");
    }
});

app.delete("/users/:id", async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.id);
        res.redirect("/users/active");
    } catch (err) {
        res.status(500).send("Error deleting user");
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`listening port ${PORT}`)
});