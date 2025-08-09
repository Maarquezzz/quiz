import { type User, type InsertUser, type QuizSession, type InsertQuizSession } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByName(name: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createQuizSession(session: InsertQuizSession): Promise<QuizSession>;
  getQuizSessionsByAgeGroup(ageGroup: string): Promise<QuizSession[]>;
  getAllQuizSessions(): Promise<QuizSession[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private quizSessions: Map<string, QuizSession>;

  constructor() {
    this.users = new Map();
    this.quizSessions = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByName(name: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.name === name,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createQuizSession(insertSession: InsertQuizSession): Promise<QuizSession> {
    const id = randomUUID();
    const session: QuizSession = { 
      ...insertSession, 
      id,
      completedAt: new Date(),
      surveyResponse: insertSession.surveyResponse || null
    };
    this.quizSessions.set(id, session);
    return session;
  }

  async getQuizSessionsByAgeGroup(ageGroup: string): Promise<QuizSession[]> {
    return Array.from(this.quizSessions.values()).filter(
      (session) => session.ageGroup === ageGroup,
    );
  }

  async getAllQuizSessions(): Promise<QuizSession[]> {
    return Array.from(this.quizSessions.values());
  }
}

export const storage = new MemStorage();
