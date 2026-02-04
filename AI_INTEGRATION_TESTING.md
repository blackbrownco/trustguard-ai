# AI/ML Integration Testing Guide

## 🤖 AI Service Setup

### 1. Configure OpenAI API Key

To enable real AI capabilities, you'll need an OpenAI API key:

1. **Get API Key**:
   - Visit [OpenAI Platform](https://platform.openai.com/)
   - Sign up for an account (new users get $5 free credit)
   - Navigate to API Keys section
   - Create a new secret key

2. **Configure Backend**:
   ```bash
   # Add to backend/.env file
   OPENAI_API_KEY=sk-your-api-key-here
   ```

3. **Restart Backend**:
   ```bash
   cd backend
   npm run dev
   ```

### 2. Alternative Free AI Options

If you prefer other free services:

#### Hugging Face Inference API
```bash
# Get token from https://huggingface.co/settings/tokens
HUGGING_FACE_TOKEN=your-token-here
```

#### Anthropic Claude (Limited Free Access)
```bash
# Check https://www.anthropic.com/claude for free access options
ANTHROPIC_API_KEY=your-api-key-here
```

## 🧪 Testing AI Features

### 1. Backend Testing

#### Check AI Service Status
```bash
curl http://localhost:3001/api/v1/ai/status
```

Expected response when enabled:
```json
{
  "enabled": true,
  "service": "OpenAI GPT-3.5",
  "fallbackMode": false
}
```

Expected response when disabled:
```json
{
  "enabled": false,
  "service": "OpenAI GPT-3.5",
  "fallbackMode": true
}
```

#### Test Chat Endpoint
```bash
curl -X POST http://localhost:3001/api/v1/ai/chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_AUTH_TOKEN" \
  -d '{
    "message": "Analyze the risk profile of CloudSecure Inc.",
    "context": {
      "includeVendors": true,
      "includeAssessments": true
    }
  }'
```

#### Test Vendor Risk Analysis
```bash
curl -X POST http://localhost:3001/api/v1/ai/analyze/vendor_1/a1 \
  -H "Authorization: Bearer YOUR_AUTH_TOKEN"
```

### 2. Frontend Testing

#### AI Assistant Page
1. Navigate to `/ai-assistant`
2. Observe the status badge:
   - **⚡ OpenAI GPT-3.5** (when enabled)
   - **🧠 Fallback Mode** (when disabled)
3. Test chat functionality:
   - Type: "Analyze CloudSecure Inc."
   - Type: "What are common vulnerabilities?"
   - Type: "Suggest remediation steps"

#### Expected Behaviors

**With AI Enabled:**
- Real-time responses from OpenAI
- Context-aware answers
- Professional risk analysis
- Specific vendor recommendations

**With Fallback Mode:**
- Rule-based responses
- Predefined answer patterns
- Generic security guidance
- Same UI experience but simulated intelligence

### 3. Feature Testing Checklist

#### ✅ AI Chat Assistant
- [ ] Status indicator shows correct mode
- [ ] Messages display with proper timestamps
- [ ] Loading indicators work correctly
- [ ] Error handling for API failures
- [ ] Context-aware responses when enabled
- [ ] Fallback responses when disabled

#### ✅ Vendor Risk Analysis
- [ ] Can analyze individual vendors
- [ ] Generates detailed risk reports
- [ ] Updates assessment summaries
- [ ] Shows AI-generated insights
- [ ] Handles missing data gracefully

#### ✅ Assessment Summarization
- [ ] Creates executive summaries
- [ ] Processes questionnaire responses
- [ ] Stores summaries in database
- [ ] Prevents duplicate processing

#### ✅ Batch Processing
- [ ] Can analyze multiple vendors
- [ ] Shows progress indicators
- [ ] Handles partial failures
- [ ] Limits batch size appropriately

## 🔧 Troubleshooting

### Common Issues

1. **"AI service not enabled"**
   - Check that `OPENAI_API_KEY` is set in backend `.env`
   - Verify the API key is valid and has credits
   - Restart the backend server

2. **"Rate limit exceeded"**
   - OpenAI has rate limits on free tier
   - Wait a minute and try again
   - Consider upgrading to paid plan for production

3. **"Invalid API key"**
   - Double-check the API key format
   - Ensure no extra spaces or quotes
   - Regenerate key if needed

4. **Slow responses**
   - AI processing takes 2-5 seconds typically
   - Check internet connectivity
   - Monitor API usage limits

### Debug Commands

```bash
# Check backend logs
tail -f backend/logs/combined.log

# Test database connection
curl http://localhost:3001/health

# Check if vendors exist
sqlite3 backend/database.sqlite "SELECT id, name FROM vendors LIMIT 5;"

# Check if assessments exist
sqlite3 backend/database.sqlite "SELECT id, vendor_id, status FROM assessments LIMIT 5;"
```

## 📊 Performance Monitoring

### Response Times
- **Chat responses**: 2-4 seconds (AI enabled)
- **Risk analysis**: 3-6 seconds (AI enabled)
- **Fallback responses**: < 1 second
- **Status checks**: < 100ms

### Cost Considerations
- OpenAI GPT-3.5: ~$0.002 per 1K tokens
- Typical interaction: 500-1000 tokens
- Cost per analysis: $0.001-$0.002
- Free tier ($5): ~2,500-5,000 interactions

## 🚀 Production Considerations

### Security
- Store API keys securely in environment variables
- Never commit keys to version control
- Use role-based access control for AI endpoints
- Implement rate limiting to prevent abuse

### Scalability
- Cache frequent responses
- Implement request queuing for high volume
- Consider regional API endpoints
- Monitor usage and costs regularly

### Reliability
- Always implement fallback logic
- Handle API timeouts gracefully
- Provide clear error messages to users
- Log all AI interactions for auditing

## 🎯 Success Metrics

### Functional Tests
- ✅ AI status endpoint returns correct information
- ✅ Chat responses are generated appropriately
- ✅ Risk analysis produces structured data
- ✅ Fallback mode works when AI is unavailable
- ✅ All API endpoints return proper error codes

### User Experience Tests
- ✅ Status badge accurately reflects AI availability
- ✅ Loading states provide clear feedback
- ✅ Error messages are helpful and actionable
- ✅ Response quality meets business requirements
- ✅ Performance is acceptable for production use

---

**Next Steps:**
1. Configure your preferred AI service
2. Run the test suite above
3. Monitor usage and costs
4. Gather user feedback
5. Iterate on prompts and features