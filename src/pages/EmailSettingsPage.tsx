import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { 
  Mail, 
  Settings, 
  TestTube, 
  Save, 
  Shield, 
  CheckCircle2, 
  AlertTriangle,
  Loader2
} from 'lucide-react';
import { emailApi } from '@/lib/email-api';
import { EmailConfig, EmailConfigInput } from '@/types/email';
import { toast } from 'sonner';

const smtpServices = [
  { value: 'gmail', label: 'Gmail', host: 'smtp.gmail.com', port: 587 },
  { value: 'outlook', label: 'Outlook/Hotmail', host: 'smtp-mail.outlook.com', port: 587 },
  { value: 'yahoo', label: 'Yahoo Mail', host: 'smtp.mail.yahoo.com', port: 587 },
  { value: 'custom', label: 'Custom SMTP', host: '', port: 587 }
];

export function EmailSettingsPage() {
  const [config, setConfig] = useState<EmailConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testEmail, setTestEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState<EmailConfigInput>({
    service: 'gmail',
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    user: '',
    password: '',
    from_name: 'TrustGuard AI',
    from_email: ''
  });

  // Load existing configuration
  useEffect(() => {
    const loadConfig = async () => {
      try {
        setLoading(true);
        const emailConfig = await emailApi.getConfig();
        setConfig(emailConfig);
        
        // Populate form with existing config
        setFormData({
          service: emailConfig.service,
          host: emailConfig.host,
          port: emailConfig.port,
          secure: emailConfig.secure,
          user: emailConfig.user,
          password: '', // Don't load password for security
          from_name: emailConfig.from_name,
          from_email: emailConfig.from_email
        });
      } catch (err: any) {
        // Config might not exist yet, that's okay
        console.log('No existing email config found');
      } finally {
        setLoading(false);
      }
    };

    loadConfig();
  }, []);

  const handleServiceChange = (service: string) => {
    const selectedService = smtpServices.find(s => s.value === service);
    setFormData({
      ...formData,
      service,
      host: selectedService?.host || '',
      port: selectedService?.port || 587
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const result = await emailApi.updateConfig(formData);
      setConfig(result.config);
      setSuccess('Email configuration saved successfully!');
      toast.success('Email configuration updated');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save configuration');
      toast.error('Failed to update email configuration');
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    if (!testEmail) {
      setError('Please enter a test email address');
      return;
    }

    setTesting(true);
    setError('');
    setSuccess('');

    try {
      await emailApi.testConfig(testEmail);
      setSuccess(`Test email sent successfully to ${testEmail}`);
      toast.success('Test email sent successfully');
      setTestEmail('');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to send test email');
      toast.error('Failed to send test email');
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3"
      >
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
          <Mail className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Email Configuration</h1>
          <p className="text-muted-foreground">
            Configure SMTP settings for sending vendor questionnaires
          </p>
        </div>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Configuration Form */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2"
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                SMTP Configuration
              </CardTitle>
              <CardDescription>
                Configure your email server settings to send vendor questionnaires
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {success && (
                  <Alert variant="default" className="border-green-200 bg-green-50">
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-800">{success}</AlertDescription>
                  </Alert>
                )}

                {/* Service Selection */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="service">Email Service</Label>
                    <Select value={formData.service} onValueChange={handleServiceChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select service" />
                      </SelectTrigger>
                      <SelectContent>
                        {smtpServices.map(service => (
                          <SelectItem key={service.value} value={service.value}>
                            {service.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="secure">Connection Security</Label>
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">Use SSL/TLS</p>
                        <p className="text-sm text-muted-foreground">
                          {formData.secure ? 'Secure connection' : 'STARTTLS'}
                        </p>
                      </div>
                      <Switch
                        id="secure"
                        checked={formData.secure}
                        onCheckedChange={(checked) => setFormData({...formData, secure: checked})}
                      />
                    </div>
                  </div>
                </div>

                {/* Server Settings */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="host">SMTP Host</Label>
                    <Input
                      id="host"
                      value={formData.host}
                      onChange={(e) => setFormData({...formData, host: e.target.value})}
                      placeholder="smtp.gmail.com"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="port">Port</Label>
                    <Input
                      id="port"
                      type="number"
                      value={formData.port}
                      onChange={(e) => setFormData({...formData, port: parseInt(e.target.value)})}
                      placeholder="587"
                      required
                    />
                  </div>
                </div>

                {/* Authentication */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="user">Username</Label>
                    <Input
                      id="user"
                      value={formData.user}
                      onChange={(e) => setFormData({...formData, user: e.target.value})}
                      placeholder="your-email@gmail.com"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">Password/App Password</Label>
                    <Input
                      id="password"
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      placeholder="••••••••"
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      For Gmail, use an App Password instead of your regular password
                    </p>
                  </div>
                </div>

                {/* Sender Information */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="from_name">Sender Name</Label>
                    <Input
                      id="from_name"
                      value={formData.from_name}
                      onChange={(e) => setFormData({...formData, from_name: e.target.value})}
                      placeholder="TrustGuard AI"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="from_email">Sender Email</Label>
                    <Input
                      id="from_email"
                      type="email"
                      value={formData.from_email}
                      onChange={(e) => setFormData({...formData, from_email: e.target.value})}
                      placeholder="noreply@yourcompany.com"
                      required
                    />
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button type="submit" disabled={saving} className="flex-1">
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Save Configuration
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>

        {/* Sidebar */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-6"
        >
          {/* Status Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <Shield className="w-4 h-4" />
                Configuration Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">Configuration</span>
                <Badge variant={config ? "default" : "secondary"}>
                  {config ? 'Configured' : 'Not Configured'}
                </Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm">Service</span>
                <Badge variant="outline">
                  {config?.service || 'None'}
                </Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm">From Email</span>
                <Badge variant="outline" className="truncate max-w-[120px]">
                  {config?.from_email || 'Not set'}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Test Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <TestTube className="w-4 h-4" />
                Test Configuration
              </CardTitle>
              <CardDescription>
                Send a test email to verify your settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="test_email">Test Email Address</Label>
                <Input
                  id="test_email"
                  type="email"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  placeholder="test@example.com"
                />
              </div>
              
              <Button 
                onClick={handleTest} 
                disabled={testing || !config}
                className="w-full"
              >
                {testing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Sending Test...
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4 mr-2" />
                    Send Test Email
                  </>
                )}
              </Button>
              
              {!config && (
                <p className="text-xs text-muted-foreground text-center">
                  Save configuration first to enable testing
                </p>
              )}
            </CardContent>
          </Card>

          {/* Gmail Setup Guide */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Gmail Setup Guide</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground space-y-2">
              <p><strong>For Gmail:</strong></p>
              <ol className="list-decimal list-inside space-y-1 ml-2">
                <li>Enable 2-Factor Authentication</li>
                <li>Generate an App Password</li>
                <li>Use the App Password here</li>
                <li>Set SMTP to smtp.gmail.com:587</li>
              </ol>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}