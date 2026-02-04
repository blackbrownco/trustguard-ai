# Qwen AI Integration Guide

## 🚀 Using Qwen (Tongyi Qianwen) with TrustGuard AI

Qwen is Alibaba's advanced language model that offers excellent performance for cybersecurity and risk assessment tasks. Here's how to configure it for your TrustGuard AI application.

## 📋 Prerequisites

1. **AWS Account** - Qwen is accessed through AWS Bedrock
2. **Bedrock Access** - Request access to Qwen models in AWS Bedrock
3. **IAM Credentials** - AWS access key and secret key with Bedrock permissions

## 🔧 Configuration Steps

### 1. Enable Qwen in AWS Bedrock

1. Log into [AWS Console](https://console.aws.amazon.com/)
2. Navigate to **Amazon Bedrock**
3. Go to **Model access** in the left sidebar
4. Find **Qwen** models (Qwen-Max, Qwen-Plus, Qwen-Turbo)
5. Request access to the desired models
6. Wait for approval (usually within 24 hours)

### 2. Configure Environment Variables

Add these to your `backend/.env` file:

```env
# AWS Configuration for Qwen
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-access-key-id
AWS_SECRET_ACCESS_KEY=your-secret-access-key

# Optional: Remove OpenAI key if you want Qwen only
# OPENAI_API_KEY=
```

### 3. IAM Permissions Required

Your AWS user needs these permissions:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "bedrock:InvokeModel",
        "bedrock:InvokeModelWithResponseStream"
      ],
      "Resource": [
        "arn:aws:bedrock:*::foundation-model/qwen-max",
        "arn:aws:bedrock:*::foundation-model/qwen-plus",
        "arn:aws:bedrock:*::foundation-model/qwen-turbo"
      ]
    }
  ]
}
```

## 🎯 Qwen Model Options

### Qwen-Max (Recommended)
- Most capable model
- Best for complex risk analysis
- Higher cost but superior quality
- Model ID: `qwen-max`

### Qwen-Plus
- Good balance of capability and cost
- Suitable for most use cases
- Model ID: `qwen-plus`

### Qwen-Turbo
- Fastest and most economical
- Good for simple queries
- Model ID: `qwen-turbo`

## 💰 Pricing Comparison

| Service | Free Tier | Cost per 1K Tokens | Notes |
|---------|-----------|-------------------|-------|
| **Qwen-Max** | Limited free usage | ~$0.024 | Best quality |
| **Qwen-Plus** | Limited free usage | ~$0.008 | Balanced |
| **Qwen-Turbo** | Limited free usage | ~$0.002 | Most economical |
| **OpenAI GPT-3.5** | $5 credit | ~$0.002 | Popular choice |

## 🧪 Testing Qwen Integration

### 1. Check Service Status
```bash
curl http://localhost:3001/api/v1/ai/status
```

Should return:
```json
{
  "enabled": true,
  "service": "Qwen (Alibaba)",
  "serviceType": "qwen",
  "fallbackMode": false
}
```

### 2. Test Chat Functionality
```bash
curl -X POST http://localhost:3001/api/v1/ai/chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_AUTH_TOKEN" \
  -d '{"message": "Analyze the cybersecurity risks for a cloud service provider"}'
```

### 3. Compare Performance
Try the same prompts with both Qwen and OpenAI to compare:
- Response quality
- Response time
- Cost effectiveness
- Domain expertise

## 🔍 Key Advantages of Qwen

### 🌟 Multilingual Support
- Excellent Chinese language capabilities
- Strong performance in Asian markets
- Better understanding of regional compliance requirements

### 🛡️ Cybersecurity Expertise
- Trained on extensive security datasets
- Good understanding of compliance frameworks
- Strong analytical reasoning capabilities

### 💪 Technical Capabilities
- Advanced reasoning and analysis
- Good at structured output (JSON)
- Handles complex technical queries well

## ⚙️ Advanced Configuration

### Custom Model Selection
Modify the model selection in `aiService.ts`:

```typescript
private async callQwenAPI(prompt: string): Promise<string> {
  const command = new InvokeModelCommand({
    modelId: 'qwen-plus', // Change to qwen-max or qwen-turbo
    // ... rest of configuration
  });
}
```

### Parameter Tuning
Adjust generation parameters for your use case:

```typescript
body: JSON.stringify({
  prompt: prompt,
  max_tokens: 1000,
  temperature: 0.3,    // Lower = more deterministic
  top_p: 0.8,         // Nucleus sampling
  top_k: 50           // Top-k sampling
})
```

## 🆚 Qwen vs OpenAI Comparison

| Aspect | Qwen | OpenAI GPT-3.5 |
|--------|------|----------------|
| **Cost** | Competitive pricing | Standard market rate |
| **Quality** | Excellent for technical domains | Very good general purpose |
| **Speed** | Fast responses | Fast responses |
| **Multilingual** | Superior Chinese support | Good multilingual |
| **Cybersecurity** | Strong domain knowledge | Good general knowledge |
| **Availability** | Requires AWS setup | Easy API access |

## 🛠️ Troubleshooting

### Common Issues

1. **"Access denied" errors**
   - Check IAM permissions
   - Verify model access is approved
   - Confirm AWS region is correct

2. **"Model not found"**
   - Ensure correct model ID spelling
   - Check if model is available in your region
   - Verify Bedrock access request was approved

3. **Slow responses**
   - Qwen-Max is more thorough but slower
   - Consider using Qwen-Turbo for faster responses
   - Check AWS region proximity

### Debug Commands

```bash
# Test AWS credentials
aws sts get-caller-identity

# Check Bedrock model access
aws bedrock list-foundations-models --region us-east-1

# Test model invocation
aws bedrock-runtime invoke-model \
  --model-id qwen-max \
  --body '{"prompt":"Hello","max_tokens":100}' \
  --region us-east-1
```

## 🎯 Best Practices

1. **Start with Qwen-Plus** for balanced performance/cost
2. **Use Qwen-Max** for critical risk assessments
3. **Consider Qwen-Turbo** for high-volume simple queries
4. **Monitor usage** to optimize costs
5. **Implement fallback logic** for reliability
6. **Test thoroughly** with your specific use cases

## 📈 Migration Strategy

If switching from OpenAI to Qwen:

1. **Phase 1**: Run both services in parallel
2. **Phase 2**: Compare quality and costs
3. **Phase 3**: Gradually shift traffic to Qwen
4. **Phase 4**: Decommission OpenAI (optional)

The system automatically detects which service to use based on your environment variables, making migration seamless!

---

**Ready to get started?** Configure your AWS credentials and you'll have enterprise-grade Qwen AI powering your risk assessments!