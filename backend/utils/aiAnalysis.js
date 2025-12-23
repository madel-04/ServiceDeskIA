const axios = require('axios');

/**
 * Analyze image using Pollinations.ai API
 * @param {string} imageUrl - URL or path to the image
 * @returns {Promise<object>} Analysis results with tags, objects, description
 */
exports.analyzeImage = async (imageUrl) => {
  try {
    // Using Pollinations.ai image analysis
    // The API endpoint for image analysis
    const response = await axios.post('https://image.pollinations.ai/prompt/analyze', {
      image: imageUrl
    }, {
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Parse the response and extract useful information
    const analysis = {
      tags: [],
      objects: [],
      description: '',
      confidence: 0
    };

    if (response.data) {
      // Extract tags and objects from the analysis
      analysis.description = response.data.description || '';
      analysis.tags = response.data.tags || [];
      analysis.objects = response.data.objects || [];
      analysis.confidence = response.data.confidence || 0.5;
    }

    return analysis;
  } catch (error) {
    console.error('Image analysis error:', error.message);
    
    // Fallback: Basic analysis based on filename or return empty results
    return {
      tags: [],
      objects: [],
      description: 'Image analysis unavailable',
      confidence: 0
    };
  }
};

/**
 * Alternative: Analyze image using a simple classification
 * This is a fallback method that uses basic image properties
 */
exports.basicImageAnalysis = async (filename) => {
  const tags = [];
  const objects = [];
  
  // Simple keyword-based analysis from filename
  const lowerFilename = filename.toLowerCase();
  
  if (lowerFilename.includes('desk') || lowerFilename.includes('table')) {
    tags.push('furniture', 'desk');
    objects.push('desk');
  }
  if (lowerFilename.includes('chair')) {
    tags.push('furniture', 'chair');
    objects.push('chair');
  }
  if (lowerFilename.includes('screen') || lowerFilename.includes('monitor')) {
    tags.push('electronics', 'monitor');
    objects.push('monitor');
  }
  if (lowerFilename.includes('keyboard')) {
    tags.push('electronics', 'keyboard');
    objects.push('keyboard');
  }
  if (lowerFilename.includes('damage') || lowerFilename.includes('broken')) {
    tags.push('damage', 'broken');
  }
  
  return {
    tags: tags.length > 0 ? tags : ['office-item'],
    objects: objects.length > 0 ? objects : ['unknown-object'],
    description: 'Basic analysis based on file properties',
    confidence: 0.3
  };
};

/**
 * Suggest ticket category and priority based on AI analysis
 */
exports.suggestTicketDetails = (aiAnalysis, description) => {
  const suggestions = {
    category: 'other',
    priority: 'medium',
    relatedIssues: [],
    confidence: 0.5
  };

  const descriptionLower = description.toLowerCase();
  const allTags = [...(aiAnalysis.tags || []), ...(aiAnalysis.objects || [])];
  
  // Determine category
  if (allTags.some(tag => ['computer', 'laptop', 'monitor', 'keyboard', 'mouse'].includes(tag)) ||
      descriptionLower.includes('computer') || descriptionLower.includes('laptop')) {
    suggestions.category = 'hardware';
  } else if (descriptionLower.includes('software') || descriptionLower.includes('application') ||
             descriptionLower.includes('program')) {
    suggestions.category = 'software';
  } else if (descriptionLower.includes('network') || descriptionLower.includes('wifi') ||
             descriptionLower.includes('internet') || descriptionLower.includes('connection')) {
    suggestions.category = 'network';
  } else if (allTags.some(tag => ['desk', 'chair', 'furniture', 'room'].includes(tag)) ||
             descriptionLower.includes('facility') || descriptionLower.includes('building')) {
    suggestions.category = 'facility';
  }

  // Determine priority
  if (descriptionLower.includes('urgent') || descriptionLower.includes('critical') ||
      descriptionLower.includes('emergency') || allTags.includes('broken')) {
    suggestions.priority = 'urgent';
  } else if (descriptionLower.includes('important') || descriptionLower.includes('damage')) {
    suggestions.priority = 'high';
  } else if (descriptionLower.includes('minor') || descriptionLower.includes('low')) {
    suggestions.priority = 'low';
  }

  // Add related issues suggestions
  if (suggestions.category === 'hardware') {
    suggestions.relatedIssues = ['Check power connections', 'Verify hardware compatibility', 'Run diagnostics'];
  } else if (suggestions.category === 'software') {
    suggestions.relatedIssues = ['Check for updates', 'Clear cache', 'Restart application'];
  } else if (suggestions.category === 'network') {
    suggestions.relatedIssues = ['Check cable connections', 'Restart router', 'Verify network settings'];
  }

  suggestions.confidence = aiAnalysis.confidence || 0.5;

  return suggestions;
};
