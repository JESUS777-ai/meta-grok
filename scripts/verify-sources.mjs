import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { alteredVerses, inspectVerses } from "../src/lib/bible/verify.ts";

const root = new URL("..", import.meta.url);

const files = [
  {
    id: "tr-john-1",
    language: "Koine Greek",
    title: "Textus Receptus",
    edition: "Stephanus 1550",
    repository: "github.com/midvash/bible-data",
    downloadUrl: "https://raw.githubusercontent.com/midvash/bible-data/main/versions/gr/tr/books/John.json",
    license: "public-domain",
    path: "src/lib/bible/tr-john.json",
    remoteBook: "john",
    remoteChapter: 0,
  },
  {
    id: "tr-john-2",
    language: "Koine Greek",
    title: "Textus Receptus",
    edition: "Stephanus 1550",
    repository: "github.com/midvash/bible-data",
    downloadUrl: "https://raw.githubusercontent.com/midvash/bible-data/main/versions/gr/tr/books/John.json",
    license: "public-domain",
    path: "src/lib/bible/tr-john-2.json",
    remoteBook: "john",
    remoteChapter: 1,
  },
  {
    id: "wlc-gen-1",
    language: "Hebrew",
    title: "Westminster Leningrad Codex",
    edition: "Westminster Leningrad Codex",
    repository: "github.com/midvash/bible-data",
    publisher: "Westminster Hebrew Institute",
    downloadUrl: "https://raw.githubusercontent.com/midvash/bible-data/main/versions/he/wlc/books/Gen.json",
    license: "Free to copy with attribution. https://tanach.us/",
    path: "src/lib/bible/wlc-gen.json",
    remoteBook: "gen",
    remoteChapter: 0,
  },
  {
    id: "wlc-gen-2",
    language: "Hebrew",
    title: "Westminster Leningrad Codex",
    edition: "Westminster Leningrad Codex",
    repository: "github.com/midvash/bible-data",
    publisher: "Westminster Hebrew Institute",
    downloadUrl: "https://raw.githubusercontent.com/midvash/bible-data/main/versions/he/wlc/books/Gen.json",
    license: "Free to copy with attribution. https://tanach.us/",
    path: "src/lib/bible/wlc-gen-2.json",
    remoteBook: "gen",
    remoteChapter: 1,
  },
];

const downloads = {
  john: "https://raw.githubusercontent.com/midvash/bible-data/main/versions/gr/tr/books/John.json",
  gen: "https://raw.githubusercontent.com/midvash/bible-data/main/versions/he/wlc/books/Gen.json",
};

const remote = {};
for (const [name, url] of Object.entries(downloads)) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} returned ${response.status}`);
  remote[name] = await response.json();
}

const checked = files.map((file) => {
  const bytes = readFileSync(new URL(file.path, root));
  const body = JSON.parse(bytes.toString("utf8"));
  const local = body.verses.map((row) => ({ verse: row.verse, text: row.text }));
  const chapter = remote[file.remoteBook].chapters[file.remoteChapter];
  const witness = chapter.verses.map((row) => ({ verse: row.number, text: row.text }));
  const shape = inspectVerses(local);
  const altered = alteredVerses(local, witness);
  const verified = altered.length === 0 && shape.duplicateVerses.length === 0 && shape.missingVerses.length === 0 && shape.emptyVerses.length === 0;
  return {
    id: file.id,
    language: file.language,
    title: file.title,
    edition: file.edition,
    repository: file.repository,
    publisher: file.publisher ?? "midvash/bible-data",
    downloadUrl: file.downloadUrl,
    license: file.license,
    path: file.path,
    sha256: createHash("sha256").update(bytes).digest("hex"),
    chapters: 1,
    verses: shape.count,
    duplicateVerses: shape.duplicateVerses,
    missingVerses: shape.missingVerses,
    emptyVerses: shape.emptyVerses,
    alteredVerses: altered,
    compared: verified ? "match" : "differs",
    verified,
    note: verified
      ? "The stored chapter matches the downloaded chapter, including spelling and trailing spaces."
      : "The stored chapter does not match the downloaded chapter.",
  };
});

const webBytes = readFileSync(new URL("src/lib/bible/web.json", root));
const web = JSON.parse(webBytes.toString("utf8"));
const english = {
  id: "web",
  language: "English",
  title: "World English Bible",
  edition: "World English Bible",
  repository: "stored in this app",
  publisher: "not re-downloaded for this check",
  downloadUrl: "",
  license: "public-domain",
  path: "src/lib/bible/web.json",
  sha256: createHash("sha256").update(webBytes).digest("hex"),
  chapters: null,
  verses: web.verses.length,
  duplicateVerses: [],
  missingVerses: [],
  emptyVerses: [],
  alteredVerses: [],
  compared: "not-compared",
  verified: false,
  note: "Checksum only. This check did not download the English file again, so it is not marked verified.",
};

const report = {
  checkedAt: new Date().toISOString(),
  phraseRetrievalDefault: true,
  files: [...checked, english],
  collections: {
    greek: checked.filter((row) => row.language === "Koine Greek"),
    hebrew: checked.filter((row) => row.language === "Hebrew"),
    aramaic: [
      {
        id: "aramaic",
        language: "Aramaic",
        title: "None",
        edition: "No file",
        repository: "",
        publisher: "",
        downloadUrl: "",
        license: "",
        path: "",
        sha256: "",
        chapters: 0,
        verses: 0,
        duplicateVerses: [],
        missingVerses: [],
        emptyVerses: [],
        alteredVerses: [],
        compared: "not-compared",
        verified: false,
        note: "No Aramaic source file is stored. Nothing was reconstructed.",
      },
    ],
  },
};

const reportPath = new URL("src/lib/bible/verification-report.json", root);
writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);

const historyPath = new URL("src/lib/bible/verification-history.json", root);
let history = [];
try {
  history = JSON.parse(readFileSync(historyPath, "utf8"));
} catch {
  history = [];
}
history.push({
  checkedAt: report.checkedAt,
  files: report.files.map((row) => ({ id: row.id, sha256: row.sha256, compared: row.compared, verified: row.verified })),
});
writeFileSync(historyPath, `${JSON.stringify(history, null, 2)}\n`);
console.log(report.files.map((row) => `${row.id} ${row.compared} ${row.verses}`).join("\n"));
