import type { Case, Client, Task, Document, Employee, Ticket, Hearing, Message } from "./types";
import type { SQLiteDB } from "./sqlite";

let MongoClient: any;
let ObjectId: any;
try {
  const mongo = await import("mongodb");
  MongoClient = mongo.MongoClient;
  ObjectId = mongo.ObjectId;
} catch {
  // mongodb driver not installed in this environment.
  // The singleton export will have stub methods that no-op gracefully.
}

const COLLECTIONS = {
  cases: "cases",
  clients: "clients",
  tasks: "tasks",
  documents: "documents",
  employees: "employees",
  tickets: "tickets",
  hearings: "hearings",
  messages: "messages",
} as const;

export class MongoDB {
  private client: any = null;
  private db: any = null;
  private uri: string;
  private dbName: string;

  constructor(uri: string) {
    this.uri = uri;
    // Extract db name from URI or default
    const url = new URL(uri.replace("mongodb+srv://", "mongodb://"));
    this.dbName = url.pathname.replace("/", "") || "stillworks";
  }

  async connect(): Promise<void> {
    if (this.db) return;
    if (!MongoClient) throw new Error("mongodb driver is not available in this environment");
    this.client = new MongoClient(this.uri);
    await this.client.connect();
    this.db = this.client.db(this.dbName);
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.client = null;
      this.db = null;
    }
  }

  isConnected(): boolean {
    return this.db !== null;
  }

  private ensure() {
    if (!this.db) throw new Error("MongoDB not connected. Call connect() first.");
    return this.db;
  }

  private col(name: string) {
    return this.ensure().collection(name);
  }

  /* ------- Cases ------- */
  async findAllCases(): Promise<Case[]> {
    return this.col(COLLECTIONS.cases).find({}).sort({ updatedAt: -1 }).toArray() as Promise<
      Case[]
    >;
  }
  async findCaseById(id: string): Promise<Case | null> {
    return this.col(COLLECTIONS.cases).findOne({ id }) as Promise<Case | null>;
  }
  async createCase(data: Case): Promise<void> {
    await this.col(COLLECTIONS.cases).insertOne(data);
  }
  async updateCase(id: string, data: Partial<Case>): Promise<void> {
    await this.col(COLLECTIONS.cases).updateOne({ id }, { $set: data });
  }
  async deleteCase(id: string): Promise<void> {
    await this.col(COLLECTIONS.cases).deleteOne({ id });
  }

  /* ------- Clients ------- */
  async findAllClients(): Promise<Client[]> {
    return this.col(COLLECTIONS.clients).find({}).sort({ updatedAt: -1 }).toArray() as Promise<
      Client[]
    >;
  }
  async findClientById(id: string): Promise<Client | null> {
    return this.col(COLLECTIONS.clients).findOne({ id }) as Promise<Client | null>;
  }
  async createClient(data: Client): Promise<void> {
    await this.col(COLLECTIONS.clients).insertOne(data);
  }
  async updateClient(id: string, data: Partial<Client>): Promise<void> {
    await this.col(COLLECTIONS.clients).updateOne({ id }, { $set: data });
  }
  async deleteClient(id: string): Promise<void> {
    await this.col(COLLECTIONS.clients).deleteOne({ id });
  }

  /* ------- Tasks ------- */
  async findAllTasks(): Promise<Task[]> {
    return this.col(COLLECTIONS.tasks).find({}).sort({ updatedAt: -1 }).toArray() as Promise<
      Task[]
    >;
  }
  async findTaskById(id: string): Promise<Task | null> {
    return this.col(COLLECTIONS.tasks).findOne({ id }) as Promise<Task | null>;
  }
  async createTask(data: Task): Promise<void> {
    await this.col(COLLECTIONS.tasks).insertOne(data);
  }
  async updateTask(id: string, data: Partial<Task>): Promise<void> {
    await this.col(COLLECTIONS.tasks).updateOne({ id }, { $set: data });
  }
  async deleteTask(id: string): Promise<void> {
    await this.col(COLLECTIONS.tasks).deleteOne({ id });
  }

  /* ------- Documents ------- */
  async findAllDocuments(): Promise<Document[]> {
    return this.col(COLLECTIONS.documents).find({}).sort({ uploadedAt: -1 }).toArray() as Promise<
      Document[]
    >;
  }
  async findDocumentById(id: string): Promise<Document | null> {
    return this.col(COLLECTIONS.documents).findOne({ id }) as Promise<Document | null>;
  }
  async createDocument(data: Document): Promise<void> {
    await this.col(COLLECTIONS.documents).insertOne(data);
  }
  async updateDocument(id: string, data: Partial<Document>): Promise<void> {
    await this.col(COLLECTIONS.documents).updateOne({ id }, { $set: data });
  }
  async deleteDocument(id: string): Promise<void> {
    await this.col(COLLECTIONS.documents).deleteOne({ id });
  }

  /* ------- Employees ------- */
  async findAllEmployees(): Promise<Employee[]> {
    return this.col(COLLECTIONS.employees).find({}).sort({ joinedAt: -1 }).toArray() as Promise<
      Employee[]
    >;
  }
  async findEmployeeById(id: string): Promise<Employee | null> {
    return this.col(COLLECTIONS.employees).findOne({ id }) as Promise<Employee | null>;
  }
  async createEmployee(data: Employee): Promise<void> {
    await this.col(COLLECTIONS.employees).insertOne(data);
  }
  async updateEmployee(id: string, data: Partial<Employee>): Promise<void> {
    await this.col(COLLECTIONS.employees).updateOne({ id }, { $set: data });
  }
  async deleteEmployee(id: string): Promise<void> {
    await this.col(COLLECTIONS.employees).deleteOne({ id });
  }

  /* ------- Tickets ------- */
  async findAllTickets(): Promise<Ticket[]> {
    return this.col(COLLECTIONS.tickets).find({}).sort({ updatedAt: -1 }).toArray() as Promise<
      Ticket[]
    >;
  }
  async findTicketById(id: string): Promise<Ticket | null> {
    return this.col(COLLECTIONS.tickets).findOne({ id }) as Promise<Ticket | null>;
  }
  async createTicket(data: Ticket): Promise<void> {
    await this.col(COLLECTIONS.tickets).insertOne(data);
  }
  async updateTicket(id: string, data: Partial<Ticket>): Promise<void> {
    await this.col(COLLECTIONS.tickets).updateOne({ id }, { $set: data });
  }
  async deleteTicket(id: string): Promise<void> {
    await this.col(COLLECTIONS.tickets).deleteOne({ id });
  }

  /* ------- Hearings ------- */
  async findAllHearings(): Promise<Hearing[]> {
    return this.col(COLLECTIONS.hearings).find({}).sort({ date: -1 }).toArray() as Promise<
      Hearing[]
    >;
  }
  async findHearingById(id: string): Promise<Hearing | null> {
    return this.col(COLLECTIONS.hearings).findOne({ id }) as Promise<Hearing | null>;
  }
  async findHearingsByCaseId(caseId: string): Promise<Hearing[]> {
    return this.col(COLLECTIONS.hearings).find({ caseId }).sort({ date: -1 }).toArray() as Promise<
      Hearing[]
    >;
  }
  async createHearing(data: Hearing): Promise<void> {
    await this.col(COLLECTIONS.hearings).insertOne(data);
  }
  async updateHearing(id: string, data: Partial<Hearing>): Promise<void> {
    await this.col(COLLECTIONS.hearings).updateOne({ id }, { $set: data });
  }
  async deleteHearing(id: string): Promise<void> {
    await this.col(COLLECTIONS.hearings).deleteOne({ id });
  }

  /* ------- Messages ------- */
  async findAllMessages(roomId: string): Promise<Message[]> {
    return this.col(COLLECTIONS.messages).find({ roomId }).sort({ time: 1 }).toArray() as Promise<
      Message[]
    >;
  }
  async findMessageById(id: string): Promise<Message | null> {
    return this.col(COLLECTIONS.messages).findOne({ id }) as Promise<Message | null>;
  }
  async createMessage(data: Message): Promise<void> {
    await this.col(COLLECTIONS.messages).insertOne(data);
  }
  async updateMessage(id: string, data: Partial<Message>): Promise<void> {
    await this.col(COLLECTIONS.messages).updateOne({ id }, { $set: data });
  }
  async deleteMessage(id: string): Promise<void> {
    await this.col(COLLECTIONS.messages).deleteOne({ id });
  }

  /* ------- Sync ------- */
  async syncFromSQLite(sqldb: SQLiteDB): Promise<void> {
    // Push local SQLite changes to MongoDB
    const queue = sqldb.getSyncQueue();
    for (const item of queue) {
      try {
        const payload = JSON.parse(item.payload);
        switch (item.action) {
          case "create":
            await this.col(item.entity).insertOne({ id: item.entityId, ...payload });
            break;
          case "update":
            await this.col(item.entity).updateOne({ id: item.entityId }, { $set: payload });
            break;
          case "delete":
            await this.col(item.entity).deleteOne({ id: item.entityId });
            break;
        }
      } catch (err) {
        console.warn(
          `[mongo] syncFromSQLite: failed to sync ${item.entity}/${item.entityId} (${item.action})`,
          err,
        );
      }
    }
    sqldb.clearSyncQueue();
    sqldb.setSetting("lastSyncAt", new Date().toISOString());
  }

  async syncToSQLite(sqldb: SQLiteDB): Promise<void> {
    // Pull MongoDB data into SQLite, overwriting local
    const entities = [
      "cases",
      "clients",
      "tasks",
      "documents",
      "employees",
      "tickets",
      "hearings",
      "messages",
    ] as const;

    for (const entity of entities) {
      const remoteDocs = (await this.col(entity).find({}).toArray()) as Record<string, any>[];
      for (const doc of remoteDocs) {
        try {
          const existing = sqldb[
            `find${capitalize(entity.slice(0, -1))}ById` as keyof SQLiteDB
          ] as any;
          if (existing && existing.call(sqldb, doc.id)) {
            const update = sqldb[
              `update${capitalize(entity.slice(0, -1))}` as keyof SQLiteDB
            ] as any;
            if (update) update.call(sqldb, doc.id, doc);
          } else {
            const create = sqldb[
              `create${capitalize(entity.slice(0, -1))}` as keyof SQLiteDB
            ] as any;
            if (create) create.call(sqldb, doc);
          }
        } catch (err) {
          console.warn(`[mongo] syncToSQLite: failed to sync ${entity}/${doc.id}`, err);
        }
      }
    }
    sqldb.setSetting("lastSyncAt", new Date().toISOString());
  }
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export default new MongoDB(process.env.MONGODB_URI || "mongodb://localhost:27017/stillworks");
