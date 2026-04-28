const pool = require('../config/db');

exports.getProducts = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM products');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getMachines = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM machines');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getShifts = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM shifts');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getProblems = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM problem_types');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getTechnicians = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM technicians');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
