import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

const DB_DIR = join(process.cwd(), 'uploads');
if (!existsSync(DB_DIR)) {
  mkdirSync(DB_DIR, { recursive: true });
}

export class JsonDb<T extends { id?: string | number; _id?: string }> {
  private filepath: string;

  constructor(filename: string) {
    this.filepath = join(DB_DIR, `${filename}.json`);
    if (!existsSync(this.filepath)) {
      writeFileSync(this.filepath, JSON.stringify([]), 'utf-8');
    }
  }

  getAll(): T[] {
    try {
      const data = readFileSync(this.filepath, 'utf-8');
      return JSON.parse(data) || [];
    } catch {
      return [];
    }
  }

  saveAll(data: T[]): void {
    writeFileSync(this.filepath, JSON.stringify(data, null, 2), 'utf-8');
  }

  insert(item: T): T {
    const items = this.getAll();
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 5);
    const newItem = { ...item, id, _id: id, createdAt: new Date().toISOString() };
    items.unshift(newItem); // newest first
    this.saveAll(items);
    return newItem;
  }

  findOne(query: Partial<T>): T | undefined {
    const items = this.getAll();
    return items.find(item => {
      for (const key in query) {
        if (item[key] !== query[key]) return false;
      }
      return true;
    });
  }

  findMany(query: Partial<T>): T[] {
    const items = this.getAll();
    return items.filter(item => {
      for (const key in query) {
        if (item[key] !== query[key]) return false;
      }
      return true;
    });
  }

  delete(id: string): boolean {
    const items = this.getAll();
    const filtered = items.filter(item => item._id !== id && item.id !== id);
    if (filtered.length === items.length) return false;
    this.saveAll(filtered);
    return true;
  }

  update(id: string, updateData: Partial<T>): T | null {
    const items = this.getAll();
    const index = items.findIndex(item => item._id === id || item.id === id);
    if (index === -1) return null;
    items[index] = { ...items[index], ...updateData };
    this.saveAll(items);
    return items[index];
  }
}
