/** Questions point at one public-domain verse. They are not themselves Scripture. */

export type VerseTask = {
  question: string;
  ref: string;
  split: "train" | "holdout";
};

export const tasks: VerseTask[] = [
  { split: "train", ref: "John 3:16", question: "only born Son should not perish" },
  { split: "train", ref: "John 1:1", question: "the Word was with God" },
  { split: "train", ref: "John 14:6", question: "I am the way the truth and the life" },
  { split: "train", ref: "1 Corinthians 13:4", question: "Love is patient and is kind" },
  { split: "train", ref: "Romans 6:23", question: "wages of sin is death but the free gift" },
  { split: "train", ref: "1 John 1:9", question: "confess our sins he is faithful" },
  { split: "train", ref: "Galatians 5:22", question: "fruit of the Spirit is love joy peace" },
  { split: "train", ref: "Ephesians 6:11", question: "whole armor of God" },
  { split: "train", ref: "Matthew 5:13", question: "salt of the earth" },
  { split: "train", ref: "Matthew 6:12", question: "forgive us our debts" },
  { split: "train", ref: "Micah 6:8", question: "act justly love mercy walk humbly" },
  { split: "train", ref: "Psalms 23:1", question: "The LORD is my shepherd" },
  { split: "holdout", ref: "1 John 4:8", question: "God is love" },
  { split: "holdout", ref: "Revelation 21:1", question: "new heaven and a new earth" },
  { split: "holdout", ref: "Romans 8:1", question: "no condemnation to those who are in Christ" },
  { split: "holdout", ref: "John 8:32", question: "truth will make you free" },
  { split: "holdout", ref: "John 10:11", question: "good shepherd lays down his life" },
  { split: "holdout", ref: "Psalms 46:10", question: "Be still and know that I am God" },
  { split: "holdout", ref: "Matthew 28:19", question: "baptizing them in the name of the Father" },
  { split: "holdout", ref: "Romans 3:23", question: "all have sinned and fall short" },
  { split: "holdout", ref: "Matthew 6:33", question: "seek first God's Kingdom" },
  { split: "holdout", ref: "John 11:25", question: "I am the resurrection and the life" },
];

export const crossReferences: { from: string; to: string; note: string }[] = [
  { from: "John 1:1", to: "Genesis 1:1", note: "Both open with a beginning. This link is an index, not a verse." },
  { from: "John 3:16", to: "1 John 4:8", note: "A love theme across two books. This link is an index, not a verse." },
  { from: "Romans 3:23", to: "Romans 6:23", note: "Sin and its wage, then a gift. This link is an index, not a verse." },
];

export const STUDY_NOTE =
  "Study note, not Scripture. The lines above are quoted from one named translation. The ranking is a word search plus a small weight vector trained in this app. It is not a message from God. Christians disagree on baptism, the church, and the last things; this page does not choose a tradition for you.";

export const REFUSAL =
  "This app will not invent a private word from God. What it can show is a verse that is already in the corpus, with the translation named.";

export const INVITATION =
  "If you want to, you can trust the Son this verse speaks about. You do not have to. Nothing on this page is a command from God to you.";
