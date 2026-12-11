/**
 * Builds all 5 standalone, complete, PDF-style hackathon-winning Lekha.ai decks in presentations/.
 * Every deck matches Lekha.AI_Tech4Bharat_Deck.pdf cleanly while using the official Lekha.ai logo.
 */
import { build as buildChoice1 } from "./pdf_01_executive.mjs";
import { build as buildChoice2 } from "./pdf_02_story_first.mjs";
import { build as buildChoice3 } from "./pdf_03_tech_complete.mjs";
import { build as buildChoice4 } from "./pdf_04_stage_6slide.mjs";
import { build as buildChoice5 } from "./pdf_05_product_showcase.mjs";

async function main() {
  const outputs = [
    await buildChoice1(),
    await buildChoice2(),
    await buildChoice3(),
    await buildChoice4(),
    await buildChoice5(),
  ];
  console.log("\nBuilt 5 standalone PDF-style PPTX decks:");
  for (const out of outputs) console.log(`  - ${out}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
