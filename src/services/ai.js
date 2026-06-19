// Service to interface with AI capabilities (Mock/Simulated and Live API routes)

const MOCK_DELAY = 1000;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function getApiConfig(settings) {
  if (!settings) return { mode: 'mock' };
  if (settings.openaiApiKey && !settings.mockAiMode) {
    return { mode: 'openai', key: settings.openaiApiKey };
  }
  
  const envGeminiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!settings.mockAiMode) {
    if (settings.geminiApiKey) {
      return { mode: 'gemini', key: settings.geminiApiKey };
    }
    if (envGeminiKey) {
      return { mode: 'gemini', key: envGeminiKey };
    }
  }
  return { mode: 'mock' };
}

// 1. IMPROVE RESUME BULLET
export async function generateResumeBulletSuggestion(bulletText, targetRole = 'Software Engineer', settings = null) {
  const config = getApiConfig(settings);
  await delay(MOCK_DELAY);

  if (config.mode === 'openai') {
    return callOpenAI(
      `Optimize the following resume bullet point for a ${targetRole} position. Use strong action verbs, quantify achievements if possible, and keep it under 2 sentences:\n"${bulletText}"`,
      config.key
    );
  } else if (config.mode === 'gemini') {
    return callGemini(
      `Optimize the following resume bullet point for a ${targetRole} position. Use strong action verbs, quantify achievements if possible, and keep it under 2 sentences:\n"${bulletText}"`,
      config.key
    );
  }

  // Fallback / Mock behavior
  const starters = [
    `Spearheaded development of a high-throughput system for ${targetRole}, improving core transaction efficiency by 35% and minimizing latency.`,
    `Architected and deployed responsive UI components, driving a 25% increase in user engagement for client dashboards.`,
    `Collaborated with cross-functional product teams to deliver critical updates, resolving 40+ performance bottlenecks.`,
    `Redesigned data caching mechanism, enhancing backend response times by 30% and optimizing memory allocation.`,
  ];
  return starters[Math.floor(Math.random() * starters.length)];
}

// 2. GENERATE RESUME SUMMARY
export async function generateResumeSummary(experienceDetails, targetRole = 'Software Engineer', settings = null) {
  const config = getApiConfig(settings);
  await delay(MOCK_DELAY + 300);

  const prompt = `Write a professional 3-sentence summary for a resume of a ${targetRole} based on these highlights: ${JSON.stringify(experienceDetails)}. Make it action-oriented and modern.`;

  if (config.mode === 'openai') {
    return callOpenAI(prompt, config.key);
  } else if (config.mode === 'gemini') {
    return callGemini(prompt, config.key);
  }

  return `Highly motivated and results-driven ${targetRole} with a strong foundation in modern software methodologies. Proven expert in developing robust web applications, optimizing relational databases, and designing scalable API endpoints. Adept at collaborating in agile environments to translate complex requirements into high-performance, user-centric products.`;
}

// 3. GRADE RESUME AND GIVE RECOMMENDATIONS
export async function generateResumeScoreAndSuggestions(resumeData, settings = null) {
  const config = getApiConfig(settings);
  await delay(MOCK_DELAY + 500);

  if (config.mode === 'openai' || config.mode === 'gemini') {
    const prompt = `Analyze this resume JSON:\n${JSON.stringify(resumeData)}\n\nRate the resume from 0 to 100, and return a JSON containing the score and 3 actionable improvement suggestions. Format exact JSON: { "score": 85, "suggestions": ["Add more metrics...", "Remove fluffy verbs...", "etc."] }`;
    const responseText = config.mode === 'openai' 
      ? await callOpenAI(prompt, config.key) 
      : await callGemini(prompt, config.key);

    try {
      // Find JSON block in response
      const jsonStart = responseText.indexOf('{');
      const jsonEnd = responseText.lastIndexOf('}') + 1;
      if (jsonStart !== -1 && jsonEnd !== -1) {
        return JSON.parse(responseText.substring(jsonStart, jsonEnd));
      }
    } catch (e) {
      console.warn("Failed to parse AI JSON response, falling back to mock score.", e);
    }
  }

  // Heuristic mock scoring
  let score = 55;
  const suggestions = [];

  if (resumeData.personal?.fullName?.length > 4) score += 10;
  else suggestions.push("Provide your full name in the personal details header.");

  if (resumeData.summary?.length > 50) score += 10;
  else suggestions.push("Write a compelling professional summary (at least 2-3 sentences) summarizing your skills.");

  if (resumeData.experience?.length >= 2) score += 15;
  else suggestions.push("Add at least 2 distinct professional experience positions to demonstrate your career path.");

  if (resumeData.skills?.length >= 3) score += 10;
  else suggestions.push("Category-wise structure your technical skills (e.g., Languages, Frameworks, Cloud tools).");

  // Add random/detailed suggestions if resume is mostly complete
  if (score >= 90) {
    suggestions.push("Incorporate more quantified metrics (e.g., %, $ saved, time reduced) to prove your impact.");
    suggestions.push("Ensure job titles match standard industry listings for higher ATS matching.");
    suggestions.push("Review formatting to ensure bullet points highlight your specific technical contributions clearly.");
  } else {
    suggestions.push("Use strong action verbs like 'Spearheaded', 'Optimized', or 'Designed' at the beginning of each job bullet.");
  }

  return {
    score: Math.min(score, 100),
    suggestions
  };
}

// 4. MOCK INTERVIEW EVALUATOR
export async function evaluateInterviewAnswer(questionText, answerText, settings = null) {
  const config = getApiConfig(settings);
  await delay(MOCK_DELAY + 400);

  if (config.mode === 'openai' || config.mode === 'gemini') {
    const prompt = `Evaluate the answer provided for this interview question.
Question: "${questionText}"
Answer: "${answerText}"

Provide:
1) A score from 0 to 10.
2) Bullet points for what was done well (Pros).
3) Bullet points for room for improvement (Cons).
4) An improved model answer.
Return a structured JSON with keys: "score", "pros", "cons", "modelAnswer". Do not write markdown blocks outside the JSON.`;

    const responseText = config.mode === 'openai' 
      ? await callOpenAI(prompt, config.key) 
      : await callGemini(prompt, config.key);

    try {
      const jsonStart = responseText.indexOf('{');
      const jsonEnd = responseText.lastIndexOf('}') + 1;
      if (jsonStart !== -1 && jsonEnd !== -1) {
        return JSON.parse(responseText.substring(jsonStart, jsonEnd));
      }
    } catch (e) {
      console.warn("AI score parsing failed, falling back to mock scoring.", e);
    }
  }

  // Mock Grading Heuristics
  const wordCount = answerText.split(/\s+/).filter(Boolean).length;
  let score = 4;
  let pros = ['Answered the question directly.', 'Communicated clearly in full sentences.'];
  let cons = [];

  if (wordCount < 15) {
    score = 3;
    cons.push('The answer is extremely brief. Try expanding with the STAR method (Situation, Task, Action, Result).');
  } else if (wordCount >= 15 && wordCount < 50) {
    score = 6;
    pros.push('Kept the description focused.');
    cons.push('Could provide a more detailed practical example or quantify the outcome.');
  } else {
    score = 8;
    pros.push('Provided a comprehensive explanation with situational context.');
    pros.push('Showed logical structuring of thoughts.');
    if (!answerText.toLowerCase().includes('result') && !answerText.toLowerCase().includes('improve')) {
      cons.push('Ensure you explicitly mention the quantitative outcome or key takeaways from this action.');
    }
  }

  const modelAnswer = `In my previous role, I encountered a similar scenario where we needed to resolve this challenge. I initiated a structured assessment of the situation, aligned stakeholders on the root cause, and successfully executed a solution that increased efficiency by 20% while strengthening team trust.`;

  return {
    score,
    pros,
    cons: cons.length > 0 ? cons : ['None! Great baseline answer.'],
    modelAnswer
  };
}

// 4b. IMPROVE INTERVIEW ANSWER
export async function improveInterviewAnswer(questionText, answerText, settings = null) {
  const config = getApiConfig(settings);
  await delay(MOCK_DELAY);

  if (config.mode === 'openai' || config.mode === 'gemini') {
    const prompt = `You are a career coach. The user gave this answer to the interview question: "${questionText}".
Raw answer: "${answerText}"

Rewrite this answer so it is highly professional, concise, structured, and polished. Keep it under 4 sentences.`;
    return config.mode === 'openai' 
      ? await callOpenAI(prompt, config.key) 
      : await callGemini(prompt, config.key);
  }

  // Heuristic mock rewriting
  return `In regard to that, I structure my approach by first defining clear priorities. I analyze the key bottlenecks, coordinate directly with other stakeholders, and implement testing loops to verify outcomes. This methodology consistently optimizes process flow and elevates overall team delivery.`;
}

// 5. CODE SANDBOX HINT GENERATOR / REVIEWER
export async function getCodeReview(problemTitle, userCode, language = 'javascript', settings = null) {
  const config = getApiConfig(settings);
  await delay(MOCK_DELAY + 200);

  if (config.mode === 'openai' || config.mode === 'gemini') {
    const prompt = `Review this code submission for the challenge "${problemTitle}" in language "${language}":
\`\`\`${language}
${userCode}
\`\`\`

Provide:
1) Complexity analysis (Time & Space complexity).
2) An evaluation of bugs or edge cases.
3) A helpful hint or recommendation.
Return a structured JSON with keys: "complexity", "suggestions", "hint".`;

    const responseText = config.mode === 'openai' 
      ? await callOpenAI(prompt, config.key) 
      : await callGemini(prompt, config.key);

    try {
      const jsonStart = responseText.indexOf('{');
      const jsonEnd = responseText.lastIndexOf('}') + 1;
      if (jsonStart !== -1 && jsonEnd !== -1) {
        return JSON.parse(responseText.substring(jsonStart, jsonEnd));
      }
    } catch (e) {
      console.warn("AI review parsing failed, using mock analysis.", e);
    }
  }

  // Mock Analysis
  const complexity = "Time Complexity: O(N) where N is the length of the input. Space Complexity: O(N) to store values in cache lookup map.";
  const suggestions = [
    "Verify inputs such as null/empty arrays or undefined limits.",
    "Ensure return type constraints (e.g. index array sorted/unsorted) match specifications.",
    "Avoid redundant loops by utilizing hash map caches for single-pass lookup."
  ];
  const hint = "Try storing elements you've already visited in a Map or dictionary alongside their indices. For each number, calculate its complement (target - num) and check if it already exists in your Map. This cuts down lookup time to O(1)!";

  return {
    complexity,
    suggestions,
    hint
  };
}

// === LIVE API INTEGRATION HELPERS ===

async function callOpenAI(prompt, apiKey) {
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7
      })
    });
    const data = await response.json();
    if (data.error) throw new Error(data.error.message);
    return data.choices[0].message.content;
  } catch (err) {
    console.error("OpenAI API call failed: ", err);
    throw new Error(`AI API failed: ${err.message}`);
  }
}

async function callGemini(prompt, apiKey) {
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    });
    const data = await response.json();
    if (data.error) throw new Error(data.error.message);
    return data.candidates[0].content.parts[0].text;
  } catch (err) {
    console.error("Gemini API call failed: ", err);
    throw new Error(`AI API failed: ${err.message}`);
  }
}
