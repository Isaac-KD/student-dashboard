import { GoogleGenAI, Type } from "@google/genai";
import { Task, Habit, AiInsight } from "../types";

const apiKey = process.env.API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const generateProductivityInsight = async (
  tasks: Task[],
  habits: Habit[]
): Promise<AiInsight> => {
  if (!ai) {
    return {
      message: "Clé API manquante. Veuillez configurer process.env.API_KEY.",
      type: 'warning'
    };
  }

  const incompleteTasks = tasks.filter(t => !t.completed);
  const urgentTasks = incompleteTasks.filter(t => {
    if (!t.dueDate) return false;
    const due = new Date(t.dueDate);
    const now = new Date();
    const diff = due.getTime() - now.getTime();
    return diff < 86400000 && diff > 0; // Due within 24h
  });

  const completedHabits = habits.filter(h => h.completedToday);
  
  const prompt = `
    Tu es un coach de productivité pour un étudiant en informatique.
    
    État actuel :
    - Tâches restantes : ${incompleteTasks.length}.
    - Tâches urgentes (24h) : ${urgentTasks.length} (${urgentTasks.map(t => t.title).join(', ')}).
    - Habitudes faites : ${completedHabits.length}/${habits.length}.
    - Heure : ${new Date().toLocaleTimeString()}.

    Donne un conseil ultra-court (max 2 phrases). 
    Si tâches urgentes : insiste sur la deadline.
    Ton ton est 'cool', un peu geek/sarcastic mais utile.
    
    Réponds en JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            message: { type: Type.STRING },
            type: { type: Type.STRING, enum: ['motivation', 'warning', 'tip'] }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response");
    
    return JSON.parse(text) as AiInsight;
  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      message: "L'IA recompile ses circuits... Réessaie plus tard.",
      type: 'warning'
    };
  }
};