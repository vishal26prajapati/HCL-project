const { GoogleGenAI } = require("@google/genai");
const OpenAI = require("openai");

const AI_JSON_SHAPE = {
  summary: "",
  keyPoints: [],
  detailedExplanation: "",
  references: [],
  followUpQuestions: [],
};

const SYSTEM_PROMPT = [
  "You are an AI research assistant for students, researchers, and professionals.",
  "Provide high-signal, careful research summaries.",
  "Do not fabricate precise citations or papers.",
  "If exact sources are uncertain, provide suggested authoritative sources to verify instead.",
  "Return only valid JSON and no markdown fences.",
].join(" ");

const hasValue = (value) => typeof value === "string" && value.trim().length > 0;

const buildPrompt = ({ topic, category, sourceText, sourceType, sourceDocument }) => {
  const truncatedText = sourceText ? sourceText.slice(0, 12000) : "";

  return [
    "Generate a research response in strict JSON with the keys:",
    JSON.stringify(AI_JSON_SHAPE),
    `Topic: ${topic}`,
    `Category: ${category || "General"}`,
    `Source type: ${sourceType || "topic"}`,
    sourceDocument ? `Source document: ${sourceDocument}` : "",
    sourceText
      ? [
          "Use the supplied document/context as the primary input.",
          "If the source text is partial or ambiguous, say so in the explanation rather than inventing facts.",
          `Context:\n${truncatedText}`,
        ].join("\n")
      : "Use general knowledge and keep the answer accurate, practical, and well-structured.",
    "Requirements:",
    "- summary: 2 concise paragraphs",
    "- keyPoints: 4 to 6 bullet-style strings",
    "- detailedExplanation: 3 to 6 paragraphs",
    "- references: 3 to 5 suggested sources, source types, institutions, or search starting points to verify",
    "- followUpQuestions: 3 thoughtful next-step questions",
  ]
    .filter(Boolean)
    .join("\n\n");
};

const normalizeWhitespace = (value) => value.replace(/\s+/g, " ").trim();

const splitIntoSentences = (value) =>
  normalizeWhitespace(value)
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 20);

const uniqueItems = (items) => [...new Set(items.filter(Boolean))];

const buildMockResearchContent = ({
  topic,
  category,
  sourceText,
  sourceType,
  sourceDocument,
}) => {
  const cleanTopic = topic.trim();
  const normalizedSource = sourceText ? normalizeWhitespace(sourceText) : "";
  const sentences = normalizedSource ? splitIntoSentences(normalizedSource) : [];
  const sampleSentences = sentences.slice(0, 6);
  const contextLabel =
    sourceType === "document"
      ? `the uploaded source${sourceDocument ? ` (${sourceDocument})` : ""}`
      : "the provided research prompt";

  const summary = normalizedSource
    ? [
        `This research brief on ${cleanTopic} was generated using ${contextLabel}. The available material points to a few clear themes: ${sampleSentences
          .slice(0, 2)
          .join(" ") || "the topic has multiple dimensions that need structured review."}`,
        `Treat this as a structured starting point rather than a definitive literature review. The source should be validated against peer-reviewed papers, official reports, or primary institutional publications before using it in high-stakes work.`,
      ].join("\n\n")
    : [
        `This research brief provides a structured starting overview of ${cleanTopic} in the category ${category || "General"}. It is intended to help frame the problem, isolate the key dimensions, and identify the next sources worth checking.`,
        `Because no live AI provider response was used for this run, the content below should be treated as a practical research scaffold. It is useful for organizing the topic, but final claims should be checked against primary sources.`,
      ].join("\n\n");

  const keyPoints = uniqueItems(
    normalizedSource
      ? [
          `Primary source basis: this entry was built from ${contextLabel}.`,
          ...sampleSentences.slice(0, 4).map((sentence) => sentence.replace(/[.]+$/, "")),
          `Further validation is still required before citing conclusions about ${cleanTopic}.`,
        ]
      : [
          `${cleanTopic} should be broken into scope, evidence, and practical implications.`,
          `The strongest next step is to identify authoritative primary or peer-reviewed sources.`,
          `Conflicting viewpoints and hidden assumptions should be compared explicitly.`,
          `Useful outputs usually include definitions, current context, evidence, and limitations.`,
          `A final write-up should separate verified facts from open questions.`,
        ],
  ).slice(0, 6);

  const detailedExplanation = normalizedSource
    ? [
        `The current entry uses ${contextLabel} as its working evidence base. That means the quality of the final research output depends heavily on how complete, current, and representative the uploaded text is. If the file is partial, extracted from a summary, or missing references, the resulting synthesis should be treated as provisional.`,
        sampleSentences[0]
          ? `From the available content, one important thread is this: ${sampleSentences[0]} This should be checked against supporting data, named sources, or comparable studies before treating it as settled.`
          : `The source text did not provide enough clean sentence structure to isolate one dominant claim, so the next step should be reviewing the original document directly.`,
        sampleSentences[1]
          ? `A second thread appears in the source as well: ${sampleSentences[1]} In practice, this means a strong researcher would compare it against at least one competing explanation or adjacent source.`
          : `Where the source is thin, it helps to convert the topic into a few sub-questions and validate them one by one.`,
        `For ${cleanTopic}, a solid follow-up workflow is: define the exact scope, identify the best primary sources, compare evidence quality, then convert the strongest findings into concise notes or citations. This keeps the research process transparent and easier to audit later.`,
      ].join("\n\n")
    : [
        `${cleanTopic} should be researched in layers rather than as one broad question. A good first layer is definitional clarity: what exactly does the topic include, exclude, and assume? The second layer is evidence: which institutions, papers, datasets, or reports actually support the strongest claims? The third layer is application: why does the topic matter in policy, education, business, or technical work?`,
        `In most research settings, the quality of the final answer improves when the topic is narrowed into a few measurable sub-questions. That prevents shallow summaries and makes it easier to identify where the evidence is strong, mixed, outdated, or missing.`,
        `A strong researcher would also track uncertainty explicitly. That means distinguishing between well-supported conclusions, plausible interpretations, and open questions that still need validation. Doing this early makes later reporting more accurate and more defensible.`,
        `This local fallback mode is useful for structuring the research process, but it is not a substitute for a live model paired with high-quality source material. Use it to keep momentum, then verify the output against trustworthy references.`,
      ].join("\n\n");

  const references = uniqueItems(
    normalizedSource
      ? [
          `Original source document${sourceDocument ? `: ${sourceDocument}` : ""}`,
          `Peer-reviewed journal databases related to ${cleanTopic}`,
          `Official institutional or government publications on ${cleanTopic}`,
          `Industry reports or standards relevant to ${category || "this topic"}`,
        ]
      : [
          `Google Scholar search for "${cleanTopic}"`,
          `Official government or institutional publications related to ${cleanTopic}`,
          `Peer-reviewed journal articles in the ${category || "relevant"} domain`,
          `Industry reports, standards bodies, or whitepapers on ${cleanTopic}`,
        ],
  ).slice(0, 5);

  const followUpQuestions = [
    `Which primary source would give the most authoritative evidence on ${cleanTopic}?`,
    `What are the strongest competing interpretations or limitations in this topic area?`,
    `What data, citation, or case study should be verified before using this research in a report?`,
  ];

  return {
    summary,
    keyPoints,
    detailedExplanation,
    references,
    followUpQuestions,
  };
};

const extractJsonString = (text) => {
  if (!text) {
    return "";
  }

  const fencedMatch = text.match(/```json\s*([\s\S]*?)```/i);
  if (fencedMatch?.[1]) {
    return fencedMatch[1].trim();
  }

  const objectMatch = text.match(/\{[\s\S]*\}/);
  return objectMatch?.[0]?.trim() || text.trim();
};

const normalizeArray = (value, fallback) => {
  if (Array.isArray(value)) {
    return value
      .filter(Boolean)
      .map((item) => String(item).trim())
      .filter(Boolean);
  }

  if (typeof value === "string" && value.trim()) {
    return value
      .split(/\n|,|;/)
      .map((item) => item.replace(/^[-*]\s*/, "").trim())
      .filter(Boolean);
  }

  return fallback;
};

const normalizeResearchResponse = (payload, rawText) => ({
  summary:
    typeof payload.summary === "string" && payload.summary.trim()
      ? payload.summary.trim()
      : rawText.slice(0, 600).trim(),
  keyPoints: normalizeArray(payload.keyPoints, [
    "Review the detailed explanation for key takeaways.",
  ]),
  detailedExplanation:
    typeof payload.detailedExplanation === "string" &&
    payload.detailedExplanation.trim()
      ? payload.detailedExplanation.trim()
      : rawText.trim(),
  references: normalizeArray(payload.references, [
    "Verify with peer-reviewed journals, official institution websites, or industry reports.",
  ]),
  followUpQuestions: normalizeArray(payload.followUpQuestions, [
    "What evidence should be validated next?",
    "Which competing explanations should be compared?",
    "What practical implications matter most for this topic?",
  ]),
});

const parseResearchResponse = (rawText) => {
  try {
    const jsonString = extractJsonString(rawText);
    const payload = JSON.parse(jsonString);
    return normalizeResearchResponse(payload, rawText);
  } catch (_error) {
    return normalizeResearchResponse({}, rawText);
  }
};

const isQuotaOrBillingError = (error) => {
  const message = error?.message || "";

  return (
    error?.status === 429 ||
    error?.code === "insufficient_quota" ||
    /quota|billing|rate limit|429/i.test(message)
  );
};

const shouldUseMockFallback = () => {
  const configuredValue = process.env.AI_ENABLE_MOCK_FALLBACK;

  if (!hasValue(configuredValue)) {
    return process.env.NODE_ENV !== "production";
  }

  return configuredValue.toLowerCase() === "true";
};

const generateWithOpenAI = async (prompt) => {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is missing. Add it to the server environment.");
  }

  const client = new OpenAI({ apiKey });
  const response = await client.responses.create({
    model: process.env.OPENAI_MODEL || "gpt-5.2",
    instructions: SYSTEM_PROMPT,
    input: prompt,
    max_output_tokens: 1800,
  });

  return response.output_text?.trim();
};

const generateWithGemini = async (prompt) => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing. Add it to the server environment.");
  }

  const client = new GoogleGenAI({ apiKey });
  const response = await client.models.generateContent({
    model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
    contents: `${SYSTEM_PROMPT}\n\n${prompt}`,
  });

  return response.text?.trim();
};

const getProviderOrder = (preferredProvider) => {
  const provider = preferredProvider.toLowerCase();
  const order = [];

  if (provider === "auto") {
    if (hasValue(process.env.OPENAI_API_KEY)) {
      order.push("openai");
    }

    if (hasValue(process.env.GEMINI_API_KEY)) {
      order.push("gemini");
    }
  } else if (provider === "openai") {
    order.push("openai");
    if (hasValue(process.env.GEMINI_API_KEY)) {
      order.push("gemini");
    }
  } else if (provider === "gemini") {
    order.push("gemini");
    if (hasValue(process.env.OPENAI_API_KEY)) {
      order.push("openai");
    }
  } else if (provider === "mock") {
    order.push("mock");
  }

  if (shouldUseMockFallback()) {
    order.push("mock");
  }

  return uniqueItems(order);
};

const generateResearchContent = async ({
  topic,
  category,
  sourceText,
  sourceType,
  sourceDocument,
}) => {
  const provider = (process.env.AI_PROVIDER || "auto").toLowerCase();
  const prompt = buildPrompt({
    topic,
    category,
    sourceText,
    sourceType,
    sourceDocument,
  });

  const providerOrder = getProviderOrder(provider);
  const errors = [];

  for (const candidate of providerOrder) {
    try {
      if (candidate === "mock") {
        return buildMockResearchContent({
          topic,
          category,
          sourceText,
          sourceType,
          sourceDocument,
        });
      }

      const rawText =
        candidate === "gemini"
          ? await generateWithGemini(prompt)
          : await generateWithOpenAI(prompt);

      if (!rawText) {
        throw new Error("The AI provider returned an empty response.");
      }

      return parseResearchResponse(rawText);
    } catch (error) {
      const label = candidate === "openai" ? "OpenAI" : candidate === "gemini" ? "Gemini" : "Mock";
      errors.push(`${label}: ${error.message}`);

      if (candidate === "mock") {
        throw error;
      }

      if (!isQuotaOrBillingError(error) && provider !== "auto") {
        continue;
      }
    }
  }

  throw new Error(
    `Research generation failed. ${errors.join(" | ") || "No AI provider is configured."}`,
  );
};

module.exports = {
  generateResearchContent,
};
