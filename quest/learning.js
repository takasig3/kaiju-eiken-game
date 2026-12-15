import { questionBank } from "./questions.js";

const questionsByPrompt = new Map(questionBank.flat().map(item => [item[0], item]));

function shuffle(items) {
  const deck = [...items];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export class Learning {
  constructor(level, review = []) {
    this.pool = questionBank[level];
    this.deck = shuffle(this.pool);
    this.review = Array.isArray(review) ? review.flatMap(entry => {
      const item = questionsByPrompt.get(entry?.item?.[0]);
      return item ? [{ item, after: Math.max(0, Number(entry.after) || 0) }] : [];
    }) : [];
    this.seen = 0;
    this.correct = 0;
    this.streak = 0;
  }

  next() {
    const review = this.review.findIndex(item => item.after <= this.seen);
    if (!this.deck.length) this.deck = shuffle(this.pool);
    const item = review < 0 ? this.deck.pop() : this.review.splice(review, 1)[0].item;
    const [prompt, options] = item;
    this.seen++;
    return { prompt, options: shuffle(options), item };
  }

  answer(question, index) {
    const [, , answer] = question.item;
    const correct = question.options[index] === answer;
    this.streak = correct ? this.streak + 1 : 0;
    this.correct += Number(correct);
    if (!correct) this.review.push({ item: question.item, after: this.seen + 2 });
    return { correct, answer };
  }

  pending() {
    return this.review.slice(0, 24).map(({ item }) => ({ item, after: 2 }));
  }
}
