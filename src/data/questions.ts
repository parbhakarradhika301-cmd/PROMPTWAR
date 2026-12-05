import { EASY } from "./questions-easy";
import { MEDIUM } from "./questions-medium";
import { HARD } from "./questions-hard";
import type { Question } from "./types";

export const QUESTIONS: Question[] = [...EASY, ...MEDIUM, ...HARD];
export const getQuestion = (slug: string) => QUESTIONS.find((q) => q.slug === slug);
