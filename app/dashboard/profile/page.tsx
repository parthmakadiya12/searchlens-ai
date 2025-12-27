'use client';

import { useEffect, useState, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { User, Mail, Shield, Calendar, Building, Eye, EyeOff, CreditCard, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';

interface UserProfile {
  id: string;
  email: string;
  name: string | null;
  role: string;
  orgId: string;
  createdAt: string;
  organization: {
    name: string;
    subscriptionTier: string;
    subscriptionStatus: string;
    trialStartedAt: string | null;
    trialEndsAt: string | null;
    currentPeriodEnd: string | null;
  };
}

export default function ProfilePage() {
  const { data: session, update } = useSession();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const hasFetchedRef = useRef(false);

  useEffect(() => {
    if (session?.user && !hasFetchedRef.current) {
      hasFetchedRef.current = true;
      fetchProfile();
    }
  }, [session?.user]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/user/profile', {
        cache: 'no-store', // Force fresh data
      });
      const data = await response.json();
      setProfile(data.user);
      setFormData({ ...formData, name: data.user.name || '' });
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const response = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: formData.name }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
        setProfile(data.user);
        await update({ name: formData.name });
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to update profile' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'An error occurred' });
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.newPassword !== formData.confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match' });
      return;
    }

    if (formData.newPassword.length < 8) {
      setMessage({ type: 'error', text: 'Password must be at least 8 characters' });
      return;
    }

    setSaving(true);
    setMessage(null);

    try {
      const response = await fetch('/api/user/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: 'Password changed successfully!' });
        setFormData({
          ...formData,
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to change password' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'An error occurred' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500">Failed to load profile</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <User className="h-8 w-8 text-gray-900" />
            <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
          </div>
          <p className="text-gray-600">Manage your account settings and preferences</p>
        </div>

        {/* Message */}
        {message && (
          <div
            className={`mb-6 p-4 rounded-lg ${
              message.type === 'success'
                ? 'bg-green-50 text-green-800 border border-green-200'
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Account Information */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Account Information</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-sm">
              <Mail className="h-5 w-5 text-gray-400" />
              <span className="text-gray-600">Email:</span>
              <span className="font-medium text-gray-900">{profile.email}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Shield className="h-5 w-5 text-gray-400" />
              <span className="text-gray-600">Role:</span>
              <span className="font-medium text-gray-900 capitalize">{profile.role.toLowerCase()}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Building className="h-5 w-5 text-gray-400" />
              <span className="text-gray-600">Organization:</span>
              <span className="font-medium text-gray-900">{profile.organization.name}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Calendar className="h-5 w-5 text-gray-400" />
              <span className="text-gray-600">Member since:</span>
              <span className="font-medium text-gray-900">
                {new Date(profile.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        {/* Subscription Details */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <CreditCard className="h-6 w-6" />
            Subscription & Billing
          </h2>
          <div className="space-y-4">
            {/* Current Plan */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-sm">
                <span className="text-gray-600">Current Plan:</span>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                  profile.organization.subscriptionTier === 'TRIAL'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-green-100 text-green-800'
                }`}>
                  {profile.organization.subscriptionTier === 'TRIAL' ? 'Trial' : 'Starter Plan'}
                </span>
              </div>
            </div>

            {/* Subscription Status */}
            <div className="flex items-center gap-3 text-sm">
              <span className="text-gray-600">Status:</span>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                profile.organization.subscriptionStatus === 'ACTIVE'
                  ? 'bg-green-100 text-green-800'
                  : profile.organization.subscriptionStatus === 'TRIAL'
                  ? 'bg-blue-100 text-blue-800'
                  : profile.organization.subscriptionStatus === 'CANCELLED'
                  ? 'bg-orange-100 text-orange-800'
                  : profile.organization.subscriptionStatus === 'PAST_DUE'
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-red-100 text-red-800'
              }`}>
                {profile.organization.subscriptionStatus === 'CANCELLED'
                  ? 'Cancels at period end'
                  : profile.organization.subscriptionStatus.replace('_', ' ')}
              </span>
            </div>

            {/* Trial End Date or Next Billing Date */}
            {profile.organization.subscriptionStatus === 'TRIAL' && profile.organization.trialEndsAt && (
              <div className="flex items-center gap-3 text-sm">
                <Clock className="h-5 w-5 text-gray-400" />
                <span className="text-gray-600">Trial ends:</span>
                <span className="font-medium text-gray-900">
                  {new Date(profile.organization.trialEndsAt).toLocaleDateString()}
                </span>
                <span className="text-sm text-gray-500">
                  ({Math.ceil((new Date(profile.organization.trialEndsAt).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days left)
                </span>
              </div>
            )}

            {profile.organization.subscriptionStatus === 'ACTIVE' && profile.organization.currentPeriodEnd && (
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="h-5 w-5 text-gray-400" />
                <span className="text-gray-600">Next billing date:</span>
                <span className="font-medium text-gray-900">
                  {new Date(profile.organization.currentPeriodEnd).toLocaleDateString()}
                </span>
              </div>
            )}

            {/* Cancellation Notice */}
            {profile.organization.subscriptionStatus === 'CANCELLED' && profile.organization.currentPeriodEnd && (
              <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                <div className="flex items-start gap-2">
                  <Calendar className="h-5 w-5 text-orange-600 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-orange-900">
                      Subscription Cancelled
                    </p>
                    <p className="text-sm text-orange-700 mt-1">
                      Your subscription will end on{' '}
                      <strong>{new Date(profile.organization.currentPeriodEnd).toLocaleDateString()}</strong>.
                      You&apos;ll continue to have access until then.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 pt-2">
              {profile.organization.subscriptionStatus === 'TRIAL' ? (
                <Link href="/dashboard/upgrade">
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    Upgrade to Starter Plan
                  </Button>
                </Link>
              ) : profile.organization.subscriptionStatus === 'CANCELLED' ? (
                <Link href="/dashboard/billing">
                  <Button className="bg-green-600 hover:bg-green-700">
                    Reactivate Subscription
                  </Button>
                </Link>
              ) : (
                <Link href="/dashboard/billing">
                  <Button variant="outline">
                    Manage Billing
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Update Profile */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Update Profile</h2>
          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <Label htmlFor="name">Display Name</Label>
              <Input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter your name"
                className="mt-1"
              />
            </div>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </form>
        </div>

        {/* Change Password */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Change Password</h2>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <Label htmlFor="currentPassword">Current Password</Label>
              <div className="relative">
                <Input
                  id="currentPassword"
                  type={showCurrentPassword ? "text" : "password"}
                  value={formData.currentPassword}
                  onChange={(e) => setFormData({ ...formData, currentPassword: e.target.value })}
                  placeholder="Enter current password"
                  className="mt-1"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showCurrentPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
            <div>
              <Label htmlFor="newPassword">New Password</Label>
              <div className="relative">
                <Input
                  id="newPassword"
                  type={showNewPassword ? "text" : "password"}
                  value={formData.newPassword}
                  onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                  placeholder="Enter new password (min 8 characters)"
                  className="mt-1"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showNewPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
            <div>
              <Label htmlFor="confirmPassword">Confirm New Password</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  placeholder="Confirm new password"
                  className="mt-1"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
            <Button type="submit" disabled={saving} variant="destructive">
              {saving ? 'Changing...' : 'Change Password'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
