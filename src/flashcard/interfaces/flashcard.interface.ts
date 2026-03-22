export interface Flashcard {
  title: string;
  description: string;
  tags?: string[];
}

export interface UpdateFlashcard {
  title: string;
  description: string;
  tags: string[];
}

