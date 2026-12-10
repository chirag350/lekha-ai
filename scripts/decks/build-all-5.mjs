/**
 * Orchestrates building all 5 distinct Lekha AI hackathon decks in presentations/.
 */
import { buildDeck1Original } from "./d1_original.mjs";
import { buildDeck2Highlighter } from "./d2_highlighter.mjs";
import { buildDeck3NavyCA } from "./d3_ca_boardroom.mjs";
import { buildDeck4Swiss } from "./d4_swiss_editorial.mjs";
import { buildDeck5MidnightKeynote } from "./d5_midnight_keynote.mjs";

async function main() {
  await buildDeck1Original();
  await buildDeck2Highlighter();
  await buildDeck3NavyCA();
  await buildDeck4Swiss();
  await buildDeck5MidnightKeynote();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
