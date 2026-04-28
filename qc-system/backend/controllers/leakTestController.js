const pool = require('../config/db');

exports.getLeakTests = async (req, res) => {
    try {
        const query = `
            SELECT 
                lt.id, lt.sequence, lt.check_time, lt.result,
                lt.date as production_date, s.name as shift_name,
                m.name as machine_name, pr.name as product_name,
                u.username as inspector_name
            FROM leak_tests lt
            JOIN shifts s ON lt.shift_id = s.id
            JOIN machines m ON lt.machine_id = m.id
            JOIN products pr ON lt.product_id = pr.id
            JOIN users u ON lt.inspector_id = u.id
            ORDER BY lt.check_time DESC
        `;
        const [rows] = await pool.query(query);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.createLeakTest = async (req, res) => {
    try {
        const { date, shift_id, machine_id, product_id, sequence, check_time, result } = req.body;
        const inspector_id = req.user.id;

        await pool.query(
            'INSERT INTO leak_tests (date, shift_id, machine_id, product_id, sequence, check_time, result, inspector_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [date, shift_id, machine_id, product_id, sequence, check_time, result, inspector_id]
        );

        res.status(201).json({ message: 'Leak Test recorded successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
