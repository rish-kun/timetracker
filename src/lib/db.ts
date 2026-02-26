import Database from '@tauri-apps/plugin-sql';

export interface Session {
  id?: number;
  start_time: string;
  end_time: string;
  intention: string;
  reflection: string;
  type: 'focus' | 'break';
}

export interface Note {
  id?: number;
  session_id?: number;
  content: string;
  created_at: string;
}

export interface Settings {
  id: number;
  focus_duration: number;
  break_duration: number;
  long_break_duration: number;
  sessions_until_long_break: number;
  auto_start_breaks: boolean;
  auto_start_focus: boolean;
  mindfulness_prompt: boolean;
  sound_enabled: boolean;
}

let db: Database | null = null;

export async function initDb(): Promise<void> {
  if (db) return;
  
  db = await Database.load('sqlite:session.db');
  
  await db.execute(`
    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      intention TEXT,
      reflection TEXT,
      type TEXT NOT NULL CHECK (type IN ('focus', 'break'))
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id INTEGER,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (session_id) REFERENCES sessions(id)
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      focus_duration INTEGER DEFAULT 1500,
      break_duration INTEGER DEFAULT 300,
      long_break_duration INTEGER DEFAULT 900,
      sessions_until_long_break INTEGER DEFAULT 4,
      auto_start_breaks INTEGER DEFAULT 0,
      auto_start_focus INTEGER DEFAULT 0,
      mindfulness_prompt INTEGER DEFAULT 1,
      sound_enabled INTEGER DEFAULT 1
    )
  `);

  const existingSettings = await db.select<Settings[]>('SELECT * FROM settings WHERE id = 1');
  if (existingSettings.length === 0) {
    await db.execute(`
      INSERT INTO settings (id, focus_duration, break_duration, long_break_duration, sessions_until_long_break, auto_start_breaks, auto_start_focus, mindfulness_prompt, sound_enabled)
      VALUES (1, 1500, 300, 900, 4, 0, 0, 1, 1)
    `);
  }
}

export async function saveSession(session: Omit<Session, 'id'>): Promise<number> {
  if (!db) {
    await initDb();
  }
  
  const result = await db!.execute(
    `INSERT INTO sessions (start_time, end_time, intention, reflection, type) 
     VALUES ($1, $2, $3, $4, $5)`,
    [
      session.start_time,
      session.end_time,
      session.intention,
      session.reflection,
      session.type
    ]
  );
  
  return result.lastInsertId ?? 0;
}

export async function getSessions(): Promise<Session[]> {
  if (!db) {
    await initDb();
  }
  
  const result = await db!.select<Session[]>(
    'SELECT id, start_time, end_time, intention, reflection, type FROM sessions ORDER BY start_time DESC'
  );
  
  return result;
}

export async function getSettings(): Promise<Settings> {
  if (!db) {
    await initDb();
  }
  
  const result = await db!.select<Settings[]>('SELECT * FROM settings WHERE id = 1');
  
  return {
    ...result[0],
    auto_start_breaks: Boolean(result[0].auto_start_breaks),
    auto_start_focus: Boolean(result[0].auto_start_focus),
    mindfulness_prompt: Boolean(result[0].mindfulness_prompt),
    sound_enabled: Boolean(result[0].sound_enabled),
  };
}

export async function updateSettings(settings: Partial<Settings>): Promise<void> {
  if (!db) {
    await initDb();
  }
  
  const fields: string[] = [];
  const values: (string | number)[] = [];
  let paramIndex = 1;
  
  for (const [key, value] of Object.entries(settings)) {
    if (key !== 'id') {
      fields.push(`${key} = $${paramIndex}`);
      values.push(typeof value === 'boolean' ? (value ? 1 : 0) : value);
      paramIndex++;
    }
  }
  
  if (fields.length > 0) {
    await db!.execute(
      `UPDATE settings SET ${fields.join(', ')} WHERE id = 1`,
      values
    );
  }
}

export async function saveNote(note: Omit<Note, 'id'>): Promise<number> {
  if (!db) {
    await initDb();
  }
  
  const result = await db!.execute(
    `INSERT INTO notes (session_id, content, created_at) VALUES ($1, $2, $3)`,
    [note.session_id ?? null, note.content, note.created_at]
  );
  
  return result.lastInsertId ?? 0;
}

export async function getNotes(sessionId?: number): Promise<Note[]> {
  if (!db) {
    await initDb();
  }
  
  let query = 'SELECT id, session_id, content, created_at FROM notes';
  const params: number[] = [];
  
  if (sessionId) {
    query += ' WHERE session_id = $1';
    params.push(sessionId);
  }
  
  query += ' ORDER BY created_at DESC';
  
  const result = await db!.select<Note[]>(query, params);
  return result;
}
