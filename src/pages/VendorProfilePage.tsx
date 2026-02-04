import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { vendorApi, assessmentApi } from '@/lib/api';
import { RiskBadge } from '@/components/ui/RiskBadge';
import { VendorForm } from '@/components/forms/VendorForm';
import { DeleteDialog } from '@/components/ui/delete-dialog';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Building2,
  Mail,
  Phone,
  MapPin,
  Edit,
  Trash2,
  ArrowLeft,
  Send,
  Calendar,
  FileText,
  Shield,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Vendor, Assessment, RiskLevel } from '@/types/tprm';

export function VendorProfilePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [isEditFormOpen, setIsEditFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  useEffect(() => {
    if (id) {
      loadVendorData(id);
    }
  }, [id]);

  const loadVendorData = (vendorId: string) => {
    try {
      const vendorData = vendorApi.getById(vendorId);
      const assessmentsData = assessmentApi.getByVendorId(vendorId);
      
      if (!vendorData) {
        toast.error('Vendor not found');
        navigate('/vendors');
        return;
      }
      
      setVendor(vendorData);
      setAssessments(assessmentsData);
    } catch (error) {
      toast.error('Failed to load vendor data');
      console.error('Error loading vendor:', error);
    }
  };

  const handleEditVendor = () => {
    setIsEditFormOpen(true);
  };

  const handleFormSubmit = async (data: any) => {
    if (!vendor) return;
    
    setIsSubmitting(true);
    try {
      const updatedVendor = vendorApi.update(vendor.id, data);
      if (updatedVendor) {
        setVendor(updatedVendor);
        toast.success('Vendor updated successfully');
        setIsEditFormOpen(false);
      } else {
        toast.error('Failed to update vendor');
      }
    } catch (error) {
      toast.error('Failed to save vendor');
      console.error('Error updating vendor:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteVendor = async () => {
    if (!vendor) return;
    
    setIsDeleting(true);
    try {
      const success = vendorApi.delete(vendor.id);
      if (success) {
        toast.success('Vendor deleted successfully');
        navigate('/vendors');
      } else {
        toast.error('Failed to delete vendor');
      }
    } catch (error) {
      toast.error('Failed to delete vendor');
      console.error('Error deleting vendor:', error);
    } finally {
      setIsDeleting(false);
      setIsDeleteDialogOpen(false);
    }
  };

  const handleSendInvitation = async () => {
    if (!vendor) return;
    
    setIsSendingEmail(true);
    try {
      // Send real email invitation
      const result = await emailApi.sendQuestionnaire(vendor.id, 'TrustGuard AI Team');
      
      // Refresh assessments to show the new one
      const updatedAssessments = await assessmentApi.getByVendorId(vendor.id);
      setAssessments(updatedAssessments);
      
      toast.success(`Questionnaire invitation sent to ${vendor.contactEmail}`);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to send invitation');
      console.error('Error sending invitation:', error);
    } finally {
      setIsSendingEmail(false);
    }
  };

  const getLatestAssessment = () => {
    return assessments.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0];
  };

  const getRiskTrend = () => {
    if (assessments.length < 2) return null;
    
    const sorted = assessments.sort((a, b) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    
    const latest = sorted[sorted.length - 1];
    const previous = sorted[sorted.length - 2];
    
    if (latest.overallScore > previous.overallScore) return 'improving';
    if (latest.overallScore < previous.overallScore) return 'declining';
    return 'stable';
  };

  if (!vendor) {
    return (
      <div className="p-8">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-1/4 mb-4"></div>
          <div className="h-64 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  const latestAssessment = getLatestAssessment();
  const riskTrend = getRiskTrend();

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/vendors')}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Vendors
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{vendor.name}</h1>
            <p className="text-muted-foreground mt-1">{vendor.category} • {vendor.industry}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={handleSendInvitation}
            disabled={isSendingEmail}
            className="gap-2"
          >
            <Send className="w-4 h-4" />
            {isSendingEmail ? 'Sending...' : 'Send Questionnaire'}
          </Button>
          <Button
            variant="outline"
            onClick={handleEditVendor}
            className="gap-2"
          >
            <Edit className="w-4 h-4" />
            Edit
          </Button>
          <Button
            variant="destructive"
            onClick={() => setIsDeleteDialogOpen(true)}
            className="gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </Button>
        </div>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Vendor Information */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2 space-y-6"
        >
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-primary" />
                Vendor Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Company Name</label>
                  <p className="mt-1">{vendor.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Category</label>
                  <p className="mt-1">{vendor.category}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Industry</label>
                  <p className="mt-1">{vendor.industry}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Status</label>
                  <div className="mt-1">
                    <Badge className={
                      vendor.status === 'approved' ? 'bg-success/10 text-success' :
                      vendor.status === 'pending' ? 'bg-warning/10 text-warning' :
                      vendor.status === 'in-review' ? 'bg-accent/10 text-accent' :
                      'bg-destructive/10 text-destructive'
                    }>
                      {vendor.status.replace('-', ' ')}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-primary" />
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Contact Person</label>
                  <p className="mt-1">{vendor.contactPerson || 'Not specified'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Email</label>
                  <p className="mt-1 flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    {vendor.contactEmail}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Phone</label>
                  <p className="mt-1 flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    {vendor.contactPhone || 'Not specified'}
                  </p>
                </div>
                {vendor.address && (
                  <div className="md:col-span-2">
                    <label className="text-sm font-medium text-muted-foreground">Address</label>
                    <p className="mt-1 flex items-start gap-2">
                      <MapPin className="w-4 h-4 mt-0.5" />
                      <span>
                        {vendor.address.street}<br />
                        {vendor.address.city}, {vendor.address.state} {vendor.address.postalCode}<br />
                        {vendor.address.country}
                      </span>
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Address Information */}
          {vendor.address && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" />
                  Address
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p>{vendor.address.street}</p>
                  <p>{vendor.address.city}, {vendor.address.state} {vendor.address.postalCode}</p>
                  <p>{vendor.address.country}</p>
                </div>
              </CardContent>
            </Card>
          )}
        </motion.div>

        {/* Risk Profile */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-6"
        >
          {/* Risk Score */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                Risk Profile
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <RiskBadge
                  level={vendor.riskLevel}
                  score={vendor.riskScore}
                  showScore
                  size="lg"
                />
                {riskTrend && (
                  <div className="mt-2 flex items-center justify-center gap-1 text-sm">
                    {riskTrend === 'improving' && <CheckCircle2 className="w-4 h-4 text-success" />}
                    {riskTrend === 'declining' && <AlertTriangle className="w-4 h-4 text-destructive" />}
                    <span className={
                      riskTrend === 'improving' ? 'text-success' :
                      riskTrend === 'declining' ? 'text-destructive' :
                      'text-muted-foreground'
                    }>
                      {riskTrend === 'improving' ? 'Improving' :
                       riskTrend === 'declining' ? 'Declining' : 'Stable'}
                    </span>
                  </div>
                )}
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Last Assessment</p>
                <p className="font-medium">
                  {new Date(vendor.lastAssessment).toLocaleDateString()}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Assessment History */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                Assessment History
              </CardTitle>
            </CardHeader>
            <CardContent>
              {assessments.length === 0 ? (
                <p className="text-center text-muted-foreground py-4">
                  No assessments completed yet
                </p>
              ) : (
                <div className="space-y-3">
                  {assessments.slice(0, 3).map((assessment) => (
                    <div key={assessment.id} className="flex items-center justify-between p-3 rounded-lg border">
                      <div className="flex items-center gap-3">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium">
                            {new Date(assessment.createdAt).toLocaleDateString()}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {assessment.status.replace('-', ' ')}
                          </p>
                        </div>
                      </div>
                      {assessment.overallScore > 0 && (
                        <RiskBadge
                          level={assessment.riskLevel}
                          score={assessment.overallScore}
                          size="sm"
                        />
                      )}
                    </div>
                  ))}
                  {assessments.length > 3 && (
                    <p className="text-center text-sm text-muted-foreground pt-2">
                      +{assessments.length - 3} more assessments
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Edit Form Dialog */}
      <VendorForm
        open={isEditFormOpen}
        onOpenChange={setIsEditFormOpen}
        vendor={vendor}
        onSubmit={handleFormSubmit}
        isSubmitting={isSubmitting}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={handleDeleteVendor}
        title="Delete Vendor"
        description={`Are you sure you want to delete "${vendor.name}"? This action cannot be undone and will also remove all associated assessments.`}
        isDeleting={isDeleting}
      />
    </div>
  );
}
