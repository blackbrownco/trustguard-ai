import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import {
  Bot,
  Send,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  User,
  Loader2,
  Zap,
  Brain,
  Cpu
} from 'lucide-react';
import { aiApi } from '@/lib/ai-api';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const suggestedPrompts = [
  "Analyze the risk profile of CloudSecure Inc.",
  "What are the common vulnerabilities in our vendor portfolio?",
  "Suggest remediation steps for high-risk vendors",
  "Generate a summary of pending assessments",
];

export function AIAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Hello! I'm your AI-powered risk assessment assistant. I can help you analyze vendor risks, interpret questionnaire responses, and provide recommendations for improving your third-party security posture. How can I assist you today?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [aiStatus, setAiStatus] = useState<AIStatus | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Check AI service status on mount
  useEffect(() => {
    const checkAIStatus = async () => {
      try {
        const status = await aiApi.getStatus();
        setAiStatus(status);
      } catch (error) {
        console.error('Failed to get AI status:', error);
      }
    };
    checkAIStatus();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      // Get AI response
      const aiResponse = await aiApi.chatWithAI(input, {
        includeVendors: true,
        includeAssessments: true
      });

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: aiResponse.response,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error: any) {
      // Fallback to simulated responses if AI fails
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `I apologize, but I'm currently experiencing technical difficulties. ${error.message || 'Please try again later.'}`,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="p-8 h-screen flex flex-col max-h-screen">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-accent flex items-center justify-center">
            <Bot className="w-6 h-6 text-accent-foreground" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight">AI Assistant</h1>
              {aiStatus && (
                <Badge 
                  variant={aiStatus.enabled ? "default" : "secondary"} 
                  className="flex items-center gap-1"
                >
                  {aiStatus.enabled ? (
                    <>
                      {aiStatus.serviceType === 'qwen' ? (
                        <Zap className="w-3 h-3" />
                      ) : (
                        <Brain className="w-3 h-3" />
                      )}
                      {aiStatus.service}
                    </>
                  ) : (
                    <>
                      <Brain className="w-3 h-3" />
                      Fallback Mode
                    </>
                  )}
                </Badge>
              )}
            </div>
            <p className="text-muted-foreground">
              Get intelligent insights and recommendations for your risk assessments
            </p>
          </div>
        </div>
      </motion.div>

      <div className="flex-1 flex gap-6 min-h-0">
        {/* Chat Area */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex-1 flex flex-col"
        >
          <Card className="flex-1 flex flex-col min-h-0">
            <CardContent className="flex-1 flex flex-col p-0 min-h-0">
              <ScrollArea className="flex-1 p-6" ref={scrollRef}>
                <div className="space-y-6">
                  <AnimatePresence>
                    {messages.map((message) => (
                      <motion.div
                        key={message.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
                      >
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                          message.role === 'assistant'
                            ? 'bg-accent/10 text-accent'
                            : 'bg-primary/10 text-primary'
                        }`}>
                          {message.role === 'assistant' ? (
                            <Bot className="w-4 h-4" />
                          ) : (
                            <User className="w-4 h-4" />
                          )}
                        </div>
                        <div className={`max-w-[80%] rounded-xl px-4 py-3 ${
                          message.role === 'assistant'
                            ? 'bg-muted'
                            : 'bg-primary text-primary-foreground'
                        }`}>
                          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                          <p className={`text-xs mt-2 ${
                            message.role === 'assistant' ? 'text-muted-foreground' : 'text-primary-foreground/70'
                          }`}>
                            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  {isTyping && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex gap-3"
                    >
                      <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
                        <Bot className="w-4 h-4 text-accent" />
                      </div>
                      <div className="bg-muted rounded-xl px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">Analyzing...</span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>
              </ScrollArea>

              {/* Input */}
              <div className="p-4 border-t">
                <div className="flex gap-3">
                  <Input
                    placeholder="Ask me about vendor risks, assessments, or recommendations..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    className="flex-1"
                  />
                  <Button
                    onClick={handleSend}
                    disabled={!input.trim() || isTyping}
                    className="bg-gradient-primary hover:opacity-90"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Sidebar */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="w-80 space-y-6"
        >
          {/* Suggested Prompts */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-warning" />
                Suggested Prompts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {suggestedPrompts.map((prompt, index) => (
                <button
                  key={index}
                  onClick={() => setInput(prompt)}
                  className="w-full text-left text-sm p-3 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </CardContent>
          </Card>

          {/* AI Capabilities */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-accent" />
                AI Capabilities
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-success mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Real-time Risk Analysis</p>
                  <p className="text-xs text-muted-foreground">Advanced AI-powered vendor risk profiling</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-success mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Intelligent Recommendations</p>
                  <p className="text-xs text-muted-foreground">Context-aware security remediation steps</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-success mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Automated Summaries</p>
                  <p className="text-xs text-muted-foreground">Executive summaries from assessment data</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Cpu className="w-4 h-4 text-info mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Batch Processing</p>
                  <p className="text-xs text-muted-foreground">Analyze multiple vendors simultaneously</p>
                </div>
              </div>
              {aiStatus?.enabled ? (
                <div className="flex items-start gap-3">
                  {aiStatus.serviceType === 'qwen' ? (
                    <Zap className="w-4 h-4 text-accent mt-0.5" />
                  ) : (
                    <Brain className="w-4 h-4 text-accent mt-0.5" />
                  )}
                  <div>
                    <p className="text-sm font-medium">Powered by {aiStatus.service}</p>
                    <p className="text-xs text-muted-foreground">
                      {aiStatus.serviceType === 'qwen' 
                        ? 'Advanced Chinese AI model with multilingual support' 
                        : 'Enterprise-grade AI analysis'}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-3">
                  <Brain className="w-4 h-4 text-warning mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Fallback Intelligence</p>
                    <p className="text-xs text-muted-foreground">Rule-based analysis engine</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
