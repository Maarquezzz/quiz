import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertQuizSessionSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Create quiz session
  app.post("/api/quiz-sessions", async (req, res) => {
    try {
      const sessionData = insertQuizSessionSchema.parse(req.body);
      const session = await storage.createQuizSession(sessionData);
      res.json(session);
    } catch (error) {
      res.status(400).json({ message: "Invalid session data", error });
    }
  });

  // Get analytics by age group
  app.get("/api/analytics/:ageGroup", async (req, res) => {
    try {
      const { ageGroup } = req.params;
      const sessions = await storage.getQuizSessionsByAgeGroup(ageGroup);
      
      const totalSessions = sessions.length;
      const averageScore = totalSessions > 0 
        ? sessions.reduce((sum, session) => sum + session.score, 0) / totalSessions
        : 0;
      
      const surveyResponses = sessions
        .filter(session => session.surveyResponse)
        .map(session => session.surveyResponse);

      res.json({
        ageGroup,
        totalSessions,
        averageScore,
        surveyResponses
      });
    } catch (error) {
      res.status(500).json({ message: "Error fetching analytics", error });
    }
  });

  // Get all analytics
  app.get("/api/analytics", async (req, res) => {
    try {
      const allSessions = await storage.getAllQuizSessions();
      
      const under30Sessions = allSessions.filter(s => s.ageGroup === "under30");
      const over30Sessions = allSessions.filter(s => s.ageGroup === "over30");

      const under30Avg = under30Sessions.length > 0
        ? under30Sessions.reduce((sum, s) => sum + s.score, 0) / under30Sessions.length
        : 0;

      const over30Avg = over30Sessions.length > 0
        ? over30Sessions.reduce((sum, s) => sum + s.score, 0) / over30Sessions.length
        : 0;

      res.json({
        under30: {
          totalSessions: under30Sessions.length,
          averageScore: under30Avg,
          surveyResponses: under30Sessions.filter(s => s.surveyResponse).map(s => s.surveyResponse)
        },
        over30: {
          totalSessions: over30Sessions.length,
          averageScore: over30Avg,
          surveyResponses: over30Sessions.filter(s => s.surveyResponse).map(s => s.surveyResponse)
        }
      });
    } catch (error) {
      res.status(500).json({ message: "Error fetching analytics", error });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
