const bcrypt = require('bcrypt');
const pool = require('./config/db');

async function fixPasswords() {
    try {
        const password = 'password123';
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        await pool.query('UPDATE users SET password = ?', [hashedPassword]);
        console.log('Successfully updated all users password to "password123"');
        process.exit(0);
    } catch (error) {
        console.error('Error updating passwords:', error);
        process.exit(1);
    }
}
fixPasswords();
