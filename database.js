const Database = require('better-sqlite3');
const path = require('path');

const dbPath = process.env.DATABASE_PATH || './festival_reminders.db';
let db;

// Festival data
const festivals = [
    { id: 1, name: "Makar Sankranti", date: "2025-01-14", religion: "Hindu", type: "Harvest Festival", description: "Marks the sun's transition into Capricorn. Celebrated with kite flying, bonfires, and feasts." },
    { id: 2, name: "Republic Day", date: "2025-01-26", religion: "National", type: "National Holiday", description: "Commemorates the adoption of India's constitution with grand parades." },
    { id: 3, name: "Maha Shivaratri", date: "2025-02-26", religion: "Hindu", type: "Religious", description: "A night dedicated to Lord Shiva with fasting and night-long vigils." },
    { id: 4, name: "Holi", date: "2025-03-14", religion: "Hindu", type: "Spring Festival", description: "The festival of colors celebrating spring with vibrant powders and joy." },
    { id: 5, name: "Eid al-Fitr", date: "2025-03-30", religion: "Islam", type: "Religious", description: "Marks the end of Ramadan with prayers, feasting, and celebration." },
    { id: 6, name: "Ram Navami", date: "2025-04-06", religion: "Hindu", type: "Religious", description: "Celebrates the birth of Lord Rama with prayers and readings." },
    { id: 7, name: "Mahavir Jayanti", date: "2025-04-09", religion: "Jain", type: "Religious", description: "Commemorates the birth of Lord Mahavira with prayers and processions." },
    { id: 8, name: "Good Friday", date: "2025-04-18", religion: "Christian", type: "Religious", description: "Commemorates the crucifixion of Jesus Christ with solemn services." },
    { id: 9, name: "Baisakhi", date: "2025-04-14", religion: "Sikh", type: "Harvest/New Year", description: "Sikh New Year and harvest festival with processions and dancing." },
    { id: 10, name: "Buddha Purnima", date: "2025-05-12", religion: "Buddhist", type: "Religious", description: "Celebrates the birth, enlightenment, and death of Buddha." },
    { id: 11, name: "Eid al-Adha", date: "2025-06-07", religion: "Islam", type: "Religious", description: "Festival of Sacrifice with prayers and charitable acts." },
    { id: 12, name: "Rath Yatra", date: "2025-06-27", religion: "Hindu", type: "Religious", description: "Grand chariot festival of Lord Jagannath in Puri, Odisha." },
    { id: 13, name: "Guru Purnima", date: "2025-07-10", religion: "Hindu", type: "Religious", description: "Honors spiritual and academic teachers with prayers." },
    { id: 14, name: "Raksha Bandhan", date: "2025-08-09", religion: "Hindu", type: "Cultural", description: "Celebrates the bond between brothers and sisters." },
    { id: 15, name: "Janmashtami", date: "2025-08-16", religion: "Hindu", type: "Religious", description: "Celebrates the birth of Lord Krishna with fasting and devotion." },
    { id: 16, name: "Ganesh Chaturthi", date: "2025-08-27", religion: "Hindu", type: "Religious", description: "Celebrates the birth of Lord Ganesha with grand festivities." },
    { id: 17, name: "Onam", date: "2025-09-04", religion: "Hindu", type: "Harvest Festival", description: "Kerala's harvest festival with boat races and elaborate feasts." },
    { id: 18, name: "Navaratri", date: "2025-09-22", religion: "Hindu", type: "Religious", description: "Nine nights dedicated to Goddess Durga with fasting and dance." },
    { id: 19, name: "Durga Puja", date: "2025-09-28", religion: "Hindu", type: "Religious", description: "Celebrates Goddess Durga's victory with elaborate pandals." },
    { id: 20, name: "Dussehra", date: "2025-10-02", religion: "Hindu", type: "Religious", description: "Celebrates the victory of good over evil with effigies burning." },
    { id: 21, name: "Karva Chauth", date: "2025-10-09", religion: "Hindu", type: "Cultural", description: "Married women fast for their husbands' well-being." },
    { id: 22, name: "Diwali", date: "2025-10-21", religion: "Hindu", type: "Festival of Lights", description: "The biggest Indian festival celebrating light over darkness." },
    { id: 23, name: "Bhai Dooj", date: "2025-10-23", religion: "Hindu", type: "Cultural", description: "Celebrates the bond between brothers and sisters." },
    { id: 24, name: "Chhath Puja", date: "2025-10-27", religion: "Hindu", type: "Folk Festival", description: "Dedicated to Sun God with rituals at sunrise and sunset." },
    { id: 25, name: "Guru Nanak Jayanti", date: "2025-11-05", religion: "Sikh", type: "Religious", description: "Celebrates the birth of Guru Nanak, founder of Sikhism." },
    { id: 26, name: "Christmas", date: "2025-12-25", religion: "Christian", type: "Religious", description: "Celebrates the birth of Jesus Christ with prayers and joy." }
];

function initDatabase() {
    db = new Database(dbPath);
    
    // Create tables
    db.exec(`
        CREATE TABLE IF NOT EXISTS festivals (
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            date TEXT NOT NULL,
            religion TEXT,
            type TEXT,
            description TEXT
        );

        CREATE TABLE IF NOT EXISTS subscriptions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT NOT NULL,
            festival_id INTEGER NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            reminder_sent BOOLEAN DEFAULT 0,
            FOREIGN KEY (festival_id) REFERENCES festivals(id),
            UNIQUE(email, festival_id)
        );

        CREATE INDEX IF NOT EXISTS idx_email ON subscriptions(email);
        CREATE INDEX IF NOT EXISTS idx_festival_date ON festivals(date);
    `);

    // Insert festivals if not exists
    const count = db.prepare('SELECT COUNT(*) as count FROM festivals').get();
    if (count.count === 0) {
        const insertFestival = db.prepare(`
            INSERT INTO festivals (id, name, date, religion, type, description)
            VALUES (?, ?, ?, ?, ?, ?)
        `);

        const insertMany = db.transaction((festivals) => {
            for (const festival of festivals) {
                insertFestival.run(
                    festival.id,
                    festival.name,
                    festival.date,
                    festival.religion,
                    festival.type,
                    festival.description
                );
            }
        });

        insertMany(festivals);
        console.log('✓ Database initialized with festival data');
    }
}

function getAllFestivals() {
    return db.prepare('SELECT * FROM festivals ORDER BY date').all();
}

function getFestivalsByIds(ids) {
    const placeholders = ids.map(() => '?').join(',');
    return db.prepare(`SELECT * FROM festivals WHERE id IN (${placeholders})`).all(...ids);
}

function saveSubscriptions(email, festivalIds) {
    const insert = db.prepare(`
        INSERT OR REPLACE INTO subscriptions (email, festival_id)
        VALUES (?, ?)
    `);

    const insertMany = db.transaction((email, festivalIds) => {
        for (const festivalId of festivalIds) {
            insert.run(email, festivalId);
        }
    });

    insertMany(email, festivalIds);
    return { email, count: festivalIds.length };
}

function getSubscriptionsByEmail(email) {
    return db.prepare(`
        SELECT s.*, f.name, f.date, f.religion, f.type, f.description
        FROM subscriptions s
        JOIN festivals f ON s.festival_id = f.id
        WHERE s.email = ?
        ORDER BY f.date
    `).all(email);
}

function getUpcomingReminders(daysAhead) {
    const today = new Date().toISOString().split('T')[0];
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + daysAhead);
    const future = futureDate.toISOString().split('T')[0];

    return db.prepare(`
        SELECT s.email, s.festival_id, f.name as festival_name, f.date, f.description
        FROM subscriptions s
        JOIN festivals f ON s.festival_id = f.id
        WHERE f.date BETWEEN ? AND ?
        AND s.reminder_sent = 0
        ORDER BY f.date, s.email
    `).all(today, future);
}

function markReminderSent(email, festivalId) {
    db.prepare(`
        UPDATE subscriptions
        SET reminder_sent = 1
        WHERE email = ? AND festival_id = ?
    `).run(email, festivalId);
}

function removeSubscription(email, festivalId) {
    db.prepare('DELETE FROM subscriptions WHERE email = ? AND festival_id = ?')
        .run(email, festivalId);
}

function removeAllSubscriptions(email) {
    db.prepare('DELETE FROM subscriptions WHERE email = ?').run(email);
}

function closeDatabase() {
    if (db) {
        db.close();
        console.log('✓ Database connection closed');
    }
}

module.exports = {
    initDatabase,
    getAllFestivals,
    getFestivalsByIds,
    saveSubscriptions,
    getSubscriptionsByEmail,
    getUpcomingReminders,
    markReminderSent,
    removeSubscription,
    removeAllSubscriptions,
    closeDatabase
};

