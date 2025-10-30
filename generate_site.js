const fs = require('fs');
const simpleGit = require('simple-git');
const OpenAI = require("openai");

const OPENAI_API_KEY = process.env.OPENAI_API_KEY; // load from environment variable
const clientData = {
  business_name: "PageBot",
  industry: "AI Website Builder",
  location: "UK",
  form_link: "https://forms.gle/YOUR_FORM_LINK",
};

const openai = new OpenAI({ apiKey: OPENAI_API_KEY });

async function generateContent() {
  const prompt = `
Write homepage content as JSON:
Business: ${clientData.business_name}
Industry: ${clientData.industry}
Location: ${clientData.location}
Include: headline, subheadline, about, 3 services, contact
Output JSON: {"headline":"","subheadline":"","about":"","service1":"","service2":"","service3":"","contact":""}
  `;
  const completion = await openai.chat.completions.create({
    model: "gpt-3.5-turbo",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.7,
    max_tokens: 300
  });
  const text = completion.choices[0].message.content.trim();
  return JSON.parse(text);
}

async function buildSite() {
  const content = await generateContent();
  let html = fs.readFileSync(`./index.html`, "utf-8");
  html = html.replace("{{headline}}", content.headline)
             .replace("{{subheadline}}", content.subheadline)
             .replace("{{about}}", content.about)
             .replace("{{service1}}", content.service1)
             .replace("{{service2}}", content.service2)
             .replace("{{service3}}", content.service3)
             .replace("{{contact}}", content.contact)
             .replace("{{form_link}}", clientData.form_link);
  fs.writeFileSync(`./index.html`, html);
  console.log("Website content generated!");
}

async function pushToGitHub() {
  const git = simpleGit("./");
  await git.add('./*');
  await git.commit('Auto-update site content');
  await git.push('origin', 'main');
  console.log("Pushed to GitHub!");
}

async function main() {
  await buildSite();
  await pushToGitHub();
}

main();
