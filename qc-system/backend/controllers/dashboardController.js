const pool = require('../config/db');

exports.getStats = async (req, res) => {
    try {
        const [problemTotal] = await pool.query('SELECT SUM(quantity) as total FROM qc_details');
        const [leakTestCount] = await pool.query('SELECT COUNT(*) as total FROM leak_tests WHERE result = "NG"');
        const [reportCount] = await pool.query('SELECT COUNT(*) as total FROM qc_reports');

        res.json({
            total_problems: problemTotal[0].total || 0,
            total_ng_leaks: leakTestCount[0].total || 0,
            total_reports: reportCount[0].total || 0
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getCharts = async (req, res) => {
    try {
        // Problem per Machine
        const [machineProblems] = await pool.query(`
            SELECT m.name as name, SUM(qd.quantity) as value
            FROM qc_details qd
            JOIN qc_reports qr ON qd.qc_report_id = qr.id
            JOIN machines m ON qr.machine_id = m.id
            GROUP BY m.id
        `);

        // Problem per Product
        const [productProblems] = await pool.query(`
            SELECT pr.name as name, SUM(qd.quantity) as value
            FROM qc_details qd
            JOIN qc_reports qr ON qd.qc_report_id = qr.id
            JOIN products pr ON qr.product_id = pr.id
            GROUP BY pr.id
        `);

        res.json({
            problemPerMachine: machineProblems,
            problemPerProduct: productProblems
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
