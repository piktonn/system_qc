const pool = require('../config/db');

exports.getQcReports = async (req, res) => {
    try {
        const query = `
            SELECT 
                qr.id as report_id, qr.created_at, qr.date as production_date, qr.time as report_time_header,
                s.name as shift_name,
                m.name as machine_name, pr.name as product_name,
                u.username as inspector_name,
                qd.id as detail_id, qd.quantity, qd.report_time, qd.setting_time, qd.note,
                pt.name as problem_name, t.name as technician_name
            FROM qc_reports qr
            JOIN shifts s ON qr.shift_id = s.id
            JOIN machines m ON qr.machine_id = m.id
            JOIN products pr ON qr.product_id = pr.id
            JOIN users u ON qr.inspector_id = u.id
            LEFT JOIN qc_details qd ON qr.id = qd.qc_report_id
            LEFT JOIN problem_types pt ON qd.problem_id = pt.id
            LEFT JOIN technicians t ON qd.technician_id = t.id
            ORDER BY qr.created_at DESC
        `;
        const [rows] = await pool.query(query);
        
        // Group by report_id to nest details
        const reports = [];
        const reportMap = new Map();

        rows.forEach(row => {
            if (!reportMap.has(row.report_id)) {
                const newReport = {
                    id: row.report_id,
                    created_at: row.created_at,
                    production_date: row.production_date,
                    time: row.report_time_header,
                    shift_name: row.shift_name,
                    machine_name: row.machine_name,
                    product_name: row.product_name,
                    inspector_name: row.inspector_name,
                    details: []
                };
                reportMap.set(row.report_id, newReport);
                reports.push(newReport);
            }
            if (row.detail_id) {
                reportMap.get(row.report_id).details.push({
                    id: row.detail_id,
                    problem_name: row.problem_name,
                    quantity: row.quantity,
                    report_time: row.report_time,
                    setting_time: row.setting_time,
                    technician_name: row.technician_name,
                    note: row.note
                });
            }
        });

        res.json(reports);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.createQcReport = async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const { date, time, shift_id, machine_id, product_id, problems } = req.body;
        const inspector_id = req.user.id;

        // 1. Insert QC Report (Header) directly
        const [reportResult] = await connection.query(
            'INSERT INTO qc_reports (date, time, shift_id, machine_id, product_id, inspector_id) VALUES (?, ?, ?, ?, ?, ?)',
            [date, time, shift_id, machine_id, product_id, inspector_id]
        );
        const report_id = reportResult.insertId;

        // 2. Insert QC Details
        if (problems && problems.length > 0) {
            const values = problems.map(p => [
                report_id, p.problem_id, p.quantity, p.report_time, p.setting_time, p.technician_id, p.note
            ]);
            await connection.query(
                'INSERT INTO qc_details (qc_report_id, problem_id, quantity, report_time, setting_time, technician_id, note) VALUES ?',
                [values]
            );
        }

        await connection.commit();
        res.status(201).json({ message: 'QC Report created successfully' });
    } catch (error) {
        await connection.rollback();
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    } finally {
        connection.release();
    }
};
