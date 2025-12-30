const express = require('express');
const mongoose = require('mongoose');
const methodOverride = require('method-override');
const path = require('path');
const Person = require('./models/Person');

const app = express();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

// View Engine
app.set('view engine', 'ejs');

// Database Connection
mongoose.connect('mongodb://127.0.0.1:27017/rightdoctor')
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('Could not connect to MongoDB', err));

// Routes

// Home redirect
app.get('/', (req, res) => {
    res.redirect('/person');
});

// GET /person: Displays a table with a list of people
app.get('/person', async (req, res) => {
    try {
        const people = await Person.find({});
        res.render('index', { people });
    } catch (e) {
        res.status(500).send(e.message);
    }
});

// Helper route to display the create form
app.get('/person/new', (req, res) => {
    res.render('create');
});

// POST /person: Creates a single person
app.post('/person', async (req, res) => {
    try {
        await Person.create(req.body);
        res.redirect('/person');
    } catch (e) {
        console.error(e);
        res.render('create', { error: 'Error creating person', person: req.body });
    }
});

// Helper route to display the edit form
app.get('/person/:id/edit', async (req, res) => {
    try {
        const person = await Person.findById(req.params.id);
        if (!person) return res.status(404).send('Person not found');
        res.render('edit', { person });
    } catch (e) {
        res.status(500).send(e.message);
    }
});

// PUT /person/:id: Edits and updates a person
app.put('/person/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await Person.findByIdAndUpdate(id, req.body, { runValidators: true, new: true });
        res.redirect('/person');
    } catch (e) {
        // In a real app we'd handle validation errors better
        const person = await Person.findById(req.params.id);
        res.render('edit', { person, error: 'Error updating person' });
    }
});

// Helper route to display the delete confirmation page
app.get('/person/:id/delete', async (req, res) => {
    try {
        const person = await Person.findById(req.params.id);
        if (!person) return res.status(404).send('Person not found');
        res.render('delete', { person });
    } catch (e) {
        res.status(500).send(e.message);
    }
});

// DELETE /person/:id: Deletes a person
app.delete('/person/:id', async (req, res) => {
    try {
        await Person.findByIdAndDelete(req.params.id);
        res.redirect('/person');
    } catch (e) {
        res.status(500).send(e.message);
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
