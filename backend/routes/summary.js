const express = require('express');
const { generateText } = require('ai');
const { groq } = require('@ai-sdk/groq');
const router = express.Router();

// Generate summary endpoint
router.post('/generate', async (req, res) => {
  try {
    const { transcript, prompt } = req.body;

    // Validation
    if (!transcript || typeof transcript !== 'string' || transcript.trim().length === 0) {
      return res.status(400).json({ 
        error: 'Transcript is required and must be a non-empty string' 
      });
    }

    if (transcript.length > 50000) {
      return res.status(400).json({ 
        error: 'Transcript is too long. Maximum 50,000 characters allowed.' 
      });
    }

    // Check API key
    if (!process.env.GROQ_API_KEY) {
      console.error('GROQ_API_KEY is not configured');
      return res.status(500).json({ 
        error: 'AI service not configured' 
      });
    }

    console.log(`Generating summary for transcript of ${transcript.length} characters`);

    // Generate summary using Groq
    const { text } = await generateText({
      model: groq('llama-3.3-70b-versatile'),
      system: 'You are an expert at creating clear, structured summaries from transcripts and meeting notes. Focus on extracting key information, decisions, and action items.',
      prompt: `Please analyze the following transcript and create a summary based on this instruction: "${prompt || 'Provide a clear and structured summary of the key points.'}"

Transcript:
${transcript}

Please provide a well-structured summary that follows the given instruction.`,
      maxTokens: 1000,
    });

    console.log('Summary generated successfully');

    res.json({ 
      summary: text,
      wordCount: text.split(' ').length,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error generating summary:', error);
    
    // Handle specific error types
    if (error.message?.includes('API key')) {
      return res.status(401).json({ 
        error: 'Invalid API key' 
      });
    }
    
    if (error.message?.includes('rate limit')) {
      return res.status(429).json({ 
        error: 'Rate limit exceeded. Please try again later.' 
      });
    }

    res.status(500).json({ 
      error: 'Failed to generate summary',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;
