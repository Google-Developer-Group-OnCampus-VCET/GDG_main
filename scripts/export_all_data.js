/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require('fs');
const path = require('path');
const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs } = require('firebase/firestore');
const { DatabaseSync } = require('node:sqlite');

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'AIzaSyBQsuvEJwCtjZ4ZnhhZnrxLx-eW9xOh9MI',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'gdgoc-vcet.firebaseapp.com',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'gdgoc-vcet',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'gdgoc-vcet.firebasestorage.app',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '588213745315',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '1:588213745315:web:4059f5e1ca7ccacdef3116',
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || 'G-FY41LG4GXD',
};

async function main() {
  console.log('Connecting to Firebase project:', firebaseConfig.projectId);
  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);

  const exportResult = {
    exportedAt: new Date().toISOString(),
    firebaseProject: firebaseConfig.projectId,
    firestore: {
      collections: {},
      securityRulesStatus: {},
    },
    localDualEngineMirror: {},
  };

  // 1. Fetch Events from Firestore
  try {
    const eventsSnap = await getDocs(collection(db, 'events'));
    const eventsList = [];
    eventsSnap.forEach((d) => {
      eventsList.push({ id: d.id, ...d.data() });
    });
    exportResult.firestore.collections.events = eventsList;
    exportResult.firestore.securityRulesStatus.events = { accessible: true, count: eventsList.length };
    console.log(`Successfully retrieved ${eventsList.length} event(s) from Firestore 'events' collection.`);
  } catch (err) {
    exportResult.firestore.securityRulesStatus.events = { accessible: false, error: err.code || err.message };
    console.error('Error reading Firestore events:', err.message);
  }

  // 2. Test Other Collections in Firestore
  const otherCollections = ['registrations', 'email_logs', 'audit_logs', 'users', 'certificates'];
  for (const colName of otherCollections) {
    try {
      const snap = await getDocs(collection(db, colName));
      const docs = [];
      snap.forEach((d) => docs.push({ id: d.id, ...d.data() }));
      exportResult.firestore.collections[colName] = docs;
      exportResult.firestore.securityRulesStatus[colName] = { accessible: true, count: docs.length };
      console.log(`Retrieved ${docs.length} from Firestore '${colName}'.`);
    } catch (err) {
      exportResult.firestore.securityRulesStatus[colName] = {
        accessible: false,
        error: err.code || err.message,
        note: `Blocked by firestore.rules: "match /${colName}/{docId} { allow read, write: if false; }"`
      };
      console.log(`Firestore '${colName}' query blocked by security rules (${err.code}).`);
    }
  }

  // 3. Extract Local Dual-Engine Mirror Data (SQLite)
  const sqliteDbPath = path.join(process.cwd(), 'data', 'gdg.db');
  if (fs.existsSync(sqliteDbPath)) {
    try {
      const sqlite = new DatabaseSync(sqliteDbPath);
      const tables = sqlite.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
      for (const t of tables) {
        try {
          const rows = sqlite.prepare(`SELECT * FROM ${t.name}`).all();
          exportResult.localDualEngineMirror[t.name] = rows.map((r) => ({ ...r }));
          console.log(`Extracted ${rows.length} rows from local table '${t.name}'.`);
        } catch (tableErr) {
          console.warn(`Could not query table ${t.name}:`, tableErr.message);
        }
      }
    } catch (sqliteErr) {
      console.warn('SQLite read error:', sqliteErr.message);
    }
  }

  // Save full JSON export
  const outputPathJson = path.join(process.cwd(), 'firebase-data-export.json');
  fs.writeFileSync(outputPathJson, JSON.stringify(exportResult, null, 2), 'utf-8');
  console.log(`\nAll retrieved data written to: ${outputPathJson}`);

  // Also create a readable Markdown report
  const outputPathMd = path.join(process.cwd(), 'FIREBASE_DATA_EXPORT.md');
  let mdContent = `# GDG VCET — Complete Firebase Data Export\n\n`;
  mdContent += `**Export Date:** ${exportResult.exportedAt}\n`;
  mdContent += `**Firebase Project ID:** \`${exportResult.firebaseProject}\`\n\n`;

  mdContent += `## 1. Cloud Firestore: Events Collection\n\n`;
  const events = exportResult.firestore.collections.events || [];
  if (events.length === 0) {
    mdContent += `No events retrieved.\n\n`;
  } else {
    for (const ev of events) {
      mdContent += `### ${ev.title} (\`${ev.slug}\`)\n\n`;
      mdContent += `- **Status:** ${ev.isRegistrationOpen ? 'Registration Open' : 'Registration Closed'}\n`;
      mdContent += `- **Dates:** ${ev.startsAt} to ${ev.endsAt || 'TBD'}\n`;
      mdContent += `- **Location:** ${ev.location}\n`;
      mdContent += `- **Format:** ${ev.format}\n`;
      mdContent += `- **Capacity:** ${ev.capacity} seats\n`;
      mdContent += `- **Current Registered Count (Live Firestore Counter):** **${ev.registeredCount}**\n`;
      mdContent += `- **Price Note:** ${ev.priceNote || 'Free'}\n`;
      mdContent += `- **Created At:** ${ev.createdAt}\n`;
      mdContent += `- **Updated At:** ${ev.updatedAt}\n\n`;

      if (ev.workshop) {
        mdContent += `#### Workshop Structure & Highlights\n\n`;
        mdContent += `- **Headline:** ${ev.workshop.headline}\n`;
        mdContent += `- **Subheading:** ${ev.workshop.subheading}\n`;
        mdContent += `- **Badge:** ${ev.workshop.badgeText}\n\n`;

        if (ev.workshop.learningObjectives) {
          mdContent += `##### Learning Objectives (${ev.workshop.learningObjectives.length})\n\n`;
          for (const obj of ev.workshop.learningObjectives) {
            mdContent += `1. **${obj.title}** (${obj.color}): ${obj.description}\n`;
          }
          mdContent += `\n`;
        }

        if (ev.workshop.agenda) {
          mdContent += `##### Agenda Sessions (${ev.workshop.agenda.length})\n\n`;
          mdContent += `| Day | Time | Track | Title | Description |\n`;
          mdContent += `|---|---|---|---|---|\n`;
          for (const sess of ev.workshop.agenda) {
            mdContent += `| Day ${sess.day} | ${sess.time} | ${sess.trackLabel || sess.track} | **${sess.title}** | ${sess.description} |\n`;
          }
          mdContent += `\n`;
        }

        if (ev.workshop.sponsors) {
          mdContent += `##### Sponsors & Partners (${ev.workshop.sponsors.length})\n\n`;
          for (const sp of ev.workshop.sponsors) {
            mdContent += `- **${sp.name}** (${sp.tier.toUpperCase()} · ${sp.badge}): ${sp.description}\n`;
          }
          mdContent += `\n`;
        }

        if (ev.workshop.faq) {
          mdContent += `##### Frequently Asked Questions (${ev.workshop.faq.length})\n\n`;
          for (const faq of ev.workshop.faq) {
            mdContent += `- **Q: ${faq.question}**\n  *A: ${faq.answer}*\n`;
          }
          mdContent += `\n`;
        }
      }
    }
  }

  mdContent += `## 2. Cloud Firestore Collections & Security Rules Access Status\n\n`;
  mdContent += `| Collection | Access Status | Document Count / Details |\n`;
  mdContent += `|---|---|---|\n`;
  for (const [col, status] of Object.entries(exportResult.firestore.securityRulesStatus)) {
    const acc = status.accessible ? 'Accessible' : 'Restricted (Server SDK Only)';
    const details = status.accessible ? `${status.count} document(s)` : status.note || status.error;
    mdContent += `| \`${col}\` | ${acc} | ${details} |\n`;
  }
  mdContent += `\n`;

  // 3. Local Dual-Engine Mirror (SQLite registrations)
  const localRegs = exportResult.localDualEngineMirror.registrations || [];
  mdContent += `## 3. Local Dual-Engine Mirror: Registrations (${localRegs.length} Participants)\n\n`;
  mdContent += `The application uses a dual-engine architecture: when server-side Firebase Admin credentials are not locally injected, registrations synchronize to the local SQLite mirror.\n\n`;
  if (localRegs.length > 0) {
    mdContent += `| Ref ID | Full Name | Email | College | Department | Year | Status | Checked In |\n`;
    mdContent += `|---|---|---|---|---|---|---|---|\n`;
    for (const r of localRegs) {
      mdContent += `| \`${r.reference_id}\` | ${r.full_name} | ${r.email} | ${r.college} | ${r.department} | ${r.year_of_study} | ${r.status} | ${r.checked_in ? 'Yes' : 'No'} |\n`;
    }
    mdContent += `\n`;
  }

  fs.writeFileSync(outputPathMd, mdContent, 'utf-8');
  console.log(`Markdown report written to: ${outputPathMd}`);

  // Generate CSV for registrations
  if (localRegs.length > 0) {
    const csvPath = path.join(process.cwd(), 'registrations-export.csv');
    const cols = ['reference_id', 'full_name', 'email', 'phone', 'college', 'department', 'year_of_study', 'track', 'experience_level', 'status', 'checked_in', 'checked_in_at', 'created_at'];
    let csv = '\uFEFF' + cols.join(',') + '\n';
    for (const r of localRegs) {
      csv += cols.map(c => `"${String(r[c] ?? '').replace(/"/g, '""')}"`).join(',') + '\n';
    }
    fs.writeFileSync(csvPath, csv, 'utf-8');
    console.log(`CSV report written to: ${csvPath}`);
  }
}

main().catch(console.error);
