import { questionBank } from "./questions.js";

function shuffle(items) {
  const deck = [...items];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export class Learning {
  constructor(course, review = []) {
    this.course = course;
    this.deck = shuffle(questionBank[course]);
    this.review = [...review];
    this.seen = 0;
    this.correct = 0;
    this.streak = 0;
    this.last = null;
  }

  next() {
    const review = this.review.findIndex(item => item.after <= this.seen);
    if (!this.deck.length) this.deck = shuffle(questionBank[this.course]);
    const item = review < 0 ? this.deck.pop() : this.review.splice(review, 1)[0].item;
    const [prompt, options, answer] = item;
    const other = shuffle(options.filter(option => option !== answer))[0];
    this.seen++;
    return { prompt, options: shuffle([other, answer]), item };
  }

  answer(question, index) {
    const [, , answer, explanation] = question.item;
    const correct = question.options[index] === answer;
    this.streak = correct ? this.streak + 1 : 0;
    this.correct += Number(correct);
    if (!correct) this.review.push({ item: question.item, after: this.seen + 2 });
    return (this.last = { correct, answer, explanation });
  }

  pending() {
    return this.review.slice(0, 24).map(({ item }) => ({ item, after: 2 }));
  }
}
