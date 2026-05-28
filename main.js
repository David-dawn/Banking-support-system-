
import fs from "fs";
import dotenv from "dotenv";

dotenv.config();

const API_KEY = process.env.OPENROUTER_API_KEY;
const MODEL_NAME = process.env.MODEL_NAME;

const userQuery = process.argv[2];

if (!userQuery) {
  console.log("\n❌ Please provide a customer query.\n");
  console.log('Example: node main.js "I was charged twice on my card"\n');
  process.exit(1);
}


const divider = () => console.log("\n" + "─".repeat(60) + "\n");

const stepHeader = (step, title) => {
  console.log(`\n🟦 STEP ${step} — ${title}`);
  console.log("⏳ Processing...\n");
};

const printResult = (label, content) => {
  console.log(`✅ ${label}`);
  console.log(content);
  divider();
};


function loadPrompt(path) {
  return fs.readFileSync(path, "utf-8");
}

function fillPrompt(template, variables) {
  let result = template;

  for (const key in variables) {
    result = result.replaceAll(`{{${key}}}`, variables[key]);
  }

  return result;
}

async function callLLM(prompt) {
  const response = await fetch(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "Bank Support Prompt Chain",
      },
      body: JSON.stringify({
        model: MODEL_NAME,
        messages: [{ role: "user", content: prompt }],
      }),
    }
  );

  const data = await response.json();

  if (!data.choices || !data.choices.length) {
    throw new Error(data.error?.message || "No response returned from model.");
  }

  return data.choices[0].message.content;
}


async function runPromptChain() {
  try {
    console.log("\n====================================");
    console.log("🏦 BANK SUPPORT AI - PROMPT CHAIN");
    console.log("====================================");
    console.log("\n📩 Query:", userQuery);
    console.log("====================================\n");

    
    stepHeader(1, "Intent Detection");

    const prompt1 = fillPrompt(loadPrompt("./prompts/prompt1.txt"), {
      query: userQuery,
    });

    const intent = await callLLM(prompt1);
    printResult("Intent", intent);

   
    stepHeader(2, "Category Mapping");

    const prompt2 = fillPrompt(loadPrompt("./prompts/prompt2.txt"), {
      intent,
    });

    const categories = await callLLM(prompt2);
    printResult("Possible Categories", categories);

   
    stepHeader(3, "Category Selection");

    const prompt3 = fillPrompt(loadPrompt("./prompts/prompt3.txt"), {
      categories,
    });

    const bestCategory = await callLLM(prompt3);
    printResult("Best Category", bestCategory);

    
    stepHeader(4, "Detail Extraction");

    const prompt4 = fillPrompt(loadPrompt("./prompts/prompt4.txt"), {
      query: userQuery,
      category: bestCategory,
    });

    const details = await callLLM(prompt4);
    printResult("Extracted Details", details);

    
    stepHeader(5, "Response Generation");

    const prompt5 = fillPrompt(loadPrompt("./prompts/prompt5.txt"), {
      query: userQuery,
      category: bestCategory,
      details,
    });

    const finalResponse = await callLLM(prompt5);

    console.log("\n🟩 FINAL RESPONSE");
    console.log(finalResponse);

    console.log("\n====================================");
    console.log("✅ PROCESS COMPLETE");
    console.log("====================================\n");
  } catch (error) {
    console.log("\n❌ ERROR OCCURRED");
    console.error(error.message);
  }
}

runPromptChain();

